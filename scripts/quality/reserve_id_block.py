#!/usr/bin/env python3
"""Reserva de bloques de `document_id` por rama (DEC-036).

Hasta DOC-0179 el id se asignaba como «máximo visible + 1». Cada rama ve un
máximo distinto, así que dos ramas que escriben documentos a la vez eligen el
mismo número y la colisión aparece al fusionar, cuando ya hay referencias
escritas: en diciembre de 2026 los mismos dos documentos chocaron dos veces y
hubo que renumerarlos, contra §11.2 del estándar de identificadores.

Desde el `epoch` de `knowledge_base/00_project/id_blocks.yaml`, cada rama reserva
un bloque antes de escribir y toma sus ids de ahí.

    python3 scripts/quality/reserve_id_block.py             reserva para la rama actual
    python3 scripts/quality/reserve_id_block.py --next      siguiente id libre del bloque
    python3 scripts/quality/reserve_id_block.py --verify    los ids nuevos de la rama están en su bloque
    python3 scripts/quality/reserve_id_block.py --list      los bloques reservados

Salidas: 0 correcto · 1 problema de uso o de datos · 2 error de invocación.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
KB = ROOT / "knowledge_base"
REGISTRY = KB / "00_project" / "id_blocks.yaml"
DOC_ID = re.compile(r"^DOC-(\d{4})$")
# Las ramas de trabajo son claude/<algo>; main no reserva bloques porque no se
# escriben documentos directamente en ella.
PROTECTED_BRANCHES = {"main", "master", "HEAD"}


def _git(*args: str) -> str:
    result = subprocess.run(
        ["git", *args], cwd=ROOT, check=True, capture_output=True, text=True
    )
    return result.stdout.strip()


def current_branch() -> str:
    return _git("rev-parse", "--abbrev-ref", "HEAD")


def load_registry() -> dict:
    data = yaml.safe_load(REGISTRY.read_text(encoding="utf-8")) or {}
    if not isinstance(data, dict):
        raise ValueError(f"{REGISTRY.relative_to(ROOT)} no es un mapping")
    data.setdefault("blocks", [])
    if data["blocks"] is None:
        data["blocks"] = []
    for key in ("epoch", "block_size"):
        if not isinstance(data.get(key), int):
            raise ValueError(f"{REGISTRY.relative_to(ROOT)}: falta `{key}` entero")
    return data


def used_doc_ids() -> dict[int, Path]:
    """Cada DOC-#### que ya posee un documento, con su archivo."""
    out: dict[int, Path] = {}
    listing = subprocess.run(
        ["git", "ls-files", "-z", "knowledge_base"],
        cwd=ROOT,
        check=True,
        capture_output=True,
    )
    for item in listing.stdout.split(b"\0"):
        if not item:
            continue
        path = ROOT / item.decode("utf-8")
        if path.suffix != ".md" or not path.exists():
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        if not text.startswith("---\n"):
            continue
        head = re.split(r"^---\s*$", text, maxsplit=2, flags=re.MULTILINE)
        if len(head) < 3:
            continue
        match = re.search(r"^document_id:\s*(\S+)\s*$", head[1], flags=re.MULTILINE)
        if not match:
            continue
        number = DOC_ID.match(match.group(1))
        if number:
            out[int(number.group(1))] = path
    return out


def blocks_sorted(registry: dict) -> list[dict]:
    return sorted(registry["blocks"], key=lambda b: int(b["start"]))


def block_of_branch(registry: dict, branch: str) -> dict | None:
    """El bloque activo de la rama, si lo tiene."""
    for block in blocks_sorted(registry):
        if block.get("branch") == branch and block.get("status") == "active":
            return block
    return None


