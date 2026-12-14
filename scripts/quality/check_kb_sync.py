#!/usr/bin/env python3
"""Reports divergence between knowledge_base/ values and the values Setas OS actually uses.

REPORTS ONLY. This script never edits knowledge_base/ or app data files — see
knowledge_base/AGENTS.md, which requires explicit human authorization for any
canonical edit. Its job is to surface candidate divergences for a human to
triage, not to resolve them.

Three finding categories (per sync point):
  - value_mismatch              : both sides define the parameter, values disagree
  - present_in_kb_absent_in_app : knowledge_base documents it, the app has no value
  - present_in_app_absent_from_kb: the app hard-codes it, knowledge_base has no source

Each value_mismatch is further tagged "real" or "representation". A
"representation" tag means the numbers most likely encode the same underlying
fact in a different shape (a single point drawn from a documented range, a
range built from several documented sub-rows) rather than a genuine
disagreement — still reported, but lower severity for triage.

scripts/quality/run.sh runs it with --fail-on-mismatch, which exits 1 only on
"real" value mismatches; representation-only, KB-only and app-only findings stay
informational (extraction-factors.json still has no knowledge_base source).
"""

from __future__ import annotations

import ast
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

ROOT = Path(__file__).resolve().parents[2]
KB = ROOT / "knowledge_base"
SETAS_OS = ROOT / "field-os-simulador/setas-os"
SHELL_HTML = SETAS_OS / "Setas OS v5.dc.html"
EXTRACTION_FACTORS = SETAS_OS / "extraction-factors.json"

# ---------------------------------------------------------------------------
# Number / range parsing
# ---------------------------------------------------------------------------

# Order matters: thousands-comma group (1,000) before decimal-comma (11,5)
# before plain decimal/integer. Spanish source text mixes both comma usages.
NUM = r"\d{1,3}(?:,\d{3})+|\d+,\d{1,2}(?!\d)|\d+(?:\.\d+)?"
RANGE_RE = re.compile(rf"({NUM})\s*[–—-]\s*({NUM})")
BOUND_RE = re.compile(rf"([<>≥≤~])\s*({NUM})")
SINGLE_RE = re.compile(NUM)

# Digits inside an identifier are not measurements: `paper_022`, `DEC-013`,
# `ADR-0007`, `H2O`. Without this guard the checker reports a citation key as
# a documented KB value — fabricating a number for a parameter the KB may have
# deliberately declined to state, which is worse than reporting nothing.
IDENTIFIER_LEAD_RE = re.compile(r"(?:[A-Za-z_]|[A-Za-z]-)$")


def in_identifier(text: str, start: int) -> bool:
    return bool(IDENTIFIER_LEAD_RE.search(text[:start]))


def parse_number(token: str) -> float:
    if re.fullmatch(r"\d{1,3}(?:,\d{3})+", token):
        token = token.replace(",", "")
    elif "," in token:
        token = token.replace(",", ".")
    return float(token)


@dataclass
class Candidate:
    lo: float
    hi: float
    kind: str  # "range" | "bound_lt" | "bound_gt" | "approx" | "single"
    raw: str


# Varios documentos de 09_research escriben los números en LaTeX:
# `$85\text{–}90\text{ °C}$`. El guion del rango queda envuelto en \text{}, así
# que RANGE_RE no lo ve y 85–90 se lee como dos valores sueltos — suficiente
# para reportar 88 °C como divergencia cuando está dentro del rango
# documentado. Desenvolver \text{} y soltar los $ antes de extraer.
LATEX_TEXT_RE = re.compile(r"\\text\{([^}]*)\}")


def strip_latex(text: str) -> str:
    return LATEX_TEXT_RE.sub(r"\1", text).replace("$", "")


def extract_candidates(text: str) -> list[Candidate]:
    text = strip_latex(text)
    """Extract every plausible numeric range/bound reading from a text cell.

    KB prose often states a headline figure alongside a parenthetical
    alternate ("27–32°C óptimo (rango 20–34°C)"); both are kept as
    candidates so a value_mismatch is only raised when NONE of the
    documented readings match what the app uses.
    """
    candidates: list[Candidate] = []
    consumed = [False] * len(text)

    def mark(m: re.Match) -> None:
        for i in range(m.start(), m.end()):
            consumed[i] = True

    for m in RANGE_RE.finditer(text):
        if in_identifier(text, m.start()):
            continue
        lo, hi = parse_number(m.group(1)), parse_number(m.group(2))
        candidates.append(Candidate(min(lo, hi), max(lo, hi), "range", m.group(0)))
        mark(m)

    for m in BOUND_RE.finditer(text):
        if any(consumed[m.start() : m.end()]):
            continue
        val = parse_number(m.group(2))
        sym = m.group(1)
        kind = "bound_lt" if sym in "<≤" else "bound_gt" if sym in ">≥" else "approx"
        candidates.append(Candidate(val, val, kind, m.group(0)))
        mark(m)

    for m in SINGLE_RE.finditer(text):
        if any(consumed[m.start() : m.end()]) or in_identifier(text, m.start()):
            continue
        val = parse_number(m.group(0))
        candidates.append(Candidate(val, val, "single", m.group(0)))
        mark(m)

    return candidates


