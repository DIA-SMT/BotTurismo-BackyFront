// Pedidos a OpenRouter desde el sitio (SOLO servidor): traducción de circuitos
// y asistente del Bicitour. OpenRouter da de baja modelos sin avisar (el
// 1/12/2026 sacó google/gemini-2.5-flash), así que si uno falla se prueba el
// siguiente. Los mismos modelos que usa el bot (backend/src/ai/modelos.js).
// OPENROUTER_TRANSLATE_MODEL (opcional) va primero.
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const MODELOS = ['google/gemini-3.8-flash', 'google/gemini-3.5-flash-lite']

// Los modelos razonan antes de responder y eso cuenta en max_tokens.
const TOKENS_PARA_RAZONAR = 1000

export async function pedirTextoIA(
  tarea: string,
  prompt: string,
  { temperature, maxTokens, esperaMs }: { temperature: number; maxTokens?: number; esperaMs: number },
): Promise<string | null> {
  const propio = process.env.OPENROUTER_TRANSLATE_MODEL?.trim()
  const modelos = [...new Set([...(propio ? [propio] : []), ...MODELOS])]

  for (const model of modelos) {
    try {
      const response = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature,
          reasoning: { effort: 'low' },
          ...(maxTokens ? { max_tokens: maxTokens + TOKENS_PARA_RAZONAR } : {}),
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: AbortSignal.timeout(esperaMs),
      })
      if (!response.ok) {
        console.error(`${tarea}: ${model} respondió ${response.status}.`)
        // Clave rechazada o sin saldo: otro modelo no lo arregla.
        if (response.status === 401 || response.status === 402) return null
        continue
      }
      const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> }
      const texto = payload.choices?.[0]?.message?.content?.trim()
      if (texto) return texto
      console.error(`${tarea}: ${model} no devolvió texto.`)
    } catch {
      // No se registra el prompt ni la clave: solo la falla genérica.
      console.error(`${tarea}: ${model} no respondió.`)
    }
  }
  return null
}
