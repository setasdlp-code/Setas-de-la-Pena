#!/usr/bin/env python3
"""Verifica los enlaces internos de la base de conocimiento.

La compuerta de calidad ya comprueba que `related_documents` apunte a archivos
existentes (`audit_kb.py`) y que `INDEX.yaml` esté sincronizado
(`check_generate_index.py`, `generate_index.py --check`), pero nada verificaba
los enlaces Markdown del cuerpo de los documentos. DEC-032 («Referencias»)
admite `[texto](ruta)` como forma válida de referencia y la declara relativa al
documento que la contiene; `00_project/CROSS_REFERENCE_STANDARD.md` §3 la llama
«the one link checkers can verify». Este script es ese verificador.

Comprueba tres cosas, todas deterministas y sin red:

1. **Destino del enlace.** Todo enlace Markdown relativo desde un `.md` de
   `knowledge_base/` resuelve a un archivo existente del repositorio.
2. **Ancla del enlace.** Si el enlace trae `#fragmento` y apunta a un `.md`, ese
   fragmento corresponde a un encabezado del documento destino, usando las
   reglas de slug de GitHub, o a un ancla HTML explícita (`<a id=...>`).
3. **Identificadores citados.** Todo `DOC-XXXX` mencionado en el cuerpo existe
   como `document_id` de algún documento de la base.

No corrige nada ni emite juicios de contenido: imprime hallazgos y devuelve 1 si
hay alguno. Los ejemplos de sintaxis de los propios estándares (rutas como
`ruta` o `relative/path.md`) se excluyen por una lista explícita, para que la
documentación pueda mostrar la forma de un enlace sin romper la compuerta.
"""

from __future__ import annotations

import re
import sys

import yaml
import unicodedata
from pathlib import Path

from check_repository import KB, ROOT, frontmatter

# Rutas de ejemplo que aparecen dentro de la documentación de estándares para
# mostrar la forma de un enlace. No son destinos reales.
SYNTAX_EXAMPLES = {"ruta", "relative/path.md", "path.md", "ruta/al/documento.md"}

def id_boundaries() -> set[str]:
    """Identificadores que nombran un límite, no un documento.

    El `epoch` de la reserva de bloques y los extremos de cada bloque (DEC-036)
    se citan al explicar rangos —«DOC-0180–DOC-0199», «arranca en DOC-0200»— y
    no tienen por qué existir como ficha: mientras una rama no los use, no hay
    documento con ese id, y eso es lo correcto, no un enlace roto. Salen del
    registro y no de una lista escrita a mano, para que reservar un bloque nuevo
    no obligue a tocar este archivo.
    """
    registry = KB / "00_project" / "id_blocks.yaml"
    if not registry.exists():
        return set()
    try:
        data = yaml.safe_load(registry.read_text(encoding="utf-8")) or {}
    except yaml.YAMLError:
        return set()  # check_repository.py ya reporta un registro ilegible
    numbers = {int(data["epoch"])} if isinstance(data.get("epoch"), int) else set()
    for block in data.get("blocks") or []:
        for key in ("start", "end"):
            if isinstance(block.get(key), int):
                numbers.add(int(block[key]))
                # El siguiente al final de un bloque es «donde arranca el que viene».
                if key == "end":
                    numbers.add(int(block[key]) + 1)
    return {f"DOC-{n:04d}" for n in numbers}

# Directorios de material histórico: se conservan tal cual (AGENTS.md).
SKIPPED_DIRS = {"archive_phase0"}

MD_LINK = re.compile(r"(?<!!)\[(?:[^\]]*)\]\(\s*<?([^)\s>]+)>?\s*(?:\"[^\"]*\")?\)")
HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*$", re.MULTILINE)
HTML_ANCHOR = re.compile(r"<a\s+(?:[^>]*\s)?(?:id|name)=[\"']([^\"']+)[\"']", re.IGNORECASE)
FENCE = re.compile(r"^(?: {0,3})(`{3,}|~{3,})", re.MULTILINE)
DOC_ID = re.compile(r"\bDOC-\d{4}\b")


