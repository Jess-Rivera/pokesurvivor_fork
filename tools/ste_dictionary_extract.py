#!/usr/bin/env python3
"""One-time extract of the ASD-STE100 Issue 9 dictionary (Part 2) into a JSON file for tools/ste-lint-grammar.py.

The PDF and the JSON both live in the gitignored .ste/ folder. ASD permits no reproduction of the dictionary, so the
JSON is a private working copy: never commit it, never paste it into a tracked file. This script holds no dictionary
content, only the page layout it reads.

Usage:
    python tools/ste_dictionary_extract.py [PDF] [OUTPUT]
    defaults: .ste/ASD-STE100_ISSUE9.pdf and .ste/ste-dictionary.json

Needs pdfplumber (pip install pdfplumber).

Output shape:
    {"source": ..., "approved": [entry...], "unapproved": [entry...]}
    approved entry:   {"word", "part_of_speech", "forms", "meaning"}
    unapproved entry: {"word", "part_of_speech", "alternatives": [{"word", "part_of_speech"}], "note"}
A word can have several entries (one per part of speech or meaning).
"""
import json
import re
import sys
from pathlib import Path

import pdfplumber

DEFAULT_PDF = Path(".ste/ASD-STE100_ISSUE9.pdf")
DEFAULT_OUTPUT = Path(".ste/ste-dictionary.json")
SOURCE_NAME = "ASD-STE100 Issue 9 (2025-01-15), Part 2 Dictionary"

# Entry pages are numbered "Page 2-1-<letter><n>". The introduction (2-0-...) has example tables, so it is skipped.
# The column header words give the column edges on each page.
ENTRY_PAGE_NUMBER = re.compile(r"Page 2-1-[A-Z]\d+")
ALTERNATIVES_HEADER = "ALTERNATIVES"
EXAMPLE_HEADER = "STE"
FOOTER_MARK = "Dictionary"
# Words whose tops differ by less than this many points sit on one line.
LINE_TOLERANCE = 3
# Column 2 text can start a little above its headword's top.
ROW_TOLERANCE = 4

# The part-of-speech tags that column 1 uses. Column 2 also names technical nouns (TN) and technical verbs (TV).
PART_OF_SPEECH_TAG = re.compile(r"\((n|v|adj|adv|prep|conj|pron|art|prefix)\)")
TAG_ONLY_LINE = re.compile(r"\s*" + PART_OF_SPEECH_TAG.pattern + r"\s*")
ALTERNATIVE_WORD = re.compile(r"([A-Z][A-Z'\- ]*?[A-Z]|[A-Z])\s*\(([a-z]+|TN|TV)\)")
# Column 1 text that is not a word form: sense numbers ("1.") and notes ("No other verb forms.").
SENSE_NUMBER = re.compile(r"\b\d+\.")
NO_OTHER_FORMS_NOTE = re.compile(r"No other\b.*$")


def page_columns(words):
    """Return (column 2 left edge, column 3 left edge, body top, footer top) for one dictionary page."""
    alternatives = next(word for word in words if word["text"] == ALTERNATIVES_HEADER)
    example = next(
        word for word in words
        if word["text"] == EXAMPLE_HEADER and abs(word["top"] - alternatives["top"]) < LINE_TOLERANCE
    )
    footer_top = max(word["top"] for word in words if word["text"] == FOOTER_MARK)
    return alternatives["x0"], example["x0"], alternatives["bottom"], footer_top - LINE_TOLERANCE


def group_lines(words):
    """Group words into lines by their top, in reading order. Each line is (top, text)."""
    lines = []
    for word in sorted(words, key=lambda item: (item["top"], item["x0"])):
        if lines and word["top"] - lines[-1]["top"] < LINE_TOLERANCE:
            lines[-1]["words"].append(word["text"])
        else:
            lines.append({"top": word["top"], "words": [word["text"]]})
    return [(line["top"], " ".join(line["words"])) for line in lines]


def join_wrapped_lines(lines):
    """Join a column 1 line to the next one when a word or a parenthesis wraps: "UNSATISFAC-" then "TORY (adj)",
    or "process (in the" then "process of ) (prep)"."""
    joined = []
    for top, text in lines:
        if joined and (re.search(r"[A-Za-z]-$", joined[-1][1]) or joined[-1][1].count("(") > joined[-1][1].count(")")):
            # A line-end hyphen splits one word, so it goes. A wrapped parenthesis joins with a space.
            previous = joined[-1][1]
            merged = previous[:-1] + text if previous.endswith("-") else previous + " " + text
            joined[-1] = (joined[-1][0], merged)
        else:
            joined.append((top, text))
    return joined


