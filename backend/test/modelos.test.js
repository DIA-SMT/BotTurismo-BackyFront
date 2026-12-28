const assert = require('node:assert/strict');
const { test } = require('node:test');
const { MODELOS, modelosAProbar, conRespaldo } = require('../src/ai/modelos');
const { parteDeAudio } = require('../src/ai/audio');

const falla = (status, message) => Object.assign(new Error(message), { status });

test('hay respaldo, sin el modelo dado de baja, y el configurado va primero sin repetir', () => {
  assert.ok(MODELOS.length >= 2);
  assert.ok(!MODELOS.includes('google/gemini-2.5-flash'));
  assert.deepEqual(modelosAProbar('otro/modelo', undefined, ' '), ['otro/modelo', ...MODELOS]);
  assert.deepEqual(modelosAProbar(MODELOS[1]), [MODELOS[1], MODELOS[0]]);
});

test('si el primer modelo ya no existe (404), responde el siguiente', async () => {
  const probados = [];
  const r = await conRespaldo('chat', ['a', 'b'], async (m) => {
    probados.push(m);
    if (m === 'a') throw falla(404, '404 a is no longer available');
    return 'hola';
  });
  assert.equal(r, 'hola');
  assert.deepEqual(probados, ['a', 'b']);
});

test('con la clave rechazada no insiste, y si fallan todos lo dice', async () => {
  let n = 0;
  await assert.rejects(conRespaldo('chat', ['a', 'b'], async () => { n++; throw falla(401, 'No auth'); }), /401 No auth/);
  assert.equal(n, 1);
  await assert.rejects(conRespaldo('chat', ['a', 'b'], async () => { n++; throw falla(503, 'caído'); }), /Ningún modelo/);
  assert.equal(n, 3);
});

test('el audio va con el formato que corresponde (WhatsApp manda el códec en el mime)', () => {
  assert.deepEqual(parteDeAudio('data:audio/ogg; codecs=opus;base64,QUJD').input_audio, { data: 'QUJD', format: 'ogg' });
  assert.equal(parteDeAudio('data:audio/wav;base64,QUJD').input_audio.format, 'wav');
  assert.equal(parteDeAudio('data:audio/mpeg;base64,QUJD').input_audio.format, 'mp3');
});
