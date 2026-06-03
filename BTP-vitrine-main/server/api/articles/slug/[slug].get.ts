import { db } from '../../../utils/db.ts'
import { articles, categories, users } from '../../../database/schema.ts'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  try {
    const slug = getRouterParam(event, 'slug')

    if (!slug || typeof slug !== 'string' || slug.trim() === '') {
      throw createError({
        statusCode: 400,
        message: 'Slug invalide ou manquant',
      })
    }

    const [article] = await db
      .select({
        id: articles.id,
        titre: articles.titre,
        slug: articles.slug,
        extrait: articles.extrait,
        contenu: articles.contenu,
        image: articles.image,
        publie_le: articles.publie_le,
        created_at: articles.created_at,
        categorie: { id: categories.id, nom: categories.nom, slug: categories.slug },
        auteur: { nom: users.nom, prenom: users.prenom },
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categorie_id, categories.id))
      .leftJoin(users, eq(articles.auteur_id, users.id))
      .where(and(
        eq(articles.slug, slug),
        eq(articles.publie, true),
      ))

    if (!article) {
      throw createError({
        statusCode: 404,
        message: `Article avec le slug "${slug}" introuvable`,
      })
    }

    return { data: article }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }

    console.error('[Articles slug [slug] GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la recuperation de l\'article',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' },
    })
  }
})