def starts_row(line_text, next_line_text):
    """A column 1 line starts a new word when it has a part-of-speech tag, or when the next line holds only the tag
    (a headword that wraps, such as "BECAUSE OF" then "(prep)"). Form lists, sense numbers and notes continue a row."""
    if line_text.startswith("("):
        return False
    if PART_OF_SPEECH_TAG.search(line_text):
        return True
    return next_line_text is not None and bool(TAG_ONLY_LINE.fullmatch(next_line_text))


def collect_rows(pdf):
    """Walk the dictionary pages and return rows of {"headword": text, "explanation": text}."""
    rows = []
    for page in pdf.pages:
        page_text = page.extract_text() or ""
        if not ENTRY_PAGE_NUMBER.search(page_text):
            continue
        words = page.extract_words()
        column_two, column_three, body_top, footer_top = page_columns(words)
        body = [word for word in words if body_top < word["top"] < footer_top]
        headword_lines = join_wrapped_lines(group_lines([word for word in body if word["x0"] < column_two]))
        explanation_words = [word for word in body if column_two <= word["x0"] < column_three]

        row_tops = []
        for line_index, (top, text) in enumerate(headword_lines):
            next_text = headword_lines[line_index + 1][1] if line_index + 1 < len(headword_lines) else None
            if rows and not starts_row(text, next_text):
                rows[-1]["headword"] += " " + text
                continue
            rows.append({"headword": text, "explanation": ""})
            row_tops.append((top, len(rows) - 1))

        # Column 2 text above the first new row on a page continues the last row of the page before.
        for top, text in group_lines(explanation_words):
            owner = len(rows) - len(row_tops) - 1
            for row_top, row_index in row_tops:
                if row_top <= top + ROW_TOLERANCE:
                    owner = row_index
            if owner >= 0:
                rows[owner]["explanation"] = (rows[owner]["explanation"] + " " + text).strip()
    return rows


def parse_row(row):
    """Turn one row into ("approved" or "unapproved", entry). Approved headwords are all uppercase."""
    headword_text = NO_OTHER_FORMS_NOTE.sub("", SENSE_NUMBER.sub("", row["headword"]))
    tags = PART_OF_SPEECH_TAG.findall(headword_text)
    word = PART_OF_SPEECH_TAG.split(headword_text, maxsplit=1)[0].strip()
    after_tag = PART_OF_SPEECH_TAG.split(headword_text, maxsplit=1)[-1]
    # Irregular forms sit in parentheses: "(also ARE, WERE)", "(BETTER, BEST)".
    after_tag = re.sub(r"[()]|\balso\b", "", after_tag)
    # Approved forms are printed in uppercase. Lowercase text here is spill from the meaning column.
    forms = [form.strip() for form in after_tag.split(",") if form.strip() and form.strip().upper() == form.strip()]
    part_of_speech = ", ".join(tags)
    explanation = row["explanation"]

    if word.upper() == word:
        return "approved", {
            "word": word.lower(),
            "part_of_speech": part_of_speech,
            "forms": sorted({word.lower(), *(form.lower() for form in forms)}),
            "meaning": explanation,
        }
    alternatives = [
        {"word": match.group(1).strip().lower(), "part_of_speech": match.group(2)}
        for match in ALTERNATIVE_WORD.finditer(explanation)
    ]
    note = ALTERNATIVE_WORD.sub("", explanation).strip(" ,.")
    return "unapproved", {"word": word, "part_of_speech": part_of_speech, "alternatives": alternatives, "note": note}


def main(argv):
    pdf_path = Path(argv[1]) if len(argv) > 1 else DEFAULT_PDF
    output_path = Path(argv[2]) if len(argv) > 2 else DEFAULT_OUTPUT
    with pdfplumber.open(pdf_path) as pdf:
        rows = collect_rows(pdf)

    dictionary = {"source": SOURCE_NAME, "approved": [], "unapproved": []}
    no_tag = []
    for row in rows:
        if not PART_OF_SPEECH_TAG.search(row["headword"]):
            no_tag.append(row["headword"])
            continue
        kind, entry = parse_row(row)
        dictionary[kind].append(entry)

    output_path.write_text(json.dumps(dictionary, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"{len(dictionary['approved'])} approved, {len(dictionary['unapproved'])} unapproved -> {output_path}")
    if no_tag:
        print(f"{len(no_tag)} rows without a part-of-speech tag (skipped):")
        for headword in no_tag[:20]:
            print("  " + headword)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
