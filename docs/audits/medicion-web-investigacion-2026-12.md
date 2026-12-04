# Medición web sin cookies — investigación S-4 (consultas del 2 dic 2026)

## 1. Punto de partida (repo)
- Brief `docs/brand/brief-web-2027-q1.md` §5: tres eventos (`aviso_preparado` con `purpose` casa/servicio; `ficha_cocina_visible` con especie; `clic_recetario` con origen) + visitas por página y origen. Sin datos personales ni contenido del mensaje. No se fija umbral hasta tener un mes de línea base.
- **CSP actual: no existe.** `public-headers.txt` solo define `X-Content-Type-Options`, `Referrer-Policy`, `X-Robots-Tag` y `Cache-Control`; no hay `Content-Security-Policy` en ningún HTML ni cabecera (grep sobre el repo, excluido archive). Los únicos `<script>` en línea son JSON-LD (no se ejecutan, no les afecta una CSP). Los scripts propios son `defer` desde el mismo origen (`shiitake.js`, etc.).
- Consecuencia: integrar una herramienta hoy **no requiere cambiar ninguna CSP**. Solo si se introduce una CSP después hay que permitir los hosts de la herramienta (§4).

## 2. Marco legal (resumen, no es asesoría jurídica)
- Ley 1581/2012 art. 3: dato personal = información vinculada o asociable a persona determinada o determinable. Una IP o un identificador de cookie podrían entrar por esa amplitud, pero no encontré guía de la SIC específica sobre analítica web (búsqueda 2 dic 2026; ver https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981). Prudencia: elegir herramienta que no guarde IP ni identificadores persistentes, sin cookies, y declararlo en el aviso de privacidad/política de datos de la web.
- RGPD: sin cookies ni almacenamiento en el dispositivo no aplica el consentimiento de ePrivacy para la medición; el resto depende del tratamiento de la IP. El tratamiento "razonable" es el de herramientas que descartan la IP tras generar un hash diario.
- Ningún proveedor lo garantiza por sí solo: Sebastián debe decidir/validar con su asesor.

