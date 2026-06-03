import { db } from '../../utils/db.ts'
import { articles } from '../../database/schema.ts'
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

    const { titre, slug, extrait, contenu, image, categorie_id, publie, publie_le } = await parseJsonBody(event)

    // Vérifier que l'article existe
    const existing = await db.select().from(articles).where(eq(articles.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Article avec l'ID ${id} non trouvé`
      })
    }

    // Validation
    if (titre && titre.trim()) {
      if (titre.length < 3) {
        throw createError({
          statusCode: 400,
          message: 'Le titre doit contenir au moins 3 caractères'
        })
      }
    }

    if (slug && slug.trim()) {
      if (slug.length < 3) {
        throw createError({
          statusCode: 400,
          message: 'Le slug doit contenir au moins 3 caractères'
        })
      }
    }

    if (contenu && contenu.trim()) {
      if (contenu.length < 10) {
        throw createError({
          statusCode: 400,
          message: 'Le contenu doit contenir au moins 10 caractères'
        })
      }
    }

    const updateData: any = {}
    
    if (titre !== undefined) updateData.titre = titre.trim()
    if (slug !== undefined) updateData.slug = slug.trim()
    if (extrait !== undefined) updateData.extrait = extrait ? extrait.trim() : null
    if (contenu !== undefined) updateData.contenu = contenu.trim()
    if (image !== undefined) updateData.image = image ? image.trim() : null
    if (categorie_id !== undefined) updateData.categorie_id = categorie_id ? Number(categorie_id) : null
    if (publie !== undefined) updateData.publie = Boolean(publie)
    if (publie_le !== undefined) updateData.publie_le = publie_le ? new Date(publie_le) : null
    
    updateData.updated_at = new Date()

    await db.update(articles).set(updateData).where(eq(articles.id, id))

    return {
      success: true,
      message: 'Article mis à jour avec succès'
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Articles [id] PUT] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la mise à jour de l\'article',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})