import { db } from '../../utils/db.ts'
import { projets, projets_images } from '../../database/schema.ts'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { jwtVerify } from 'jose'
import { safeGetCookie } from '../../utils/cookies.ts'

const schema = z.object({
  projet_id: z.number().int().positive('Le projet_id doit etre un nombre positif'),
  url: z.string().trim().min(1, "L'URL de l'image est requise"),
  alt: z.string().trim().optional(),
  ordre: z.number().int().min(0, "L'ordre doit etre superieur ou egal a 0").optional(),
})

export default defineEventHandler(async (event) => {
  try {
    const token = safeGetCookie(event, 'auth_token')
    if (!token) {
      throw createError({ statusCode: 401, message: "Token d'authentification manquant" })
    }

    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
      await jwtVerify(token, secret)
    } catch (error) {
      throw createError({
        statusCode: 401,
        message: 'Token invalide ou expire'
      })
    }

    const rawBody = await readBody(event)
    const body = schema.parse(rawBody)

    const [projet] = await db.select({ id: projets.id }).from(projets).where(eq(projets.id, body.projet_id))
    if (!projet) {
      throw createError({
        statusCode: 404,
        message: 'Projet introuvable'
      })
    }

    const [result] = await db.insert(projets_images).values({
      projet_id: body.projet_id,
      url: body.url,
      alt: body.alt ?? null,
      ordre: body.ordre ?? 0,
    })

    return {
      success: true,
      id: result.insertId,
      message: 'Image de projet ajoutee avec succes'
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      throw createError({
        statusCode: 400,
        message: `Validation echouee: ${messages}`
      })
    }
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Projets Images POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: "Erreur lors de l'ajout de l'image au projet",
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
