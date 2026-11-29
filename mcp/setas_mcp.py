#!/usr/bin/env python3
"""
MCP Server — Setas de la Peña
Expone conocimiento operacional del cultivo (parámetros, sensores, inventario, SOPs)
a Claude y ChatGPT vía stdio transport (local Mac).

Fuente de datos: los parámetros por especie, la especie prioritaria, el
inventario de equipos/consumibles y los sensores se leen EN VIVO, en cada
llamada, de `knowledge_base/metadata/*.yaml`. Antes estaban copiados aquí y se
desincronizaron (djamor como especie prioritaria tras DEC-013; «parámetros
validados» que no lo eran). Solo la arquitectura de automatización y los SOPs
siguen embebidos, y remiten al KB para cualquier valor numérico de especie.

species.yaml separa tres clases de valor (ver su encabezado y
field-os-simulador/setas-os/room-cycle-targets.js): operativo, literatura
(`literature_*` / `*_literature*`, no es consigna) y null (sin valor aprobado).
Este servidor conserva esa separación; nunca presenta literatura como consigna.
"""

import json
import datetime
import re
from pathlib import Path
from typing import Optional, List
from enum import Enum

import yaml
from pydantic import BaseModel, Field, ConfigDict
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("setas_mcp")

REPO_ROOT = Path(__file__).resolve().parents[1]
KB = REPO_ROOT / "knowledge_base"

# ---------------------------------------------------------------------------
# ENUMS
# ---------------------------------------------------------------------------

class ResponseFormat(str, Enum):
    MARKDOWN = "markdown"
    JSON = "json"

class Especie(str, Enum):
    DJAMOR = "p_djamor"
    LIONS_MANE = "h_erinaceus"
    SHIITAKE = "lentinula_edodes"
    OYSTER = "p_ostreatus"
    REISHI = "ganoderma_lucidum"
    ALL = "all"

class Fase(str, Enum):
    INCUBACION = "incubacion"
    FRUITING = "fruiting"
    ALL = "all"

# Clave pública del tool → id en knowledge_base/metadata/species.yaml.
ESPECIE_A_KB = {
    "p_djamor": "pleurotus_djamor",
    "h_erinaceus": "hericium_erinaceus",
    "lentinula_edodes": "lentinula_edodes",
    "p_ostreatus": "pleurotus_ostreatus",
    "ganoderma_lucidum": "ganoderma_lucidum",
}

# Claves operativas de species.yaml (las que room-cycle-targets.js trata como
# consigna aprobada cuando no son null).
CLAVES_OPERATIVAS = (
    "incubation_temp_c", "incubation_temp_optimal_c", "incubation_core_temp_max_c",
    "fruiting_temp_c", "humidity_percent", "fruiting_co2_ppm_max", "fae_per_hour",
)
CLAVES_DESCRIPTIVAS = {
    "id", "common_name", "scientific_name", "priority", "phase", "document", "status_notes",
}

# ---------------------------------------------------------------------------
# KNOWLEDGE BASE — lectura en vivo
# ---------------------------------------------------------------------------

class KBNoDisponible(RuntimeError):
    pass


def _load_yaml(rel: str) -> dict:
    path = KB / rel
    if not path.is_file():
        raise KBNoDisponible(f"No existe {path.relative_to(REPO_ROOT)}; este servidor lee el KB del repo.")
    return yaml.safe_load(path.read_text(encoding="utf-8")) or {}


def _frontmatter(rel: str) -> dict:
    path = KB / rel
    if not path.is_file():
        return {}
    m = re.match(r"^---\n(.*?)\n---\n", path.read_text(encoding="utf-8"), re.DOTALL)
    return (yaml.safe_load(m.group(1)) or {}) if m else {}


def _species_by_id() -> dict:
    return {s["id"]: s for s in _load_yaml("metadata/species.yaml").get("species", [])}


def _clase(key: str) -> str:
    if key in CLAVES_OPERATIVAS:
        return "operativo"
    if key.startswith("literature_") or "_literature" in key:
        return "literatura"
    return "otros"


def _fase_de(key: str) -> str:
    if key.startswith("incubation") or key.startswith("literature_incubation") or "inoculation" in key:
        return "incubacion"
    if any(t in key for t in ("fruiting", "humidity", "co2", "fae", "light", "primordia", "cold_shock")):
        return "fruiting"
    return "general"


