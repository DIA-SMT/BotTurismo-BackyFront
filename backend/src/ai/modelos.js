// Modelos de OpenRouter que usa el bot (chat, audios y fotos), en orden de
// preferencia. OpenRouter da de baja modelos sin avisar: el 1/12/2026 sacó
// google/gemini-2.5-flash y el chat quedó respondiendo error a todos hasta el
// 28/12. Por eso siempre hay más de uno: si el primero falla, se prueba el
// siguiente. Tienen que entender texto, audio e imágenes y devolver JSON con
// esquema. BOT_MODELO y OPENROUTER_VISION_MODEL (opcionales) van primero.
const MODELOS = ['google/gemini-3.8-flash', 'google/gemini-3.5-flash-lite'];

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

// Dos intentos de 30 s entran en los 75 s que espera el chat web.
const ESPERA_MS = 30 * 1000;

function modelosAProbar(...configurados) {
  const propios = [...configurados, process.env.BOT_MODELO].map(m => (m || '').trim()).filter(Boolean);
  return [...new Set([...propios, ...MODELOS])];
}

function estadoDe(err) {
  return err?.response?.status ?? err?.status;
}

// Una línea por falla, con el motivo que da OpenRouter (sin volcar el error
// entero, que incluye los encabezados del pedido).
function motivoDe(err) {
  const detalle = err?.response?.data?.error?.message || err?.message || String(err);
  const estado = estadoDe(err);
  const linea = detalle.split('\n')[0].slice(0, 300);
  return estado && !linea.startsWith(String(estado)) ? `${estado} ${linea}` : linea;
}

// Llama a pedir(modelo) con cada modelo hasta que uno responda. Con la clave
// rechazada o sin saldo (401/402) corta: otro modelo no lo arregla.
async function conRespaldo(tarea, modelos, pedir) {
  let ultimo;
  for (const modelo of modelos) {
    try {
      return await pedir(modelo);
    } catch (err) {
      ultimo = err;
      console.error(`[IA] ${tarea}: ${modelo} falló. ${motivoDe(err)}`);
      if ([401, 402].includes(estadoDe(err))) break;
    }
  }
  throw new Error(`Ningún modelo de IA respondió (${tarea}): ${motivoDe(ultimo)}`);
}

module.exports = { MODELOS, OPENROUTER_BASE, ESPERA_MS, modelosAProbar, conRespaldo };
