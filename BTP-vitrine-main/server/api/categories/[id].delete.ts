import { db } from '../../utils/db.ts'
import { categories } from '../../database/schema.ts'
import { eq } from 'drizzle-orm'
import { jwtVerify } from 'jose'
import { safeGetCookie } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  try {
    // Authentification requise
    const token = safeGetCookie(event, 'auth_token')
    if (!token) {
      throw createError({ statusCode: 401, message: 'Token d\'authentification manquant' })
    }

    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
      await jwtVerify(token, secret)
    } catch (error) {
      throw createError({
        statusCode: 401,
        message: 'Token invalide ou expiré'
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

    // Vérifier que la catégorie existe
    const existing = await db.select().from(categories).where(eq(categories.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Catégorie avec l'ID ${id} non trouvée`
      })
    }

    await db.delete(categories).where(eq(categories.id, id))
    
    return {
      success: true,
      message: 'Catégorie supprimée avec succès'
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Categories [id] DELETE] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la suppression de la catégorie',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
