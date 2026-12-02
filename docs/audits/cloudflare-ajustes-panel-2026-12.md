# Cloudflare: dos ajustes del panel para Sebastián

Fecha: 2 dic 2026 · Origen: tarea U2 del plan `docs/superpowers/plans/2026-12-02-web-equipo-tres-agentes.md`

Estos ajustes se hacen en el panel de Cloudflare. Ningún agente los ha tocado ni los toca sin autorización de Sebastián. No cambian el sitio ni el flujo de publicación: solo quitan avisos en rojo y despliegues atascados.

## Contexto: qué publica de verdad

La única publicación válida de la web es el workflow `.github/workflows/cloudflare-pages.yml`. En cada push a `main` exporta la web, pasa `check_public_export` y `check_public_delivery`, y publica con `wrangler pages deploy ... --project-name=setas-de-la-pena --branch=main`. Después `check_public_live.py` verifica los archivos en producción (ahora con reintentos para absorber la propagación).

Hay otras dos integraciones de Cloudflare que corren en paralelo y no aportan nada a ese flujo.

## Ajuste 1 · Workers Builds: «missing a previews block»

**Síntoma.** En las ramas y PR, la comprobación de Workers Builds falla con el mensaje `missing a previews block`.

**Causa probable.** Hay un proyecto Workers conectado al repositorio que construye también las ramas (despliegues de vista previa). Para eso el proyecto necesita un bloque `previews` en su configuración, y no lo tiene. El repositorio no contiene ningún `wrangler.*`, así que el error viene de la configuración del proyecto en el panel, no del código.

**Opciones, de menor a mayor cambio** (elegir una):

1. **Desactivar los builds de rama (recomendada).** En el panel: *Workers & Pages* → proyecto Workers → *Settings* → *Builds* → *Branch control* → desactivar «Builds for non-production branches». La rama de producción sigue igual. Efecto: las ramas dejan de mostrar una comprobación en rojo que no corresponde a nada.
2. **Añadir el bloque.** Si se quiere mantener la vista previa por rama, añadir al archivo de configuración de Wrangler del proyecto Workers `"previews": {}` (en `wrangler.jsonc`) o la sección equivalente en `wrangler.toml`. Como el repositorio no tiene ese archivo, habría que crearlo en una rama aparte y aprobar el PR.
3. **Desconectar el proyecto Workers del repositorio**, si ya no se usa (*Settings* → *Builds* → *Disconnect*).

**Cómo comprobarlo.** Abrir un PR o empujar una rama de prueba: la comprobación de Workers Builds ya no debe aparecer en rojo.

## Ajuste 2 · Pages: despliegues de la integración GitHub «queued»

**Síntoma.** En el proyecto Pages `setas-de-la-pena`, los despliegues que crea la integración con GitHub quedan en «queued» mientras el workflow publica por su cuenta con `wrangler`.

**Causa probable.** El proyecto tiene dos orígenes de despliegue: la integración Git de Cloudflare (que intenta construir el repositorio por su cuenta) y el `wrangler pages deploy` del workflow. El repositorio no es un proyecto que Cloudflare pueda construir directamente: el HTML se exporta con Python y se comprueba con Playwright. Por eso esos despliegues no avanzan. Mientras tanto, los despliegues del workflow sí llegan a producción.

**Opciones** (elegir una):

1. **Desconectar la integración Git (recomendada).** *Workers & Pages* → `setas-de-la-pena` → *Settings* → *Builds & deployments* → *Git repository* → *Disconnect*. Efecto: solo publica el workflow. El proyecto, el dominio `setas-de-la-pena.pages.dev` y los despliegues previos se conservan. Contra: si en el futuro se quiere la integración, hay que reconectarla.
2. **Pausar sus despliegues automáticos**, sin desconectar: en el mismo apartado, *Branch control* → *Automatic deployments* → *Disabled* (o desactivar «Production branch deployments» y «Preview deployments»). Efecto idéntico en la práctica y reversible con un clic.

**Antes de aplicarlo, comprobar** en la pestaña *Deployments* que los «queued» sean de origen GitHub integration y no del workflow (los del workflow muestran el hash del commit y el origen `wrangler`). Si hay despliegues «queued» antiguos que estorban, pueden cancelarse o dejarse caducar; no afectan a la versión en producción.

**Cómo comprobarlo.** Tras el siguiente merge a `main` debe aparecer un único despliegue en *Deployments*, el del workflow, en estado *Success*, y el paso «Verificar los archivos en producción» debe pasar.

## Qué decide Sebastián

- Cuál de las opciones aplicar en cada ajuste (la recomendada en ambos casos es la primera).
- Cuándo aplicarlos: no hay urgencia, ninguno bloquea la publicación; el único coste de no hacerlo son avisos en rojo y despliegues muertos en la lista.
- Si se aplican, avisar para que un agente compruebe el efecto con una rama de prueba y el siguiente merge.
