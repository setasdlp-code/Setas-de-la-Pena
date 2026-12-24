"""Audit KB references and inventory structure. Unknown observations remain unknown."""
import re
from collections import Counter
from datetime import date
from pathlib import Path

import yaml

from check_repository import KB, frontmatter


ISO = r"(\d{4}-\d{2}-\d{2})"


def overdue(path: Path, today: date):
    """Avisos por fecha: parámetros piloto vencidos (DEC-026) y tareas vencidas.

    Solo informa. Una fecha que pasa no puede romper la CI de un PR ajeno.
    """
    text = path.read_text(encoding="utf-8")
    found, level, deadline = [], 0, None
    for line in text.splitlines():
        heading = re.match(r"(#+) (.*)", line)
        if heading:
            depth = len(heading[1])
            if "Piloto en Tenjo" in heading[2]:
                level = depth
            elif level and depth <= level:
                level = 0
        if level:
            for value in re.findall(r"[Rr]evisión[^\n]{0,90}?" + ISO, line):
                if date.fromisoformat(value) < today:
                    found.append(f"parámetro piloto con revisión vencida el {value}")
        if not line.startswith("|"):
            deadline = None
            continue
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if "Fecha límite" in cells:
            deadline = cells.index("Fecha límite")
        elif deadline is not None and len(cells) > deadline and "✅" not in line:
            if re.fullmatch(ISO, cells[deadline]) and date.fromisoformat(cells[deadline]) < today:
                found.append(f"tarea vencida el {cells[deadline]}: {cells[0][:70]}")
    return found


def audit(root: Path, *, tasks=None, today=None):
    today = today or date.today()
    errors, pending = [], []
    counts = Counter()
    for path in sorted(root.rglob("*.md")):
        meta = frontmatter(path) or {}
        counts["documents"] += 1
        for notice in overdue(path, today):
            counts["overdue"] += 1
            pending.append(f"{path.relative_to(root)}: {notice}")
            if tasks is not None:
                tasks.append((1, "Vencimientos", str(path.relative_to(root)), notice))
        refs = meta.get("related_documents") or []
        if not isinstance(refs, list):
            errors.append(f"{path.relative_to(root)}: related_documents debe ser una lista")
            refs = []
        sources = meta.get("source_of_truth")
        if isinstance(sources, list):
            refs = refs + [s for s in sources if isinstance(s, str) and s.endswith((".md", ".yaml"))]
        for ref in refs:
            counts["references"] += 1
            if not isinstance(ref, str) or not ref.strip():
                errors.append(f"{path.relative_to(root)}: referencia vacía o inválida")
                continue
            if ref.startswith(("https://", "http://")):
                continue
            target = ref.split("#")[0]
            if target and not any((base / target).exists() for base in (path.parent, root)):
                errors.append(f"{path.relative_to(root)}: destino ausente {ref}")
        if (meta.get("status") == "active" and meta.get("category") in
                {"species", "substrates", "spawn", "facility", "equipment", "sop", "operations"}
                and not str(meta.get("document_id", "")).startswith("TMP-")
                and not any(meta.get(k) for k in ("primary_sources", "source_of_truth", "sources"))):
            if tasks is not None:
                tasks.append((3, "Documentación", str(path.relative_to(root)), "Revisar origen o justificar que no aplica"))
            pending.append(f"{path.relative_to(root)}: revisar fuentes en el texto y la cabecera")

    registries = {}
    for path in sorted((root / "metadata").glob("*.yaml")):
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
        for key in ("inventory", "species", "substrates"):
            if key not in data:
                continue
            seen = set()
            rows = data[key]
            registries.setdefault(key, []).extend(rows)
            counts[key] += len(rows)
            for row in rows:
                ident = row.get("id")
                label = f"{path.name} / {ident}"
                if not isinstance(ident, str) or not ident.strip() or ident in seen:
                    errors.append(f"{label}: identificador ausente o duplicado")
                    continue
                seen.add(ident)
                for field in sorted(set(data.get("required_fields", [])) - row.keys()):
                    errors.append(f"{label}: falta campo {field}")
                if key == "species":
                    doc = row.get("document")
                    if not isinstance(doc, str) or not (root / doc).is_file():
                        errors.append(f"{label}: ficha ausente")
                if key == "inventory":
                    missing = []
                    for field in ("quantity", "last_physical_verification"):
                        if row.get(field) is None or str(row[field]).strip() == "":
                            missing.append("cantidad" if field == "quantity" else "fecha de verificación física")
                            counts["unknown_" + field] += 1
                            pending.append(f"{label}: {field} sin registrar")
                    if missing and tasks is not None:
                        tasks.append((1 if len(missing) == 2 else 2, "Inventario", label,
                                      "Documentar " + " y ".join(missing) + " con evidencia física"))
    species = {row["id"] for row in registries.get("species", []) if isinstance(row.get("id"), str)}
    for row in registries.get("substrates", []):
        for ref in row.get("compatible_species", []):
            if ref not in species:
                errors.append(f"substrates / {row.get('id')}: especie sin ficha {ref}")
    return counts, errors, pending


if __name__ == "__main__":
    counts, errors, pending = audit(KB)
    for item in pending:
        print("Revisar:", item)
    for item in errors:
        print("Error:", item)
    print(dict(counts), "errores:", len(errors))
    raise SystemExit(bool(errors))