# ---------------------------------------------------------------------------
# knowledge_base markdown extraction
# ---------------------------------------------------------------------------

HEADING_RE = re.compile(r"^#{1,6}\s+(.*)$", re.MULTILINE)
# Label = first cell, value = second cell. Tables with extra columns (e.g.
# djamor's "Variable | Evidencia disponible | Estado") used to be invisible:
# the old pattern required the row to end after the second cell, so those
# points fell to "(no source found)" although the KB documents the value.
ROW_RE = re.compile(r"^\|\s*([^|\n]+?)\s*\|\s*([^|\n]+?)\s*\|[^\n]*$", re.MULTILINE)


def section_blocks(text: str, title_pattern: str) -> str:
    """Concatenate the body of every heading whose title matches title_pattern."""
    heads = list(HEADING_RE.finditer(text))
    blocks = []
    for i, m in enumerate(heads):
        if re.search(title_pattern, m.group(1), re.IGNORECASE):
            start = m.end()
            end = heads[i + 1].start() if i + 1 < len(heads) else len(text)
            blocks.append(text[start:end])
    return "\n".join(blocks)


# A KB file may state, in prose, that it deliberately does NOT fix a value
# (masters_mix: "no existe todavía una meta de BE del proyecto";
# lentinula CO₂: "los valores genéricos no se promueven aquí a estándar
# operacional"). Those sentences mention the parameter, so the prose fallback
# below matches them and then scrapes an unrelated digit out of the same
# sentence — a composition ratio, a citation key — and reports it as the
# documented value. Treating a refusal as a reading is the worst outcome
# available here: it manufactures canonical authority for a number nobody
# ever wrote down. When a line declines, the point yields no KB candidate and
# is reported as present_in_app_absent_from_kb, which is what it actually is.
DECLINES_VALUE_RE = re.compile(
    r"no existe.{0,40}\bmeta\b"
    r"|no se promueven"
    r"|no la receta aprobada"
    r"|no.{0,20}est[áa]ndar operacional"
    r"|sin (?:meta|valor|umbral) (?:de(?:finid[oa])?|del proyecto)",
    re.IGNORECASE,
)


def row_values(block: str, label_pattern: str) -> list[str]:
    """Return the value cells of every table row whose label matches label_pattern.

    Falls back to prose/bullet lines containing label_pattern when the
    section has no markdown table (e.g. narrative "Research Consensus"
    paragraphs, or a plain bullet list of best practices).
    """
    values = []
    for m in ROW_RE.finditer(block):
        label = m.group(1).strip()
        if re.fullmatch(r"-+", label):
            continue
        if re.search(label_pattern, label, re.IGNORECASE):
            values.append(m.group(2))
    if values:
        return values
    for line in block.splitlines():
        stripped = line.strip().lstrip("-*").strip()
        if not stripped or stripped.startswith("|"):
            continue
        if DECLINES_VALUE_RE.search(stripped):
            continue
        if re.search(label_pattern, stripped, re.IGNORECASE):
            values.append(stripped)
    return values


def kb_candidates_for(
    kb_file: Path, section_pattern: str, row_pattern: str
) -> tuple[list[Candidate], Candidate | None]:
    """Return (per-row candidates, combined multi-row candidate or None).

    The combined candidate handles cases like Ganoderma's HR, which is
    documented as three separate stage rows (inducción / formación /
    estadio final) but used by the app as a single aggregate range.
    """
    text = kb_file.read_text(encoding="utf-8")
    block = section_blocks(text, section_pattern)
    values = row_values(block, row_pattern)
    all_candidates: list[Candidate] = []
    for value_text in values:
        all_candidates.extend(extract_candidates(value_text))
    combined = None
    if len(values) > 1 and all_candidates:
        combined = Candidate(
            min(c.lo for c in all_candidates),
            max(c.hi for c in all_candidates),
            "combined",
            " ; ".join(values),
        )
    return all_candidates, combined


# ---------------------------------------------------------------------------
# App-side JS object-literal extraction (Setas OS v5.dc.html)
# ---------------------------------------------------------------------------


