import { db } from '../../utils/db.ts'
import { contacts } from '../../database/schema.ts'
import { desc } from 'drizzle-orm'
import { jwtVerify } from 'jose'
import { safeGetCookie } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  try {
    // Check if authenticated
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

    const data = await db
      .select()
      .from(contacts)
      .orderBy(desc(contacts.created_at))

    return { data }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Contacts GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération des contacts',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})