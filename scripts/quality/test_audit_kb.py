import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from audit_kb import audit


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