def _ficha(kb_id: str, sp: dict, fase: Fase) -> dict:
    grupos: dict = {"operativo": {}, "literatura": {}, "otros": {}}
    for key, value in sp.items():
        if key in CLAVES_DESCRIPTIVAS:
            continue
        f = _fase_de(key)
        if fase != Fase.ALL and f not in (fase.value, "general"):
            continue
        clase = _clase(key)
        if clase == "operativo" and value is None:
            value = "sin valor aprobado (null)"
        elif value is None:
            continue
        grupos[clase][key] = value
    return {
        "nombre_comun": sp.get("common_name"),
        "nombre_cientifico": sp.get("scientific_name"),
        "prioridad": sp.get("priority"),
        "fase_proyecto": sp.get("phase"),
        "documento": f"knowledge_base/{sp.get('document')}",
        "valores_operativos": grupos["operativo"],
        "referencias_de_literatura": grupos["literatura"],
        "otros_datos": grupos["otros"],
        "notas": sp.get("status_notes"),
    }


AVISO_PARAMETROS = (
    "Fuente: knowledge_base/metadata/species.yaml (leído en vivo). "
    "Los valores de literatura no son consignas. Un valor operativo null significa que no hay "
    "valor aprobado: decide la especificación del lote. Ningún setpoint de producción está "
    "aprobado salvo lo que indiquen CURRENT_OPERATIONS.md y DECISIONS.md."
)

# Arquitectura de automatización (DEC-001). Embebida: no tiene registro
# estructurado en el KB. El estado vivo está en CURRENT_OPERATIONS.md.
AUTOMATIZACION_DB = {
    "arquitectura": {
        "control_local": "ESP32-WROOM-32 por Martha Tent (autónomo aunque HA/red fallen)",
        "supervision": "Home Assistant en Raspberry Pi 4",
        "firmware": "ESPHome",
        "filosofia": "Cada carpa funciona de forma autónoma; HA es supervisión, no control crítico.",
    },
    "sensores": {
        "t_hr_preferido": {
            "modelo": "AC Infinity SHT3x",
            "chip": "Sensirion SHT3x",
            "esphome_component": "sht3xd",
            "i2c_address": "0x44",
            "notas": "Verificar pinout con multímetro antes de instalar. Sin pull-ups externos inicialmente.",
        },
        "t_hr_redundancia": "Inkbird IBS-TH2 Plus (BLE, verificación cruzada independiente)",
        "co2": {
            "modelo": "Sensirion SCD30 (o MH-Z19C mientras el SCD30 no esté verificado)",
            "nota_altitud": "Compensar altitud Tenjo (~2600 m s.n.m.) en ESPHome",
            "nota_inventario": "Disponibilidad real: ver setas_get_sensores (lee metadata/equipment.yaml).",
        },
        "descartados": [
            "VIVOSUN H05 sensor integrado (sesgo HR +30–35%)",
            "Breakouts SHT31/SHT45 expuestos",
            "Sondas DAUERHAFT genéricas",
        ],
    },
    "actuadores": {
        "extractor": "AC Infinity Cloudline H4 (4\", IP65)",
        "humidificador": "AC Infinity CloudForge T7 (15L, VPD)",
        "calefaccion": "Calefactor cerámico PTC ambiental (heat mat descartado)",
        "controlador_comercial": "Controller 69 Pro para H4/T7 en evaluación (DEC-025, propuesta; no aprobada)",
    },
    "proteccion_fisica": {
        "electronica": "Toda fuera de la carpa (TICONN IP67)",
        "dentro_carpa": "Solo sondas T/HR, SCD30, ventiladores, actuadores",
        "grado_proteccion": "IP65+ para equipos dentro; IP67 para cajas electrónica",
    },
    "ventilacion": {
        "posicion_exhaust": "Arriba (techo), provisional — validar posición por flujo y CO₂ multipunto (04_facility/comprehensive_guide.md). El CO₂ es más denso que el aire; la posición no se justifica por que «suba».",
        "balance": "Exhaust ~90% del intake → presión ligeramente positiva",
        "cloudlab_volume": "101.7 ft3 / 2.88 m3 (120×120×200 cm)",
        "effective_cfm_for_5_8_ach": "8.5–13.6 CFM medios (cálculo de referencia para 5–8 ACH; no es un objetivo aprobado)",
        "formula": "ACH = caudal_efectivo_CFM × duty_cycle × 60 / volumen_ft3",
        "h4_nota": "Máximo nominal 212 CFM; medir caudal instalado con ductos/filtros/compuertas",
        "control": "CO₂ primario; línea base y failsafe después de commissioning",
    },
    "estado_actual": {
        "fuente": "knowledge_base/CURRENT_OPERATIONS.md (estado vivo); este servidor no lo duplica",
        "fae_control": "No declarar operativo hasta medir caudal y validar control por CO₂",
    },
    "plan_validacion": [
        "1. Armar banco pruebas: 1× ESP32 + 1× sonda SHT3x + 1× SCD30 + 1× relé",
        "2. Ejecutar escáner I²C, confirmar address 0x44",
        "3. Integrar ESPHome + Home Assistant",
        "4. Operar varios días continuos",
        "5. Validar: estabilidad I²C, deriva sensores, comportamiento >85% HR",
        "6. Solo replicar a producción tras validación exitosa",
    ],
}

