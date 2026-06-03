import { db } from '../../utils/db.ts'
import { categories } from '../../database/schema.ts'

export default defineEventHandler(async (event) => {
  try {
    const data = await db.select().from(categories)
    return { data }
  } catch (error) {
    console.error('[Categories GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération des catégories',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})