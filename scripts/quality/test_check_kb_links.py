#!/usr/bin/env python3
"""Regresiones del verificador de enlaces de la base de conocimiento.

Fijan las dos reglas que hacen que el verificador sea útil en vez de ruidoso:
el slug de GitHub no colapsa guiones consecutivos (un encabezado con raya deja
dos), y los bloques de código no son enlaces.
"""

import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from check_kb_links import check, slugify, strip_code_blocks


class Slugify(unittest.TestCase):
    def test_em_dash_leaves_two_hyphens(self):
        # `DECISIONS.md` usa «DEC-019 — Lote 1…»: al retirar la raya quedan dos
        # espacios y GitHub los convierte en dos guiones, no en uno.
        self.assertEqual(
            slugify("DEC-019 — Lote 1 de shiitake con cepa no identificada"),
            "dec-019--lote-1-de-shiitake-con-cepa-no-identificada",
        )

    def test_colon_leaves_one_hyphen(self):
        self.assertEqual(
            slugify("Tratamiento de Sustrato: Pasteurización y Esterilización"),
            "tratamiento-de-sustrato-pasteurización-y-esterilización",
        )

    def test_accents_and_markup_survive_as_github_renders_them(self):
        self.assertEqual(slugify("Adecuación para Laboratorio de I+D"), "adecuación-para-laboratorio-de-id")
        self.assertEqual(slugify("`código` y **énfasis**"), "código-y-énfasis")


class StripCodeBlocks(unittest.TestCase):
    def test_fenced_block_is_blanked_and_line_count_kept(self):
        text = "a\n```yaml\n[x](no-existe.md)\n```\nb"
        self.assertEqual(strip_code_blocks(text).split("\n"), ["a", "", "", "", "b"])


class Check(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

    def write(self, name: str, body: str) -> Path:
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(body, encoding="utf-8")
        return path

    def test_missing_target_anchor_and_doc_id(self):
        self.write("target.md", "---\ndocument_id: DOC-0001\n---\n\n## Una Sección\n")
        source = self.write(
            "source.md",
            "---\ndocument_id: DOC-0002\n---\n\n"
            "[ok](target.md#una-sección)\n"
            "[mala ancla](target.md#otra)\n"
            "[ausente](no-existe.md)\n"
            "[externo](https://example.org/x)\n"
            "Ver DOC-0001 y DOC-9999.\n",
        )
        findings = check([source, self.root / "target.md"])
        self.assertEqual(
            findings,
            [
                "source.md: ancla ausente `target.md#otra`",
                "source.md: destino ausente `no-existe.md`",
                "source.md: identificador citado inexistente DOC-9999",
            ],
        )

    def test_same_document_anchor_is_validated(self):
        source = self.write("toc.md", "---\ndocument_id: DOC-0003\n---\n\n[ir](#sección-real)\n\n## Sección Real\n")
        self.assertEqual(check([source]), [])
        bad = self.write("toc2.md", "---\ndocument_id: DOC-0004\n---\n\n[ir](#seccion-real)\n\n## Sección Real\n")
        self.assertEqual(check([bad]), ["toc2.md: ancla ausente `#seccion-real`"])

    def test_repeated_heading_gets_numeric_suffix(self):
        source = self.write(
            "dup.md",
            "---\ndocument_id: DOC-0005\n---\n\n[segunda](#notas)\n[tercera](#notas-1)\n\n## Notas\n\n## Notas\n",
        )
        self.assertEqual(check([source]), [])


if __name__ == "__main__":
    unittest.main()
