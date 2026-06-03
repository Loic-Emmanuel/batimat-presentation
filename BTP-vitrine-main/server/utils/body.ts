const PARSED_BODY_KEY = '__parsedJsonBody'

const getHeaderValue = (headers: any, name: string) => {
  if (!headers) return ''

  if (typeof headers.get === 'function') {
    return headers.get(name) ?? ''
  }

  return headers[name] ?? headers[name.toLowerCase()] ?? ''
}

const parseRawBody = (raw: string, contentType: string) => {
  const text = raw.trim()
  if (!text) return {}

  if (contentType.startsWith('application/x-www-form-urlencoded')) {
    return Object.fromEntries(new URLSearchParams(text).entries())
  }

  try {
    return JSON.parse(text)
  } catch {
    throw createError({
      statusCode: 400,
      message: 'Corps JSON invalide',
    })
  }
}

const readRawRequestBody = async (req: any) => {
  if (typeof req?.text === 'function') {
    return await req.text()
  }

  if (typeof req?.arrayBuffer === 'function') {
    return Buffer.from(await req.arrayBuffer()).toString('utf8')
  }

  if (req?.rawBody) {
    return Buffer.isBuffer(req.rawBody)
      ? req.rawBody.toString('utf8')
      : String(req.rawBody)
  }

  if (typeof req?.body === 'string') {
    return req.body
  }

  if (req && typeof req[Symbol.asyncIterator] === 'function') {
    const chunks: Array<Buffer> = []
    for await (const chunk of req) {
      chunks.push(
        typeof chunk === 'string'
          ? Buffer.from(chunk)
          : Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(chunk),
      )
    }
    return Buffer.concat(chunks).toString('utf8')
  }

  if (req && typeof req.on === 'function') {
    return await new Promise<string>((resolve, reject) => {
      const chunks: Array<Buffer> = []
      req.on('data', (chunk: unknown) => {
        chunks.push(
          typeof chunk === 'string'
            ? Buffer.from(chunk)
            : Buffer.isBuffer(chunk)
              ? chunk
              : Buffer.from(chunk as any),
        )
      })
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
      req.on('error', reject)
    })
  }

  throw createError({
    statusCode: 400,
    message: 'Impossible de lire le corps de la requete',
  })
}

export const parseJsonBody = async (event: any) => {
  const req = event.node?.req || event.req

  if (!req) {
    throw createError({
      statusCode: 400,
      message: 'Requete invalide',
    })
  }

  if (req[PARSED_BODY_KEY]) {
    return req[PARSED_BODY_KEY]
  }

  if (req.body && typeof req.body === 'object' && typeof req.body.getReader !== 'function') {
    req[PARSED_BODY_KEY] = req.body
    return req.body
  }

  const raw = await readRawRequestBody(req)
  const contentType = getHeaderValue(req.headers, 'content-type')
  const parsed = parseRawBody(raw, contentType)

  req[PARSED_BODY_KEY] = parsed
  return parsed
}
