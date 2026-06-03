import { db } from '../../utils/db.ts'
import { type_travaux } from '../../database/schema.ts'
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

    const { nom } = await parseJsonBody(event)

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
    
    const result = await db.insert(type_travaux).values({
      nom: nom.trim(),
      slug,
    })

    return {
      success: true,
      id: result[0].insertId,
      message: 'Type de travaux créé avec succès'
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Type Travaux POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la création du type de travaux',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
