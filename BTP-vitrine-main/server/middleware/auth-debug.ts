/**
 * Middleware de logging pour debug de l'authentification en production
 * Aide à identifier les problèmes de cookies et sessions
 */
import { safeGetCookie } from '../utils/cookies.ts'
import { getProtocol } from '../utils/cookies.ts'

export default defineEventHandler((event) => {
  // Log uniquement pour les routes API sensibles
  const path = event.node.req.url || ''
  const isAuthRoute = path.includes('/api/auth') || path.includes('/api/admin') || path.includes('/api/contact')
  
  if (!isAuthRoute) return

  const method = event.node.req.method
  const protocol = getProtocol(event)
  const token = safeGetCookie(event, 'auth_token')
  
  // Log important info pour debug
  const logData = {
    timestamp: new Date().toISOString(),
    method,
    path,
    protocol,
    hasToken: !!token,
    tokenLength: token?.length,
    headers: {
      host: event.node.req.headers.host,
      'x-forwarded-proto': event.node.req.headers['x-forwarded-proto'],
      'x-forwarded-for': event.node.req.headers['x-forwarded-for'],
      'user-agent': event.node.req.headers['user-agent']?.substring(0, 50)
    },
    environment: process.env.NODE_ENV
  }
  
  // Log les détails du problème si pas de token sur route protégée
  if (path.startsWith('/api/auth/me') || path.startsWith('/api/contact') || path.startsWith('/api/admin')) {
    if (!token) {
      console.warn('[AUTH] ⚠️  Token manquant sur route protégée:', logData)
    }
  }

  // Hook pour logger les réponses avec erreur
  const originalSendError = event.sendError?.bind(event)
  if (typeof originalSendError === 'function') {
    event.sendError = function(error: any) {
      if (error?.statusCode === 401 && isAuthRoute) {
        console.warn('[AUTH] 🔒 Erreur 401 sur route auth:', { 
          path, 
          hasToken: !!token,
          error: error?.message 
        })
      }
      return originalSendError(error)
    }
  }
})
