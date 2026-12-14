"""Generate a read-only CSV worklist from the two KB checks."""
import csv
import sys

from audit_kb import audit
from check_kb_sync import collect_findings
from check_repository import KB


def sync_task(finding):
    if finding.severity == "real":
        priority, action = 0, "Resolver contradicción frente a la fuente antes de integrar"
    elif finding.category == "present_in_app_absent_from_kb":
        priority, action = 2, "Localizar fuente o marcar supuesto sin verificar"
    elif finding.category == "present_in_kb_absent_in_app":
        priority, action = 2, "Determinar si corresponde incluir en la aplicación"
    else:
        priority, action = 3, "Comparar unidad, intervalo y alcance antes de conciliar"
    return (priority, "KB y aplicación", f"{finding.entity} / {finding.parameter}",
            f"{action} ({finding.kb_source} · {finding.app_source})")


def cell(value):
    text = str(value)
    return "'" + text if text.lstrip().startswith(("=", "+", "-", "@")) else text


def main():
    tasks = []
    _, errors, _ = audit(KB, tasks=tasks)
    tasks.extend((0, "Estructura", error, "Corregir y repetir la auditoría") for error in errors)
    tasks.extend(map(sync_task, collect_findings()))
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["Prioridad", "Área", "Registro", "Acción de cierre"])
    for task in sorted(tasks):
        writer.writerow(list(map(cell, task)))
    return int(any(task[0] == 0 for task in tasks))


if __name__ == "__main__":
    raise SystemExit(main())
