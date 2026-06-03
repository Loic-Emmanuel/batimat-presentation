import { db } from '../../utils/db.ts'
import { articles } from '../../database/schema.ts'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  try {
    const id = Number(getRouterParam(event, 'id'))

    // Validation du paramètre
    if (isNaN(id) || id <= 0) {
      throw createError({
        statusCode: 400,
        message: 'ID invalide. Doit être un nombre positif.'
      })
    }

    const data = await db.select().from(articles).where(eq(articles.id, id))

    if (!data.length) {
      throw createError({
        statusCode: 404,
        message: `Article avec l'ID ${id} non trouvé`
      })
    }

    return data[0]
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Articles [id] GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération de l\'article',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
