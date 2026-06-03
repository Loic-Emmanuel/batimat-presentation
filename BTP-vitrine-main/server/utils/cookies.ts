import { deleteCookie, setCookie } from 'h3'

type CookieOptions = {
  httpOnly?: boolean
  secure?: boolean
  maxAge?: number
  path?: string
  sameSite?: 'Strict' | 'Lax' | 'None'
}

export const parseCookieHeader = (cookieHeader: string | string[] | undefined) => {
  if (!cookieHeader) {
    return {}
  }

  const header = Array.isArray(cookieHeader) ? cookieHeader.join('; ') : cookieHeader
  return header.split(';').reduce<Record<string, string>>((cookies, part) => {
    const [rawName, ...rawValue] = part.split('=')
    const name = rawName?.trim()
    if (!name) return cookies
    cookies[name] = rawValue.join('=').trim()
    return cookies
  }, {})
}

export const safeGetCookie = (event: any, name: string) => {
  let cookieHeader: string | string[] | undefined

  if (event.req?.headers?.get) {
    cookieHeader = event.req.headers.get('cookie')
  } else if (event.req?.headers) {
    cookieHeader = event.req.headers.cookie ?? event.req.headers.Cookie
  } else if (event.node?.req?.headers) {
    cookieHeader = event.node.req.headers.cookie ?? event.node.req.headers.Cookie
  }

  const cookies = parseCookieHeader(cookieHeader)
  return cookies[name]
}

/**
 * Détecte le protocole réel en tenant compte du reverse proxy
 * Utilise X-Forwarded-Proto si disponible (Apache reverse proxy)
 */
export const getProtocol = (event: any): string => {
  // Vérifier X-Forwarded-Proto (passé par le reverse proxy Apache)
  const xForwardedProto = 
    event.node?.req?.headers?.['x-forwarded-proto'] ||
    event.headers?.get?.('x-forwarded-proto') ||
    event.req?.headers?.['x-forwarded-proto']
  
  if (xForwardedProto) return xForwardedProto
  
  // Fallback sur le protocole détecté
  return event.node?.req?.protocol === 'https' ? 'https' : 'http'
}

/**
 * Configure les options de cookie de manière robuste
 * Prend en compte l'environnement (local vs production avec reverse proxy)
 */
export const getCookieOptions = (event: any, baseOptions?: {
  httpOnly?: boolean
  maxAge?: number
  path?: string
  sameSite?: 'Strict' | 'Lax' | 'None'
}) => {
  const protocol = getProtocol(event)
  const isProduction = process.env.NODE_ENV === 'production'
  
  return {
    path: baseOptions?.path ?? '/',
    maxAge: baseOptions?.maxAge,
    httpOnly: baseOptions?.httpOnly ?? true,
    // Sécurité : secure seulement si réellement HTTPS
    secure: protocol === 'https' && isProduction,
    // Important : Lax pour que les cookies persistent à travers les requêtes
    sameSite: baseOptions?.sameSite ?? 'Lax'
  }
}

export const safeSetCookie = (
  event: any,
  name: string,
  value: string,
  options?: CookieOptions
) => {
  // Utiliser les options de cookie robustes si not specified
  const finalOptions = options || getCookieOptions(event)
  
  const cookieParts = [`${name}=${encodeURIComponent(value)}`]

  if (finalOptions?.path) cookieParts.push(`Path=${finalOptions.path}`)
  if (finalOptions?.maxAge !== undefined) cookieParts.push(`Max-Age=${finalOptions.maxAge}`)
  if (finalOptions?.maxAge === 0) cookieParts.push('Expires=Thu, 01 Jan 1970 00:00:00 GMT')
  if (finalOptions?.httpOnly) cookieParts.push('HttpOnly')
  if (finalOptions?.secure) cookieParts.push('Secure')
  if (finalOptions?.sameSite) cookieParts.push(`SameSite=${finalOptions.sameSite}`)

  const setCookieHeader = cookieParts.join('; ')

  try {
    if (setCookie && typeof setCookie === 'function') {
      setCookie(event, name, value, finalOptions)
    } else {
      const res = event.res ?? event.node?.res
      if (res?.setHeader) {
        res.setHeader('Set-Cookie', setCookieHeader)
      } else if (res?.headers?.set) {
        res.headers.set('Set-Cookie', setCookieHeader)
      }
    }
  } catch {
    const res = event.res ?? event.node?.res
    if (res?.setHeader) {
      res.setHeader('Set-Cookie', setCookieHeader)
    } else if (res?.headers?.set) {
      res.headers.set('Set-Cookie', setCookieHeader)
    }
  }
}

export const safeDeleteCookie = (event: any, name: string, options?: CookieOptions) => {
  const finalOptions = getCookieOptions(event, {
    ...options,
    maxAge: 0,
  })

  try {
    deleteCookie(event, name, finalOptions)
  } catch {
    safeSetCookie(event, name, '', finalOptions)
  }
}
