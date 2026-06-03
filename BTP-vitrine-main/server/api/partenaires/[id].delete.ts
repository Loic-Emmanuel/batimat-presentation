import { eq } from 'drizzle-orm'
import { jwtVerify } from 'jose'
import { partenaires } from '../../database/schema.ts'
import { db } from '../../utils/db.ts'
import { safeGetCookie } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  try {
    const token = safeGetCookie(event, 'auth_token')
    if (!token) {
      throw createError({ statusCode: 401, message: "Token d'authentification manquant" })
    }

    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
      await jwtVerify(token, secret)
    } catch {
      throw createError({
        statusCode: 401,
        message: 'Token invalide ou expire',
      })
    }

    const id = Number(getRouterParam(event, 'id'))

    if (Number.isNaN(id) || id <= 0) {
      throw createError({
        statusCode: 400,
        message: 'ID invalide. Doit etre un nombre positif.',
      })
    }

    const existing = await db.select().from(partenaires).where(eq(partenaires.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Partenaire avec l'ID ${id} non trouve`,
      })
    }

    await db.delete(partenaires).where(eq(partenaires.id, id))

    return {
      success: true,
      message: 'Partenaire supprime avec succes',
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }

    console.error('[Partenaires [id] DELETE] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la suppression du partenaire',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' },
    })
  }
})