def extract_js_object(text: str, const_name: str) -> object:
    """Pull `const NAME = { ... };` or `const NAME = [ ... ];` out of the HTML
    shell and parse it as a Python literal.

    The object literals here (KB_SPP, KB_SUB, KPI, SPECIES) use bare
    identifier keys and JS true/false — close enough to a Python literal
    that quoting keys and swapping booleans lets ast.literal_eval do the
    real parsing, instead of hand-rolling a JSON5 parser.
    """
    marker = f"const {const_name} ="
    start = text.index(marker) + len(marker)
    while text[start] in " \t\n":
        start += 1
    open_ch = text[start]
    close_ch = {"{": "}", "[": "]"}[open_ch]
    depth = 0
    in_str: str | None = None
    i = start
    while i < len(text):
        ch = text[i]
        if in_str:
            if ch == "\\":
                i += 2
                continue
            if ch == in_str:
                in_str = None
        elif ch in "'\"":
            in_str = ch
        elif ch == open_ch:
            depth += 1
        elif ch == close_ch:
            depth -= 1
            if depth == 0:
                i += 1
                break
        i += 1
    raw = text[start:i]
    quoted = re.sub(r"(?<=[{,\s])([A-Za-z_][A-Za-z0-9_]*)\s*:", r'"\1":', raw)
    quoted = re.sub(r"\btrue\b", "True", quoted)
    quoted = re.sub(r"\bfalse\b", "False", quoted)
    return ast.literal_eval(quoted)


def load_spp_catalog() -> dict:
    """SPP de substrate-catalog.js (el catálogo que lee analyze()), como dict.

    Se evalúa con node en vez de parsear el literal: las `notes` llevan texto
    con ':' y comillas que el parser por regex de arriba corrompería. Si node
    no está disponible devuelve {} y los puntos de catálogo se omiten.
    """
    import subprocess

    try:
        out = subprocess.run(
            ["node", "-e",
             "process.stdout.write(JSON.stringify(require('./substrate-catalog.js').SPP))"],
            cwd=SETAS_OS, capture_output=True, text=True, timeout=30, check=True,
        ).stdout
        return json.loads(out)
    except (OSError, subprocess.SubprocessError, ValueError):
        return {}


def load_app_data() -> dict:
    text = SHELL_HTML.read_text(encoding="utf-8")
    return {
        "SPP_CATALOG": load_spp_catalog(),
        "SPECIES": extract_js_object(text, "SPECIES"),
        "KB_SPP": extract_js_object(text, "KB_SPP"),
        "KB_SUB": extract_js_object(text, "KB_SUB"),
        "KPI": extract_js_object(text, "KPI"),
        # extraction-factors.json entra al mismo dict para que sus parámetros
        # documentados pasen por evaluate_sync_point como todo lo demás, en vez
        # de por una rama aparte con su propia lógica de comparación.
        "EXTRACTION": json.loads(EXTRACTION_FACTORS.read_text(encoding="utf-8"))
        if EXTRACTION_FACTORS.exists()
        else {},
    }


# ---------------------------------------------------------------------------
# Comparison
# ---------------------------------------------------------------------------

TOLERANCE = {
    "°C": (1.0, 0.0),
    "%": (2.0, 0.0),
    "ppm": (50.0, 0.05),
    "C:N": (2.0, 0.0),
    "g": (2.0, 0.05),
}
DEFAULT_TOLERANCE = (0.5, 0.05)


def tolerance_for(unit: str, scale: float) -> float:
    abs_tol, rel_tol = TOLERANCE.get(unit, DEFAULT_TOLERANCE)
    return max(abs_tol, rel_tol * max(abs(scale), 1.0))


@dataclass
class Finding:
    category: str  # value_mismatch | present_in_kb_absent_in_app | present_in_app_absent_from_kb
    severity: str  # real | representation | info
    entity: str
    parameter: str
    unit: str
    kb_value: str
    kb_source: str
    app_value: str
    app_source: str
    note: str = ""


@dataclass
class SyncPoint:
    entity: str
    parameter: str
    unit: str
    kb_file: Path
    kb_section_pattern: str
    kb_row_pattern: str
    app_source: str
    app_getter: Callable[[dict], object]  # -> float | tuple[float, float] | None


def app_range(value) -> tuple[float, float]:
    if isinstance(value, (list, tuple)):
        return float(min(value)), float(max(value))
    return float(value), float(value)


def evaluate_sync_point(point: SyncPoint, app_data: dict, findings: list[Finding]) -> None:
    kb_rel = point.kb_file.relative_to(ROOT).as_posix()
    try:
        app_value = point.app_getter(app_data)
    except (KeyError, IndexError):
        app_value = None

    candidates, combined = kb_candidates_for(
        point.kb_file, point.kb_section_pattern, point.kb_row_pattern
    )

    if not candidates:
        if app_value is not None:
            findings.append(
                Finding(
                    category="present_in_app_absent_from_kb",
                    severity="info",
                    entity=point.entity,
                    parameter=point.parameter,
                    unit=point.unit,
                    kb_value="(no source found)",
                    kb_source=kb_rel,
                    app_value=str(app_value),
                    app_source=point.app_source,
                    note="No matching table row found under the expected KB section/label.",
                )
            )
        return

    if app_value is None:
        findings.append(
            Finding(
                category="present_in_kb_absent_in_app",
                severity="info",
                entity=point.entity,
                parameter=point.parameter,
                unit=point.unit,
                kb_value="; ".join(c.raw for c in candidates),
                kb_source=kb_rel,
                app_value="(absent)",
                app_source=point.app_source,
                note="App does not define a value for this parameter.",
            )
        )
        return

    alo, ahi = app_range(app_value)
    tol_lo = tolerance_for(point.unit, alo)
    tol_hi = tolerance_for(point.unit, ahi)

    pool = list(candidates)
    if combined is not None:
        pool.append(combined)

    for c in pool:
        if abs(c.lo - alo) <= tol_lo and abs(c.hi - ahi) <= tol_hi:
            return  # in sync, no finding

    is_app_point = alo == ahi
    for c in pool:
        is_kb_point = c.lo == c.hi
        if is_app_point and not is_kb_point:
            if c.lo - tol_lo <= alo <= c.hi + tol_hi:
                findings.append(
                    _mismatch(
                        point, kb_rel, c, app_value, "representation",
                        "App uses a single point that falls inside the KB-documented range.",
                    )
                )
                return
        if is_kb_point and not is_app_point:
            if alo - tol_lo <= c.lo <= ahi + tol_hi:
                findings.append(
                    _mismatch(
                        point, kb_rel, c, app_value, "representation",
                        "KB documents a single point that falls inside the app's range.",
                    )
                )
                return

    closest = min(pool, key=lambda c: abs(c.lo - alo) + abs(c.hi - ahi))
    findings.append(_mismatch(point, kb_rel, closest, app_value, "real", ""))


