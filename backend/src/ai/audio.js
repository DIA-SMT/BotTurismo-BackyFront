const { modelosAProbar } = require('./modelos');
const { pedirTexto } = require('./openrouter');

// Formatos que recibe el bot (WhatsApp y Telegram mandan OGG, la web WAV) y
// cómo los nombra OpenRouter. El mime puede traer parámetros ("; codecs=opus").
const FORMATOS = {
  'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3',
  'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/flac': 'flac'
};

function parteDeAudio(dataUrl) {
  const [encabezado, data] = dataUrl.split(';base64,');
  const mime = encabezado.replace(/^data:/, '').split(';')[0].trim().toLowerCase();
  return { type: 'input_audio', input_audio: { data, format: FORMATOS[mime] || 'ogg' } };
}

async function transcribeAudio(audioUrl) {
  try {
    return await pedirTexto('audio', modelosAProbar(), {
      messages: [
        {
          role: 'system',
          content: 'Sos un transcriptor experto. Tu única tarea es escuchar el audio provisto y transcribir exactamente las palabras habladas al texto. No agregues saludos, explicaciones, asunciones, ni formatos especiales.'
        },
        {
          role: 'user',
          content: [
            parteDeAudio(audioUrl),
            { type: 'text', text: 'Transcribí este audio.' }
          ]
        }
      ]
    });
  } catch (err) {
    console.error('Error in Audio Transcription AI:', err.message);
    return '[Error al transcribir el audio]';
  }
}

module.exports = { transcribeAudio, parteDeAudio };
