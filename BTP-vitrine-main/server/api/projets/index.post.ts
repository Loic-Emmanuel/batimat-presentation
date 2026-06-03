import { db } from '../../utils/db.ts'
import { projets, projets_images } from '../../database/schema.ts'
import { z } from 'zod'
import { jwtVerify } from 'jose'
import { safeGetCookie } from '../../utils/cookies.ts'

const schema = z.object({
  titre:            z.string().trim().min(3, 'Le titre doit contenir au moins 3 caractères'),
  slug:             z.string().trim().min(3, 'Le slug doit contenir au moins 3 caractères').regex(/^[a-z0-9-]+$/, 'Le slug ne peut contenir que des lettres minuscules, chiffres et tirets'),
  description:      z.string().trim().min(10, 'La description doit contenir au moins 10 caractères'),
  image_principale: z.string().trim().min(1, "L'image principale est obligatoire"),
  localisation:     z.string().optional(),
  type_travaux_id:  z.number().int().positive().nullable().optional(),
  date_realisation: z.string().optional(),
  publie:           z.boolean().optional(),
  images: z.array(z.object({
    url: z.string().trim().min(1, "L'URL de l'image est requise"),
    alt: z.string().trim().optional().nullable(),
    ordre: z.number().int().min(0).optional(),
  })).min(2, 'Au moins 2 images de galerie sont requises'),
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

    const result = await db.transaction(async (tx) => {
      const [insertProjet] = await tx.insert(projets).values({
        titre: body.titre,
        slug: body.slug,
        description: body.description,
        image_principale: body.image_principale,
        localisation: body.localisation,
        type_travaux_id: body.type_travaux_id ?? null,
        date_realisation: body.date_realisation ? new Date(body.date_realisation) : null,
        publie: body.publie,
      })

      const projetId = Number(insertProjet.insertId)

      if (body.images.length) {
        await tx.insert(projets_images).values(
          body.images.map((img, index) => ({
            projet_id: projetId,
            url: img.url,
            alt: img.alt ?? null,
            ordre: img.ordre ?? index,
          }))
        )
      }

      return { id: projetId }
    })

    return {
      success: true,
      id: result.id,
      message: 'Projet créé avec succès'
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
    const message = error instanceof Error ? error.message : ''
    if (message.toLowerCase().includes('duplicate') && message.toLowerCase().includes('slug')) {
      throw createError({
        statusCode: 409,
        message: 'Ce slug existe deja, veuillez en choisir un autre'
      })
    }

    console.error('[Projets POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la création du projet',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
