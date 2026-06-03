import { eq } from 'drizzle-orm'
import { jwtVerify } from 'jose'
import { partenaires } from '../../database/schema.ts'
import { db } from '../../utils/db.ts'
import { parseJsonBody } from '../../utils/body.ts'
import { safeGetCookie } from '../../utils/cookies.ts'

const normalizeOptionalString = (value: unknown) => {
  if (value === null || value === undefined) return null
  if (typeof value !== 'string') {
    throw createError({
      statusCode: 400,
      message: 'Les champs texte du partenaire sont invalides',
    })
  }

  const normalized = value.trim()
  return normalized || null
}

const parseBooleanValue = (value: unknown, fallback = false) => {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value === 1

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (normalized === 'true' || normalized === '1') return true
    if (normalized === 'false' || normalized === '0') return false
  }

  return fallback
}

const parseOrdreValue = (value: unknown) => {
  if (value === null || value === undefined || value === '') return 0
  const ordre = Number(value)

  if (!Number.isInteger(ordre) || ordre < 0) {
    throw createError({
      statusCode: 400,
      message: "L'ordre du partenaire doit etre un entier positif ou nul",
    })
  }

  return ordre
}

const normalizeWebsite = (value: unknown) => {
  const siteWeb = normalizeOptionalString(value)
  if (!siteWeb) return null

  try {
    const url = new URL(siteWeb)
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('invalid-protocol')
    }
    return url.toString()
  } catch {
    throw createError({
      statusCode: 400,
      message: 'Le site web du partenaire doit etre une URL valide',
    })
  }
}

export default defineEventHandler(async (event) => {
  try {
    const token = safeGetCookie(event, 'auth_token')
    if (!token) {
      throw createError({ statusCode: 401, message: "Token d'authentification manquant" })
    }

    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
      await jwtVerify(token, secret)
    } catch {
      throw createError({
        statusCode: 401,
        message: 'Token invalide ou expire',
      })
    }

    const id = Number(getRouterParam(event, 'id'))

    if (Number.isNaN(id) || id <= 0) {
      throw createError({
        statusCode: 400,
        message: 'ID invalide. Doit etre un nombre positif.',
      })
    }

    const existing = await db.select().from(partenaires).where(eq(partenaires.id, id))
    if (!existing.length) {
      throw createError({
        statusCode: 404,
        message: `Partenaire avec l'ID ${id} non trouve`,
      })
    }

    const body = await parseJsonBody(event)

    const nom = typeof body.nom === 'string' ? body.nom.trim() : ''
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const logo = normalizeOptionalString(body.logo)
    const site_web = normalizeWebsite(body.site_web)
    const type_collaboration = normalizeOptionalString(body.type_collaboration)
    const localisation = normalizeOptionalString(body.localisation)
    const ordre = parseOrdreValue(body.ordre)
    const mise_en_avant = parseBooleanValue(body.mise_en_avant, false)
    const actif = parseBooleanValue(body.actif, true)

    if (!nom) {
      throw createError({
        statusCode: 400,
        message: 'Le nom du partenaire est requis',
      })
    }

    if (nom.length > 160) {
      throw createError({
        statusCode: 400,
        message: 'Le nom du partenaire ne doit pas depasser 160 caracteres',
      })
    }

    if (!description) {
      throw createError({
        statusCode: 400,
        message: 'La description du partenaire est requise',
      })
    }

    if (description.length < 20) {
      throw createError({
        statusCode: 400,
        message: 'La description du partenaire doit contenir au moins 20 caracteres',
      })
    }

    if (!logo) {
      throw createError({
        statusCode: 400,
        message: 'Le logo du partenaire est requis',
      })
    }

    if (logo && logo.length > 255) {
      throw createError({
        statusCode: 400,
        message: 'Le logo du partenaire ne doit pas depasser 255 caracteres',
      })
    }

    if (site_web && site_web.length > 255) {
      throw createError({
        statusCode: 400,
        message: 'Le site web du partenaire ne doit pas depasser 255 caracteres',
      })
    }

    if (type_collaboration && type_collaboration.length > 120) {
      throw createError({
        statusCode: 400,
        message: 'Le type de collaboration ne doit pas depasser 120 caracteres',
      })
    }

    if (localisation && localisation.length > 150) {
      throw createError({
        statusCode: 400,
        message: 'La localisation ne doit pas depasser 150 caracteres',
      })
    }

    await db.update(partenaires).set({
      nom,
      description,
      logo,
      site_web,
      type_collaboration,
      localisation,
      ordre,
      mise_en_avant,
      actif,
      updated_at: new Date(),
    }).where(eq(partenaires.id, id))

    return {
      success: true,
      message: 'Partenaire mis a jour avec succes',
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }

    console.error('[Partenaires [id] PUT] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la mise a jour du partenaire',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' },
    })
  }
})