# ---------------------------------------------------------------------------
# SHARED UTILITIES
# ---------------------------------------------------------------------------

def _fmt(data: dict | list, fmt: ResponseFormat, title: str = "") -> str:
    if fmt == ResponseFormat.JSON:
        return json.dumps(data, ensure_ascii=False, indent=2)
    # Markdown: simple recursive render
    lines = [f"# {title}", ""] if title else []
    lines.append(_to_md(data))
    return "\n".join(lines)

def _to_md(obj, indent: int = 0) -> str:
    pad = "  " * indent
    if isinstance(obj, dict):
        lines = []
        for k, v in obj.items():
            if isinstance(v, (dict, list)):
                lines.append(f"{pad}**{k}:**")
                lines.append(_to_md(v, indent + 1))
            else:
                lines.append(f"{pad}**{k}:** {v}")
        return "\n".join(lines)
    elif isinstance(obj, list):
        return "\n".join(f"{pad}- {_to_md(i, indent) if isinstance(i, (dict, list)) else i}" for i in obj)
    else:
        return str(obj)


# ---------------------------------------------------------------------------
# TOOLS — CULTIVO PARAMS
# ---------------------------------------------------------------------------

class GetParametrosInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    especie: Especie = Field(default=Especie.ALL, description="Especie a consultar. 'all' retorna todas.")
    fase: Fase = Field(default=Fase.ALL, description="'incubacion', 'fruiting', o 'all'.")
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

