import { db } from '../../utils/db.ts'
import { users } from '../../database/schema.ts'
import { eq } from 'drizzle-orm'
import { createHash } from 'crypto'


export default defineEventHandler(async (_event) => {
  try {
    // Seulement en développement
    if (process.env.NODE_ENV === 'production') {
      throw createError({
        statusCode: 403,
        message: 'Cette route n\'est pas disponible en production'
      })
    }

    const email = 'admin@batimat.local'
    const password = 'admin12345'
    const nom = 'Demo'
    const prenom = 'Demonstration BTP'
    const role = 'admin'

    // Hash du password
    const hash = createHash('sha256').update(password).digest('hex')

    // Supprimer l'utilisateur existant si présent
    await db.delete(users).where(eq(users.email, email))

    // Créer le nouvel utilisateur
    const result = await db
      .insert(users)
      .values({
        email,
        password: hash,
        nom,
        prenom,
        role: role as 'admin' | 'editeur',
      })

    return {
      success: true,
      id: result[0].insertId,
      message: 'Utilisateur de test créé avec succès',
      user: {
        email,
        password,
        nom,
        prenom,
        role,
      },
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Auth Seed POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la création de l\'utilisateur de test',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
