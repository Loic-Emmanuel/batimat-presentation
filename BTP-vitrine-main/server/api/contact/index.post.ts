import { db } from '../../utils/db.ts'
import { contacts } from '../../database/schema.ts'
import { parseJsonBody } from '../../utils/body.ts'
import { z } from 'zod'

const schema = z.object({
  nom:       z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email:     z.string().email('Email invalide'),
  telephone: z.string().optional(),
  sujet:     z.enum(['devis', 'information', 'partenariat', 'autre'], {
    errorMap: () => ({ message: 'Sujet invalide' })
  }),
  message:   z.string().min(10, 'Le message doit contenir au moins 10 caractères'),
})

export default defineEventHandler(async (event) => {
  try {
    const body = schema.parse(await parseJsonBody(event))

    const result = await db.insert(contacts).values(body)

    return {
      success: true,
      id: result[0].insertId,
      message: 'Message envoyé avec succès'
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
    console.error('[Contacts POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de l\'envoi du message',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
