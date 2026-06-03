import { db } from '../../utils/db.ts'
import { services } from '../../database/schema.ts'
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

    const { titre, description, icone, ordre } = await parseJsonBody(event)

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

    const result = await db.insert(services).values({
      titre: titre.trim(),
      description: description.trim(),
      icone: icone ? icone.trim() : null,
      ordre: ordre ?? 0,
    })

    return {
      success: true,
      id: result[0].insertId,
      message: 'Service créé avec succès'
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Services POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la création du service',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