## 3. Comparación
| Opción | Cookies / datos personales | Eventos personalizados | Coste (consulta 2 dic 2026) | Dónde están los datos | Integración con CSP | ¿Sin cuenta de pago? |
|---|---|---|---|---|---|---|
| **Cloudflare Web Analytics** | Sin cookies; "no recoge ni usa datos personales" (https://developers.cloudflare.com/web-analytics/about/) | **No** ("Not yet", https://developers.cloudflare.com/web-analytics/faq/). Solo páginas, referrers, rendimiento | Gratis | Cloudflare (global; no documentado país) | En Pages: activar en Workers & Pages > proyecto > Metrics > Enable; inyecta el beacon en el siguiente deploy (https://developers.cloudflare.com/web-analytics/get-started/). Hosts CSP: `static.cloudflareinsights.com`, `cloudflareinsights.com`. Ojo: con `Cache-Control: no-transform` no se inyecta | Sí |
| **Cloudflare Zaraz** | Es gestor de etiquetas: privacidad depende de lo que se cargue | `zaraz.track` | 1.000.000 eventos/mes gratis; luego 5 USD por millón (https://developers.cloudflare.com/zaraz/pricing-info/) | Cloudflare | Requiere zona/dominio en Cloudflare; no pude confirmar soporte en `*.pages.dev`. Además necesita un destino de analítica (no es analítica por sí) | Sí, pero solo útil con dominio propio |
| **Plausible Cloud** | Sin cookies ni localStorage; IP no se guarda, hash diario con sal rotada cada 24 h (https://plausible.io/data-policy) | Sí: clase CSS `plausible-event-name=X` sin JS, o `plausible('X',{props})`; hay que crear el goal con el mismo nombre (https://plausible.io/docs/custom-event-goals). Los eventos cuentan como pageviews facturables | Desde 9 USD/mes (10k pageviews), prueba 30 días sin tarjeta (https://plausible.io/pricing — la fetch de /pricing dio 404, datos tomados de https://plausible.io/) | UE ("nunca sale de la UE") | 1 script en `<head>` + `plausible.init()`; hosts: `plausible.io` (script y `/api/event`) | No tras 30 días |
| **Plausible autoalojado (CE)** | Igual | Sí (sin funnels/ingresos) | Software gratis (AGPLv3); pagas servidor, copias, actualizaciones (https://plausible.io/docs/self-hosting) | Donde lo montes | Script propio, mismo origen si lo sirves tras tu dominio | Sí en licencia, no en esfuerzo: requiere servidor y mantenimiento. Desproporcionado para este sitio |
| **Umami Cloud** | Dice cumplir RGPD/CCPA; **no pude verificar su política de cookies en las fuentes consultadas** | Sí: `data-umami-event="x"` y `umami.track('x',{...})` (https://docs.umami.is/docs/track-events) | Hobby 0 USD: 100k eventos/mes, 1 web, retención 6 meses; Pro 20 USD/mes (https://umami.is/pricing) | Servidores en EE. UU. y UE (elegir región) | 1 script `cloud.umami.is`; hosts `cloud.umami.is` y su endpoint de API | **Sí (plan Hobby)** |
| **Umami autoalojado** | Controlas tú el dato | Sí | Software gratis; necesita Node 20+ y PostgreSQL (https://docs.umami.is/docs/install) | Donde lo montes | Script del mismo origen | Sí, con esfuerzo de servidor |
| **GoatCounter** | Sin cookies ni datos personales persistentes (https://www.goatcounter.com/) | Sí: `data-goatcounter-click="nombre"` en el elemento, o `goatcounter.count({event:true,path:'nombre'})` (https://www.goatcounter.com/help/events). Recoge ruta, título y referrer | Gratis para "uso público razonable" (pyme pequeña/mediana vale); autoalojable | El hosted no declara país en la página; autoalojado eliges | Script `//gc.zgo.at/count.js` y envío a `https://CODIGO.goatcounter.com/count` (https://www.goatcounter.com/help/js). Hosts CSP: `gc.zgo.at`, `CODIGO.goatcounter.com` (verificar en su página de CSP) | **Sí** |
| **Pirsch** | Hash por IP+User-Agent; la página de precios no aclara cookies (verificar) | Sí (la doc de eventos dio 404; no verificado el detalle) | Desde 6 USD/mes (10k pv); prueba 30 días sin tarjeta (https://pirsch.io/pricing) | Alemania | Script propio; sin verificar hosts | No tras 30 días |
| **Fathom** | Sin cookies, "sin banner" (https://usefathom.com/pricing) | Sí (cuentan contra el cupo) | Desde 15 USD/mes; sin plan gratis; prueba 7 días con tarjeta | EU data isolation incluido | Script de Fathom; sin verificar hosts | No |
| **Simple Analytics** | Sin cookies ni datos personales (https://www.simpleanalytics.com/pricing) | Sí en general; la página no precisa si están incluidos | Desde 20 USD/mes; hay plan Free "para hobby" (uso no comercial dudoso); prueba 14 días | UE (Países Bajos) | Script propio; sin verificar hosts | Plan Free no pensado para negocio |
| **Sin herramienta (logs de Cloudflare)** | Lo no recogido no existe, pero no hay eventos | No: ni clic al aviso ni scroll (el aviso no genera petición alguna) | 0 | — | Nada que integrar | Sí, pero **no cubre las tres métricas** |

Notas de método: lo marcado "no pude verificar" no se afirma; es trabajo pendiente antes de elegirlo. Precios cambian: revalidar al contratar.

## 4. Recomendación
**Principal: GoatCounter (hosted, gratis).** Es la única que cubre las tres métricas, no usa cookies, no exige plan de pago y la integración es de 1 script + atributos HTML. Su coste es una dashboard modesta y que el país de alojamiento no está declarado en la fuente consultada: Sebastián debe confirmarlo (o autoalojar más adelante si se vuelve requisito).

**Alternativa: Plausible Cloud (9 USD/mes, UE, 30 días de prueba).** Mejor panel de goals y alojamiento UE declarado; sirve si Sebastián quiere pagar por una cuenta más sólida. Plan B gratuito con eventos: Umami Cloud Hobby (confirmar política de cookies antes).
Cloudflare Web Analytics se puede activar *además*, gratis, solo para visitas/origen, pero no sustituye a la principal porque no tiene eventos.

### Cambio de CSP
- Hoy: **ninguno** (no hay CSP).
- Si más adelante se añade una CSP en `public-headers.txt`/`_headers` (Pages admite `Content-Security-Policy` por bloque, límite 2.000 caracteres por línea: https://developers.cloudflare.com/pages/configuration/headers/), incluir:
  `script-src 'self' https://gc.zgo.at; connect-src 'self' https://CODIGO.goatcounter.com; img-src 'self' data: https://CODIGO.goatcounter.com`
  (el `img-src` por si el script recurre a pixel de respaldo; verificar en la página CSP de GoatCounter). Con Plausible: `script-src https://plausible.io; connect-src https://plausible.io`. Con Cloudflare WA: `https://static.cloudflareinsights.com` y `https://cloudflareinsights.com`. Ojo: introducir una CSP nueva exige revisar estilos y fuentes en línea; es un encargo aparte.

### Pasos para el especialista UX (rama, sin tocar el panel de Cloudflare)
1. Con el código de Sebastián, añadir al final del `<body>` de las páginas públicas: `<script data-goatcounter="https://CODIGO.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>` (mejor un `analytics.js` propio que lo inserte, para un solo punto de cambio y para poder desactivarlo en local con `localStorage.skipgc`/`location.hostname` check).
2. `aviso_preparado`: en el botón «Preparar mensaje de aviso» (`shiitake.js`), `goatcounter.count({event:true, path:'aviso-preparado-' + purpose})` con purpose `casa`|`servicio`. Nunca incluir texto del mensaje.
3. `ficha_cocina_visible`: `IntersectionObserver` (umbral ≥0,4) sobre `#cocina`, una sola vez por carga: `path:'cocina-visible-' + especie`.
4. `clic_recetario`: `data-goatcounter-click="recetario-" + origen` (ficha/setas/cuaderno) en los enlaces a `recetas*.html`; `data-goatcounter-no-session` no, para no inflar.
5. Comprobar en Playwright que en local solo salen peticiones al endpoint con nombre de evento, sin cookies (`context.cookies()` vacío) ni parámetros personales; actualizar el aviso de privacidad (herramienta, qué se mide, sin cookies).
6. Las páginas sin JS (si hay) seguirán contando visitas por el script; los eventos exigen JS.

### Qué decide/configura Sebastián (S-4)
- Aprobar la herramienta (o la alternativa de pago) y su activación.
- Crear la cuenta en goatcounter.com (código del sitio), fijar el dominio `setas-de-la-pena.pages.dev` y desactivar cualquier opción de guardar IP; confirmar país de alojamiento y que "uso público razonable" cubre el proyecto.
- Opcional: activar Web Analytics en Cloudflare Pages (Metrics > Enable) para visitas por origen.
- Validar con su asesor el texto de la política de datos (Ley 1581 art. 3, aviso de privacidad) y si desea una CSP.
- Fijar la línea base de un mes antes de definir umbrales.

## Fuentes (consultadas el 2 dic 2026)
https://developers.cloudflare.com/web-analytics/faq/ · /about/ · /get-started/ · https://developers.cloudflare.com/zaraz/pricing-info/ · https://developers.cloudflare.com/pages/configuration/headers/ · https://plausible.io/ · https://plausible.io/data-policy · https://plausible.io/docs/custom-event-goals · https://plausible.io/docs/self-hosting · https://umami.is/pricing · https://docs.umami.is/docs/track-events · https://docs.umami.is/docs/install · https://www.goatcounter.com/ · /help/events · /help/js · https://pirsch.io/pricing · https://usefathom.com/pricing · https://www.simpleanalytics.com/pricing · https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981
