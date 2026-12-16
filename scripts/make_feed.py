#!/usr/bin/env python3
"""Write feed.xml from datasets.csv.

One RSS item per dataset row. Items are ordered by date_added, newest
first. Rows that share a date stay in datasets.csv order.

The item link is the dataset card on the site, #ds-<dataset_id>.
Run from the repo root:  python3 scripts/make_feed.py
"""
import csv
import os
import re
import sys
from datetime import datetime, timezone
from email.utils import format_datetime
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV_PATH = os.path.join(ROOT, "datasets.csv")
OUT_PATH = os.path.join(ROOT, "feed.xml")
SITE = "https://ritaachour.github.io/cells-and-tanks"
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def xml_text(value):
    return escape(value or "", {'"': "&quot;", "'": "&apos;"})


def load_rows():
    with open(CSV_PATH, encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def parse_date(value, label):
    value = (value or "").strip()
    if not DATE_RE.match(value):
        sys.exit(f"{label} is missing a date_added value in YYYY-MM-DD form (got {value!r})")
    try:
        return datetime.strptime(value, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    except ValueError:
        sys.exit(f"{label} has a date_added that is not a real date ({value})")


def dataset_anchor(row, label):
    dataset_id = (row.get("dataset_id") or "").strip()
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", dataset_id):
        sys.exit(f"{label} needs a dataset_id slug (lowercase letters, numbers, hyphens)")
    return f"ds-{dataset_id}"


def build(rows):
    seen = set()
    items = []
    for index, row in enumerate(rows):
        name = (row.get("name") or "").strip()
        label = name or f"row {index + 1}"
        anchor = dataset_anchor(row, label)
        if anchor in seen:
            sys.exit(f"Duplicate dataset_id on {label}")
        seen.add(anchor)
        added = parse_date(row.get("date_added"), label)
        note = (row.get("good_for") or "").strip() or name
        items.append({
            "index": index,
            "added": added,
            "title": name or note,
            "note": note,
            "anchor": anchor,
            "guid": (row.get("data") or "").strip() or f"{SITE}/#{anchor}",
        })
    # Stable sort: newest date first, and datasets.csv order within a date.
    items.sort(key=lambda item: item["index"])
    items.sort(key=lambda item: item["added"], reverse=True)
    return items


def render(items):
    newest = items[0]["added"] if items else datetime.now(timezone.utc)
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "  <channel>",
        "    <title>Cells and tanks: recently added datasets</title>",
        f"    <link>{SITE}/</link>",
        "    <description>Public datasets added to the cells and tanks list, newest first.</description>",
        "    <language>en</language>",
        f"    <lastBuildDate>{format_datetime(newest)}</lastBuildDate>",
        f'    <atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/>',
    ]
    for item in items:
        link = f"{SITE}/#{xml_text(item['anchor'])}"
        lines.extend([
            "    <item>",
            f"      <title>{xml_text(item['title'])}</title>",
            f"      <link>{link}</link>",
            f"      <guid isPermaLink=\"false\">{xml_text(item['guid'])}</guid>",
            f"      <pubDate>{format_datetime(item['added'])}</pubDate>",
            f"      <description>{xml_text(item['note'])}</description>",
            "    </item>",
        ])
    lines.extend(["  </channel>", "</rss>", ""])
    return "\n".join(lines)


def main():
    rows = load_rows()
    if not rows:
        sys.exit("datasets.csv has no rows")
    items = build(rows)
    text = render(items)
    with open(OUT_PATH, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(text)
    print(f"Wrote {OUT_PATH} with {len(items)} items")


if __name__ == "__main__":
    main()
