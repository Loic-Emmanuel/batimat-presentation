import { db } from '../../utils/db.ts'
import { contacts } from '../../database/schema.ts'
import { eq } from 'drizzle-orm'
import { parseJsonBody } from '../../utils/body.ts'
import { z } from 'zod'
import { jwtVerify } from 'jose'
import { safeGetCookie } from '../../utils/cookies.ts'

const schema = z.object({
  nom:       z.string().min(2, 'Le nom doit contenir au moins 2 caractères').optional(),
  email:     z.string().email('Email invalide').optional(),
  telephone: z.string().optional(),
  sujet:     z.enum(['devis', 'information', 'partenariat', 'autre'], {
    errorMap: () => ({ message: 'Sujet invalide' })
  }).optional(),
  message:   z.string().min(10, 'Le message doit contenir au moins 10 caractères').optional(),
  lu:        z.boolean().optional(),
})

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

    // Vérifier que le contact existe
    const existing = await db.select().from(contacts).where(eq(contacts.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Contact avec l'ID ${id} non trouvé`
      })
    }

    const body = schema.parse(await parseJsonBody(event))

    await db.update(contacts).set(body).where(eq(contacts.id, id))

    return {
      success: true,
      message: 'Contact mis à jour avec succès'
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      throw createError({
        statusCode: 400,
        message: `Validation échouée: ${messages}`
      })
    }
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Contacts [id] PUT] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la mise à jour du contact',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
