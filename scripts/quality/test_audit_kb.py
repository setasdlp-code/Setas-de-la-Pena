import unittest
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory

from audit_kb import audit
from plan_auditoria import cell, sync_task
from types import SimpleNamespace


class AuditKB(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / "metadata").mkdir()

    def test_unknown_is_distinct_from_zero_and_missing_field(self):
        path = self.root / "metadata/materials.yaml"
        path.write_text("""required_fields: [quantity]
inventory:
  - {id: A, quantity: 0}
  - {id: B, quantity: null}
  - {id: C}
""")
        counts, errors, _ = audit(self.root)
        self.assertEqual(counts["unknown_quantity"], 2)
        self.assertEqual(errors, ["materials.yaml / C: falta campo quantity"])

    def test_worklist_groups_missing_fields_and_preserves_zero(self):
        (self.root / "metadata/materials.yaml").write_text("""inventory:
  - {id: A, quantity: 0, last_physical_verification: null}
  - {id: B, quantity: null, last_physical_verification: null}
  - {id: C, quantity: 0, last_physical_verification: 2026-12-01}
""")
        tasks = []
        audit(self.root, tasks=tasks)
        self.assertEqual([row[0] for row in sorted(tasks)], [1, 2])
        self.assertNotIn("cantidad", tasks[0][3])
        self.assertIn("cantidad y fecha", tasks[1][3])

    def test_only_real_conflicts_block_sync(self):
        finding = SimpleNamespace(category="value_mismatch", severity="representation",
                                  entity="test", parameter="test", kb_source="KB", app_source="app")
        self.assertEqual(sync_task(finding)[0], 3)
        finding.severity = "real"
        self.assertEqual(sync_task(finding)[0], 0)
        self.assertEqual(cell(" =1+1"), "' =1+1")

    def write_species(self):
        (self.root / "metadata/species.yaml").write_text("""species:
  - id: lentinula_edodes
    common_name: Shiitake
    scientific_name: Lentinula edodes
    fruiting_temp_c: [12, 18]
    incubation_temp_c: [21, 25]
""")

    def band_notices(self):
        return [note for note in audit(self.root)[2] if "banda canónica" in note]

    def write_bibliography(self, text):
        (self.root / "references").mkdir(exist_ok=True)
        (self.root / "references/bibliography.md").write_text(text)

    def test_the_abstract_counts_as_a_location(self):
        self.write_species()
        species = self.root / "01_species"
        species.mkdir()
        (species / "ficha.md").write_text(
            "Los autores dan 24-30 °C (paper_042, resumen).\n"
            "Otros dan 25-28 °C (paper_041) sin decir dónde.\n")
        notices = [n for n in audit(self.root)[2] if "cifra atribuida" in n]
        self.assertEqual(len(notices), 1)
        self.assertIn("paper_041", notices[0])

    def test_an_id_assigned_to_two_entries_is_an_error(self):
        self.write_bibliography(
            "Autora, A. (2001). Un título. *Revista, 1*, 1-9. [paper_031; tema]\n\n"
            "Otro, B. (2024). Otro título. *Revista, 2*, 10-20. [paper_031; otro tema]\n")
        errors = audit(self.root)[1]
        self.assertEqual(len(errors), 1)
        self.assertIn("paper_031", errors[0])
        self.assertIn("2 entradas", errors[0])

    def test_distinct_ids_and_a_repeat_inside_one_entry_are_not_errors(self):
        self.write_bibliography(
            "Autora, A. (2001). Un título. *Revista, 1*, 1-9. [paper_031; tema]\n\n"
            "Otro, B. (2024). Otro título. *Revista, 2*, 10-20. [paper_032; otro tema]\n\n"
            "Tercero, C. (2005). Un libro. [paper_006 / paper_006]\n")
        self.assertEqual(audit(self.root)[1], [])

    def test_execution_sheet_citing_a_band_above_the_canonical_one_is_flagged(self):
        self.write_species()
        ops = self.root / "06_operations"
        ops.mkdir()
        (ops / "ficha.md").write_text(
            "| Fructificación | 15–21 °C para shiitake, referencias de manual |\n")
        notices = self.band_notices()
        self.assertEqual(len(notices), 1)
        self.assertIn("21 °C", notices[0])
        self.assertIn("termina en 18 °C", notices[0])

    def test_declared_divergence_and_research_notes_are_not_flagged(self):
        self.write_species()
        ops = self.root / "06_operations"
        ops.mkdir()
        (ops / "declarada.md").write_text(
            "| Fructificación | 15–21 °C de shiitake, por encima de la canónica de 12–18 |\n")
        research = self.root / "09_research"
        research.mkdir()
        (research / "estudio.md").write_text(
            "El estudio cultivó shiitake en fructificación a 15–21 °C.\n")
        self.assertEqual(self.band_notices(), [])

    def test_range_belonging_to_another_stage_on_the_same_line_is_not_flagged(self):
        self.write_species()
        ops = self.root / "06_operations"
        ops.mkdir()
        # El 20–25 es de colonización y cae dentro de su banda; que la línea
        # nombre también la fructificación no debe emparejarlo con su techo.
        (ops / "mixta.md").write_text(
            "| Shiitake | Colonización 20–25 °C; fructificación según especificación |\n")
        self.assertEqual(self.band_notices(), [])

    def citation_notices(self, text, name="01_species/ficha.md"):
        path = self.root / name
        path.parent.mkdir(exist_ok=True)
        path.write_text(text, encoding="utf-8")
        counts, errors, pending = audit(self.root)
        self.assertEqual(errors, [])
        notices = [note for note in pending if "cifra atribuida" in note]
        self.assertEqual(counts["unlocated_citation"], len(notices))
        return notices

    def test_figure_citing_a_paper_without_location_is_flagged(self):
        notices = self.citation_notices("El núcleo sube 4–8 °C (paper_026).\n")
        self.assertEqual(len(notices), 1)
        self.assertIn("línea 1", notices[0])
        self.assertIn("paper_026", notices[0])

    def test_figure_with_a_recorded_location_is_not_flagged(self):
        for location in ("p. 12", "tabla 3", "Fig. 9d", "§2", "sección 4.1"):
            with self.subTest(location=location):
                self.assertEqual(self.citation_notices(
                    f"El núcleo sube 4–8 °C (paper_026, {location}).\n"), [])

    def test_citation_without_figure_is_not_flagged(self):
        self.assertEqual(self.citation_notices(
            "La inercia térmica está descrita (paper_026; ARK-012), ver DEC-033 de 2026.\n"
            "Cenicafé usa subproductos de café (paper_006). La mezcla lleva 20 % de salvado.\n"), [])

    def test_lead_in_citation_covers_the_line_and_internal_section_is_not_a_location(self):
        notices = self.citation_notices(
            "- **Calor metabólico (paper_026):** Hay inercia. El núcleo sube 4–8 °C "
            "(ver `incubation.md` §3).\n")
        self.assertEqual(len(notices), 1)

    def test_sentence_denying_the_attribution_and_research_notes_are_not_flagged(self):
        self.assertEqual(self.citation_notices("La cifra de 4–8 °C no está en paper_026.\n"), [])
        self.assertEqual(self.citation_notices(
            "El estudio usó 25 °C (paper_026).\n", "09_research/nota.md"), [])

    def test_metadata_yaml_is_checked(self):
        notices = self.citation_notices(
            "nota: x  # Delta mínimo de 4 °C (paper_026).\n", "metadata/notes.yaml")
        self.assertEqual(len(notices), 1)

    def test_overdue_pilots_and_tasks_warn_without_failing(self):
        (self.root / "ops.md").write_text("""# Piloto en Tenjo
Inicio 2026-01-01, revisión a más tardar el 2026-03-01.
| Revisión | Como máximo el 2026-09-01 |
# Otra sección
Revisión 2026-01-01
| Tarea | Fecha límite | Estado |
|---|---|---|
| Vieja | 2026-02-01 | Pendiente |
| Hecha | 2026-02-01 | ✅ |
| Futura | 2026-09-01 | Pendiente |
| Sin fecha | Continuo | Activo |
""")
        counts, errors, pending = audit(self.root, today=date(2026, 6, 1))
        self.assertEqual(errors, [])
        self.assertEqual(counts["overdue"], 2)
        self.assertIn("2026-03-01", pending[0])
        self.assertIn("Vieja", pending[1])

    def test_broken_references_and_duplicate_id(self):
        (self.root / "record.md").write_text("---\nrelated_documents: [missing.md, record.md#heading]\n---\n")
        (self.root / "metadata/species.yaml").write_text("""species:
  - {id: A, document: record.md}
  - {id: A, document: record.md}
""")
        (self.root / "metadata/substrates.yaml").write_text(
            "substrates: [{id: S, compatible_species: [A, B]}]\n")
        _, errors, _ = audit(self.root)
        self.assertEqual(len(errors), 3)
        for fragment in ("missing.md", "duplicado", "sin ficha B"):
            self.assertTrue(any(fragment in error for error in errors))


if __name__ == "__main__":
    unittest.main()
