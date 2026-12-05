#!/usr/bin/env python3
"""STE structure linter for Mode 2 drafts (issue #223).

Usage, from the repo root in Git Bash:
    python tools/ste/lint.py .ste/drafts/current.md
    python tools/ste/lint.py --selftest

Each run prints one line per finding or note, then a result line, and writes the same text to .ste/lint-latest.txt.
Exit codes: 0 no findings, 1 findings, 2 setup error. Notes never change the exit code.
tools/ste/rules.md describes each check.

The PATTERN_CHECKS patterns for P4, P17, P18 and P19, CONJUNCTION_END (P13) and SYNONYM_GROUPS are ported from
danyuchn/asd-ste100-skill (scripts/ste-lint.py), MIT license, copyright 2026 Dustin Yuchen Teng.
The notice is in tools/ste/LICENSE-danyuchn.txt.
"""
import argparse
import os
import re
import sys
from collections import namedtuple
from pathlib import Path

TOOL_DIR = Path(__file__).resolve().parent
REPO_ROOT = TOOL_DIR.parents[1]
VENV_DIR = REPO_ROOT / '.ste' / '.venv'
OUTPUT_FILE = REPO_ROOT / '.ste' / 'lint-latest.txt'
GLOSSARY_FILE = REPO_ROOT / 'GLOSSARY.md'
FIXTURE_DIR = TOOL_DIR / 'fixtures'
PIPELINE_NAME = 'en_core_web_sm'
MISSING_PIPELINE_NAME = 'ste_missing_pipeline'
RELAUNCH_FLAG = 'STE_LINT_RELAUNCHED'

LIMITS = {'sentence_words': 25, 'step_words': 20, 'paragraph_sentences': 6, 'cluster_words': 3}
PASSIVE_LABELS = ('auxpass', 'nsubjpass', 'csubjpass')
CLUSTER_POS = ('NOUN', 'PROPN', 'ADJ')
NOUN_POS = ('NOUN', 'PROPN')
SUBJECT_LABELS = ('nsubj', 'nsubjpass', 'csubj', 'csubjpass', 'expl')
VERB_PHRASE_LABELS = ('aux', 'auxpass', 'neg')

# Ported from danyuchn ste-lint.py RULES (MIT): semicolon, phrasal-verb, nominalization, marketing-adjective.
PATTERN_CHECKS = (
    ('P4', re.compile(r';'), 'semicolon. Split the text into two sentences.'),
    (
        'P17',
        re.compile(
            r'\b(spin(?:ning|s)? up|spun up|reach(?:ing|es|ed)? out|div(?:e|es|ing|ed) into|dove into'
            r'|kick(?:ing|s|ed)? off|circl(?:e|es|ing|ed) back|touch(?:ing|es|ed)? base)\b',
            re.I,
        ),
        'phrasal verb "{match}". Use one verb.',
    ),
    (
        'P18',
        re.compile(
            r'\b(perform|performs|performed|conduct|conducts|conducted|carry out|carries out|carried out)'
            r'\s+(?:a|an|the)\s+\w+(?:tion|sion|ment|ance|ence|ysis)\b',
            re.I,
        ),
        'action in a noun: "{match}". Use the verb.',
    ),
    (
        'P19',
        re.compile(
            r'\b(seamless(?:ly)?|robust(?:ly)?|cutting-edge|effortless(?:ly)?|blazing[- ]fast|world-class'
            r'|state-of-the-art|game-chang(?:ing|er))\b',
            re.I,
        ),
        'marketing adjective "{match}". Give the measurement instead.',
    ),
)
# Ported from danyuchn ste-lint.py (MIT): the end of a list item that leaves it open.
CONJUNCTION_END = re.compile(r'\b(?:and|or)\s*$', re.I)
# Ported from danyuchn ste-lint.py SYNONYM_GROUPS (MIT): verbs that name one action.
SYNONYM_GROUPS = (
    ('check', 'verify', 'confirm', 'validate'),
    ('delete', 'remove', 'erase'),
    ('start', 'launch', 'begin', 'initiate'),
    ('stop', 'halt', 'terminate'),
    ('show', 'display'),
    ('use', 'utilize', 'employ'),
    ('fix', 'repair', 'correct'),
    ('send', 'transmit'),
    ('get', 'retrieve', 'fetch', 'obtain'),
    ('change', 'modify', 'alter'),
)
SYNONYM_GROUP_OF = {member: index for index, group in enumerate(SYNONYM_GROUPS) for member in group}

