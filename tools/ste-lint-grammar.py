#!/usr/bin/env python3
"""STE linter with grammar parsing: runs every tools/ste-lint.py check, then the checks that need the sentence
structure (spaCy) and the ASD-STE100 dictionary.

Claude Code only (home machine). Amazon Quick runs tools/ste-lint.py, which needs only the standard library.

Usage:
    python tools/ste-lint-grammar.py FILE [FILE ...]
    echo "text" | python tools/ste-lint-grammar.py
    python tools/ste-lint-grammar.py --accurate FILE    # transformer model, for build plans and plan checks
    python tools/ste-lint-grammar.py --accurate --output .ste/lint-report.txt FILE    # full report to a file
    --hard-only prints the hard findings and only a count of the advisory ones.
    --json, --baseline N and --disable RULES work as in ste-lint.py.

Needs: pip install "spacy[transformers]", then python -m spacy download en_core_web_md (and en_core_web_trf for
--accurate). The dictionary checks need .ste/ste-dictionary.json (tools/ste_dictionary_extract.py writes it). When
spaCy, a model or the dictionary is missing, the checks that need it are skipped and a note goes to stderr.

Grammar findings replace the regex passive-voice and present-perfect findings of ste-lint.py, because the parser
finds those more accurately.
"""
import argparse
import contextlib
import importlib.util
import json
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
CORE_PATH = Path(__file__).resolve().with_name("ste-lint.py")
DICTIONARY_PATH = REPO_ROOT / ".ste" / "ste-dictionary.json"
SPECS_FOLDER = REPO_ROOT / "docs" / "specs"  # one glossary.md for each area, and the index
FAST_MODEL = "en_core_web_md"
ACCURATE_MODEL = "en_core_web_trf"

HARD = "advisory-free"
ADVISORY = "advisory"
# The core findings that the parser replaces.
REPLACED_CORE_RULES = {"passive-voice", "present-perfect"}
# Rule 2.1: a noun cluster has no more than 3 words.
MAX_NOUN_CLUSTER = 3
# Rule 5.4: these words start a condition, and the condition comes before the instruction.
CONDITION_WORDS = {"if"}
MODAL_VERBS = {"may", "might", "could", "should", "would", "must", "can", "will", "shall"}
# spaCy coarse part of speech to the dictionary tags it can match. The dictionary files possessives ("its") and
# determiners ("each", "this") as adjectives, articles or pronouns.
DICTIONARY_TAGS = {"NOUN": {"n"}, "VERB": {"v"}, "AUX": {"v"}, "ADJ": {"adj"}, "ADV": {"adv"}, "ADP": {"prep"},
                   "SCONJ": {"conj"}, "CCONJ": {"conj"}, "PRON": {"pron", "adj"}, "DET": {"art", "adj", "pron"}}

GRAMMAR_RULES = {
    "phrasal-verb": (HARD, "Phrasal verb (Rule 9.3). Use one plain verb (start, contact, examine, find)."),
    "passive-voice": (ADVISORY, "Passive voice (Rule 3.6). Name the actor and use an active verb, unless the actor "
                                "is unknown."),
    "compound-tense": (ADVISORY, "Compound tense (Rule 3.4). Use a simple tense, unless current relevance or a "
                                 "hedge (may have) is the point."),
    "ing-verb": (HARD, "-ing form used as a verb (Rule 3.5). Use a simple tense, or an -ing word only in a "
                       "technical name."),
    "noun-cluster": (HARD, "Noun cluster of more than 3 words (Rule 2.1). Split it with a preposition or a "
                           "relative clause."),
    "condition-last": (HARD, "Condition after the instruction (Rule 5.4). Put the condition first: \"If X, do Y.\""),
    "unapproved-word": (ADVISORY, "Not an approved STE word."),
    "wrong-part-of-speech": (ADVISORY, "Approved STE word, used as a part of speech the dictionary does not "
                                       "approve."),
}

# Markdown that is not prose. Inline code becomes a placeholder word of the same length, so columns stay true.
FENCE = re.compile(r"^\s*(`{3,}|~{3,})")
SKIPPED_LINE = re.compile(r"^\s*(?:#|\||<!--|-->|---\s*$|\[[^\]]*\]:)")
LINE_PREFIX = re.compile(r"^\s*(?:>\s*)*(?:[-*+]\s+|\d+[.)]\s+)?(?:\[[ xX]\]\s+)?")
INLINE_CODE = re.compile(r"`[^`]*`")
LINK_TARGET = re.compile(r"\]\([^)]*\)")
EMPHASIS_MARK = re.compile(r"[*_]{1,3}(?=\S)|(?<=\S)[*_]{1,3}")
CODE_PLACEHOLDER = "Ident"
GLOSSARY_TERM = re.compile(r"^\*\*(.+?)\*\*:", re.M)
WORD = re.compile(r"[A-Za-z][A-Za-z'-]*")


