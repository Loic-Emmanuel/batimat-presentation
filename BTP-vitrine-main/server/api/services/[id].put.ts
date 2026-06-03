import { db } from '../../utils/db.ts'
import { services } from '../../database/schema.ts'
import { eq } from 'drizzle-orm'
import { parseJsonBody } from '../../utils/body.ts'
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

    const { titre, description, icone, ordre } = await parseJsonBody(event)

    // Vérifier que le service existe
    const existing = await db.select().from(services).where(eq(services.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Service avec l'ID ${id} non trouvé`
      })
    }

    // Validation
    if (!titre || !titre.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Le titre du service est requis'
      })
    }

    if (titre.length > 200) {
      throw createError({
        statusCode: 400,
        message: 'Le titre ne doit pas dépasser 200 caractères'
      })
    }

    if (!description || !description.trim()) {
      throw createError({
        statusCode: 400,
        message: 'La description du service est requise'
      })
    }

    if (description.length < 10) {
      throw createError({
        statusCode: 400,
        message: 'La description doit contenir au moins 10 caractères'
      })
    }

    await db.update(services).set({
      titre: titre.trim(),
      description: description.trim(),
      icone: icone ? icone.trim() : null,
      ordre: ordre ?? 0,
      updated_at: new Date(),
    }).where(eq(services.id, id))

    return {
      success: true,
      message: 'Service mis à jour avec succès'
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Services [id] PUT] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la mise à jour du service',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