def _mismatch(
    point: SyncPoint, kb_rel: str, candidate: Candidate, app_value, severity: str, note: str
) -> Finding:
    return Finding(
        category="value_mismatch",
        severity=severity,
        entity=point.entity,
        parameter=point.parameter,
        unit=point.unit,
        kb_value=candidate.raw,
        kb_source=kb_rel,
        app_value=str(app_value),
        app_source=point.app_source,
        note=note,
    )


# ---------------------------------------------------------------------------
# Sync point catalog
#
# Hand-curated on purpose (mirrors check_repository.py's style of explicit,
# named checks) rather than a generic NLP matcher: species/substrate docs
# use inconsistent phrasing between files, so a fuzzy auto-matcher would
# produce more false positives than a short, reviewable list of known
# comparison points. Extend this list as new KB<->app value pairs emerge.
# ---------------------------------------------------------------------------


def species_point(key: str, label: str, unit: str, kb_file: str, section: str, row: str, app_key: str) -> SyncPoint:
    return SyncPoint(
        entity=key,
        parameter=label,
        unit=unit,
        kb_file=KB / "01_species" / kb_file,
        kb_section_pattern=section,
        kb_row_pattern=row,
        app_source=f"KB_SPP.{key}.{app_key}",
        app_getter=lambda d, k=key, a=app_key: d["KB_SPP"][k][a],
    )


