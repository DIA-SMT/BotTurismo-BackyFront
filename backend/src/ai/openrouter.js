const axios = require('axios');
const { OPENROUTER_BASE, ESPERA_MS, conRespaldo } = require('./modelos');

// Pedido directo a OpenRouter (audios y fotos): devuelve el texto del primer
// modelo que responda. Una respuesta sin texto cuenta como falla.
async function pedirTexto(tarea, modelos, cuerpo) {
  return conRespaldo(tarea, modelos, async (model) => {
    const response = await axios.post(`${OPENROUTER_BASE}/chat/completions`, {
      model,
      reasoning: { effort: 'low' },
      ...cuerpo
    }, {
      timeout: ESPERA_MS,
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    const eleccion = response.data?.choices?.[0];
    const texto = eleccion?.message?.content?.trim();
    if (!texto) throw new Error(response.data?.error?.message || `sin texto (${eleccion?.finish_reason || 'sin motivo'})`);
    return texto;
  });
}

module.exports = { pedirTexto };
