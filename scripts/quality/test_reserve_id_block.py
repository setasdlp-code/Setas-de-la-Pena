#!/usr/bin/env python3
"""Pruebas de la reserva de bloques de `document_id` (DEC-036).

Se ejecuta con: python3 scripts/quality/test_reserve_id_block.py

Cada caso arma un repositorio de mentira en un directorio temporal, porque la
herramienta lee los ids con `git ls-files` y la rama con `git rev-parse`.
"""

from __future__ import annotations

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import reserve_id_block as blocks  # noqa: E402

CABECERA = "epoch: 180\nblock_size: 20\nblocks: []\n"


class ReservaDeBloques(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root / "knowledge_base" / "00_project").mkdir(parents=True)
        (self.root / "knowledge_base" / "09_research").mkdir(parents=True)
        self.registry = self.root / "knowledge_base" / "00_project" / "id_blocks.yaml"
        self.registry.write_text(CABECERA, encoding="utf-8")
        for args in (
            ["init", "-q"],
            ["config", "user.email", "prueba@local"],
            ["config", "user.name", "prueba"],
            ["add", "-A"],
            ["commit", "-qm", "inicial"],
        ):
            subprocess.run(["git", *args], cwd=self.root, check=True, capture_output=True)
        # La herramienta resuelve rutas desde su propia ubicación, así que se
        # reapunta a este repositorio de mentira en vez de copiar el script.
        self._orig = (blocks.ROOT, blocks.KB, blocks.REGISTRY)
        blocks.ROOT, blocks.KB, blocks.REGISTRY = (
            self.root,
            self.root / "knowledge_base",
            self.registry,
        )
        self.addCleanup(self._restore)

    def _restore(self) -> None:
        blocks.ROOT, blocks.KB, blocks.REGISTRY = self._orig

    def documento(self, nombre: str, doc_id: str) -> None:
        path = self.root / "knowledge_base" / "09_research" / nombre
        path.write_text(f"---\ndocument_id: {doc_id}\n---\n\n# {nombre}\n", encoding="utf-8")
        subprocess.run(["git", "add", "-A"], cwd=self.root, check=True, capture_output=True)

    def reservar(self, rama: str) -> dict:
        registry = blocks.load_registry()
        bloque = blocks.reserve(registry, blocks.used_doc_ids(), rama, "2026-12-24")
        blocks.write_registry(registry)
        return bloque

    def test_dos_ramas_reciben_bloques_disjuntos(self) -> None:
        # Es la razón de ser de todo esto: dos ramas simultáneas no comparten ids.
        a = self.reservar("claude/rama-a")
        b = self.reservar("claude/rama-b")
        self.assertEqual((a["start"], a["end"]), (180, 199))
        self.assertEqual((b["start"], b["end"]), (200, 219))
        self.assertGreater(b["start"], a["end"])

    def test_la_misma_rama_no_recibe_un_segundo_bloque_si_le_quedan_ids(self) -> None:
        primero = self.reservar("claude/rama-a")
        segundo = self.reservar("claude/rama-a")
        self.assertEqual(primero, segundo)

    def test_un_bloque_agotado_da_paso_a_otro_y_el_viejo_no_se_reutiliza(self) -> None:
        self.reservar("claude/rama-a")
        for n in range(180, 200):
            self.documento(f"doc{n}.md", f"DOC-{n:04d}")
        nuevo = self.reservar("claude/rama-a")
        self.assertEqual((nuevo["start"], nuevo["end"]), (200, 219))
        registry = blocks.load_registry()
        viejo = [b for b in registry["blocks"] if b["start"] == 180][0]
        self.assertEqual(viejo["status"], "exhausted")
        self.assertEqual(viejo["branch"], "claude/rama-a")

    def test_siguiente_id_libre_salta_los_ya_usados(self) -> None:
        bloque = self.reservar("claude/rama-a")
        self.documento("doc180.md", "DOC-0180")
        self.documento("doc181.md", "DOC-0181")
        registry = blocks.load_registry()
        self.assertEqual(blocks.next_free(registry, blocks.used_doc_ids(), bloque), 182)

    def test_un_id_desde_el_epoch_fuera_de_todo_bloque_es_un_error(self) -> None:
        self.documento("suelto.md", "DOC-0500")
        registry = blocks.load_registry()
        problemas = blocks.validate(registry, blocks.used_doc_ids())
        self.assertTrue(any("DOC-0500" in p and "fuera de todo bloque" in p for p in problemas))

    def test_los_ids_anteriores_al_epoch_no_necesitan_bloque(self) -> None:
        # §11.2: lo ya asignado no se toca. DOC-0179 y anteriores son previos a
        # la decisión y la compuerta no debe pedir que se renumeren.
        self.documento("viejo.md", "DOC-0179")
        registry = blocks.load_registry()
        self.assertEqual(blocks.validate(registry, blocks.used_doc_ids()), [])

    def test_dos_bloques_solapados_son_un_error(self) -> None:
        # El caso de dos ramas que reservan a la vez partiendo del mismo commit:
        # la fusión deja dos bloques pisándose y hay que mover el segundo.
        self.registry.write_text(
            "epoch: 180\nblock_size: 20\nblocks:\n"
            "- {start: 180, end: 199, branch: a, reserved_on: '2026-12-24', status: active}\n"
            "- {start: 190, end: 209, branch: b, reserved_on: '2026-12-24', status: active}\n",
            encoding="utf-8",
        )
        problemas = blocks.validate(blocks.load_registry(), {})
        self.assertTrue(any("solapados" in p for p in problemas))

    def test_un_bloque_anterior_al_epoch_es_un_error(self) -> None:
        self.registry.write_text(
            "epoch: 180\nblock_size: 20\nblocks:\n"
            "- {start: 170, end: 189, branch: a, reserved_on: '2026-12-24', status: active}\n",
            encoding="utf-8",
        )
        problemas = blocks.validate(blocks.load_registry(), {})
        self.assertTrue(any("antes del epoch" in p for p in problemas))

    def test_un_documento_nuevo_con_numero_bajo_el_epoch_queda_fuera(self) -> None:
        # El agujero que dejo DOC-0179 duplicado: un documento escrito el
        # 2026-12-25 tomo un numero publicado en main el dia anterior, y ni la
        # compuerta ni --verify lo vieron, porque ambos saltaban todo numero
        # por debajo del epoch. Un documento que la rama ANADE es nuevo: su id
        # sale de un bloque, valga lo que valga el numero (estandar 11.9).
        bloque = self.reservar("claude/rama-a")
        registry = blocks.load_registry()
        fuera = blocks.outside_block(registry, bloque, {179: "kb/nuevo.md"})
        self.assertEqual(fuera, {179: "kb/nuevo.md"})

    def test_un_documento_nuevo_dentro_del_bloque_pasa(self) -> None:
        bloque = self.reservar("claude/rama-a")
        registry = blocks.load_registry()
        self.assertEqual(blocks.outside_block(registry, bloque, {181: "kb/nuevo.md"}), {})

    def test_main_no_reserva_bloques(self) -> None:
        self.assertEqual(blocks.main(["--branch", "main"]), 1)

    def test_next_sin_bloque_falla_en_vez_de_inventar_uno(self) -> None:
        self.assertEqual(blocks.main(["--next", "--branch", "claude/sin-bloque"]), 1)

    def test_la_cabecera_del_registro_sobrevive_a_la_escritura(self) -> None:
        # Los comentarios explican por qué existe el archivo; perderlos al
        # reservar dejaría un YAML mudo.
        self.registry.write_text("# nota importante\n" + CABECERA, encoding="utf-8")
        self.reservar("claude/rama-a")
        self.assertIn("# nota importante", self.registry.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
