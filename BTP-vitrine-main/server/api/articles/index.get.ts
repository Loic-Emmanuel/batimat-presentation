import { db } from '../../utils/db.ts'
import { articles, categories, users } from '../../database/schema.ts'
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
        id:           articles.id,
        titre:        articles.titre,
        slug:         articles.slug,
        extrait:      articles.extrait,
        image:        articles.image,
        publie:       articles.publie,
        publie_le:    articles.publie_le,
        created_at:   articles.created_at,
        categorie:    { id: categories.id, nom: categories.nom, slug: categories.slug },
        auteur:       { nom: users.nom, prenom: users.prenom },
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categorie_id, categories.id))
      .leftJoin(users, eq(articles.auteur_id, users.id))
      .orderBy(desc(articles.created_at))

    if (!isAuthenticated) {
      query.where(eq(articles.publie, true))
    }

    const data = await query

    return { data }
  } catch (error) {
    console.error('[Articles GET] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la récupération des articles',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})