import { db } from '../../utils/db.ts'
import { services } from '../../database/schema.ts'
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

    const data = await db.select().from(services).where(eq(services.id, id))

    if (!data.length) {
      throw createError({
        statusCode: 404,
        message: `Service avec l'ID ${id} non trouvé`
      })
    }

    return data[0]
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Services [id] GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération du service',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