EM_DASH, EN_DASH = '\u2014', '\u2013'
DASH_MESSAGE = '{name}. Use a comma, parentheses, "since" or "because".'

FENCE = re.compile(r'^\s*(`{3,}|~{3,})')
HEADING = re.compile(r'^\s{0,3}#{1,6}(\s|$)')
THEMATIC_BREAK = re.compile(r'^\s{0,3}([-*_])(\s*\1){2,}\s*$')
LIST_ITEM = re.compile(r'^\s*([-*+]|\d{1,9}[.)])\s+(.*)$')
TABLE_ROW = re.compile(r'^\s*\|')
TABLE_SEPARATOR = re.compile(r'^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$')
QUOTE_PREFIX = re.compile(r'^\s{0,3}(>\s?)+')
HTML_COMMENT = re.compile(r'<!--.*?-->')
INLINE_CODE = re.compile(r'(`+)(.+?)\1')
LINK_TARGET = re.compile(r'\]\([^)]*\)')
URL = re.compile(r'https?://[^\s)>\]]+')
HTML_TAG = re.compile(r'</?[A-Za-z][^>]*>')
BRACKET = re.compile(r'[\[\]]')
EMPHASIS = re.compile(r'(?<!\w)[*_]+|[*_]+(?!\w)')
WORD_CHAR = re.compile(r'[^\W_]')
TERM_LINE = re.compile(r'^\*\*(.+?)\*\*:')
AVOID_LINE = re.compile(r'^_Avoid_:\s*(.+)$')
QUOTED_WORD = re.compile(r'"([^"]+)"')
PARENTHESES = re.compile(r'\([^)]*\)')
QUALIFIER_START = re.compile(r'\s+(?:as|alone)\b')

Finding = namedtuple('Finding', 'line rule kind message')
AvoidEntry = namedtuple('AvoidEntry', 'term raw word pattern')
Glossary = namedtuple('Glossary', 'term_pattern avoid')

SETUP_HELP = (
    'Set up the venv from the repo root:',
    '  python -m venv .ste/.venv',
    '  .ste/.venv/Scripts/python -m pip install -r tools/ste/requirements.txt',
    'On a machine without .ste/.venv/Scripts, use .ste/.venv/bin/python.',
)


class SetupError(Exception):
    """spaCy, its pipeline or the venv is missing, so the linter must not lint (R22)."""


class Block:
    """One paragraph, list item or table cell, with the source line of each joined segment."""

    def __init__(self, kind, line, text, ordered=False):
        self.kind = kind
        self.ordered = ordered
        self.segments = [(line, text)]

    def add(self, line, text):
        self.segments.append((line, text))

    @property
    def first_line(self):
        return self.segments[0][0]

    @property
    def last_line(self):
        return self.segments[-1][0]

    def text(self):
        return ' '.join(text for _, text in self.segments)

    def line_at(self, offset):
        end = -1
        for line, text in self.segments:
            end += len(text) + 1
            if offset <= end:
                return line
        return self.last_line


# ---------- Setup (D8, R22, R36, R37) ----------


def same_path(first, second):
    return os.path.normcase(os.path.realpath(first)) == os.path.normcase(os.path.realpath(second))


def ensure_venv():
    """Starts this script again under .ste/.venv when another Python runs it."""
    if os.environ.get(RELAUNCH_FLAG) or same_path(sys.prefix, VENV_DIR):
        return
    for candidate in (VENV_DIR / 'Scripts' / 'python.exe', VENV_DIR / 'bin' / 'python'):
        if candidate.exists():
            import subprocess

            environment = dict(os.environ, **{RELAUNCH_FLAG: '1'})
            completed = subprocess.run([str(candidate), str(Path(__file__).resolve()), *sys.argv[1:]], env=environment)
            sys.exit(completed.returncode)
    raise SetupError('no venv at .ste/.venv')


