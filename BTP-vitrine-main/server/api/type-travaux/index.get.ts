import { db } from '../../utils/db.ts'
import { type_travaux } from '../../database/schema.ts'

export default defineEventHandler(async (event) => {
  try {
    const data = await db.select().from(type_travaux)
    return { data }
  } catch (error) {
    console.error('[Type Travaux GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération des types de travaux',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})