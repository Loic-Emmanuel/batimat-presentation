import { db } from '../../utils/db.ts'
import { projets, projets_images } from '../../database/schema.ts'
import { and, eq, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'
import { jwtVerify } from 'jose'
import { safeGetCookie } from '../../utils/cookies.ts'

const schema = z.object({
  titre:            z.string().trim().min(3, 'Le titre doit contenir au moins 3 caractères').optional(),
  slug:             z.string().trim().min(3, 'Le slug doit contenir au moins 3 caractères').regex(/^[a-z0-9-]+$/, 'Le slug ne peut contenir que des lettres minuscules, chiffres et tirets').optional(),
  description:      z.string().trim().min(10, 'La description doit contenir au moins 10 caractères').optional(),
  image_principale: z.string().optional(),
  localisation:     z.string().optional(),
  type_travaux_id:  z.number().int().positive().nullable().optional(),
  date_realisation: z.string().optional(),
  publie:           z.boolean().optional(),
  images: z.array(z.object({
    id: z.number().int().positive().optional(),
    url: z.string().trim().min(1),
    alt: z.string().trim().optional().nullable(),
    ordre: z.number().int().min(0).optional(),
  })).optional(),
  imagesToDelete: z.array(z.number().int().positive()).optional(),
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

    // Vérifier que le projet existe
    const existing = await db.select().from(projets).where(eq(projets.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Projet avec l'ID ${id} non trouvé`
      })
    }

    let rawBody: unknown = {}
    const nodeReq = event.node?.req

    if (nodeReq) {
      const payload = await new Promise<string>((resolve, reject) => {
        let data = ''
        nodeReq.setEncoding('utf8')
        nodeReq.on('data', (chunk) => { data += chunk })
        nodeReq.on('end', () => resolve(data))
        nodeReq.on('error', reject)
      })
      rawBody = payload ? JSON.parse(payload) : {}
    } else {
      const reqWithText = (event as { req?: { text?: () => Promise<string> } }).req
      if (reqWithText && typeof reqWithText.text === 'function') {
        const payload = await reqWithText.text()
        rawBody = payload ? JSON.parse(payload) : {}
      } else {
        rawBody = await readBody(event)
      }
    }

    const body = schema.parse(rawBody)

    await db.transaction(async (tx) => {
      const { images, imagesToDelete, ...projectFields } = body

      await tx.update(projets).set({
        ...projectFields,
        type_travaux_id: body.type_travaux_id ?? null,
        date_realisation: body.date_realisation ? new Date(body.date_realisation) : undefined,
        updated_at: new Date(),
      }).where(eq(projets.id, id))

      if (imagesToDelete?.length) {
        await tx
          .delete(projets_images)
          .where(and(eq(projets_images.projet_id, id), inArray(projets_images.id, imagesToDelete)))
      }

      if (images?.length) {
        const toUpdate = images.filter((img) => typeof img.id === 'number')
        const toInsert = images.filter((img) => typeof img.id !== 'number')

        for (const img of toUpdate) {
          await tx
            .update(projets_images)
            .set({
              url: img.url,
              alt: img.alt ?? null,
              ordre: img.ordre ?? 0,
            })
            .where(and(eq(projets_images.projet_id, id), eq(projets_images.id, img.id!)))
        }

        if (toInsert.length) {
          await tx.insert(projets_images).values(
            toInsert.map((img, index) => ({
              projet_id: id,
              url: img.url,
              alt: img.alt ?? null,
              ordre: img.ordre ?? index,
            }))
          )
        }
      }

      const [{ count }] = await tx
        .select({ count: sql<number>`count(*)` })
        .from(projets_images)
        .where(eq(projets_images.projet_id, id))

      if (Number(count) < 2) {
        throw createError({
          statusCode: 400,
          message: 'Au moins 2 images de galerie sont requises'
        })
      }
    })

    return {
      success: true,
      message: 'Projet mis à jour avec succès'
    }
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw createError({
        statusCode: 400,
        message: 'JSON invalide dans la requete'
      })
    }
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
    console.error('[Projets [id] PUT] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la mise à jour du projet',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