def load_pipeline(name):
    try:
        import spacy
    except ImportError as error:
        raise SetupError('spaCy is not installed in .ste/.venv') from error
    try:
        return spacy.load(name, disable=['ner'])
    except OSError as error:
        raise SetupError('the spaCy pipeline ' + name + ' is not installed') from error


# ---------- GLOSSARY.md ----------


def phrase_pattern(phrases):
    """One case-insensitive whole-word pattern for the phrases, longest first."""
    phrases = sorted({phrase for phrase in phrases if phrase}, key=len, reverse=True)
    if not phrases:
        return None
    alternatives = (r'\s+'.join(re.escape(word) for word in phrase.split()) for phrase in phrases)
    return re.compile(r'\b(?:' + '|'.join(alternatives) + r')\b', re.I)


def term_variants(name):
    """The names of a term with two words or more: 'OOR level (out-of-run level)' gives both forms (R35)."""
    pieces = [PARENTHESES.sub('', name)] + re.findall(r'\(([^)]*)\)', name)
    variants = [part.strip() for piece in pieces for part in piece.split('/')]
    return [variant for variant in variants if len(variant.split()) >= 2]


def split_entries(text):
    """Splits an _Avoid_ line at commas and semicolons outside parentheses."""
    entries, depth, start = [], 0, 0
    for position, char in enumerate(text):
        if char == '(':
            depth += 1
        elif char == ')':
            depth -= 1
        elif char in ',;' and depth == 0:
            entries.append(text[start:position])
            start = position + 1
    entries.append(text[start:])
    return [entry.strip() for entry in entries if entry.strip()]


def avoid_entry(term, raw):
    """The word an _Avoid_ entry bans for its term (R33): a quoted word, else the text before a qualifier."""
    quoted = QUOTED_WORD.search(raw)
    if quoted:
        word = quoted.group(1).strip()
    else:
        word = QUALIFIER_START.split(PARENTHESES.sub('', raw))[0].strip()
    return AvoidEntry(term, raw, word, phrase_pattern([word]))


def read_glossary(path):
    term, variants, avoid = None, [], []
    for line in path.read_text(encoding='utf-8').splitlines():
        heading = TERM_LINE.match(line)
        if heading:
            term = heading.group(1).strip()
            variants += term_variants(term)
            continue
        listed = AVOID_LINE.match(line)
        if listed and term:
            avoid += [avoid_entry(term, raw) for raw in split_entries(listed.group(1))]
    return Glossary(phrase_pattern(variants), [entry for entry in avoid if entry.pattern])


# ---------- Markdown parse (R29, R30) ----------


def split_cells(line):
    """The cells of a table row; a pipe inside inline code does not split."""
    masked = INLINE_CODE.sub(lambda match: 'x' * len(match.group(0)), line)
    cells, start = [], 0
    for position, char in enumerate(masked):
        if char == '|' and (position == 0 or masked[position - 1] != '\\'):
            cells.append(line[start:position])
            start = position + 1
    cells.append(line[start:])
    return [cell.strip() for cell in cells if cell.strip()]


def strip_comments(line, in_comment):
    """Removes HTML comment text. Returns the line and whether a comment is still open."""
    if in_comment:
        if '-->' not in line:
            return '', True
        line = line.split('-->', 1)[1]
    line = HTML_COMMENT.sub(' ', line)
    if '<!--' in line:
        return line.split('<!--', 1)[0], True
    return line, False


def closes_fence(line, fence):
    return re.match(r'\s*' + re.escape(fence[0]) + '{' + str(len(fence)) + r',}\s*$', line) is not None


def front_matter_end(lines):
    if not lines or lines[0].strip() != '---':
        return 0
    for index in range(1, len(lines)):
        if lines[index].strip() == '---':
            return index + 1
    return 0