def validate(registry: dict, used: dict[int, Path]) -> list[str]:
    """Problemas de la reserva en sí. Devuelve una lista de mensajes."""
    problems: list[str] = []
    seen: list[dict] = []
    for block in blocks_sorted(registry):
        for key in ("start", "end", "branch", "reserved_on", "status"):
            if not block.get(key):
                problems.append(f"bloque sin `{key}`: {block}")
        start, end = int(block.get("start", 0)), int(block.get("end", 0))
        if end < start:
            problems.append(f"bloque invertido: {start}–{end}")
        if start < registry["epoch"]:
            problems.append(
                f"bloque {start}–{end} empieza antes del epoch DOC-{registry['epoch']:04d}"
            )
        for other in seen:
            if start <= int(other["end"]) and int(other["start"]) <= end:
                problems.append(
                    f"bloques solapados: {other['start']}–{other['end']} ({other['branch']}) "
                    f"y {start}–{end} ({block['branch']})"
                )
        seen.append(block)

    # Un id a partir del epoch tiene que salir de un bloque: es la regla que
    # hace que la reserva sirva de algo.
    for number, path in sorted(used.items()):
        if number < registry["epoch"]:
            continue
        if not any(int(b["start"]) <= number <= int(b["end"]) for b in registry["blocks"]):
            problems.append(
                f"DOC-{number:04d} ({path.relative_to(ROOT)}) está fuera de todo bloque reservado; "
                f"reservar uno con scripts/quality/reserve_id_block.py"
            )
    return problems


def next_free(registry: dict, used: dict[int, Path], block: dict) -> int | None:
    for number in range(int(block["start"]), int(block["end"]) + 1):
        if number not in used:
            return number
    return None


def reserve(registry: dict, used: dict[int, Path], branch: str, today: str) -> dict:
    existing = block_of_branch(registry, branch)
    if existing and next_free(registry, used, existing) is not None:
        return existing
    if existing:
        existing["status"] = "exhausted"
    highest = max(
        [int(b["end"]) for b in registry["blocks"]] + [registry["epoch"] - 1]
    )
    start = highest + 1
    block = {
        "start": start,
        "end": start + registry["block_size"] - 1,
        "branch": branch,
        "reserved_on": today,
        "status": "active",
    }
    registry["blocks"].append(block)
    return block


def write_registry(registry: dict) -> None:
    """Reescribe solo la lista de bloques; los comentarios de cabecera se conservan."""
    text = REGISTRY.read_text(encoding="utf-8")
    body = yaml.safe_dump(
        {"blocks": blocks_sorted(registry)}, allow_unicode=True, sort_keys=False
    )
    marker = re.search(r"^blocks:", text, flags=re.MULTILINE)
    if not marker:
        raise ValueError(f"{REGISTRY.relative_to(ROOT)}: no encuentro la clave `blocks`")
    REGISTRY.write_text(text[: marker.start()] + body, encoding="utf-8")


def added_doc_ids(branch: str) -> dict[int, str]:
    """Documentos que esta rama añade sobre origin/main, con su id."""
    try:
        base = _git("merge-base", "origin/main", "HEAD")
    except subprocess.CalledProcessError:
        return {}
    diff = _git("diff", "--name-only", "--diff-filter=A", base, "HEAD", "--", "knowledge_base")
    out: dict[int, str] = {}
    for name in [n for n in diff.split("\n") if n.endswith(".md")]:
        path = ROOT / name
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        match = re.search(r"^document_id:\s*(\S+)\s*$", text, flags=re.MULTILINE)
        if not match:
            continue
        number = DOC_ID.match(match.group(1))
        if number:
            out[int(number.group(1))] = name
    return out