SPECIES_SYNC_POINTS: list[SyncPoint] = [
    # Pleurotus djamor
    species_point("pleurotus_djamor", "Fructificación temperatura", "°C", "pleurotus_djamor.md",
                  r"Fructificaci", r"^Temperatura$", "fruitT"),
    species_point("pleurotus_djamor", "Incubación temperatura", "°C", "pleurotus_djamor.md",
                  r"Incubaci", r"^Temperatura$", "incT"),
    species_point("pleurotus_djamor", "Fructificación HR", "%", "pleurotus_djamor.md",
                  r"Fructificaci", r"^HR$", "hr"),
    species_point("pleurotus_djamor", "Fructificación CO2", "ppm", "pleurotus_djamor.md",
                  r"Fructificaci", r"CO[₂2]", "co2"),
    # Pleurotus ostreatus
    species_point("pleurotus_ostreatus", "Fructificación temperatura", "°C", "pleurotus_ostreatus.md",
                  r"Fructificaci", r"^Temperatura$", "fruitT"),
    # La fila de incubación de ostreatus ya no se llama "Temperatura" a secas: se
    # desdobló en aire (consigna) y núcleo (vigilancia) el 2026-10-03, porque
    # confundir las dos es lo que empujaba el setpoint de aire hacia arriba. El
    # patrón sigue a la etiqueta nueva; si volviera a "^Temperatura$" el punto
    # caería a "(no source found)" y la comparación se perdería en silencio.
    species_point("pleurotus_ostreatus", "Incubación temperatura de aire", "°C", "pleurotus_ostreatus.md",
                  r"Incubaci", r"^Temperatura \*\*aire\*\*", "incT"),
    # El techo de núcleo (28 °C) existe en el KB y la app NO lo tiene: no hay
    # consigna ni alarma de núcleo en KB_SPP. El getter usa .get() a propósito
    # para que el hueco se reporte como present_in_kb_absent_in_app en vez de
    # romper el checker, y para que el día que se cablee el punto lo levante
    # solo. La métrica de telemetría `substrate_temperature_c` ya existe
    # (telemetry-contract.js); lo que falta es el umbral por especie.
    SyncPoint(
        entity="pleurotus_ostreatus",
        parameter="Incubación techo de núcleo",
        unit="°C",
        kb_file=KB / "01_species" / "pleurotus_ostreatus.md",
        kb_section_pattern=r"Incubaci",
        kb_row_pattern=r"^Temperatura \*\*n[úu]cleo\*\*",
        app_source="KB_SPP.pleurotus_ostreatus.incCoreMaxT",
        app_getter=lambda d: d["KB_SPP"]["pleurotus_ostreatus"].get("incCoreMaxT"),
    ),
    species_point("pleurotus_ostreatus", "Fructificación HR", "%", "pleurotus_ostreatus.md",
                  r"Fructificaci", r"^HR$", "hr"),
    species_point("pleurotus_ostreatus", "Fructificación CO2", "ppm", "pleurotus_ostreatus.md",
                  r"Fructificaci", r"CO[₂2]", "co2"),
    # Hericium erinaceus
    species_point("hericium_erinaceus", "Fructificación temperatura", "°C", "hericium_erinaceus.md",
                  r"Fructificaci", r"^Temperatura$", "fruitT"),
    species_point("hericium_erinaceus", "Incubación temperatura", "°C", "hericium_erinaceus.md",
                  r"Incubaci", r"^Temperatura$", "incT"),
    species_point("hericium_erinaceus", "Fructificación HR", "%", "hericium_erinaceus.md",
                  r"Fructificaci", r"^HR$", "hr"),
    species_point("hericium_erinaceus", "Fructificación CO2", "ppm", "hericium_erinaceus.md",
                  r"Fructificaci", r"CO[₂2]", "co2"),
    # Lentinula edodes
    species_point("lentinula_edodes", "Fructificación temperatura", "°C", "lentinula_edodes.md",
                  r"Fructificaci", r"^Temperatura$", "fruitT"),
    species_point("lentinula_edodes", "Incubación temperatura", "°C", "lentinula_edodes.md",
                  r"Incubaci", r"^Temperatura$", "incT"),
    species_point("lentinula_edodes", "Fructificación HR", "%", "lentinula_edodes.md",
                  r"Fructificaci", r"^HR$", "hr"),
    species_point("lentinula_edodes", "Fructificación CO2", "ppm", "lentinula_edodes.md",
                  r"Fructificaci", r"CO[₂2]", "co2"),
    # Ganoderma lucidum (fruiting/induction share one heading; incubation labels differ)
    species_point("ganoderma_lucidum", "Fructificación temperatura", "°C", "ganoderma_lucidum.md",
                  r"Inducci|Fructificaci", r"Temperatura", "fruitT"),
    species_point("ganoderma_lucidum", "Incubación temperatura", "°C", "ganoderma_lucidum.md",
                  r"Incubaci", r"Temperatura", "incT"),
    species_point("ganoderma_lucidum", "Fructificación HR", "%", "ganoderma_lucidum.md",
                  r"Inducci|Fructificaci", r"^HR", "hr"),
    species_point("ganoderma_lucidum", "Fructificación CO2", "ppm", "ganoderma_lucidum.md",
                  r"Inducci|Fructificaci", r"CO[₂2]", "co2"),
]


def substrate_point(key: str, label: str, unit: str, section: str, row: str, app_key: str) -> SyncPoint:
    return SyncPoint(
        entity=key,
        parameter=label,
        unit=unit,
        kb_file=KB / "02_substrates" / "substrate_library.md",
        kb_section_pattern=section,
        kb_row_pattern=row,
        app_source=f"KB_SUB.{key}.{app_key}",
        app_getter=lambda d, k=key, a=app_key: d["KB_SUB"][k][a],
    )


SUBSTRATE_SYNC_POINTS: list[SyncPoint] = [
    substrate_point("wheat_straw", "Biological efficiency", "%",
                     r"Paja de Trigo", r"\bBE\b", "be"),
    substrate_point("masters_mix", "Biological efficiency", "%",
                     r"Master.s Mix — Shiitake", r"\bBE\b", "be"),
    substrate_point("coffee_shiitake", "Biological efficiency", "%",
                     r"Subproductos de Caf", r"rendimiento", "be"),
    substrate_point("coffee_shiitake", "C:N ratio", "C:N",
                     r"Subproductos de Caf", r"C/N", "cn"),
]


def kpi_point(label: str, unit: str, kb_file: str, section: str, row: str, app_key: str) -> SyncPoint:
    return SyncPoint(
        entity="KPI",
        parameter=label,
        unit=unit,
        kb_file=KB / kb_file,
        kb_section_pattern=section,
        kb_row_pattern=row,
        app_source=f"KPI.{app_key}",
        app_getter=lambda d, a=app_key: d["KPI"][a],
    )


# Los tres umbrales de BE apuntan a la misma frase de production_schedule.md
# ("La BE de referencia del repositorio es 40–70%, pero la capacidad y el
# rendimiento de Setas de la Peña permanecen sin validar"), porque es lo único
# que el KB documenta sobre BE a nivel de proyecto. Antes buscaban filas de
# tabla que nunca existieron ("BE total objetivo", "BE óptimo"), así que los
# tres salían como present_in_app_absent_from_kb: el reporte decía "no hay
# fuente" cuando sí la hay y el app la contradice. Un hueco de cobertura y una
# divergencia real se triagean distinto, y confundirlos esconde la segunda.
BE_REFERENCE_ROW = r"BE de referencia"

