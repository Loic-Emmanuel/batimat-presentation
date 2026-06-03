import { db } from '../../utils/db.ts'
import { type_travaux } from '../../database/schema.ts'
import { eq } from 'drizzle-orm'
import { parseJsonBody } from '../../utils/body.ts'
import { slugify } from '../../utils/slug.ts'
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

    const { nom } = await parseJsonBody(event)

    // Vérifier que le type de travaux existe
    const existing = await db.select().from(type_travaux).where(eq(type_travaux.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Type de travaux avec l'ID ${id} non trouvé`
      })
    }

    // Validation
    if (!nom || !nom.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Le nom du type de travaux est requis'
      })
    }

    if (nom.length > 100) {
      throw createError({
        statusCode: 400,
        message: 'Le nom ne doit pas dépasser 100 caractères'
      })
    }

    const slug = slugify(nom.trim())
    
    await db.update(type_travaux).set({
      nom: nom.trim(),
      slug,
    }).where(eq(type_travaux.id, id))

    return {
      success: true,
      message: 'Type de travaux mis à jour avec succès'
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Type Travaux [id] PUT] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la mise à jour du type de travaux',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
