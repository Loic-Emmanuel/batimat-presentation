import { db } from '../../utils/db.ts'
import { projets, type_travaux } from '../../database/schema.ts'
import { eq, desc } from 'drizzle-orm'
import { jwtVerify } from 'jose'
import { safeGetCookie } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  try {
    // Check if authenticated
    let isAuthenticated = false
    const token = safeGetCookie(event, 'auth_token')
    if (token) {
      try {
        const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
        await jwtVerify(token, secret)
        isAuthenticated = true
      } catch {}
    }

    const query = db
      .select({
        id:               projets.id,
        titre:            projets.titre,
        slug:             projets.slug,
        description:      projets.description,
        image_principale: projets.image_principale,
        localisation:     projets.localisation,
        date_realisation: projets.date_realisation,
        publie:           projets.publie,
        created_at:       projets.created_at,
        type_travaux:     { id: type_travaux.id, nom: type_travaux.nom, slug: type_travaux.slug },
      })
      .from(projets)
      .leftJoin(type_travaux, eq(projets.type_travaux_id, type_travaux.id))
      .orderBy(desc(projets.created_at))

    if (!isAuthenticated) {
      query.where(eq(projets.publie, true))
    }

    const data = await query

    return { data }
  } catch (error) {
    console.error('[Projets GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération des projets',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})