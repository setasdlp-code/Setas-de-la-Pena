'use strict';
// Node only. The trusted recorder owns the clock, event feed and private key.
// A reader needs only the public key and a copy of the journal.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');
const {SCHEMA,validShown} = require('./eb-forecast-record');
const {parseInstant} = require('./historical-calibration');

function ledger({directory, publicKey, privateKey}) {
  if (publicKey?.type !== 'public' || publicKey.asymmetricKeyType !== 'ed25519')
    throw Error('Se requiere una clave pública Ed25519');
  const file = (id, kind) => {
    if (!(typeof id === 'string' && id.trim()) && !Number.isSafeInteger(id)) throw Error('Lote inválido');
    const hash = crypto.createHash('sha256').update(String(id)).digest('hex');
    return path.join(directory, hash + '.' + kind + '.json');
  };
  const read = (id, kind) => {
    const {payload, signature} = JSON.parse(fs.readFileSync(file(id,kind),'utf8'));
    if (!crypto.verify(null, Buffer.from(payload), publicKey, Buffer.from(signature,'base64')))
      throw Error('Firma inválida');
    const event = JSON.parse(payload);
    if (event.schema !== 'perito.event.v1' || event.id !== id || event.kind !== kind || parseInstant(event.at) == null)
      throw Error('Evento incompatible');
    return event;
  };
  const append = (id, kind, data, after) => {
    const at = new Date().toISOString();
    if (after && at < after) throw Error('Reloj inconsistente');
    const payload = JSON.stringify({schema:'perito.event.v1', id, kind, at, data});
    const signature = crypto.sign(null, Buffer.from(payload), privateKey);
    if (!crypto.verify(null, Buffer.from(payload), publicKey, signature)) throw Error('Claves incompatibles');
    // Exclusive creation also protects against concurrent submissions. An
    // interrupted write fails verification and needs independent review.
    fs.writeFileSync(file(id,kind), JSON.stringify({payload,signature:signature.toString('base64')}),
      {flag:'wx',mode:0o600,flush:true});
    return at;
  };
  const chronology = id => ({
    forecastRecordedAt:read(id,'forecast').at,
    firstOutcomeAt:read(id,'first').at,
    outcomeAvailableAt:read(id,'final').at,
  });
  return {
    recordForecast(id, forecast) {
      if (fs.existsSync(file(id,'first'))) throw Error('Ya hubo un resultado');
      if (forecast?.schema !== SCHEMA || !validShown(forecast.shown) || parseInstant(forecast.capturedAt) == null)
        throw Error('Pronóstico inválido');
      return append(id,'forecast',forecast);
    },
    recordFirst(id) { return append(id,'first',null); },
    recordFinal(id, actualEB) {
      if (!Number.isFinite(actualEB) || actualEB < 0) throw Error('Resultado inválido');
      return append(id,'final',actualEB,read(id,'first').at);
    },
    chronology,
    verifyChronology({loteId,forecast,actualEB,...dates}) {
      try {
        const f = read(loteId,'forecast'), first = read(loteId,'first'), end = read(loteId,'final');
        return f.at < first.at && first.at <= end.at && parseInstant(f.data.capturedAt) <= Date.parse(f.at)
          && isDeepStrictEqual(f.data,forecast) && end.data === actualEB
          && isDeepStrictEqual(dates,{forecastRecordedAt:f.at,firstOutcomeAt:first.at,outcomeAvailableAt:end.at});
      } catch { return false; }
    },
  };
}
module.exports = {ledger};
