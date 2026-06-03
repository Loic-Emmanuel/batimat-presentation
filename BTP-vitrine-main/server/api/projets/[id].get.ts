import { db } from '../../utils/db.ts'
import { projets, projets_images } from '../../database/schema.ts'
import { asc, eq } from 'drizzle-orm'
import { jwtVerify } from 'jose'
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
    } catch (error) {
      throw createError({
        statusCode: 401,
        message: 'Token invalide ou expire'
      })
    }

    const id = Number(getRouterParam(event, 'id'))

    // Validation du paramètre
    if (isNaN(id) || id <= 0) {
      throw createError({
        statusCode: 400,
        message: 'ID invalide. Doit être un nombre positif.'
      })
    }

    const data = await db.select().from(projets).where(eq(projets.id, id))

    if (!data.length) {
      throw createError({
        statusCode: 404,
        message: `Projet avec l'ID ${id} non trouvé`
      })
    }

    const images = await db
      .select()
      .from(projets_images)
      .where(eq(projets_images.projet_id, id))
      .orderBy(asc(projets_images.ordre))

    return {
      ...data[0],
      images,
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Projets [id] GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération du projet',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