def parse_blocks(text):
    """Splits Markdown into prose blocks. Skips front matter, code fences, headings and comments."""
    lines = text.splitlines()
    blocks, current, fence, in_comment = [], None, None, False
    for index in range(front_matter_end(lines), len(lines)):
        number = index + 1
        line, in_comment = strip_comments(QUOTE_PREFIX.sub('', lines[index]), in_comment)
        if fence:
            fence = None if closes_fence(line, fence) else fence
            continue
        opened = FENCE.match(line)
        if opened:
            fence, current = opened.group(1), None
            continue
        if not line.strip() or HEADING.match(line) or THEMATIC_BREAK.match(line):
            current = None
            continue
        if TABLE_ROW.match(line):
            current = None
            if not TABLE_SEPARATOR.match(line):
                blocks += [Block('cell', number, cell) for cell in split_cells(line)]
            continue
        item = LIST_ITEM.match(line)
        if item:
            current = Block('item', number, item.group(2).strip(), ordered=item.group(1)[0].isdigit())
            blocks.append(current)
        elif current is None:
            current = Block('paragraph', number, line.strip())
            blocks.append(current)
        else:
            current.add(number, line.strip())
    return blocks


def blank(match):
    return ' ' * len(match.group(0))


def placeholder(match):
    """One word of the same length, so inline code and a URL count as one word (R32)."""
    return 'K' + 'k' * (len(match.group(0)) - 1)


def clean_prose(text):
    """Masks Markdown syntax and keeps each character offset, so findings keep their lines."""
    text = INLINE_CODE.sub(placeholder, text)
    text = LINK_TARGET.sub(blank, text)
    text = URL.sub(placeholder, text)
    text = HTML_TAG.sub(blank, text)
    text = BRACKET.sub(' ', text)
    return EMPHASIS.sub(blank, text)


# ---------- Checks ----------


def dash_findings(text):
    findings = []
    for number, line in enumerate(text.splitlines(), 1):
        for char, name in ((EM_DASH, 'em-dash'), (EN_DASH, 'en-dash')):
            if char in line:
                findings.append(Finding(number, 'DASH', 'finding', DASH_MESSAGE.replace('{name}', name)))
    return findings


def pattern_findings(block, prose):
    findings = []
    for rule, pattern, message in PATTERN_CHECKS:
        for match in pattern.finditer(prose):
            text = message.replace('{match}', match.group(0))
            findings.append(Finding(block.line_at(match.start()), rule, 'finding', text))
    if block.kind == 'item' and CONJUNCTION_END.search(prose):
        ending = CONJUNCTION_END.search(prose).group(0).strip()
        text = 'list item ends with "' + ending + '". Complete it.'
        findings.append(Finding(block.last_line, 'P13', 'finding', text))
    return findings


def term_spans(prose, glossary):
    if glossary.term_pattern is None:
        return []
    return [match.span() for match in glossary.term_pattern.finditer(prose)]


def avoid_notes(block, prose, spans, glossary):
    """P5 notes (Q4): an _Avoid_ word outside the glossary terms of two words or more."""
    masked = list(prose)
    for start, end in spans:
        masked[start:end] = ' ' * (end - start)
    masked = ''.join(masked)
    notes = []
    for entry in glossary.avoid:
        detail = '' if entry.raw == entry.word else ' (entry: ' + entry.raw + ')'
        for match in entry.pattern.finditer(masked):
            text = '"' + match.group(0) + '" is an _Avoid_ word for ' + entry.term + detail + '.'
            notes.append(Finding(block.line_at(match.start()), 'P5', 'note', text))
    return notes


def is_procedure_step(block, sentences):
    """R31: a numbered list item whose root verb has the tag VB and no subject."""
    if block.kind != 'item' or not block.ordered or not sentences:
        return False
    root = sentences[0].root
    return root.tag_ == 'VB' and not any(child.dep_ in SUBJECT_LABELS for child in root.children)


def sentence_findings(block, doc):
    sentences = list(doc.sents)
    step = is_procedure_step(block, sentences)
    limit = LIMITS['step_words'] if step else LIMITS['sentence_words']
    findings = []
    for sentence in sentences:
        words = sum(1 for word in sentence.text.split() if WORD_CHAR.search(word))
        if words > limit:
            kind = 'procedure step' if step else 'sentence'
            text = kind + ' has ' + str(words) + ' words (limit ' + str(limit) + ').'
            findings.append(Finding(block.line_at(sentence.start_char), 'P3', 'finding', text))
    if len(sentences) > LIMITS['paragraph_sentences']:
        text = 'paragraph has ' + str(len(sentences)) + ' sentences (limit ' + str(LIMITS['paragraph_sentences']) + ').'
        findings.append(Finding(block.first_line, 'P12', 'finding', text))
    return findings