@mcp.tool(
    name="setas_get_parametros",
    annotations={
        "title": "Parámetros de Cultivo por Especie (knowledge base)",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_get_parametros(params: GetParametrosInput) -> str:
    """Retorna los parámetros de cultivo por especie y fase leídos de knowledge_base/metadata/species.yaml.

    Separa valores operativos (consigna aprobada o null = sin valor aprobado) de
    referencias de literatura (no son consignas). Cubre L. edodes, H. erinaceus,
    P. djamor, P. ostreatus y G. lucidum.

    Args:
        params (GetParametrosInput):
            - especie: 'lentinula_edodes' | 'h_erinaceus' | 'p_djamor' | 'p_ostreatus' | 'ganoderma_lucidum' | 'all'
            - fase: 'incubacion' | 'fruiting' | 'all'
            - response_format: 'markdown' | 'json'

    Returns:
        str: Parámetros formateados según response_format, con aviso de procedencia.
    """
    try:
        especies = _species_by_id()
    except KBNoDisponible as exc:
        return f"Error: {exc}"
    claves = list(ESPECIE_A_KB) if params.especie == Especie.ALL else [params.especie.value]
    result = {"aviso": AVISO_PARAMETROS}
    for key in claves:
        kb_id = ESPECIE_A_KB[key]
        if kb_id not in especies:
            result[key] = f"Sin ficha en species.yaml ({kb_id})"
            continue
        result[key] = _ficha(kb_id, especies[kb_id], params.fase)
    titulo = f"Parámetros de Cultivo — {params.especie.value} / {params.fase.value}"
    return _fmt(result, params.response_format, titulo)


class GetFAEInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    especie: Especie = Field(default=Especie.SHIITAKE)
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

@mcp.tool(
    name="setas_get_fae",
    annotations={
        "title": "Protocolo FAE por Especie",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_get_fae(params: GetFAEInput) -> str:
    """Retorna el estado de FAE para la especie indicada y los datos de ventilación de la carpa.

    El CO₂ máximo y las renovaciones por hora salen de species.yaml (null = sin
    valor aprobado). El control de ventilación requiere commissioning con caudal
    medido; no se infieren ACH de minutos de ventilador.

    Args:
        params (GetFAEInput):
            - especie: especie a consultar (default: lentinula_edodes, especie prioritaria por DEC-013)
            - response_format: 'markdown' | 'json'

    Returns:
        str: Estado FAE + datos de ventilación de la carpa.
    """
    if params.especie == Especie.ALL:
        return "Error: indica una especie concreta."
    try:
        sp = _species_by_id().get(ESPECIE_A_KB[params.especie.value])
    except KBNoDisponible as exc:
        return f"Error: {exc}"
    if sp is None:
        return f"Error: especie '{params.especie.value}' sin ficha en species.yaml."

    def _v(key):
        value = sp.get(key)
        return "sin valor aprobado (null)" if value is None else value

    fae_data = {
        "especie": sp.get("common_name"),
        "fuente": "knowledge_base/metadata/species.yaml",
        "fae_per_hour": _v("fae_per_hour"),
        "fruiting_co2_ppm_max": _v("fruiting_co2_ppm_max"),
        "estado": (
            "Sin ciclo FAE aprobado: la ventilación se fija en la especificación del lote "
            "y requiere commissioning con caudal efectivo medido."
        ),
        "ventilacion_carpa": AUTOMATIZACION_DB["ventilacion"],
        "notas": sp.get("status_notes"),
    }
    return _fmt(fae_data, params.response_format, f"Protocolo FAE — {sp.get('common_name')}")

# ---------------------------------------------------------------------------
# TOOLS — SENSOR / AUTOMATIZACIÓN
# ---------------------------------------------------------------------------

class GetAutomatizacionInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    seccion: str = Field(
        default="all",
        description="Sección: 'arquitectura' | 'sensores' | 'actuadores' | 'proteccion_fisica' | 'ventilacion' | 'estado_actual' | 'plan_validacion' | 'all'",
    )
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

SECCIONES_VALIDAS = {"arquitectura", "sensores", "actuadores", "proteccion_fisica", "ventilacion", "estado_actual", "plan_validacion", "all"}

@mcp.tool(
    name="setas_get_automatizacion",
    annotations={
        "title": "Arquitectura de Automatización",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_get_automatizacion(params: GetAutomatizacionInput) -> str:
    """Retorna la arquitectura del sistema de automatización ESP32/ESPHome/HA (DEC-001).

    Cubre: arquitectura general, sensores previstos, actuadores, protección física
    IP65/IP67, ventilación y plan de validación del banco de pruebas. El estado
    vivo de la instalación está en knowledge_base/CURRENT_OPERATIONS.md.

    Args:
        params (GetAutomatizacionInput):
            - seccion: sección específica o 'all'
            - response_format: 'markdown' | 'json'

    Returns:
        str: Datos de automatización formateados.
    """
    if params.seccion not in SECCIONES_VALIDAS:
        return f"Error: sección '{params.seccion}' no válida. Opciones: {sorted(SECCIONES_VALIDAS)}"
    data = AUTOMATIZACION_DB if params.seccion == "all" else AUTOMATIZACION_DB.get(params.seccion, {})
    return _fmt(data, params.response_format, f"Automatización — {params.seccion}")


def _equipos(categoria_prefix: tuple[str, ...] = ()) -> list[dict]:
    items = _load_yaml("metadata/equipment.yaml").get("inventory", []) or []
    out = []
    for it in items:
        if categoria_prefix and not str(it.get("category", "")).startswith(categoria_prefix):
            continue
        out.append({
            "id": it.get("id"),
            "nombre": it.get("name"),
            "categoria": it.get("category"),
            "cantidad": it.get("quantity"),
            "estado": it.get("status"),
            "ubicacion": it.get("location"),
            "ultima_verificacion_fisica": it.get("last_physical_verification"),
            "evidencia": it.get("evidence_status"),
        })
    return out


class GetSensoresInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

@mcp.tool(
    name="setas_get_sensores",
    annotations={
        "title": "Sensores Registrados",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_get_sensores(params: GetSensoresInput) -> str:
    """Retorna los sensores registrados en knowledge_base/metadata/equipment.yaml y las reglas de uso.

    Incluye estado y última verificación física de cada sensor, sensores
    descartados y advertencias de calibración.

    Args:
        params (GetSensoresInput):
            - response_format: 'markdown' | 'json'

    Returns:
        str: Sensores registrados con notas operacionales críticas.
    """
    try:
        sensores = _equipos(("sensor",))
    except KBNoDisponible as exc:
        return f"Error: {exc}"
    data = {
        "fuente": "knowledge_base/metadata/equipment.yaml (leído en vivo)",
        "sensores_registrados": sensores,
        "sensores_previstos": {
            "t_hr_produccion": AUTOMATIZACION_DB["sensores"]["t_hr_preferido"],
            "t_hr_redundancia": AUTOMATIZACION_DB["sensores"]["t_hr_redundancia"],
            "co2": AUTOMATIZACION_DB["sensores"]["co2"],
        },
        "sensores_descartados": AUTOMATIZACION_DB["sensores"]["descartados"],
        "dew_point_nota": (
            "El sensor RH mide % saturación, NO confirma dew point en caps. "
            "Indicador práctico: tiny droplets en caps = dew point confirmado. "
            "Necesitas HR% + T° ambiente + T° superficie para verificar condensación real."
        ),
    }
    return _fmt(data, params.response_format, "Sensores Registrados")

# ---------------------------------------------------------------------------
# TOOLS — INVENTARIO
# ---------------------------------------------------------------------------

class GetInventarioInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    categoria: str = Field(
        default="all",
        description="'equipos' | 'consumibles' | 'excluidos' | 'all'",
    )
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

CATEGORIAS_INV = {"equipos", "consumibles", "excluidos", "all"}

@mcp.tool(
    name="setas_get_inventario",
    annotations={
        "title": "Inventario de Equipos y Consumibles",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_get_inventario(params: GetInventarioInput) -> str:
    """Retorna el inventario de equipos y consumibles leído de knowledge_base/metadata/.

    'equipos' = equipment.yaml › inventory; 'consumibles' = consumables.yaml ›
    inventory; 'excluidos' = pedidos no entregados o equipos que no se tienen.

    Args:
        params (GetInventarioInput):
            - categoria: 'equipos' | 'consumibles' | 'excluidos' | 'all'
            - response_format: 'markdown' | 'json'

    Returns:
        str: Inventario con estado, ubicación y última verificación física.
    """
    if params.categoria not in CATEGORIAS_INV:
        return f"Error: categoría '{params.categoria}' no válida. Opciones: {sorted(CATEGORIAS_INV)}"
    try:
        equipment = _load_yaml("metadata/equipment.yaml")
        consumables = _load_yaml("metadata/consumables.yaml")
    except KBNoDisponible as exc:
        return f"Error: {exc}"
    data: dict = {"fuente": "knowledge_base/metadata/equipment.yaml y consumables.yaml (leídos en vivo)"}
    if params.categoria in ("equipos", "all"):
        data["equipos"] = _equipos()
    if params.categoria in ("consumibles", "all"):
        data["consumibles"] = [
            {k: it.get(k) for k in ("id", "name", "category", "quantity", "unit", "status", "last_physical_verification")}
            for it in consumables.get("inventory", []) or []
        ]
    if params.categoria in ("excluidos", "all"):
        data["excluidos"] = equipment.get("excluded_or_not_owned", []) or []
    return _fmt(data, params.response_format, f"Inventario — {params.categoria}")


# Estados que indican que el registro no está confirmado físicamente.
_ESTADO_POR_VERIFICAR = re.compile(r"unverified|uncommissioned|needs_physical_count|quantity_unknown")


class GetPedidosPendientesInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

@mcp.tool(
    name="setas_get_pedidos_pendientes",
    annotations={
        "title": "Registros por Verificar y Cola de Reconciliación",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_get_pedidos_pendientes(params: GetPedidosPendientesInput) -> str:
    """Retorna equipos y consumibles cuyo registro falta verificar físicamente, y las colas de reconciliación.

    Lee knowledge_base/metadata/equipment.yaml y consumables.yaml. Un estado
    'unverified', 'uncommissioned', 'needs_physical_count' o 'quantity_unknown'
    significa que el registro no está confirmado en campo.

    Args:
        params (GetPedidosPendientesInput):
            - response_format: 'markdown' | 'json'

    Returns:
        str: Registros por verificar + colas de reconciliación.
    """
    try:
        equipment = _load_yaml("metadata/equipment.yaml")
        consumables = _load_yaml("metadata/consumables.yaml")
    except KBNoDisponible as exc:
        return f"Error: {exc}"
    por_verificar = [
        {k: it.get(k) for k in ("id", "name", "status", "last_physical_verification")}
        for it in (equipment.get("inventory", []) or []) + (consumables.get("inventory", []) or [])
        if _ESTADO_POR_VERIFICAR.search(str(it.get("status", "")))
    ]
    data = {
        "fecha_consulta": datetime.date.today().isoformat(),
        "fuente": "knowledge_base/metadata/equipment.yaml y consumables.yaml",
        "por_verificar": por_verificar,
        "reconciliacion_equipos": equipment.get("reconciliation_queue", []) or [],
        "reconciliacion_consumibles": consumables.get("reconciliation_queue", []) or [],
    }
    return _fmt(data, params.response_format, "Registros por Verificar")


# ---------------------------------------------------------------------------
# TOOLS — DOCUMENTO / CONTEXTO GENERAL
# ---------------------------------------------------------------------------

class GetContextoInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

@mcp.tool(
    name="setas_get_contexto_proyecto",
    annotations={
        "title": "Contexto General del Proyecto",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_get_contexto_proyecto(params: GetContextoInput) -> str:
    """Retorna el contexto general de Setas de la Peña.

    Incluye descripción del proyecto, especies con su prioridad y fase
    (species.yaml), dónde está el estado operacional vivo y las reglas de
    autoridad del KB. No sustituye a CURRENT_OPERATIONS.md ni a DECISIONS.md.

    Args:
        params (GetContextoInput):
            - response_format: 'markdown' | 'json'

    Returns:
        str: Resumen ejecutivo del proyecto.
    """
    try:
        especies = sorted(_species_by_id().values(), key=lambda s: s.get("priority") or 99)
    except KBNoDisponible as exc:
        return f"Error: {exc}"
    prioritaria = especies[0] if especies else {}
    ops = _frontmatter("CURRENT_OPERATIONS.md")
    data = {
        "proyecto": "Setas de la Peña",
        "ubicacion": "Tenjo, Colombia (~2600 m s.n.m.)",
        "objetivo": "Cultivo de setas para productos culinarios y medicinales. Automatización modular y escalable.",
        "operacion": "Sebastián opera remotamente; cuidador físico en Tenjo ejecuta acciones en campo.",
        "especie_prioridad": (
            f"{prioritaria.get('id')} ({prioritaria.get('common_name')}) — fase {prioritaria.get('phase')}; "
            "ver DEC-013"
        ),
        "especies": [
            {"id": s.get("id"), "prioridad": s.get("priority"), "fase": s.get("phase")} for s in especies
        ],
        "estado_operacional": {
            "fuente": "knowledge_base/CURRENT_OPERATIONS.md",
            "ultima_revision": str(ops.get("last_reviewed", "desconocida")),
            "nota": "Para el estado vivo (lotes, equipos, bloqueos) leer ese archivo, p. ej. con setas_bridge_read_file.",
        },
        "autoridad": (
            "Precedencia: SETAS_DE_LA_PENA_CANON.md §14. Reglas de agentes: knowledge_base/AGENTS.md. "
            "El estado operacional describe lo que pasa; no establece qué es correcto."
        ),
        "division_tareas_IA": {
            "Claude": [
                "Protocolos técnicos y SOPs",
                "Documentación para socios/empleados/clientes",
                "Análisis de automatización y arquitectura",
            ],
            "ChatGPT": [
                "Contenido de marketing y branding",
                "Generación de imágenes (DALL-E)",
                "Borradores creativos y copy",
            ],
        },
        "protocolo_verificacion": (
            "Toda información técnica debe validarse en Tier 1 (papers/estudios) "
            "o Tier 2 (fabricantes, Cornell, NAMA) antes de aplicarse en campo. "
            "Registro técnico-agrónomo; no lenguaje místico."
        ),
    }
    return _fmt(data, params.response_format, "Contexto — Setas de la Peña")


class GenerarSOPInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    proceso: str = Field(
        ...,
        description="Proceso a documentar. Opciones: 'inoculacion' | 'fruiting_setup' | 'cosecha' | 'fae_check' | 'sensor_check'",
        min_length=3,
        max_length=50,
    )
    especie: Especie = Field(default=Especie.SHIITAKE)
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

SOPS = {
    "inoculacion": {
        "nombre": "SOP — Inoculación de Sustrato",
        "objetivo": "Inocular sustrato con spawn de forma aséptica para minimizar contaminación.",
        "pasos": [
            "1. Preparar área de trabajo: limpiar con alcohol 70%, usar mascarilla y guantes.",
            "2. Verificar sustrato: temperatura <28°C antes de inocular.",
            "3. Abrir bolsa de spawn en área limpia; no exponer más de 30 seg.",
            "4. Mezclar spawn con sustrato a la tasa de la especificación del lote (no hay tasa aprobada; las fuentes del KB reportan 2–7,5 %, ver 03_spawn/grain_spawn.md). Registrar si la base es húmeda o seca.",
            "5. Sellar bolsa inmediatamente (termosellado o filtro de microporo).",
            "6. Etiquetar: especie, fecha, lote.",
            "7. Trasladar a zona de incubación: T° objetivo según especie.",
        ],
        "parametros_criticos": ["Temperatura sustrato <28°C", "Área de trabajo limpia", "Velocidad de proceso"],
    },
    "fruiting_setup": {
        "nombre": "SOP — Setup Cámara de Fructificación",
        "objetivo": "Configurar cámara/carpa para inducir fructificación.",
        "pasos": [
            "1. Verificar bloque/bolsa: micelio blanco homogéneo sin manchas verdes/negras.",
            "2. Hacer cortes en la bolsa para exposición (fruiting holes).",
            "3. Colocar en carpa; ajustar altura y spacing entre bloques.",
            "4. Configurar humidificador: según especie (ver setas_get_parametros).",
            "5. Configurar ventilación por CO₂ usando la línea base obtenida en commissioning (ver setas_get_fae).",
            "6. Verificar posición del exhaust según la configuración validada en commissioning (provisional: parte superior).",
            "7. Ajustar luz según la especie y la especificación del lote (ver setas_get_parametros).",
            "8. Registrar fecha de inicio de fruiting en bitácora.",
        ],
        "parametros_criticos": ["HR objetivo", "CO₂ en rango", "Caudal efectivo validado", "Posición de exhaust validada"],
    },
    "cosecha": {
        "nombre": "SOP — Cosecha",
        "objetivo": "Cosechar en momento óptimo para máximo yield y calidad.",
        "pasos": [
            "1. Indicador visual: caps comenzando a enrollar bordes hacia arriba (antes de liberar esporas).",
            "2. Cosechar torciendo suavemente en sentido antihorario (no cortar — evitar muñones).",
            "3. Limpiar zona de fructificación: remover bases residuales con cuchillo limpio.",
            "4. Pesar y registrar yield por bloque en bitácora.",
            "5. Remojar/rehidratar bloque 12–24h si se busca segunda oleada.",
            "6. Mantener condiciones FAE y HR durante recuperación.",
        ],
        "parametros_criticos": ["Timing antes de liberación de esporas", "Limpieza de muñones"],
    },
    "fae_check": {
        "nombre": "SOP — Verificación FAE Diaria",
        "objetivo": "Confirmar que el sistema de ventilación opera en parámetros correctos.",
        "pasos": [
            "1. Verificar que el extractor esté operando (audición o tacto en salida).",
            "2. Revisar lectura CO₂ en HA dashboard: debe estar en rango de especie.",
            "3. Verificar caudal/estado del extractor y la respuesta del CO₂ contra la línea base de commissioning.",
            "4. Comprobar que no haya obstrucciones en intake ni exhaust.",
            "5. Registrar lectura CO₂ en bitácora (hora, valor).",
            "6. Si CO₂ > umbral: revisar sensor, obstrucciones y aumentar ventilación gradualmente.",
        ],
        "parametros_criticos": ["CO₂ en rango", "Extractor operativo", "Caudal efectivo documentado"],
    },
    "sensor_check": {
        "nombre": "SOP — Verificación de Sensores",
        "objetivo": "Confirmar que todos los sensores reportan valores confiables.",
        "pasos": [
            "1. Comparar lectura SHT3x (ESP32/HA) vs Inkbird IBS-TH2 (BLE app).",
            "2. Diferencia aceptable T°: ±0.5°C. HR: ±3%.",
            "3. Si diferencia > aceptable: verificar posición de sonda (lejos de difusor y exhaust).",
            "4. Revisar lectura SCD30: compensación altitud activa en ESPHome (Tenjo 2600m).",
            "5. Verificar visual HR: tiny droplets en paredes que evaporan = 85–90% ✅.",
            "6. Registrar cualquier deriva en bitácora para seguimiento.",
            "7. NUNCA confiar en sensor integrado del VIVOSUN H05 (sesgo +30–35%).",
        ],
        "parametros_criticos": ["Comparación cruzada SHT3x vs Inkbird", "Compensación altitud SCD30"],
    },
}

@mcp.tool(
    name="setas_generar_sop",
    annotations={
        "title": "Generar SOP de Proceso",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_generar_sop(params: GenerarSOPInput) -> str:
    """Genera un Procedimiento Operacional Estándar (SOP) para el proceso indicado.

    SOPs disponibles: 'inoculacion', 'fruiting_setup', 'cosecha', 'fae_check', 'sensor_check'.
    Adjunta los parámetros de la especie leídos de species.yaml (operativos y de literatura).

    Args:
        params (GenerarSOPInput):
            - proceso: nombre del proceso
            - especie: especie de referencia (default: lentinula_edodes)
            - response_format: 'markdown' | 'json'

    Returns:
        str: SOP formateado para el cuidador en campo.

    Error: Si el proceso no existe, retorna lista de SOPs disponibles.
    """
    if params.proceso not in SOPS:
        return (
            f"Error: proceso '{params.proceso}' no encontrado. "
            f"SOPs disponibles: {list(SOPS.keys())}"
        )
    sop = SOPS[params.proceso].copy()
    if params.especie != Especie.ALL:
        try:
            sp = _species_by_id().get(ESPECIE_A_KB[params.especie.value])
        except KBNoDisponible as exc:
            return f"Error: {exc}"
        if sp is not None:
            sop["parametros_especie"] = _ficha(ESPECIE_A_KB[params.especie.value], sp, Fase.ALL)
            sop["parametros_especie"]["aviso"] = AVISO_PARAMETROS
    return _fmt(sop, params.response_format, sop["nombre"])


class ListToolsInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN)

@mcp.tool(
    name="setas_list_tools",
    annotations={
        "title": "Lista de Herramientas Disponibles",
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
)
async def setas_list_tools(params: ListToolsInput) -> str:
    """Lista todos los tools disponibles en este MCP con descripción breve.

    Returns:
        str: Catálogo de tools con descripción y parámetros principales.
    """
    tools = {
        "setas_get_contexto_proyecto": "Contexto general: especies y prioridad (species.yaml), dónde está el estado vivo y reglas de autoridad.",
        "setas_get_parametros": "Parámetros por especie y fase desde species.yaml: operativos vs literatura.",
        "setas_get_fae": "CO₂ máximo y FAE por especie (species.yaml) + datos de ventilación de la carpa.",
        "setas_get_sensores": "Sensores registrados en equipment.yaml + reglas de uso y descartados.",
        "setas_get_automatizacion": "Arquitectura ESP32/ESPHome/HA por sección (DEC-001).",
        "setas_get_inventario": "Equipos, consumibles y excluidos desde metadata/*.yaml.",
        "setas_get_pedidos_pendientes": "Registros por verificar físicamente + colas de reconciliación.",
        "setas_generar_sop": "Genera SOPs: inoculacion | fruiting_setup | cosecha | fae_check | sensor_check.",
        "setas_list_tools": "Este tool — catálogo de herramientas disponibles.",
    }
    return _fmt(tools, params.response_format, "Setas de la Peña MCP — Tools Disponibles")


# ---------------------------------------------------------------------------
# ENTRYPOINT
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    mcp.run()
