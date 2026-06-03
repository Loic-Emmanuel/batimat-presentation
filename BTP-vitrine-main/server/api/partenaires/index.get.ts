import { asc, desc, eq } from 'drizzle-orm'
import { jwtVerify } from 'jose'
import { partenaires } from '../../database/schema.ts'
import { db } from '../../utils/db.ts'
import { safeGetCookie } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  try {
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
      .select()
      .from(partenaires)
      .orderBy(
        desc(partenaires.mise_en_avant),
        asc(partenaires.ordre),
        asc(partenaires.nom),
      )

    if (!isAuthenticated) {
      query.where(eq(partenaires.actif, true))
    }

    const data = await query

    return { data }
  } catch (error) {
    console.error('[Partenaires GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la recuperation des partenaires',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' },
    })
  }
})
