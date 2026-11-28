#!/usr/bin/env python3
"""Runtime smoke checks for the MCP server."""

from __future__ import annotations

import asyncio
import importlib.util
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]


def check_mcp() -> None:
    path = ROOT / "mcp/setas_mcp.py"
    spec = importlib.util.spec_from_file_location("setas_mcp", path)
    if spec is None or spec.loader is None:
        raise RuntimeError("No se pudo cargar mcp/setas_mcp.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    response = asyncio.run(module.setas_get_fae(module.GetFAEInput()))
    required = ("commissioning", "8.5", "13.6")
    if not all(value in response.lower() for value in required):
        raise AssertionError("El recurso MCP de FAE no expone commissioning y caudal requerido")

    # setas_mcp lee species.yaml en vivo: la especie prioritaria y los valores
    # deben salir del KB, no de una copia embebida (auditoría 2026-11-28).
    import json
    import yaml

    species = yaml.safe_load((ROOT / "knowledge_base/metadata/species.yaml").read_text(encoding="utf-8"))["species"]
    top = min(species, key=lambda s: s.get("priority") or 99)["id"]
    J = module.ResponseFormat.JSON
    ctx = json.loads(asyncio.run(module.setas_get_contexto_proyecto(module.GetContextoInput(response_format=J))))
    if not ctx["especie_prioridad"].startswith(top):
        raise AssertionError(f"setas_mcp no reporta la especie prioritaria de species.yaml ({top})")
    shiitake = next(s for s in species if s["id"] == "lentinula_edodes")
    params = json.loads(asyncio.run(module.setas_get_parametros(
        module.GetParametrosInput(especie="lentinula_edodes", response_format=J))))
    if params["lentinula_edodes"]["valores_operativos"].get("incubation_temp_c") != shiitake["incubation_temp_c"]:
        raise AssertionError("setas_get_parametros no refleja incubation_temp_c de species.yaml")
    if "validad" in (module.setas_get_parametros.__doc__ or "").lower():
        raise AssertionError("setas_get_parametros vuelve a describir sus valores como validados")


def main() -> None:
    check_mcp()
    print("Runtime smoke checks passed.")


if __name__ == "__main__":
    main()
