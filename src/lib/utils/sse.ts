export interface SSEMessage {
  event: string
  data: unknown
}

export function parseSSEMessage(raw: string): SSEMessage {
  const lines = raw.split('\n').filter(Boolean)
  let event = 'message'
  const dataLines: string[] = []

  for (const line of lines) {
    if (line.startsWith('event:')) {
      event = line.replace('event:', '').trim()
      continue
    }

    if (line.startsWith('data:')) {
      dataLines.push(line.replace('data:', '').trim())
    }
  }

  const dataString = dataLines.join('\n')
  let data: unknown = dataString

  if (dataString) {
    try {
      data = JSON.parse(dataString)
    } catch {
      data = dataString
    }
  }

  return { event, data }
}
