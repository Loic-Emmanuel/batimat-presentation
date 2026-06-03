import { db } from '../../utils/db.ts'
import { articles } from '../../database/schema.ts'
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

    const { titre, slug, extrait, contenu, image, categorie_id, publie, publie_le } = await parseJsonBody(event)

    // Validation
    if (!titre || !titre.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Le titre de l\'article est requis'
      })
    }

    if (titre.length < 3) {
      throw createError({
        statusCode: 400,
        message: 'Le titre doit contenir au moins 3 caractères'
      })
    }

    if (!slug || !slug.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Le slug est requis'
      })
    }

    if (slug.length < 3) {
      throw createError({
        statusCode: 400,
        message: 'Le slug doit contenir au moins 3 caractères'
      })
    }

    if (!/^[a-z0-9-]+$/.test(slug.trim())) {
      throw createError({
        statusCode: 400,
        message: 'Le slug ne peut contenir que des lettres minuscules, chiffres et tirets'
      })
    }

    if (!contenu || !contenu.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Le contenu de l\'article est requis'
      })
    }

    if (contenu.length < 10) {
      throw createError({
        statusCode: 400,
        message: 'Le contenu doit contenir au moins 10 caractères'
      })
    }

    if (!image || !String(image).trim()) {
      throw createError({
        statusCode: 400,
        message: "L'image principale est obligatoire"
      })
    }

    const result = await db.insert(articles).values({
      titre: titre.trim(),
      slug: slug.trim(),
      extrait: extrait ? extrait.trim() : null,
      contenu: contenu.trim(),
      image: String(image).trim(),
      categorie_id: categorie_id ? Number(categorie_id) : null,
      publie: Boolean(publie) || false,
      publie_le: publie_le ? new Date(publie_le) : null,
    })

    return {
      success: true,
      id: result[0].insertId,
      message: 'Article créé avec succès'
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Articles POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la création de l\'article',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})