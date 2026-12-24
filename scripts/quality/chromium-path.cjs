'use strict';
// Dónde está Chromium para los verificadores de la raíz.
//
// Por qué existe: los nueve scripts de scripts/quality/ resolvían el ejecutable
// cada uno a su manera —dos variables de entorno distintas y dos que fijaban
// /usr/bin/chromium a secas, que no existe en los contenedores de Claude Code—,
// así que fallaban al arrancar con el cartel de «Please run: npx playwright
// install» aunque el navegador estuviera instalado. Ese cartel miente en este
// entorno: instalar otra versión no la encuentra, porque la ruta embebida en
// Playwright lleva un número de build que no es el del navegador preinstalado.
//
// Orden de resolución, de lo más explícito a lo más automático:
//   1. SETAS_CHROMIUM_EXECUTABLE — la que ya usan las pruebas de setas-os y el
//      hook de inicio de sesión. Una sola variable para todo el repositorio.
//   2. CHROMIUM_EXECUTABLE_PATH — la que estos scripts documentaban antes; se
//      conserva para no romper invocaciones existentes.
//   3. /usr/bin/chromium, si existe (máquinas con Chromium del sistema).
//   4. El navegador preinstalado bajo /opt/pw-browsers. Se prefiere el enlace
//      estable sin número de build; si no está, se busca la carpeta con número
//      más alto, de modo que una actualización del contenedor no vuelva a
//      romper la ruta.
//   5. undefined — que Playwright resuelva lo suyo.
//
// Si se pide una ruta por variable de entorno y no existe, se falla ahí mismo
// con esa ruta en el mensaje: es un error de invocación, y dejar que Playwright
// responda con el cartel de instalación esconde la causa.
const fs = require('node:fs');
const path = require('node:path');

const PW_ROOT = '/opt/pw-browsers';

const fromEnv = () => {
  for (const name of ['SETAS_CHROMIUM_EXECUTABLE', 'CHROMIUM_EXECUTABLE_PATH']) {
    const value = process.env[name];
    if (!value) continue;
    if (!fs.existsSync(value)) {
      throw new Error(`${name} apunta a una ruta que no existe: ${value}`);
    }
    return value;
  }
  return null;
};

// Carpetas tipo chromium-1243 o chromium_headless_shell-1243: se ordenan por el
// número, no alfabéticamente, para que 1243 gane a 999.
const buildNumber = (name) => {
  const m = /-(\d+)$/.exec(name);
  return m ? Number(m[1]) : -1;
};

const fromPlaywrightRoot = () => {
  const direct = [path.join(PW_ROOT, 'chromium'), path.join(PW_ROOT, 'chromium_headless_shell')];
  for (const p of direct) if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;

  let entries;
  try {
    entries = fs.readdirSync(PW_ROOT);
  } catch {
    return null;
  }
  const candidates = entries
    .filter((name) => /^chromium(_headless_shell)?-\d+$/.test(name))
    .sort((a, b) => buildNumber(b) - buildNumber(a));
  for (const dir of candidates) {
    for (const rel of [
      'chrome-linux64/chrome',
      'chrome-headless-shell-linux64/chrome-headless-shell',
      'chrome-linux/chrome',
    ]) {
      const p = path.join(PW_ROOT, dir, rel);
      if (fs.existsSync(p)) return p;
    }
  }
  return null;
};

// La ruta del ejecutable, o undefined para que la resuelva Playwright.
const chromiumExecutablePath = () => fromEnv()
  || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : null)
  || fromPlaywrightRoot()
  || undefined;

// Opciones de launch listas para usar. `--no-sandbox` porque estos
// verificadores corren como root en contenedor, donde el sandbox no arranca.
const launchOptions = (extra = {}) => {
  const { args = [], ...rest } = extra;
  return {
    executablePath: chromiumExecutablePath(),
    headless: true,
    args: [...new Set(['--no-sandbox', ...args])],
    ...rest,
  };
};

module.exports = { chromiumExecutablePath, launchOptions, PW_ROOT };