KPI_SYNC_POINTS: list[SyncPoint] = [
    kpi_point("BE objetivo", "%", "06_operations/production_schedule.md",
              r".", BE_REFERENCE_ROW, "beTarget"),
    kpi_point("BE óptimo", "%", "06_operations/production_schedule.md",
              r".", BE_REFERENCE_ROW, "beOptimal"),
    kpi_point("BE de alerta", "%", "06_operations/production_schedule.md",
              r".", BE_REFERENCE_ROW, "beAlert"),
    kpi_point("Umbral de contaminación", "%", "02_substrates/contamination.md",
              r"Best Practices", r"contaminaci", "contamMax"),
    kpi_point("Umbral de alerta de contaminación", "%", "02_substrates/contamination.md",
              r"Best Practices", r"contaminaci", "contamAlert"),
    # yieldPerBlock (800 g) sigue sin fuente, y su patrón de fila apunta a
    # propósito a una etiqueta que el KB no tiene: así cae por el camino normal
    # de candidatos vacíos y se reporta como present_in_app_absent_from_kb, en
    # vez de desaparecer del reporte. Si algún día se documenta el rendimiento
    # por bloque bajo esa etiqueta, el punto lo levanta solo.
    #
    # Lo que NO hay que hacer es apuntarlo a "Empacar en bolsas (500–1,000 g por
    # bloque)" (04_facility/comprehensive_guide.md): 800 cae dentro de ese rango
    # y el checker declararía que coincide, pero ese rango es masa de SUSTRATO
    # EMPACADO, no cosecha fresca. Daría por validado un KPI que nadie midió,
    # comparando dos magnitudes distintas — peor que reportar el hueco.
    kpi_point("Yield por bloque", "g", "06_operations/production_schedule.md",
              r".", r"Yield fresco por bloque", "yieldPerBlock"),
]


# ---------------------------------------------------------------------------
# SPP de substrate-catalog.js (el que lee analyze()) contra knowledge_base/
#
# Informativo: sus desajustes salen con severidad "catalog" y NO bloquean con
# --fail-on-mismatch. Se volverán bloqueantes cuando se cierre el Paso 3 del plan
# de predicción (docs/adr/0012). Cada punto es explícito y revisable; no es un
# comparador difuso.
# ---------------------------------------------------------------------------


def catalog_point(key: str, label: str, unit: str, kb_file: str, section: str, row: str,
                  getter: Callable[[dict], object], app_key: str) -> SyncPoint:
    return SyncPoint(
        entity=key,
        parameter=label,
        unit=unit,
        kb_file=KB / "01_species" / kb_file,
        kb_section_pattern=section,
        kb_row_pattern=row,
        app_source=f"substrate-catalog.js SPP.{key}.{app_key}",
        app_getter=getter,
    )


def _spp_range(key: str, field: str) -> Callable[[dict], object]:
    def get(d: dict, k: str = key, f: str = field):
        e = d["SPP_CATALOG"][k][f]
        return (e["min"], e["max"])
    return get


def _spp_ph(key: str) -> Callable[[dict], object]:
    return _spp_range(key, "ph_optimal")


CATALOG_SYNC_POINTS: list[SyncPoint] = [
    catalog_point("p_eryngii", "C:N de la mezcla", "C:N", "pleurotus_eryngii.md",
                  r"Nutrici", r"C:N", _spp_range("p_eryngii", "cn_optimal"), "cn_optimal"),
    catalog_point("p_eryngii", "N total", "%", "pleurotus_eryngii.md",
                  r"Nutrici", r"N total", _spp_range("p_eryngii", "n_optimal"), "n_optimal"),
    catalog_point("p_eryngii", "Suplementación máxima", "%", "pleurotus_eryngii.md",
                  r"Nutrici", r"suplementaci", lambda d: d["SPP_CATALOG"]["p_eryngii"]["supplementation_max"],
                  "supplementation_max"),
    catalog_point("p_ostreatus_gris", "N máximo (inhibición micelial)", "%", "pleurotus_ostreatus.md",
                  r"Par[áa]metros de Cultivo|C:N y nitr", r"inhibe el crecimiento micelial",
                  lambda d: d["SPP_CATALOG"]["p_ostreatus_gris"]["n_optimal"]["max"], "n_optimal.max"),
    catalog_point("reishi", "pH del sustrato", "pH", "ganoderma_lucidum.md",
                  r"Incubaci", r"pH del sustrato", _spp_ph("reishi"), "ph_optimal"),
]