def verb_phrase(head):
    parts = [child for child in head.children if child.dep_ in VERB_PHRASE_LABELS] + [head]
    return ' '.join(token.text for token in sorted(parts, key=lambda token: token.i))


def noun_runs(doc):
    """Each run of adjacent nouns and adjectives that ends in a noun, with two words or more (P9)."""
    run = []
    for token in list(doc) + [None]:
        if token is not None and token.pos_ in CLUSTER_POS:
            run.append(token)
            continue
        while run and run[-1].pos_ not in NOUN_POS:
            run.pop()
        if len(run) >= 2:
            yield run
        run = []


def cluster_words(cluster, spans):
    """Counts words; a glossary term counts as one word (R7)."""
    keys = set()
    for token in cluster:
        if not WORD_CHAR.search(token.text):
            continue
        span = next((index for index, (start, end) in enumerate(spans) if start <= token.idx < end), None)
        keys.add(('term', span) if span is not None else ('token', token.i))
    return len(keys)


def passive_finding(block, head):
    text = 'passive voice "' + verb_phrase(head) + '". Name the actor and use an active verb.'
    return Finding(block.line_at(head.idx), 'P2', 'finding', text)


def tense_finding(block, token):
    if token.tag_ == 'VBG':
        text = '"-ing" form "' + token.text + '". Use a simple tense.'
    elif token.lemma_.lower() == 'have' and token.dep_ == 'aux' and token.head.tag_ == 'VBN':
        text = 'compound tense "' + token.doc[token.i : token.head.i + 1].text + '". Use a simple tense.'
    else:
        return None
    return Finding(block.line_at(token.idx), 'P10', 'finding', text)


def token_findings(block, doc, spans):
    """P2, P9 and P10 from the spaCy tags."""
    findings, passive_heads = [], set()
    for token in doc:
        if token.dep_ in PASSIVE_LABELS and token.head.i not in passive_heads:
            passive_heads.add(token.head.i)
            findings.append(passive_finding(block, token.head))
        tense = tense_finding(block, token)
        if tense:
            findings.append(tense)
    for run in noun_runs(doc):
        words = cluster_words(run, spans)
        if words > LIMITS['cluster_words']:
            phrase = doc[run[0].i : run[-1].i + 1].text
            text = 'noun cluster of ' + str(words) + ' words "' + phrase + '".'
            findings.append(Finding(block.line_at(run[0].idx), 'P9', 'finding', text))
    return findings


def record_synonyms(block, doc, block_index, seen):
    """Keeps the first place of each synonym group member that the draft uses as a verb."""
    for token in doc:
        member = token.lemma_.lower()
        if token.pos_ != 'VERB' or member not in SYNONYM_GROUP_OF:
            continue
        key = (SYNONYM_GROUP_OF[member], member)
        if key not in seen:
            seen[key] = (block.line_at(token.idx), block_index, token.idx)


def synonym_notes(seen):
    notes = []
    for group_index, group in enumerate(SYNONYM_GROUPS):
        used = sorted((seen[(group_index, member)], member) for member in group if (group_index, member) in seen)
        for place, member in used[1:]:
            text = '"' + member + '" and "' + used[0][1] + '" name the same action. Pick one verb.'
            notes.append(Finding(place[0], 'P5', 'note', text))
    return notes


def lint_text(text, nlp, glossary):
    blocks = parse_blocks(text)
    proses = [clean_prose(block.text()) for block in blocks]
    findings, seen = dash_findings(text), {}
    for block_index, (block, prose, doc) in enumerate(zip(blocks, proses, nlp.pipe(proses))):
        spans = term_spans(prose, glossary)
        findings += pattern_findings(block, prose)
        findings += avoid_notes(block, prose, spans, glossary)
        findings += sentence_findings(block, doc)
        findings += token_findings(block, doc, spans)
        record_synonyms(block, doc, block_index, seen)
    return sorted(findings + synonym_notes(seen))


