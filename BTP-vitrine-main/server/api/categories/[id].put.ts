import { db } from '../../utils/db.ts'
import { categories } from '../../database/schema.ts'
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

    // Vérifier que la catégorie existe
    const existing = await db.select().from(categories).where(eq(categories.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Catégorie avec l'ID ${id} non trouvée`
      })
    }

    // Validation
    if (!nom || !nom.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Le nom de la catégorie est requis'
      })
    }

    if (nom.length > 100) {
      throw createError({
        statusCode: 400,
        message: 'Le nom ne doit pas dépasser 100 caractères'
      })
    }

    const slug = slugify(nom.trim())
    
    await db.update(categories).set({
      nom: nom.trim(),
      slug,
    }).where(eq(categories.id, id))

    return {
      success: true,
      message: 'Catégorie mise à jour avec succès'
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Categories [id] PUT] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la mise à jour de la catégorie',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
