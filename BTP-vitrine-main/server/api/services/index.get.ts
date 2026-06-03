import { db } from '../../utils/db.ts'
import { services } from '../../database/schema.ts'
import { asc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  try {
    const data = await db
      .select()
      .from(services)
      .orderBy(asc(services.ordre))

    return { data }
  } catch (error) {
    console.error('[Services GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération des services',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})