def outside_block(registry: dict, block: dict | None, added: dict[int, str]) -> dict[int, str]:
    """De los documentos que la rama añade, los que no salen de su bloque.

    El epoch NO se consulta aquí, a diferencia de `validate()`, y la diferencia
    es la regla de §11.9: `validate()` juzga ids que ya existen, entre los que
    los anteriores al epoch son previos a DEC-036 y legítimos; esta función
    juzga documentos que la rama crea ahora, y para esos no hay caso «previo».
    Un número por debajo del epoch no está libre: está sin publicar todavía, y
    la rama no puede ver lo que otra ya publicó ahí. Saltárselo es lo que dejó
    que un documento del 2026-12-25 tomara DOC-0179, publicado en `main` el día
    anterior.
    """
    return {
        number: name
        for number, name in added.items()
        if not (block and int(block["start"]) <= number <= int(block["end"]))
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--next", action="store_true", help="imprime el siguiente id libre del bloque de la rama")
    group.add_argument("--verify", action="store_true", help="comprueba que los ids nuevos de la rama estén en su bloque")
    group.add_argument("--list", action="store_true", help="lista los bloques reservados")
    parser.add_argument("--branch", help="rama a usar en vez de la actual (para pruebas)")
    parser.add_argument("--today", help="fecha a registrar (AAAA-MM-DD); por defecto, hoy en UTC")
    args = parser.parse_args(argv)

    try:
        registry = load_registry()
        used = used_doc_ids()
    except (OSError, ValueError, yaml.YAMLError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1

    problems = validate(registry, used)
    if problems and not args.list:
        for problem in problems:
            print(f"ERROR: {problem}", file=sys.stderr)
        return 1

    branch = args.branch or current_branch()

    if args.list:
        print(f"epoch DOC-{registry['epoch']:04d} · bloques de {registry['block_size']}")
        for block in blocks_sorted(registry):
            free = sum(
                1 for n in range(int(block["start"]), int(block["end"]) + 1) if n not in used
            )
            print(
                f"  DOC-{int(block['start']):04d}–DOC-{int(block['end']):04d}  "
                f"{block['status']:9s} {block['branch']}  ({free} libre(s), {block['reserved_on']})"
            )
        if not registry["blocks"]:
            print("  (ninguno)")
        for problem in problems:
            print(f"ERROR: {problem}", file=sys.stderr)
        return 1 if problems else 0

    if args.verify:
        block = block_of_branch(registry, branch)
        added = added_doc_ids(branch)
        outside = outside_block(registry, block, added)
        for number, name in sorted(outside.items()):
            print(f"ERROR: {name} usa DOC-{number:04d}, fuera del bloque de «{branch}»", file=sys.stderr)
        if outside:
            return 1
        print(f"ok: {len(added)} documento(s) nuevo(s) en «{branch}», ninguno fuera de su bloque")
        return 0

    if branch in PROTECTED_BRANCHES:
        print(
            f"ERROR: «{branch}» no reserva bloques; los documentos se escriben en una rama de trabajo",
            file=sys.stderr,
        )
        return 1

    if args.next:
        block = block_of_branch(registry, branch)
        if not block:
            print(f"ERROR: «{branch}» no tiene bloque; correr el comando sin --next", file=sys.stderr)
            return 1
        number = next_free(registry, used, block)
        if number is None:
            print(
                f"ERROR: bloque DOC-{int(block['start']):04d}–DOC-{int(block['end']):04d} agotado; "
                "correr el comando sin --next para reservar otro",
                file=sys.stderr,
            )
            return 1
        print(f"DOC-{number:04d}")
        return 0

    today = args.today
    if not today:
        from datetime import datetime, timezone

        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    before = len(registry["blocks"])
    block = reserve(registry, used, branch, today)
    if len(registry["blocks"]) == before:
        print(
            f"«{branch}» ya tiene DOC-{int(block['start']):04d}–DOC-{int(block['end']):04d} "
            f"({next_free(registry, used, block):04d} es el siguiente libre)"
        )
        return 0
    write_registry(registry)
    print(
        f"reservado DOC-{int(block['start']):04d}–DOC-{int(block['end']):04d} para «{branch}»\n"
        f"commitear {REGISTRY.relative_to(ROOT)} en el primer commit de la rama, "
        f"para que otra rama que parta de aquí vea la reserva"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