def check_spp_catalog(app_data: dict, findings: list[Finding]) -> None:
    """Evalúa CATALOG_SYNC_POINTS y degrada 'real' a 'catalog' (no bloqueante)."""
    if not app_data.get("SPP_CATALOG"):
        print("note: SPP de substrate-catalog.js no disponible (¿node?); puntos de catálogo omitidos.")
        return
    local: list[Finding] = []
    for point in CATALOG_SYNC_POINTS:
        evaluate_sync_point(point, app_data, local)
    for f in local:
        if f.category == "value_mismatch" and f.severity == "real":
            f.severity = "catalog"
            f.note = (f.note + " " if f.note else "") + "Informativo: SPP de substrate-catalog.js, aún no bloqueante."
    findings.extend(local)


# ---------------------------------------------------------------------------
# extraction-factors.json coverage (whole-file present-in-app-absent-from-kb)
# ---------------------------------------------------------------------------


def check_extraction_factors(findings: list[Finding]) -> None:
    if not EXTRACTION_FACTORS.exists():
        return
    data = json.loads(EXTRACTION_FACTORS.read_text(encoding="utf-8"))
    for species_key, species_data in data.items():
        for method_key, method_data in species_data.get("methods", {}).items():
            covered = EXTRACTION_COVERED_PARAMS.get((species_key, method_key), frozenset())
            params = [
                k
                for k in ("yield_factor", "cost_per_liter_solvent", "optimal_alcohol_pct",
                          "optimal_time_hrs", "optimal_temp_c")
                if k in method_data and k not in covered
            ]
            if not params:
                continue
            findings.append(
                Finding(
                    category="present_in_app_absent_from_kb",
                    severity="info",
                    entity=species_key,
                    parameter=f"extraction method '{method_key}'",
                    unit="mixed",
                    kb_value="(no source found)",
                    kb_source="knowledge_base/ (no extraction-methodology numbers documented)",
                    app_value=", ".join(f"{p}={method_data[p]}" for p in params),
                    app_source=f"extraction-factors.json:{species_key}.methods.{method_key}",
                    note=(
                        "Sin contraparte conocida en knowledge_base/ para estos parámetros: "
                        "no son trazables a una fuente canónica. "
                        "(Los de Hericium/Reishi que sí lo son se comparan por separado — "
                        "ver EXTRACTION_SYNC_POINTS.)"
                    ),
                )
            )


# ---------------------------------------------------------------------------
# Extracciones con fuente documentada
#
# 09_research/deep_research_synthesis_2026.md §1 documenta cinética de
# extracción, y su diagrama declara la materia prima explícitamente:
# "MATERIA PRIMA (Hericium / Reishi)". Eso cubre lions_mane y reishi; NO cubre
# p_ostreatus_gris ni shiitake, que siguen sin fuente.
#
# Antes el checker afirmaba en bloque que extraction-factors.json "no tiene
# contraparte en ningún lado de knowledge_base/", lo cual era falso para estas
# dos especies: la fuente existe y el app la contradice en varios parámetros.
#
# Solo se cablean temperatura y % de alcohol: las dos magnitudes que el KB y el
# app expresan en la misma unidad. Deliberadamente NO se cablean:
#   - optimal_time_hrs: el KB da la UAE en minutos ("30 a 45 minutos") y el app
#     en horas (0.75). El extractor compara números crudos, así que enfrentar
#     0.75 contra 30–45 produciría un mismatch inventado por unidades.
#   - yield_factor: el KB reporta "recuperación 18–25% p/p sobre biomasa seca"
#     de la fracción hidrosoluble. Que eso sea la misma magnitud que
#     yield_factor no está establecido en ningún lado, y asumirlo es
#     exactamente la sustitución de clases que agronomic-claims prohíbe.
# ---------------------------------------------------------------------------

EXTRACTION_SYNTHESIS = "09_research/deep_research_synthesis_2026.md"
# Bullet de §1.1: "Extracción en agua desmineralizada a 85–90 °C durante 2 a 3 horas…"
ACUOSA_ROW = r"Cinética óptima"
# Bullet de §1.2: "…sonda ultrasónica (20–40 kHz, 200–400 W) con etanol al 75–95% a 45–50 °C…"
UAE_ROW = r"sonda ultrasónica"


def extraction_point(species: str, method: str, param: str, label: str, unit: str,
                     section: str, row: str) -> SyncPoint:
    return SyncPoint(
        entity=species,
        parameter=f"{method} · {label}",
        unit=unit,
        kb_file=KB / EXTRACTION_SYNTHESIS,
        kb_section_pattern=section,
        kb_row_pattern=row,
        app_source=f"extraction-factors.json:{species}.methods.{method}.{param}",
        app_getter=lambda d, s=species, m=method, p=param: d["EXTRACTION"][s]["methods"][m][p],
    )


EXTRACTION_SYNC_POINTS: list[SyncPoint] = [
    point
    for species in ("lions_mane", "reishi")
    for point in (
        extraction_point(species, "acuosa", "optimal_temp_c", "temperatura", "°C",
                         r"Fracci[óo]n Hidrosoluble", ACUOSA_ROW),
        extraction_point(species, "ultrasonido", "optimal_temp_c", "temperatura", "°C",
                         r"Fracci[óo]n Liposoluble", UAE_ROW),
        extraction_point(species, "ultrasonido", "optimal_alcohol_pct", "% de alcohol", "%",
                         r"Fracci[óo]n Liposoluble", UAE_ROW),
    )
]

