import { jwtVerify } from 'jose'
import { safeGetCookie } from '../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  // Protéger uniquement les routes admin
  if (!event.path.startsWith('/api/admin')) return

  const token = safeGetCookie(event, 'auth_token')

  if (!token) {
    throw createError({ statusCode: 401, message: 'Non authentifié' })
  }

  try {
    const secret  = new TextEncoder().encode(process.env.AUTH_SECRET)
    const { payload } = await jwtVerify(token, secret)
    event.context.user = payload
  } catch {
    throw createError({ statusCode: 401, message: 'Token invalide' })
  }
})