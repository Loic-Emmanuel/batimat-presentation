import { jwtVerify } from 'jose'
import { safeGetCookie } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  try {
    const token = safeGetCookie(event, 'auth_token')

    if (!token) {
      throw createError({
        statusCode: 401,
        message: 'Token d\'authentification manquant'
      })
    }

    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
      const { payload } = await jwtVerify(token, secret)

      return {
        user: {
          nom: payload.nom as string,
          prenom: payload.prenom as string,
          role: payload.role as 'admin' | 'editeur',
        },
      }
    } catch (error) {
      throw createError({
        statusCode: 401,
        message: 'Token invalide ou expiré'
      })
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Auth Me GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la vérification du token',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
