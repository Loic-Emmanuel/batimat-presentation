import { db } from '../../../utils/db.ts'
import { projets, projets_images, type_travaux } from '../../../database/schema.ts'
import { eq, and, asc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  try {
    const slug = getRouterParam(event, 'slug')

    if (!slug || typeof slug !== 'string' || slug.trim() === '') {
      throw createError({
        statusCode: 400,
        message: 'Slug invalide ou manquant',
      })
    }

    const [projet] = await db
      .select({
        id: projets.id,
        titre: projets.titre,
        slug: projets.slug,
        description: projets.description,
        image_principale: projets.image_principale,
        localisation: projets.localisation,
        date_realisation: projets.date_realisation,
        type_travaux: { id: type_travaux.id, nom: type_travaux.nom, slug: type_travaux.slug },
      })
      .from(projets)
      .leftJoin(type_travaux, eq(projets.type_travaux_id, type_travaux.id))
      .where(and(
        eq(projets.slug, slug),
        eq(projets.publie, true),
      ))

    if (!projet) {
      throw createError({
        statusCode: 404,
        message: `Projet avec le slug "${slug}" introuvable`,
      })
    }

    const images = await db
      .select()
      .from(projets_images)
      .where(eq(projets_images.projet_id, projet.id))
      .orderBy(asc(projets_images.ordre))

    return { data: { ...projet, images } }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }

    console.error('[Projets slug [slug] GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la recuperation du projet',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' },
    })
  }
})
