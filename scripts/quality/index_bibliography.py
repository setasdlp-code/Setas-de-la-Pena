"""Offline discovery, never verification. Run from any cwd with --check to detect drift."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
import re
import subprocess

import yaml

ROOT = Path(__file__).resolve().parents[2]
KB = ROOT / "knowledge_base"
OUTPUT = ROOT / "docs/prelaunch/bibliography.json"
APP = ROOT / "field-os-simulador/setas-os"
ID = r"(?:paper|book|guide)_\d{3}"
DOI = re.compile(r"10\.\d{4,9}/[-._;()/:a-z0-9]+", re.I)
YEAR = re.compile(r"(?:19|20)\d\d")


def record(at, key=None, authors=None, year=None, title=None, doi=None, url=None):
    found = DOI.search(str(doi or url or ""))
    row = dict(at=at, id=key, authors=authors, year=str(year) if year else None,
               title=title, doi=found[0].lower().rstrip(".,;") if found else None, url=url)
    missing = [k for k in ("authors", "title", "year") if not row[k]]
    if year and not YEAR.fullmatch(str(year)):
        missing.append("exactYear")
    if not (row["url"] or row["doi"]):
        missing.append("doiOrUrl")
    row["gaps"] = missing
    return {k: v for k, v in row.items() if v}


def records(kb):
    research = kb / "09_research"
    for path in sorted(research.glob("source_manifest*.yaml")):
        data = yaml.safe_load(path.read_text(encoding="utf8"))
        for group in ("records", "verified_or_context_sources", "submitted_artifact"):
            values = data.get(group, [])
            for i, r in enumerate(values if isinstance(values, list) else [values]):
                yield record(f"{path.relative_to(kb)}#{group}/{i}", r["source_id"],
                             r.get("authors") or r.get("author"), r.get("year"),
                             r.get("title"), r.get("doi"), r.get("url"))

    db = research / "literature_database.md"
    text = db.read_text(encoding="utf8").replace(r"\`", "`")
    for match in re.finditer(r"^### (" + ID + r")\s+```\n([\s\S]*?)\n```", text, re.M):
        body = re.sub(r"\n[ \t]+", " ", match[2])
        r = dict(re.findall(r"^(\w+):[ \t]*(.+)$", body, re.M))
        line = text.count("\n", 0, match.start()) + 1
        yield record(f"{db.relative_to(kb)}:{line}", match[1], r.get("authors") or r.get("author"),
                     r.get("year"), r.get("title"), r.get("doi"), r.get("url"))

    index = research / "literature_index.md"
    for n, line in enumerate(index.read_text(encoding="utf8").splitlines(), 1):
        if re.match(r"^\| (" + ID + r") \|", line):
            key, authors, year, short = [v.strip() for v in line.split("|")[1:5]]
            yield record(f"{index.relative_to(kb)}:{n}", key, authors, year, short)

    bibliography = kb / "references/bibliography.md"
    for n, line in enumerate(bibliography.read_text(encoding="utf8").splitlines(), 1):
        entry = re.match(r"^(.*?) \(((?:ca\. )?\d{4}|n\.d\.)\)\. (.+)", line.removeprefix("- "))
        if entry:
            key = re.search(r"\[(" + ID + r")\b", line)
            url = re.search(r"https?://\S+", line)
            title = re.split(r"\. (?:\*|https?://|\[)| \[", entry[3])[0].strip("*.")
            if entry[3].startswith("*") and entry[3].count("*") == 2:
                title = entry[3].split("*")[1]
            yield record(f"{bibliography.relative_to(kb)}:{n}", key[1] if key else None,
                         entry[1], entry[2], title, line, url[0].rstrip(".") if url else None)


def groups(rows):
    by_key = defaultdict(list)
    for row in rows:
        for key in ("id", "doi"):
            if key in row:
                by_key[(key, row[key])].append(row)
        title = re.sub(r"\W", "", row.get("title", "").casefold())
        if len(title) > 30:
            by_key[("title", title)].append(row)
    for (key, value), members in sorted(by_key.items()):
        if len(members) < 2:
            continue
        conflicts = [k for k in ("year", "doi")
                     if len({r[k] for r in members if k in r and
                             (k != "year" or YEAR.fullmatch(r[k]))}) > 1]
        if key == "title" and len({str(r.get("authors")) for r in members if
                                  r["at"].startswith("references/")}) > 1:
            conflicts.append("authorVariants")
        yield dict(by=key, value=value, occurrences=[r["at"] for r in members], review=conflicts)


def locations(source):
    """Exact locators only. Never join on ingredient name, bare number or author."""
    url = source.get("url", "").rstrip("/")
    if not url:
        return []
    patterns = [re.escape(url) + r"(?=$|[\s/>)\]]|\.(?:\s|$))"]
    if doi := DOI.search(url):
        patterns.append(re.escape(doi[0]) + r"(?![\w-])")
    if feed := re.search(r"feedipedia\.org/node/(\d+)$", url):
        patterns.append(r"Feedipedia.*\bficha\s+" + feed[1] + r"\b")
    if pmc := re.search(r"/(PMC\d+)$", url):
        patterns.append(r"\b" + pmc[1] + r"\b")
    return [re.compile(p, re.I) for p in patterns]


def build(kb, ingredients):
    rows = list(records(kb))
    references = list(groups(rows))
    markers = re.compile(r"\b(?:" + ID + r"|ARK-\d+|ISBN|PMC\d+|PMID|https?://|10\.\d{4,9}/)", re.I)
    paths = sorted(p for d in ("01_species", "02_substrates", "03_spawn", "09_research", "references")
                   for p in (kb / d).rglob("*.md"))
    lines, unmarked = [], []
    for p in paths:
        text = p.read_text(encoding="utf8")
        if not markers.search(text):
            unmarked.append(str(p.relative_to(kb)))
        lines.extend((f"{p.relative_to(kb)}:{i}", line) for i, line in enumerate(text.splitlines(), 1)
                     if re.search(r"https?://|10\.\d{4,9}/|Feedipedia|PMC\d+", line, re.I))
    sources, fields, linked, gaps = {}, [], [], {}
    for ingredient in ingredients:
        item = ingredient["id"]
        provenance = ingredient.get("provenance", {})
        for key, source in provenance.get("sources", {}).items():
            patterns = locations(source)
            hits = [at for at, line in lines if any(p.search(line) for p in patterns)] if patterns else []
            sources[f"{item}/{key}"] = dict(label=source.get("label"), url=source.get("url"), matches=hits)
        for field in ("cost", "cn", "n", "c"):
            claims = [c for c in provenance.get("claims", []) if field in c["fields"]]
            if not claims:
                gaps.setdefault(item, []).append(field)
                continue
            ids = sorted({f"{item}/{k}" for c in claims for k in c["sourceIds"]})
            fields.append(dict(item=item, field=field, sources=ids, methods=[c.get("method") for c in claims]))
            if any(sources.get(key, {}).get("matches") for key in ids):
                linked.append(f"{item}/{field}")
    return dict(schema="setas.bibliography.v1", status="discovery_only",
                scope="knowledge_base (líneas desde 1, índices YAML desde 0). Sin cotejo primario.",
                records=rows, repeatedKeys=references, scannedMarkdown=len(paths),
                withoutDetectedMarker=unmarked, catalogSources=sources, catalogFields=fields,
                fieldsWithLocatorMatch=linked, withoutStructuredClaim=gaps)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = subprocess.check_output(["node", "-e",
        'console.log(JSON.stringify(require("./substrate-catalog.js").INGS))'], cwd=APP)
    result = build(KB, json.loads(data))
    content = json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_text(encoding="utf8") != content:
            raise SystemExit("Índice desactualizado. Ejecute python3 scripts/quality/index_bibliography.py")
    else:
        OUTPUT.write_text(content, encoding="utf8")
    print({k: len(v) for k, v in result.items() if isinstance(v, (list, dict))})


if __name__ == "__main__":
    main()
