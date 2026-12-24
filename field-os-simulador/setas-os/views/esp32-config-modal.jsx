// Configuración del nodo ESP32 de una sala.
// El estado vive en SimuladorShell y llega por props.
// Ámbito compartido con las demás fuentes de jsx-sources.cjs (ADR-0011): sin imports.

const Esp32ConfigModal=({setShowEsp32ConfigModal,ROOMS_CONFIG,selectedClimateRoom,setNoticeDlg})=>{
  const roomKey = selectedClimateRoom || 'martha_01';
  const room = ROOMS_CONFIG[roomKey] || ROOMS_CONFIG.martha_01;
  const defaultTargets = roomKey === 'martha_01'
    ? {
        temperature_c: { min: 14.0, max: 20.0, target: 17.0 },
        rh_pct: { min: 85.0, max: 95.0, target: 90.0 },
        co2_ppm: { min: 400, max: 900, target: 600 }
      }
    : {
        temperature_c: { min: 16.0, max: 22.0, target: 18.5 },
        rh_pct: { min: 80.0, max: 92.0, target: 86.0 },
        co2_ppm: { min: 450, max: 1000, target: 700 }
      };
  const isMartha = roomKey === 'martha_01';
  const yamlCode = `# ==============================================================================
# Setas de la Peña — Tenjo, Cundinamarca (2.600 msnm)
# Firmware ESPHome: ${room.name} (${room.device})
# PLANTILLA DE TELEMETRÍA generada por Setas OS: solo sensores, sin relés.
# El control de actuadores vive en el firmware del nodo, no en esta plantilla.
# ==============================================================================

substitutions:
  device_name: "${isMartha ? 'setas-martha-01' : 'setas-cloudlab-01'}"
  friendly_name: "${room.name} (Tenjo)"
  room_id: "${roomKey}"
  adapter_host: "192.168.1.100" # IP del servidor Node.js de Setas OS
  adapter_port: "8080"
  target_temp_min: "${defaultTargets.temperature_c.min}"
  target_temp_max: "${defaultTargets.temperature_c.max}"
  target_rh_min: "${defaultTargets.rh_pct.min}"
  target_rh_max: "${defaultTargets.rh_pct.max}"
  target_co2_max: "${defaultTargets.co2_ppm.max}"

esphome:
  name: \${device_name}
  friendly_name: \${friendly_name}

esp32:
  board: esp32dev
  framework:
    type: arduino

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password
  ap:
    ssid: "Setas-Fallback-AP"
    password: !secret fallback_password

captive_portal:

logger:
  level: INFO

api:
  encryption:
    key: !secret api_key

ota:
  password: !secret ota_password

# ── I2C Bus para Sensores Ambientales ─────────────────────────────────────────
i2c:
  sda: GPIO21
  scl: GPIO22
  scan: true
  id: bus_a

# ── Sensores Físicos en Sala ──────────────────────────────────────────────────
sensor:
  # AC Infinity SHT3x / Sensirion SHT45 (Temperatura y Humedad)
  - platform: sht3xd
    i2c_id: bus_a
    address: 0x44
    temperature:
      name: "Temperatura Sala"
      id: room_temp
      accuracy_decimals: 1
    humidity:
      name: "Humedad Relativa Sala"
      id: room_humidity
      accuracy_decimals: 1
    update_interval: 15s

  # Sensirion SCD30 (Dióxido de Carbono NDIR)
  # Compensación barométrica fija para altitud de Tenjo (2.600 msnm)
  - platform: scd30
    i2c_id: bus_a
    address: 0x61
    co2:
      name: "CO2 Sala"
      id: room_co2
      accuracy_decimals: 0
    altitude_compensation: 2600m
    automatic_self_calibration: false
    update_interval: 30s

http_request:
  id: http_client
  timeout: 5s

# ── Enlace Periódico de Telemetría con Setas OS ──────────────────────────────
interval:
  - interval: 60s
    then:
      - if:
          condition:
            wifi.connected:
          then:
            - http_request.post:
                url: !lambda |-
                  return "http://" + std::string("\${adapter_host}") + ":" + std::string("\${adapter_port}") + "/api/telemetry";
                headers:
                  Content-Type: application/json
                json:
                  room_id: \${room_id}
                  device_id: \${device_name}
                  temperature: !lambda 'return id(room_temp).state;'
                  humidity: !lambda 'return id(room_humidity).state;'
                  co2: !lambda 'return id(room_co2).state;'
                  source: "esp32_esphome"
`;

  const downloadYaml = () => {
    const blob = new Blob([yamlCode], { type: 'text/yaml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${room.device ? room.device.replace(/[^a-zA-Z0-9_-]/g, '_') : 'setas_node'}_esphome.yaml`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyYaml = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(yamlCode);
      setNoticeDlg({ msg: 'Configuración ESPHome YAML copiada al portapapeles.' });
    }
  };

  return (
    <AccessibleModal
      onClose={() => setShowEsp32ConfigModal(false)}
      label={`Configuración ESPHome YAML: ${room.name}`}
      dialogStyle={{ width: 'min(720px, 95vw)', padding: '22px 20px', background: 'var(--paper-0)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-md, 3px)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-hairline)', paddingBottom: 12, marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--accent-olive)' }}>
            Firmware de Microcontrolador · ESPHome / ESP32
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--ink-0)', margin: '4px 0 2px 0' }}>
            {room.name} · {room.device}
          </h2>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
            Compensación barométrica a 2.600 msnm (Tenjo) · SHT3x (0x44) + SCD30 (0x61)
          </div>
        </div>
        <button type="button" className="modal-icon-close" aria-label="Cerrar modal de configuración ESP32" onClick={() => setShowEsp32ConfigModal(false)}><AppIcon name="close" size={12} /></button>
      </div>

      <div className="esp32-code-preview" style={{ marginBottom: 16 }}>
        {yamlCode}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-hairline)', paddingTop: 14 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)' }}>
          Plantilla de telemetría (solo sensores): revisar antes de flashear con ESPHome
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => setShowEsp32ConfigModal(false)} className="inv-btn inv-btn-sec" style={{ minHeight: 40, padding: '6px 14px' }}>
            Cerrar
          </button>
          <button type="button" onClick={copyYaml} className="inv-btn inv-btn-sec" style={{ minHeight: 40, padding: '6px 14px' }}>
            <AppIcon name="clipboard" size={13} style={{marginRight:4}} /> Copiar YAML
          </button>
          <button type="button" onClick={downloadYaml} className="inv-btn inv-btn-pri" style={{ minHeight: 40, padding: '6px 16px', background: 'var(--accent-olive)', borderColor: 'var(--accent-olive)' }}>
            <AppIcon name="box" size={13} style={{marginRight:4}} /> Descargar .yaml
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
};