def load_core():
    """Import tools/ste-lint.py (its file name has a hyphen, so a plain import cannot load it)."""
    spec = importlib.util.spec_from_file_location("ste_lint_core", CORE_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def load_model(accurate):
    """Return the spaCy pipeline, or None with a note to stderr when spaCy or the model is missing."""
    name = ACCURATE_MODEL if accurate else FAST_MODEL
    try:
        import warnings
        warnings.filterwarnings("ignore", category=FutureWarning)  # torch on Python 3.14: unused torch.jit.script
        import spacy
        return spacy.load(name, exclude=["ner"])
    except (ImportError, OSError) as error:
        print(f"note: grammar checks skipped ({name}: {error})", file=sys.stderr)
        return None


def load_dictionary():
    """Return {"approved": {word: set of tags}, "forms": {form: word}, "unapproved": {word: [entry]}}, or None."""
    if not DICTIONARY_PATH.exists():
        print(f"note: dictionary checks skipped ({DICTIONARY_PATH} is missing; run tools/ste_dictionary_extract.py)",
              file=sys.stderr)
        return None
    data = json.loads(DICTIONARY_PATH.read_text(encoding="utf-8"))
    approved, forms, unapproved = {}, {}, {}
    for entry in data["approved"]:
        approved.setdefault(entry["word"], set()).update(entry["part_of_speech"].split(", "))
        for form in entry["forms"]:
            forms.setdefault(form, entry["word"])
    for entry in data["unapproved"]:
        unapproved.setdefault(entry["word"].lower(), []).append(entry)
    return {"approved": approved, "forms": forms, "unapproved": unapproved}


def load_glossary_words():
    """Every word in a glossary.md term. These are the fork's technical names, so the dictionary checks skip them."""
    terms = [term for path in SPECS_FOLDER.rglob("glossary.md")
             for term in GLOSSARY_TERM.findall(path.read_text(encoding="utf-8"))]
    return {word.lower() for term in terms for word in WORD.findall(term)}


def prose_paragraphs(text):
    """Yield paragraphs as lists of (line number, column offset, masked text). Code, headings, tables, front
    matter and comments are left out."""
    lines = text.splitlines()
    paragraph, fence, in_front_matter = [], None, bool(lines) and lines[0].strip() == "---"
    for number, line in enumerate(lines, start=1):
        if in_front_matter:
            in_front_matter = not (number > 1 and line.strip() == "---")
            continue
        fence_match = FENCE.match(line)
        if fence or fence_match:
            if fence_match and (fence is None or fence_match.group(1)[0] == fence[0]):
                fence = None if fence else fence_match.group(1)
            continue
        if not line.strip() or SKIPPED_LINE.match(line):
            if paragraph:
                yield paragraph
            paragraph = []
            continue
        prefix = LINE_PREFIX.match(line).end()
        if prefix and line[:prefix].strip() and paragraph:
            yield paragraph  # a list item starts a new paragraph
            paragraph = []
        paragraph.append((number, prefix, mask_markup(line[prefix:])))
    if paragraph:
        yield paragraph


def mask_markup(line):
    """Replace inline code with a placeholder word and blank link targets and emphasis marks, at the same length."""
    def placeholder(match):
        return CODE_PLACEHOLDER[:len(match.group(0))].ljust(len(match.group(0)))
    line = INLINE_CODE.sub(placeholder, line)
    line = LINK_TARGET.sub(lambda match: "]" + " " * (len(match.group(0)) - 1), line)
    return EMPHASIS_MARK.sub(lambda match: " " * len(match.group(0)), line)


class Paragraph:
    """One parsed paragraph and the map from a character offset to its source line and column."""

    def __init__(self, nlp, pieces, filename):
        self.pieces, self.filename = pieces, filename
        self.starts, position = [], 0
        for _, _, text in pieces:
            self.starts.append(position)
            position += len(text) + 1
        self.doc = nlp(" ".join(text for _, _, text in pieces))

    def finding(self, rule_id, start_char, match, message=None):
        index = max(i for i, start in enumerate(self.starts) if start <= start_char)
        line_number, column_offset, _ = self.pieces[index]
        level, default_message = GRAMMAR_RULES[rule_id]
        return {"file": self.filename, "line": line_number,
                "col": column_offset + start_char - self.starts[index] + 1,
                "rule": rule_id, "level": level, "match": match, "message": message or default_message}


def is_placeholder(token):
    return token.text.startswith(CODE_PLACEHOLDER[:2])


def phrasal_verb_findings(paragraph, dictionary):
    """A verb with a particle child ("set up"), unless the dictionary approves the pair ("go off")."""
    findings = []
    for token in paragraph.doc:
        if token.dep_ != "prt" or token.head.pos_ not in ("VERB", "AUX"):
            continue
        verb = token.head
        pair = f"{verb.lemma_.lower()} {token.text.lower()}"
        if dictionary and pair in dictionary["approved"]:
            continue
        findings.append(paragraph.finding("phrasal-verb", verb.idx, f"{verb.text} {token.text}"))
    return findings


def passive_findings(paragraph):
    """A passive auxiliary ("is removed", "got moved")."""
    return [paragraph.finding("passive-voice", token.idx, f"{token.text} {token.head.text}")
            for token in paragraph.doc if token.dep_ == "auxpass"]


def compound_tense_findings(paragraph):
    """A "have" auxiliary on a past participle ("have changed"). A modal before it ("may have failed") is a hedge."""
    findings = []
    for token in paragraph.doc:
        if token.dep_ != "aux" or token.lemma_.lower() != "have" or token.head.tag_ != "VBN":
            continue
        auxiliaries = [child.lemma_.lower() for child in token.head.children if child.dep_ == "aux"]
        if any(word in MODAL_VERBS for word in auxiliaries):
            continue
        findings.append(paragraph.finding("compound-tense", token.idx, f"{token.text} {token.head.text}"))
    return findings


def ing_verb_findings(paragraph):
    """An -ing word that works as a verb. An -ing word that modifies a noun ("loading screen") is a technical name."""
    findings = []
    for token in paragraph.doc:
        if token.tag_ != "VBG" or not token.text.lower().endswith("ing"):
            continue
        if token.dep_ in ("amod", "compound") and token.head.pos_ in ("NOUN", "PROPN"):
            continue
        findings.append(paragraph.finding("ing-verb", token.idx, token.text))
    return findings


def noun_cluster_findings(paragraph):
    """A run of more than 3 words that modify a noun and end on it ("high pressure fuel pump inlet valve").
    Code placeholders do not count, and a run of proper nouns is a name, not a cluster."""
    findings, run = [], []

    def close_run():
        words = [token for token in run if not is_placeholder(token)]
        while words and words[-1].pos_ not in ("NOUN", "PROPN"):
            words.pop()
        if len(words) > MAX_NOUN_CLUSTER and not all(token.pos_ == "PROPN" for token in words):
            findings.append(paragraph.finding("noun-cluster", words[0].idx, " ".join(token.text for token in words)))

    for token in paragraph.doc:
        is_cluster_word = token.pos_ in ("NOUN", "PROPN") or (
            token.pos_ == "ADJ" and token.dep_ in ("amod", "compound"))
        if token.is_sent_start:  # a cluster never runs across a sentence boundary
            close_run()
            run = []
        if is_cluster_word and not token.is_punct:
            run.append(token)
            continue
        close_run()
        run = []
    close_run()
    return findings


def condition_last_findings(paragraph):
    """An instruction (an imperative root verb) followed by its "if" clause."""
    findings = []
    for sentence in paragraph.doc.sents:
        root = sentence.root
        has_subject = any(child.dep_ in ("nsubj", "nsubjpass", "expl") for child in root.children)
        if root.tag_ != "VB" or has_subject:
            continue
        for clause in root.children:
            markers = [child for child in clause.children if child.dep_ == "mark"]
            if clause.dep_ == "advcl" and clause.i > root.i and any(
                    marker.lower_ in CONDITION_WORDS for marker in markers):
                findings.append(paragraph.finding("condition-last", markers[0].idx, markers[0].text))
    return findings


def dictionary_findings(paragraph, dictionary, glossary_words):
    """Words that the dictionary lists as not approved, and approved words in a part of speech it does not approve.
    Proper nouns, code placeholders and glossary.md words are technical names, so they are skipped."""
    findings = []
    for token in paragraph.doc:
        if not token.is_alpha or token.pos_ in ("PROPN", "NUM", "PUNCT", "X") or is_placeholder(token):
            continue
        text, lemma = token.text.lower(), token.lemma_.lower()
        if text in glossary_words or lemma in glossary_words:
            continue
        tags = DICTIONARY_TAGS.get(token.pos_, set())
        word = dictionary["forms"].get(text) or (lemma if lemma in dictionary["approved"] else None)
        approved_tags = dictionary["approved"].get(word, set()) if word else set()
        if not tags or tags & approved_tags:
            continue
        # A word that is not approved in one part of speech can still be a technical name in another ("key" as a
        # noun), so an unapproved entry counts only when its part of speech matches.
        unapproved = [entry for entry in dictionary["unapproved"].get(lemma, [])
                      if tags & set(entry["part_of_speech"].split(", "))]
        if unapproved:
            suggestions = sorted({alternative["word"] for entry in unapproved for alternative in entry["alternatives"]})
            notes = sorted({entry["note"] for entry in unapproved if entry["note"]})
            advice = ", ".join(suggestions) or "; ".join(notes) or "no alternative listed"
            findings.append(paragraph.finding(
                "unapproved-word", token.idx, token.text, f"Not an approved STE word. Use: {advice}."))
        elif approved_tags:
            findings.append(paragraph.finding(
                "wrong-part-of-speech", token.idx, token.text,
                f"\"{word}\" is approved as {', '.join(sorted(approved_tags))}, here it is used as "
                f"{', '.join(sorted(tags))}."))
    return findings


def grammar_findings(text, filename, nlp, dictionary, glossary_words):
    findings = []
    for pieces in prose_paragraphs(text):
        paragraph = Paragraph(nlp, pieces, filename)
        findings += phrasal_verb_findings(paragraph, dictionary)
        findings += passive_findings(paragraph)
        findings += compound_tense_findings(paragraph)
        findings += ing_verb_findings(paragraph)
        findings += noun_cluster_findings(paragraph)
        findings += condition_last_findings(paragraph)
        if dictionary:
            findings += dictionary_findings(paragraph, dictionary, glossary_words)
    return findings


def merge(core_findings, grammar):
    """Drop the core findings that the parser replaces, and a grammar phrasal verb that the core already reported."""
    kept = [finding for finding in core_findings if finding["rule"] not in REPLACED_CORE_RULES]
    core_phrasal = {(finding["line"], finding["match"].split()[0].lower())
                    for finding in kept if finding["rule"] == "phrasal-verb"}
    grammar = [finding for finding in grammar if not (
        finding["rule"] == "phrasal-verb" and (finding["line"], finding["match"].split()[0].lower()) in core_phrasal)]
    return sorted(kept + grammar, key=lambda finding: (finding["file"], finding["line"], finding["col"]))


def main(argv):
    sys.stdout.reconfigure(encoding="utf-8")  # a match can hold a curly quote; the Windows console default cannot
    core = load_core()
    rule_ids = core.RULE_IDS | set(GRAMMAR_RULES)

    def rule_list(value):
        rules = {rule for rule in value.split(",") if rule}
        if rules - rule_ids:
            raise argparse.ArgumentTypeError(f"unknown rule(s): {', '.join(sorted(rules - rule_ids))}")
        return rules

    parser = argparse.ArgumentParser(prog="ste-lint-grammar.py", allow_abbrev=False,
                                     description="STE linter with grammar parsing. Reads stdin when no FILE is given.")
    parser.add_argument("paths", nargs="*", metavar="FILE")
    parser.add_argument("--accurate", action="store_true", help=f"use {ACCURATE_MODEL} (slower, more accurate)")
    parser.add_argument("--json", action="store_true", help="print findings as JSON")
    parser.add_argument("--baseline", type=core._non_negative_int, default=0, metavar="N",
                        help="pass unless hard violations exceed N (default 0)")
    parser.add_argument("--disable", type=rule_list, action="append", default=[], metavar="RULES",
                        help="comma-separated rule IDs to silence; may be repeated")
    parser.add_argument("--hard-only", action="store_true",
                        help="print only the hard findings and a count of the advisory ones")
    parser.add_argument("--output", metavar="FILE", help="write the report to FILE (UTF-8) instead of the screen")
    args = parser.parse_intermixed_args(argv)

    sources = []
    for path in args.paths:
        try:
            sources.append((path, Path(path).read_text(encoding="utf-8")))
        except (OSError, UnicodeDecodeError) as error:
            parser.error(f"cannot read {path}: {error}")
    if not args.paths:
        sources.append(("<stdin>", sys.stdin.read()))

    nlp = load_model(args.accurate)
    dictionary = load_dictionary() if nlp else None
    glossary_words = load_glossary_words() if dictionary else set()

    findings, words_total = [], 0
    for filename, text in sources:
        core_findings, words = core.lint(text, filename=filename)
        words_total += words
        grammar = grammar_findings(text, filename, nlp, dictionary, glossary_words) if nlp else []
        findings += merge(core_findings, grammar)

    disabled = set().union(*args.disable)
    findings = [finding for finding in findings if finding["rule"] not in disabled]
    hard_count = sum(1 for finding in findings if finding["level"] == HARD)
    advisory_count = len(findings) - hard_count
    if args.hard_only:
        findings = [finding for finding in findings if finding["level"] == HARD]

    with open(args.output, "w", encoding="utf-8") if args.output else contextlib.nullcontext(sys.stdout) as out:
        with contextlib.redirect_stdout(out):
            core.report(findings, words_total, args.json, hard_count, args.baseline)
            if args.hard_only and not args.json:
                print(f"{advisory_count} advisory findings not shown (run without --hard-only to see them).")
    if args.output:
        print(f"{hard_count} hard, {advisory_count} advisory -> {args.output}")
    return 1 if hard_count > args.baseline else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