# ---------- Output (R4, R5, R23, R42) ----------


def format_finding(path, finding):
    prefix = 'note: ' if finding.kind == 'note' else ''
    return str(path) + ':' + str(finding.line) + '  ' + finding.rule + '  ' + prefix + finding.message


def plural(count, word):
    return str(count) + ' ' + word + ('' if count == 1 else 's')


def result_line(findings):
    count = sum(1 for finding in findings if finding.kind == 'finding')
    notes = sum(1 for finding in findings if finding.kind == 'note')
    line = 'ste-lint: ' + (plural(count, 'finding') if count else 'clean')
    return line + (', ' + plural(notes, 'note') if notes else '')


def emit(lines):
    text = '\n'.join(lines) + '\n'
    sys.stdout.write(text)
    OUTPUT_FILE.parent.mkdir(exist_ok=True)
    OUTPUT_FILE.write_text(text, encoding='utf-8')


# ---------- Self-test (R10, R39) ----------


def read_expected(path):
    expected = set()
    for line in path.read_text(encoding='utf-8').splitlines():
        fields = line.split('#', 1)[0].split()
        if fields:
            expected.add((int(fields[0]), fields[1], fields[2]))
    return expected


def fixture_failures(name, findings, expected):
    """Compares the line, the ID and the kind of each finding and note with the expected set."""
    failures = []
    found = {(finding.line, finding.rule, finding.kind) for finding in findings}
    for line, rule, kind in sorted(expected - found):
        failures.append('selftest ' + name + ': missing ' + str(line) + '  ' + rule + '  ' + kind)
    for finding in findings:
        if (finding.line, finding.rule, finding.kind) not in expected:
            failures.append('selftest ' + name + ': unexpected ' + format_finding(name, finding))
    return failures


def selftest():
    nlp = load_pipeline(PIPELINE_NAME)
    glossary = read_glossary(GLOSSARY_FILE)
    failures = []
    for name, expected_name in (('bad.md', 'bad.expected'), ('clean.md', None)):
        findings = lint_text((FIXTURE_DIR / name).read_text(encoding='utf-8'), nlp, glossary)
        expected = read_expected(FIXTURE_DIR / expected_name) if expected_name else set()
        failures += fixture_failures(name, findings, expected)
    try:
        load_pipeline(MISSING_PIPELINE_NAME)
        failures.append('selftest no-pipeline: the loader did not stop with a setup error')
    except SetupError:
        pass
    result = 'ste-lint selftest: pass' if not failures else 'ste-lint selftest: ' + plural(len(failures), 'failure')
    return failures + [result], 1 if failures else 0


# ---------- Entry point ----------


def lint_draft(path):
    nlp = load_pipeline(PIPELINE_NAME)
    findings = lint_text(Path(path).read_text(encoding='utf-8'), nlp, read_glossary(GLOSSARY_FILE))
    lines = [format_finding(path, finding) for finding in findings] + [result_line(findings)]
    return lines, 1 if any(finding.kind == 'finding' for finding in findings) else 0


def main(argv):
    parser = argparse.ArgumentParser(description='STE structure linter for Mode 2 drafts.')
    parser.add_argument('draft', nargs='?', help='the Markdown draft to lint, for example .ste/drafts/current.md')
    parser.add_argument('--selftest', action='store_true', help='run the fixtures in tools/ste/fixtures/')
    args = parser.parse_args(argv)
    if not args.selftest and not args.draft:
        parser.error('give a draft path or --selftest')
    sys.stdout.reconfigure(errors='replace')
    try:
        ensure_venv()
        lines, code = selftest() if args.selftest else lint_draft(args.draft)
    except SetupError as error:
        lines, code = ['ste-lint: setup error: ' + str(error) + '.', *SETUP_HELP], 2
    except OSError as error:
        lines, code = ['ste-lint: cannot read ' + str(error.filename) + ': ' + str(error.strerror) + '.'], 2
    emit(lines)
    return code


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
