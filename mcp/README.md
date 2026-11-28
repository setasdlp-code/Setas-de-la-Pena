# Setas de la Peña — MCP Servers

Dos servidores MCP locales (stdio), independientes entre sí:

| Servidor | Datos | Uso |
|---|---|---|
| `setas_mcp.py` | Lee en vivo `knowledge_base/metadata/*.yaml` (especies, prioridad, inventario, sensores); solo la arquitectura de automatización y los SOPs están embebidos | Consultas estructuradas sobre cultivo, sin datos copiados que se desincronicen del KB |
| `setas_bridge_mcp.py` | Lee `knowledge_base/`, `field-os-simulador/` y docs del repo **en vivo desde disco** — sin datos hardcodeados | Puente de lectura para cualquier agente (Claude, ChatGPT, Codex, Antigravity); sus tools de propuesta escriben solo en `mcp/inbox/propuestas_kb.md`, nunca en el KB |

Ambos pueden correr en paralelo — no comparten estado ni se importan entre sí.

## Archivos

| Archivo | Descripción |
|---|---|
| `setas_mcp.py` | Servidor MCP principal (FastMCP/Python) — lee `knowledge_base/metadata/` en vivo |
| `setas_bridge_mcp.py` | Servidor puente (FastMCP/Python) — lectura en vivo del repo + bandeja de propuestas |
| `claude_desktop_config_snippet.json` | Snippet para `claude_desktop_config.json` (ambos servidores) |
| `chatgpt_system_prompt.md` | System prompt para Custom GPT en OpenAI |

## Instalación

**En Claude Code no hace falta ninguna.** `.mcp.json` lanza ambos servidores a
través de `mcp/run_server.sh`, que crea `.venv/` e instala `mcp/requirements.txt`
la primera vez que arranca (~10 s) y después solo hace `exec`. Como `.venv/` está
en `.gitignore`, ese bootstrap es lo que hace que los servidores funcionen en un
checkout nuevo — contenedor de agente, clon limpio u otra máquina — en vez de
fallar con `ENOENT` por un intérprete que nadie instaló.

Para instalarlo a mano (Claude Desktop, MCP Inspector, ejecución suelta):

```bash
# Desde la raíz del repo
python3 -m venv .venv
.venv/bin/python -m pip install -r mcp/requirements.txt

# Verificar que ambos arrancan y exponen sus tools
sh mcp/run_server.sh setas_mcp.py          # 9 tools
sh mcp/run_server.sh setas_bridge_mcp.py   # 8 tools
# Se quedan esperando JSON-RPC por stdin: eso es que arrancaron bien. Ctrl-C.

# MCP Inspector (opcional)
npx @modelcontextprotocol/inspector sh mcp/run_server.sh setas_mcp.py
```

`run_server.sh` reinstala solo si `mcp/requirements.txt` cambió (guarda su SHA-256
dentro del venv). Toda su salida va a **stderr**: stdout es el transporte JSON-RPC
y cualquier cosa impresa ahí rompe el protocolo.

## Conectar a Claude Desktop

Agrega el bloque de `claude_desktop_config_snippet.json` al archivo de configuración de Claude Desktop. El snippet apunta al intérprete del entorno `.venv`; si mueves el proyecto, actualiza ambas rutas absolutas. Alternativa más robusta: apuntar a `sh <ruta>/mcp/run_server.sh` con el nombre del servidor como argumento, que se autoinstala igual que en Claude Code.

Reinicia Claude Desktop. En cualquier conversación podrás usar los tools directamente.

## Conectar a ChatGPT

ChatGPT no soporta MCP nativo. La integración es vía **system prompt** (`chatgpt_system_prompt.md`):
1. Abre platform.openai.com → GPTs → Create
2. Pega el contenido de `chatgpt_system_prompt.md` en "Instructions"
3. El GPT tendrá el contexto embebido; para datos técnicos en tiempo real usará a Claude como fuente de verdad

## Tools disponibles — `setas_mcp.py`

| Tool | Descripción |
|---|---|
| `setas_list_tools` | Catálogo de tools — primer call recomendado |
| `setas_get_contexto_proyecto` | Resumen ejecutivo del proyecto |
| `setas_get_parametros` | Parámetros por especie y fase desde `species.yaml` (operativos vs. literatura) |
| `setas_get_fae` | CO₂ máx. y FAE por especie (`species.yaml`) + ventilación de la carpa |
| `setas_get_sensores` | Sensores registrados en `equipment.yaml` + reglas de uso |
| `setas_get_automatizacion` | Arquitectura ESP32/ESPHome/HA |
| `setas_get_inventario` | Equipos, consumibles y excluidos (`equipment.yaml`, `consumables.yaml`) |
| `setas_get_pedidos_pendientes` | Registros por verificar físicamente + colas de reconciliación |
| `setas_generar_sop` | Genera SOPs: inoculacion, fruiting_setup, cosecha, fae_check, sensor_check |

## Tools disponibles — `setas_bridge_mcp.py`

Todas las rutas son relativas a la raíz del repo. Las tools de lectura recorren el filesystem en cada llamada (sin caché ni datos embebidos); las de propuesta solo agregan a `mcp/inbox/propuestas_kb.md`; incorporar una propuesta a `CHANGELOG.md` o `FARM_BRAIN.md` pasa por un PR revisado (`knowledge_base/AGENTS.md`).

| Tool | Tipo | Descripción |
|---|---|---|
| `setas_bridge_list_tools` | lectura | Catálogo de tools de este servidor |
| `setas_bridge_read_file` | lectura | Lee un archivo del repo en vivo (path relativo) |
| `setas_bridge_list_directory` | lectura | Lista archivos/subdirectorios de una carpeta |
| `setas_bridge_search` | lectura | Busca texto literal en archivos bajo un directorio |
| `setas_bridge_get_farm_brain` | lectura | Atajo: `knowledge_base/FARM_BRAIN.md` completo |
| `setas_bridge_get_index` | lectura | Atajo: `knowledge_base/INDEX.yaml` completo |
| `setas_bridge_append_changelog` | propuesta | Registra una entrada de CHANGELOG en `mcp/inbox/propuestas_kb.md` (no edita el KB) |
| `setas_bridge_append_farm_brain_note` | propuesta | Registra una nota de estado en `mcp/inbox/propuestas_kb.md` (no edita el KB) |

Archivos con credenciales (`gmail_credentials.json`, `gmail_token.json`, `firebase/` bajo `setas-os/`, cualquier ruta que contenga `secret`/`credentials`/`token.json`/`.env`) están bloqueados en ambas direcciones.

## División Claude / ChatGPT

| Claude | ChatGPT |
|---|---|
| Protocolos técnicos, SOPs | Marketing, redes sociales, copy |
| Arquitectura de automatización | Naming de productos, empaques |
| Documentación interna | Conceptos visuales (DALL-E) |
| Base de conocimiento técnico | Segunda opinión de negocio |
| Análisis sensores y parámetros | Contenido para clientes |

## Extender el MCP

Para agregar un nuevo tool:
1. Define un Pydantic `BaseModel` para el input
2. Agrega `@mcp.tool(name="setas_...", annotations={...})` antes de la función
3. Documenta con docstring completo
4. Actualiza el dict en `setas_list_tools`
