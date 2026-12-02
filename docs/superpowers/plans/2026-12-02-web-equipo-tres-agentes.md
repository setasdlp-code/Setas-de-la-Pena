# Web pública · Plan de trabajo con tres agentes

Fecha: 2 dic 2026 · Responsable humano: Sebastián · Repositorio: `setasdlp-code/Setas-de-la-Pena`

**Objetivo:** seguir desarrollando la web pública (`setas-de-la-pena.pages.dev`) con tres agentes especializados que trabajan en paralelo sin pisarse:
- un especialista en UX/UI;
- un diseñador gráfico de marca;
- un director creativo de marketing especializado en cultivo de setas.

**Punto de partida (2 dic 2026):**
- Las tres fichas de especie ya usan la estructura v2 (PR #557 y #560, en producción).
- La guía de marca está en la v1.2 (`docs/brand-guidelines.md`), con voz v2.6 (`.claude/brand-voice-guidelines.md`).
- Siguen pendientes: la licencia de Gaya, el origen y la licencia de las láminas de `outputs/imagenes-alpha/`, la imagen social por especie y los detalles menores de la revisión de fichas.

---

## 1. Reglas comunes a los tres agentes

Valen para todos. Si chocan con un *brief*, prevalecen sobre él.

1. **Autoridad (AGENTS.md §1).** El agente edita, prueba y hace commit en su rama de tarea. Fusionar en `main`, desplegar, comprar licencias, publicar en redes o escribir a terceros lo decide Sebastián. Los agentes preparan; no ejecutan nada hacia fuera.
2. **Sin afirmar producto.** Hay 0 lotes. Nada puede sugerir cosecha, disponibilidad, clientes, precios ni catas propias (guía §1 y §3). Cada dato nuevo lleva fuente en el sistema `<sup>[n]</sup>` + `#fuentes`, sin renumerar las fuentes que ya existen.
3. **Voz.** Sin tuteo, acciones en infinitivo, sin «premium» ni «gourmet» ni superlativos.
4. **Imágenes.** Cada imagen nueva queda registrada en `docs/public-species-illustrations.md`: origen, licencia y fecha. La que esté generada con IA lo dice en su pie. Una imagen con licencia sin confirmar no se publica.
5. **Una rama por tarea; nunca dos agentes en el mismo archivo** (AGENTS.md §2, «Multi-agent work»). La propiedad de cada archivo está en la §3. Si una tarea necesita un archivo de otro agente, se pide mediante un *handoff* (§5).
6. **Verificación antes de pedir la fusión.** Pasar las pruebas de la §6 sobre el código fuente **y sobre la web exportada** (lección del PR #560: el exportador reescribe las imágenes).

---

## 2. Los tres agentes y el modelo de cada uno

| Agente | Modelo | Por qué |
|---|---|---|
| **Director creativo** (marketing, cultivo de setas) | **Claude Opus 5.5** | Hace poco volumen y tiene mucho efecto: define qué contar, a quién y en qué orden, y fija los *briefs* que siguen los otros dos. Un error de criterio se multiplica en todo lo demás, así que compensa pagar el modelo más capaz en pocas sesiones. |
| **Diseñador de marca** (branding y acabado) | **Claude Opus 5.5** para decisiones y revisiones · **Claude Sonnet 5.5** para producir piezas | Las decisiones de sistema (tipografía, color, sistema de ilustración, firma) y las revisiones de marca de cada PR requieren el máximo criterio y se hacen pocas veces. Producir variantes, imágenes sociales y aplicaciones repetitivas es volumen: va en Sonnet. |
| **Especialista en UX/UI** | **Claude Sonnet 5.5** · **Claude Haiku 5.5** para auditorías mecánicas | Es el que más código escribe (HTML, CSS, JS y pruebas Playwright) y el que más itera. Sonnet da la mejor relación entre capacidad y precio para código. Las auditorías repetitivas van en Haiku: textos alternativos, enlaces, tuteo, IDs duplicados, peso de imágenes. |

**Revisión final de cada PR:** un revisor independiente con Opus 5.5 (como en los PR #557 y #560), separado del agente que hizo el cambio.

Cada agente se crea como definición en `.claude/agents/` (tarea 0), con su modelo fijado en el *frontmatter*, para que cualquier sesión lo invoque igual.

---

## 3. Qué es de cada agente

| Ámbito | Director creativo | Diseñador de marca | UX/UI |
|---|---|---|---|
| Estrategia, mensajes, calendario, *briefs* | **Dueño** | Opina | Opina |
| Textos de las páginas (contenido) | **Dueño** del borrador | Revisa la voz | Lo integra en el HTML |
| `docs/brand-guidelines.md`, `08_brand/`, tokens DS-2026 | Opina | **Dueño** | Lo consume |
| Imágenes (`assets/species-stories/`, `assets/social/`, `assets/illustrations/`) | Encarga | **Dueño** | Las integra |
| HTML, CSS y JS de la web pública, `scripts/quality/*` | — | Revisa el resultado | **Dueño** |
| `knowledge_base/` | Solo lectura | Solo lectura | Solo lectura |
| Setas OS (`field-os-simulador/`) | Fuera de alcance | Fuera de alcance | Fuera de alcance |

---

## 4. Tareas

### Tarea 0: crear los tres agentes (UX/UI · Sonnet)

- **Archivos:** `.claude/agents/director-creativo.md`, `.claude/agents/disenador-marca.md`, `.claude/agents/especialista-ux.md`.
- **Frontmatter:**
  - `director-creativo`: `model: opus`, herramientas Read, Grep, Glob, Write, WebSearch y WebFetch, sin Bash.
  - `disenador-marca`: `model: opus`, más Edit y Bash; para producir piezas, el que lo invoca puede cambiar a `model: sonnet`.
  - `especialista-ux`: `model: sonnet`, con todas las herramientas.
- **Cuerpo de cada definición:** las reglas de la §1, la tabla de propiedad de la §3 y los documentos que debe leer antes de empezar:
  - director: `docs/brand-guidelines.md`, `docs/brand/brand-strategy-2026-11-01.md`, `docs/brand/competitive-research-2026-10.md`, `CONTEXT.md`;
  - diseñador: la guía, `08_brand/ds-2026/`, `docs/brand/DESIGN_SYSTEM_CANONICAL.md` y las revisiones de marca del 23 y 29 nov;
  - UX: `docs/public-website.md`, `species-sheet-v2.css`, `editorial.js` y las pruebas de `scripts/quality/`.
- **Aceptación:** `claude agents` (o el listado de tipos de agente de la sesión) muestra los tres con su modelo.

### Fase 1 · Dos semanas: cerrar lo pendiente y fijar la dirección

**D1. *Brief* creativo de la web antes de la cosecha** (director creativo)
- **Entregable:** `docs/brand/brief-web-2027-q1.md`, con:
  - audiencias y su recorrido (cocina doméstica curiosa, chefs y restaurantes, socios);
  - qué debe llevarse cada una en cada página;
  - tres mensajes por audiencia, con su prueba (dato con fuente o hito del cultivo con su estado medido / observado / estimado / por confirmar);
  - métricas sin afirmar producto: avisos de primera cosecha preparados, fichas leídas hasta «En la sartén», clics al recetario.
- **Antes de proponer, leer:** la competencia documentada y la página «El mundo micelar».

**D2. Calendario editorial de 12 semanas** (director creativo)
- Una entrada del cuaderno por semana, que une un hito del cultivo con una idea de cocina, más una pieza de «Del mundo micelar» cada dos semanas.
- Cada entrada indica: especie, fuente, imagen que necesita (encargo al diseñador) y página que la recibe (encargo a UX).
- **Entregable:** `docs/brand/calendario-editorial-2027-q1.md`.

**M1. Cerrar licencias** (diseñador de marca)
- Licencia comercial de Gaya: preparar la solicitud. La compra la decide Sebastián.
- Origen y licencia de `outputs/imagenes-alpha/` (las tres láminas de las fichas). Si no se puede confirmar, proponer cómo sustituirlas: lámina propia encargada o grabado de dominio público.
- **Entregable:** actualizar `08_brand/ds-2026/SOURCES.md` y `docs/public-species-illustrations.md`, con el estado de cada recurso: confirmado / en trámite / sustituir.

**M2. Sistema de ilustración** (diseñador de marca · Opus)
- Hoy conviven tres familias de imagen: láminas a color, grabados históricos de dominio público e ilustraciones de IA rotuladas. Definir cuándo se usa cada una, cómo se encuadra (formato 3:2 en tarjetas, recorte, pie) y cómo se escriben los pies.
- **Entregable:** nueva sección en la guía (§5) y una página en el manual `08_brand/ds-2026/brand-kit/`. Subir el manual de la edición 1.1 a la 1.2 (pendiente n.º 7 de la revisión del 29 nov).

**U1. Detalles pendientes de las fichas v2** (UX/UI · Sonnet)
- En móvil, la fila resaltada tras pulsar un rótulo debe quedar visible y por debajo de la barra fija. Añadir la prueba que lo comprueba.
- Los números grises de la lámina deben llevar a la tarjeta que habla de esa parte, no al titular de la sección.
- Reducir el alto en móvil (hoy unos 7.100–7.800 px) sin plegar las historias: tarjetas más compactas a ≤ 480 px y receta en una columna más corta.
- **Aceptación:** `check_public_species`, `check_species_ui`, `check_public_pilot` y `check_public_website` en verde; la exportación también, según la §6.

**U2. Fiabilidad del despliegue** (UX/UI · Sonnet)
- En `scripts/quality/check_public_live.py`, reintentar con espera (por ejemplo, 5 intentos en 60 s) antes de fallar por un 404 recién desplegado: el despliegue de `a085b3e` falló solo por propagación.
- Redactar para Sebastián los dos ajustes que se hacen en el panel de Cloudflare: el bloque `previews` del proyecto Workers y los despliegues de Pages que se quedan en «queued». No se tocan sin su autorización.

**A1. Auditoría mecánica** (UX/UI · Haiku)
- Recorrer las páginas públicas y listar: imágenes sin texto alternativo o con un alt genérico, enlaces rotos, tuteo, «premium» o «gourmet», IDs duplicados, imágenes de más de 400 KB y contraste por debajo de AA.
- **Entregable:** `docs/audits/web-auditoria-mecanica-2026-12.md`, ordenado por página. Haiku no corrige nada: las correcciones pasan a U1 o U3.

### Fase 2 · Cuatro semanas: crecer con criterio

**D3. Recorrido para chefs** (director creativo → UX/UI)
- Revisar `/restaurantes` con el *brief* D1. Concretar qué necesita un chef para pedir información antes de que haya producto: ficha técnica por especie, rendimiento por medir y cómo pedir muestras «cuando haya lote».
- El director escribe el contenido y UX lo implementa.

**M3. Imagen social por especie** (diseñador de marca · Sonnet)
- Hoy las tres fichas comparten `assets/social/setas-de-la-pena.png`. Crear tres imágenes de 1200 × 630 (lámina, nombre en Gaya y firma) con las reglas de la guía §4 y §5. UX actualiza `og:image` y `twitter:image`.
- **Depende de:** M1 (licencias).

**M4. Revisión de marca por PR** (diseñador de marca · Opus)
- Usar la *skill* `brand-studio:brand-review` sobre cada PR de UX que cambie algo visible.
- **Entregable:** comentario de revisión con «cumple / no cumple» y la reparación mínima, en el formato de `docs/brand/brand-review-2026-11-29.md`.

**U3. `/setas` y recetarios con el patrón v2** (UX/UI · Sonnet)
- Alinear el catálogo y las páginas de recetas con el lenguaje de las fichas: lámina, rótulos, tarjetas y franja «Guardar y limpiar».
- Diseño previo: maqueta en una página de Artifact, aprobada por el diseñador de marca y por Sebastián antes de tocar el código.

**U4. Rendimiento y accesibilidad** (UX/UI · Sonnet)
- Lighthouse en `/home`, `/setas` y las tres fichas: objetivo de LCP < 2,5 s en móvil y accesibilidad ≥ 95.
- Auditoría WCAG 2.1 AA con la *skill* `design:accessibility-review`, corrigiendo lo que salga.

**D4. Visibilidad en buscadores y asistentes** (director creativo · Opus)
- Usar la *skill* `small-business:seo-ai-visibility` para las búsquedas en español de Colombia («melena de león cómo cocinar», «shiitake receta», «seta de cardo»).
- Proponer títulos, descripciones y datos estructurados (`Article`, `Recipe` cuando la receta esté probada) **sin inventar reseñas ni valoraciones**.
- UX lo implementa.

### Fase 3 · Continua: cadencia

| Cada | Quién | Qué |
|---|---|---|
| Semana | Director creativo | Entrada del cuaderno según el calendario D2, con fuente y estado del dato |
| Semana | Diseñador · Sonnet | Imagen de la entrada, con registro de licencia |
| Semana | UX · Sonnet | Publicar la entrada en una rama, con pruebas y exportación en verde |
| PR visible | Diseñador · Opus | Revisión de marca (M4) |
| PR | Revisor · Opus | Revisión independiente antes de pedir la fusión |
| Mes | Director creativo | Informe con las métricas D1 y un ajuste del calendario |

---

## 5. Cómo se pasan el trabajo (*handoffs*)

- Cada encargo entre agentes es un *issue* de GitHub con la etiqueta `ready-for-agent` (`docs/agents/triage-labels.md`). Lleva: objetivo observable, archivos, criterio de aceptación, de qué depende y quién decide.
- Formato del encargo, según la tarjeta de AGENTS.md §2: `Goal / Scope / Owner / Acceptance checks / Requires human approval`.
- Las respuestas llevan conclusiones y referencias exactas (`archivo:línea`, comando y resultado), no salidas pegadas.
- Orden normal: **director → diseñador → UX → revisor → Sebastián (fusión y despliegue).**

## 6. Verificación obligatoria antes de pedir la fusión

```sh
# sobre el código fuente (servidor en el puerto 4187)
node scripts/quality/check_public_species.cjs
node scripts/quality/check_species_ui.cjs
node scripts/quality/check_public_pilot.cjs
node scripts/quality/check_public_website.cjs
# sobre la web exportada: mismos pasos que .github/workflows/cloudflare-pages.yml
python3 scripts/export_public_website.py --output "$OUT"
node scripts/quality/check_public_export.cjs
node scripts/quality/check_public_delivery.cjs
git diff --check
```

## 7. Lo que decide Sebastián

- Fusionar en `main` y desplegar.
- Comprar la licencia de Gaya y aceptar o sustituir las láminas sin licencia confirmada.
- Los ajustes del panel de Cloudflare (U2).
- Aprobar el *brief* D1 y el calendario D2 antes de que empiece la Fase 2.
- Cualquier texto que se publique fuera de la web: redes, correos a chefs, socios.

## 8. Riesgos

| Riesgo | Mitigación |
|---|---|
| Afirmar producto o cosecha en contenido de marketing | Regla 1.2 y revisión independiente en cada PR |
| Imágenes sin licencia | Regla 1.4; M1 antes de M3 |
| Dos agentes en el mismo archivo | Tabla de la §3 e *issues* con un único dueño |
| Coste de Opus | Opus solo para decidir y revisar (director, sistema de marca, revisiones); el volumen va en Sonnet o Haiku |
| Despliegue en rojo por propagación | U2 |
