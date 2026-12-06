function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function extractContent(aiResponse: unknown): unknown {
  if (typeof aiResponse === 'string')
    return aiResponse

  if (!isRecord(aiResponse))
    return null

  if (aiResponse.response !== undefined)
    return aiResponse.response

  const firstChoice = Array.isArray(aiResponse.choices) ? aiResponse.choices[0] : null
  if (!isRecord(firstChoice) || !isRecord(firstChoice.message))
    return null

  return firstChoice.message.content ?? null
}

export function diagnoseAiResponse(aiResponse: unknown, maxTokens: number) {
  if (!isRecord(aiResponse))
    return { completionTokens: null, finishReason: null, truncated: false }

  const firstChoice = Array.isArray(aiResponse.choices) ? aiResponse.choices[0] : null
  const finishReason = isRecord(firstChoice) && typeof firstChoice.finish_reason === 'string'
    ? firstChoice.finish_reason
    : null

  const usage = isRecord(aiResponse.usage) ? aiResponse.usage : null
  const completionTokens = usage && typeof usage.completion_tokens === 'number'
    ? usage.completion_tokens
    : usage && typeof usage.output_tokens === 'number'
      ? usage.output_tokens
      : null

  return {
    completionTokens,
    finishReason,
    truncated: finishReason === 'length' || (completionTokens !== null && completionTokens >= maxTokens),
  }
}

export function parseAiJsonResponse(aiResponse: unknown): Record<string, unknown> {
  const content = extractContent(aiResponse)

  if (isRecord(content))
    return content

  if (typeof content !== 'string')
    throw new Error('La IA no devolvió contenido aprovechable')

  const start = content.indexOf('{')
  const end = content.lastIndexOf('}')
  if (start === -1 || end === -1 || end < start)
    throw new Error('La IA no devolvió un objeto JSON')

  const parsed: unknown = JSON.parse(content.slice(start, end + 1))
  if (!isRecord(parsed))
    throw new Error('La respuesta de la IA no es un objeto JSON')

  return parsed
}
