'use strict';
// Dónde está Chromium para las pruebas de navegador de Setas OS.
//
// Una sola implementación para todo el repositorio: esto reexporta el
// resolutor de scripts/quality/chromium-path.cjs, que ya resuelve en orden
// SETAS_CHROMIUM_EXECUTABLE → CHROMIUM_EXECUTABLE_PATH → Chromium del sistema →
// el navegador preinstalado bajo /opt/pw-browsers (por el enlace sin número de
// build, y si no está, la carpeta con el número más alto) → undefined para que
// lo resuelva Playwright.
//
// Por qué existe este archivo en vez de requerir el de la raíz directamente:
// los 58 archivos de prueba lo requieren por una ruta corta y estable, de modo
// que mover el resolutor sea un cambio de una línea y no de 58.
//
// Qué resuelve: hasta ahora cada archivo llevaba
// `{executablePath: process.env.SETAS_CHROMIUM_EXECUTABLE || undefined}`, así
// que sin esa variable Playwright buscaba su build fijado —un número que no es
// el del navegador preinstalado en los contenedores de agente— y las
// compuertas fallaban por entorno, no por contrato, con el cartel de «npx
// playwright install», que ahí despista: el navegador está instalado.
module.exports = require('../../scripts/quality/chromium-path.cjs');
