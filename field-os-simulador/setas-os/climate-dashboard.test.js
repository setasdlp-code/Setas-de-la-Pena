'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const shell = fs.readFileSync(path.join(ROOT, 'Setas OS v5.dc.html'), 'utf8');
const jsx = require('./test-support/jsx-source.js').readJsxSource();
const css = fs.readFileSync(path.join(ROOT, 'sim.css'), 'utf8');
const navigation = fs.readFileSync(path.join(ROOT, 'navigation-state.js'), 'utf8');
const authGate = fs.readFileSync(path.join(ROOT, 'firebase/auth-gate.js'), 'utf8');

const {
  calcVPsat,
  calcVPact,
  calcVPD,
  calcDewPoint,
  evalClimateHealth,
  generateSvgPolyline
} = require('./climate-math.js');

test('climate-math computes vapor pressure, VPD, and dew point correctly', () => {
  // A 18°C y 90% HR en Martha Tent:
  const vpd = calcVPD(18, 90);
  assert.equal(vpd, 0.21); // kPa

  const tdp = calcDewPoint(18, 90);
  assert.equal(tdp, 16.3); // °C

  // Margin of safety against condensation (18 - 16.3 = 1.7°C > 0.8°C)
  const health = evalClimateHealth({
    tC: 18,
    rhPct: 90,
    co2Ppm: 680,
    targets: {
      temperature_c: { min: 14, max: 20, target: 17 },
      rh_pct: { min: 85, max: 95, target: 90 },
      co2_ppm: { min: 400, max: 900, target: 600 }
    }
  });
  assert.equal(health.severity, 'optimal');
  assert.equal(health.vpd, 0.21);
  assert.equal(health.condensationRisk, false);
});

test('climate-math flags severe condensation risk when RH is saturated', () => {
  const health = evalClimateHealth({
    tC: 18,
    rhPct: 98,
    co2Ppm: 1100,
    targets: {
      temperature_c: { min: 14, max: 20, target: 17 },
      rh_pct: { min: 85, max: 95, target: 90 },
      co2_ppm: { min: 400, max: 900, target: 600 }
    }
  });
  assert.equal(health.severity, 'critical');
  assert.equal(health.condensationRisk, true);
  assert.ok(health.alerts.some(a => a.metric === 'dew_point'));
  assert.ok(health.alerts.some(a => a.metric === 'co2_ppm'));
});

test('simulador-app.jsx integrates live telemetry dashboard and Today widget', () => {
  assert.match(jsx, /data-testid="climate-dashboard"/);
  assert.match(jsx, /climate-module-grid/);
  assert.match(jsx, /props\.hoyCamarasJson/);
  assert.match(jsx, /tempSeries/);
  assert.match(jsx, /CAMERA_TO_ROOM=\{incub:'incubacion_01',martha:'martha_01',cloudlab:'cloudlab_844'\}/);
  assert.match(jsx, /data-testid="today-climate-strip"/);
  assert.match(jsx, /martha_01/);
  assert.match(jsx, /cloudlab_844/);
  assert.match(jsx, /const climateDashboardView = useClimateDashboardView\(\{[^}]*\}\);/);
  assert.match(jsx, /tab==='clima'&&climateDashboardView/);
  assert.match(jsx, /clima:'Cámaras & Telemetría IoT'/);
});

test('Setas OS v5.dc.html exposes one merged Cameras and IoT route', () => {
  assert.match(authGate, /"(\.\.\/)?climate-math\.js"/, 'climate-math debe cargar tras Auth antes del dashboard');
  assert.doesNotMatch(shell, /<script src="climate-math\.js"><\/script>/, 'climate-math no debe descargarse en el login');
  assert.match(shell, /contextTab\('Cámaras & IoT',/);
  assert.doesNotMatch(shell, /contextTab\('Telemetría IoT',/);
  assert.doesNotMatch(shell, /contextTab\('Cámaras',/);
  assert.match(shell, /closeCam:\(\)=>this\.goSimTab\('clima'\)/);
  assert.match(shell, /tempSeries:c\.tempSeries/);
  assert.match(authGate, /"\.\.\/navigation-state\.js"/, 'navigation-state debe cargar tras Auth antes del runtime .dc');
  assert.doesNotMatch(shell, /<script src="navigation-state\.js"><\/script>/, 'navigation-state no debe descargarse en el login');
  assert.match(shell, /navigation\.navigate\(window,next\)/);
  assert.match(navigation, /camaras: 'clima'/);
  assert.match(navigation, /iot: 'clima'/);
  assert.match(navigation, /telemetria: 'clima'/);
});

test('sim.css defines climate telemetry styles and responsive cards', () => {
  assert.match(css, /\.climate-dashboard/);
  assert.match(css, /\.climate-module-card/);
  assert.match(css, /\.climate-kpi-card/);
  assert.match(css, /\.today-climate-strip/);
  assert.match(css, /\.climate-svg-wrap/);
  assert.match(css, /\.climate-actuators-panel/);
  // Los controles de relé (.climate-actuator-*) eran CSS muerto de un panel que fingía
  // control; el panel vigente es de solo lectura (.climate-node-*).
  assert.doesNotMatch(css, /\.climate-actuator-(card|head|badge|meta|btn|logs)|\.climate-actuators-grid|\.climate-log-row/);
  assert.match(css, /\.climate-node-card/);
});

test('el panel de actuadores es de solo lectura: lee el estado del nodo; sin él dice que no hay datos', () => {
  const all = require('./test-support/jsx-source.js').readJsxSource();
  assert.match(all, /data-testid="climate-actuators-panel"/);
  assert.match(all, /<RoomAutomationPanel view=\{buildRoomNodeAutomation\(selectedClimateRoom\)\}\/>/);
  assert.match(all, /Sin datos de actuadores para esta sala/);
  // Los textos de cada caso viven en el módulo puro, que sí se prueba (node-automation.test.js).
  const nodeAutomation = fs.readFileSync(path.join(ROOT, 'node-automation.js'), 'utf8');
  assert.match(nodeAutomation, /Sala sin automatización/);
  assert.match(nodeAutomation, /Sin datos del nodo/);
  // Ninguna apariencia de control: el relé lo gobierna el firmware del nodo (DEC-001).
  assert.doesNotMatch(all, /Forzar Humidificación|Disparar Pulso FAE|OVERRIDE \[|AUTO \[(ENCENDIDO|REPOSO|SIN LECTURA|EN ESPERA)\]/);
  assert.doesNotMatch(all, /humidifierOverride|setHumidifierOverride|faePulseActive|humidifierAutoOn|faeAutoPulse/);
  assert.doesNotMatch(all, /Relay Ch1|Relay Ch2|Hosyond \(2ch\)/);
});

test('Clima ejecuta su hook sin condición y consume la vista sin remontar el panel', () => {
  assert.match(jsx, /const climateDashboardView = useClimateDashboardView\(\{[^}]*\}\);/);
  assert.match(jsx, /tab==='clima'&&climateDashboardView/);
  assert.doesNotMatch(jsx, /tab==='clima'&&useClimateDashboardView\(/);
});