def strip_code_blocks(text: str) -> str:
    """Blanquea bloques de código cercados, conservando el número de líneas."""
    out, fence, open_marker = [], False, ""
    for line in text.split("\n"):
        marker = FENCE.match(line)
        if marker and (not fence or line.strip().startswith(open_marker)):
            if not fence:
                fence, open_marker = True, marker.group(1)[0] * 3
            else:
                fence, open_marker = False, ""
            out.append("")
            continue
        out.append("" if fence else line)
    return "\n".join(out)


def slugify(heading: str) -> str:
    """Slug de encabezado según las reglas de GitHub."""
    text = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", heading)  # enlaces e imágenes
    text = re.sub(r"[`*_~]", "", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = unicodedata.normalize("NFC", text).strip().lower()
    text = re.sub(r"[^\w\s-]", "", text, flags=re.UNICODE)
    # GitHub sustituye cada espacio por un guion y no colapsa los repetidos: un
    # encabezado con raya («DEC-019 — Lote 1») deja dos guiones al retirarla.
    return re.sub(r"\s", "-", text)


def anchors_of(path: Path, cache: dict[Path, set[str]]) -> set[str]:
    if path not in cache:
        text = strip_code_blocks(path.read_text(encoding="utf-8"))
        found: set[str] = set()
        counts: dict[str, int] = {}
        for _, heading in HEADING.findall(text):
            base = slugify(heading)
            if not base:
                continue
            n = counts.get(base, 0)
            counts[base] = n + 1
            found.add(base if n == 0 else f"{base}-{n}")
        found.update(HTML_ANCHOR.findall(text))
        cache[path] = found
    return cache[path]


def document_ids(files: list[Path]) -> set[str]:
    ids: set[str] = set()
    for path in files:
        try:
            meta = frontmatter(path) or {}
        except ValueError:
            continue
        value = meta.get("document_id")
        if value:
            ids.add(str(value))
    return ids


def kb_markdown() -> list[Path]:
    return [
        path
        for path in sorted(KB.rglob("*.md"))
        if not SKIPPED_DIRS.intersection(path.relative_to(KB).parts)
    ]


def check(files: list[Path], root: Path = ROOT) -> list[str]:
    boundaries = id_boundaries()
    findings: list[str] = []
    anchor_cache: dict[Path, set[str]] = {}
    known_ids = document_ids(files)

    for path in files:
        try:
            relative: Path | str = path.relative_to(root)
        except ValueError:
            relative = path.name
        body = strip_code_blocks(path.read_text(encoding="utf-8"))

        for target in MD_LINK.findall(body):
            if target in SYNTAX_EXAMPLES:
                continue
            if re.match(r"^(?:[a-z][a-z0-9+.-]*:|//)", target, re.IGNORECASE):
                continue  # URL absoluta o protocolo
            file_part, _, fragment = target.partition("#")
            destination = path if not file_part else (path.parent / file_part).resolve()
            if not destination.exists():
                findings.append(f"{relative}: destino ausente `{target}`")
                continue
            if fragment and destination.suffix == ".md":
                if fragment.lower() not in anchors_of(destination, anchor_cache):
                    findings.append(f"{relative}: ancla ausente `{target}`")

        for doc_id in sorted(set(DOC_ID.findall(body))):
            if doc_id in boundaries:
                continue
            if doc_id not in known_ids:
                findings.append(f"{relative}: identificador citado inexistente {doc_id}")

    return findings


def main() -> int:
    files = kb_markdown()
    findings = check(files)
    for finding in findings:
        print(finding)
    if findings:
        print(f"\ncheck_kb_links: {len(findings)} hallazgo(s) en {len(files)} documentos.")
        return 1
    print(f"check_kb_links: sin hallazgos en {len(files)} documentos.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
