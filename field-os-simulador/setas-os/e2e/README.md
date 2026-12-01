# Setas OS E2E

Suite de navegador para contratos que los tests `node:test` basados en regex no pueden observar: sincronía shell/React, carga de recetas, navegación repetida y responsive móvil.

## Ejecutar localmente

Desde `field-os-simulador/setas-os/`:

```bash
npm install
npm install --no-save @playwright/test
npx playwright install chromium
npx playwright test
```

La configuración levanta `python3 -m http.server` automáticamente en `127.0.0.1:4173`.

## Autenticación de release

Los despliegues establecen `E2E_REQUIRE_AUTH=true` y requieren los secrets
`E2E_TEST_EMAIL` y `E2E_TEST_PASSWORD` de una cuenta de prueba. Si falta uno,
falla el login o se pierde la sesión, la validación falla y Pages no publica.
No se reutiliza una sesión guardada por una ejecución anterior tras un fallo.

App Check: la app corre en `127.0.0.1`, así que `firebase/app-check.js` entra
en modo depuración. Con el secret `E2E_APPCHECK_DEBUG_TOKEN` (un token
registrado en Firebase Console → App Check → Apps → app web → Administrar
tokens de depuración) `global-setup.js` lo guarda en `localStorage` antes del
login y todos los specs lo heredan por `storageState`. Sin el secret, el SDK
genera un token nuevo en cada corrida que App Check rechaza.

Localmente y en PR sin credenciales se permite la omisión explícita de las
pruebas autenticadas. Si se proporcionan credenciales, un login fallido siempre
falla la ejecución. Para reproducir la política de release usa
`E2E_REQUIRE_AUTH=true npm run test:e2e`. No guardar credenciales en el repositorio.

`npm run test:browser` ejecuta `run-browser-tests.cjs`: corre todos los `e2e/*.browser.cjs`, no se detiene en el primer fallo y lista al final los que fallaron. Un script nuevo con ese sufijo entra solo. Para correr un subconjunto: `node run-browser-tests.cjs perito room`.

`npm run test:browser` incluye una regresión offline independiente de Firebase:
`service-worker-upgrade.browser.cjs` usa el worker y el versionado reales con
assets sintéticos, incluidos fallo de instalación, actualización de CSS/módulos/
vendor sin cambiar el bundle, módulo nuevo y reapertura offline sin recarga online.

## Contratos cubiertos

- Los cuatro workspaces mantienen sincronizados rail y pestaña contextual.
- Cambios de pestaña dentro del React simulator notifican al shell.
- Cargar una receta desde Recetario aterriza en Formulador.
- Secuencias repetidas de navegación no dejan estado visual residual.
- Mobile 390 px mantiene exactamente cuatro botones sin overflow horizontal.
- Formular integra la especie en `.form-species-context`; en las vistas secundarias, `.species-bridge` no puede solaparse con el rail inferior.
- El selector de rol se mantiene como `expected failure` hasta que el cuerpo de su `sc-for` vuelva a renderizar los tres controles.

## Contratos que deben añadirse en la siguiente iteración

Dos flujos necesitan primero un selector de dominio estable en producción para que el E2E no dependa del copy o de la estructura visual:

1. Abrir un lote específico desde cualquier superficie. Añadir `data-lote-id` a cada enlace/tarjeta y `data-testid="active-lote"` a la ficha/seguimiento. La prueba debe seleccionar dos lotes distintos y comprobar que el ID activo corresponde siempre al clic.
2. Persistencia de una receta sin guardar entre workspaces. Añadir identificadores estables a especie activa, filas de receta y porcentaje para comparar la composición antes/después sin depender de texto incidental.

La diversidad del Generador se protege ya en `perito-scenarios-diversity.test.js` a nivel del motor. Cuando la UI exponga `data-base-signature` por resultado, añadir una prueba Playwright que pulse `Calcular` y confirme >=4 firmas de base en el top visible y <=3 resultados por firma.

## Regla para el bug de roles

El test usa `test.fail(...)`, no `skip`. Esto significa:

- mientras el bug exista y el test falle por la razón esperada, CI lo registra como fallo esperado;
- si el selector empieza a funcionar, un `unexpected pass` falla CI y obliga a quitar `test.fail`, convirtiendo el caso en una regresión normal.

No convertir este caso en `skip` permanente.
