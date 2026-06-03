/**
 * Route de debug pour vérifier la configuration des cookies
 * Supprimer en production !
 */
import { safeGetCookie } from '../../utils/cookies.ts'
import { getProtocol } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  // À supprimer en production
  if (process.env.NODE_ENV === 'production') {
    throw createError({ statusCode: 404, message: 'Not found' })
  }

  const token = safeGetCookie(event, 'auth_token')
  const protocol = getProtocol(event)
  
  const headers = event.node?.req?.headers || {}
  const xForwardedProto = headers['x-forwarded-proto']
  const xForwardedFor = headers['x-forwarded-for']
  
  return {
    protocol,
    cookiePresent: !!token,
    cookieValue: token ? `${token.substring(0, 20)}...` : null,
    headers: {
      'x-forwarded-proto': xForwardedProto,
      'x-forwarded-for': xForwardedFor,
      'host': headers['host'],
    },
    environment: {
      NODE_ENV: process.env.NODE_ENV,
      isProduction: process.env.NODE_ENV === 'production'
    }
  }
})