# Qué (especie, método) ya se compara arriba, para que check_extraction_factors
# no vuelva a reportar esos parámetros como "sin fuente".
EXTRACTION_COVERED_PARAMS: dict[tuple[str, str], frozenset[str]] = {
    ("lions_mane", "acuosa"): frozenset({"optimal_temp_c"}),
    ("lions_mane", "ultrasonido"): frozenset({"optimal_temp_c", "optimal_alcohol_pct"}),
    ("reishi", "acuosa"): frozenset({"optimal_temp_c"}),
    ("reishi", "ultrasonido"): frozenset({"optimal_temp_c", "optimal_alcohol_pct"}),
}


# ---------------------------------------------------------------------------
# Species catalog coverage (KB has a species file the app never models)
# ---------------------------------------------------------------------------


def check_species_catalog(app_data: dict, findings: list[Finding]) -> None:
    app_keys = {s["key"] for s in app_data["SPECIES"]}
    kb_keys = {p.stem for p in (KB / "01_species").glob("*.md")}
    for missing in sorted(kb_keys - app_keys):
        findings.append(
            Finding(
                category="present_in_kb_absent_in_app",
                severity="info",
                entity=missing,
                parameter="species catalog entry",
                unit="n/a",
                kb_value="(full species profile documented)",
                kb_source=f"knowledge_base/01_species/{missing}.md",
                app_value="(absent)",
                app_source="SPECIES / KB_SPP",
                note="knowledge_base documents this species; the app's SPECIES/KB_SPP catalog does not include it.",
            )
        )
    for missing in sorted(app_keys - kb_keys):
        findings.append(
            Finding(
                category="present_in_app_absent_from_kb",
                severity="info",
                entity=missing,
                parameter="species catalog entry",
                unit="n/a",
                kb_value="(no source found)",
                kb_source=f"knowledge_base/01_species/{missing}.md (missing)",
                app_value="(modeled in SPECIES / KB_SPP)",
                app_source="SPECIES / KB_SPP",
                note="The app models this species; knowledge_base has no matching species file.",
            )
        )


# ---------------------------------------------------------------------------
# Report
# ---------------------------------------------------------------------------

CATEGORY_LABELS = {
    "value_mismatch": "Value mismatch",
    "present_in_kb_absent_in_app": "Present in KB, absent in app",
    "present_in_app_absent_from_kb": "Present in app, absent from KB",
}


def print_report(findings: list[Finding]) -> None:
    by_category: dict[str, list[Finding]] = {}
    for f in findings:
        by_category.setdefault(f.category, []).append(f)

    for category in ("value_mismatch", "present_in_kb_absent_in_app", "present_in_app_absent_from_kb"):
        items = by_category.get(category, [])
        if not items:
            continue
        print(f"\n== {CATEGORY_LABELS[category]} ({len(items)}) ==")
        for f in items:
            severity_tag = f"[{f.severity}]" if f.category == "value_mismatch" else ""
            print(f"  {severity_tag} {f.entity} / {f.parameter}")
            print(f"      KB  ({f.kb_source}): {f.kb_value}")
            print(f"      App ({f.app_source}): {f.app_value}")
            if f.note:
                print(f"      note: {f.note}")

    real = sum(1 for f in findings if f.category == "value_mismatch" and f.severity == "real")
    representation = sum(
        1 for f in findings if f.category == "value_mismatch" and f.severity == "representation"
    )
    catalog = sum(1 for f in findings if f.category == "value_mismatch" and f.severity == "catalog")
    kb_only = sum(1 for f in findings if f.category == "present_in_kb_absent_in_app")
    app_only = sum(1 for f in findings if f.category == "present_in_app_absent_from_kb")
    print(
        f"\nSummary: {real} real mismatch(es), {representation} representation-only "
        f"mismatch(es), {catalog} catalog (informativo), {kb_only} KB-only, {app_only} app-only. "
        f"({len(findings)} finding(s) total.)"
    )


def collect_findings() -> list[Finding]:
    app_data = load_app_data()
    findings: list[Finding] = []

    for point in (SPECIES_SYNC_POINTS + SUBSTRATE_SYNC_POINTS + KPI_SYNC_POINTS
                  + EXTRACTION_SYNC_POINTS):
        evaluate_sync_point(point, app_data, findings)

    check_extraction_factors(findings)
    check_species_catalog(app_data, findings)
    check_spp_catalog(app_data, findings)

    return findings


def main() -> int:
    findings = collect_findings()
    print_report(findings)

    fail_on_mismatch = "--fail-on-mismatch" in sys.argv
    real_mismatches = sum(
        1 for f in findings if f.category == "value_mismatch" and f.severity == "real"
    )
    if fail_on_mismatch and real_mismatches:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
