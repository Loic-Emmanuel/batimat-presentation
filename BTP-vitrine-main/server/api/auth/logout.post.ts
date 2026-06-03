import { eq } from 'drizzle-orm'
import { jwtVerify } from 'jose'
import { users } from '../../database/schema.ts'
import { db } from '../../utils/db.ts'
import { safeDeleteCookie, safeGetCookie } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  try {
    const token = safeGetCookie(event, 'auth_token')

    if (token) {
      try {
        const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
        const { payload } = await jwtVerify(token, secret)
        const userId = Number(payload.id)

        if (Number.isInteger(userId)) {
          await db
            .update(users)
            .set({ token: null, remember_me: false })
            .where(eq(users.id, userId))
        }
      } catch (error) {
        console.warn('[Auth Logout POST] Token deja invalide:', error)
      }
    }

    safeDeleteCookie(event, 'auth_token')

    return {
      success: true,
      message: 'Deconnexion reussie',
    }
  } catch (error) {
    console.error('[Auth Logout POST] Erreur:', error)
    safeDeleteCookie(event, 'auth_token')

    return {
      success: true,
      message: 'Deconnexion locale effectuee',
    }
  }
})
