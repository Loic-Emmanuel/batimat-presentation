import { db } from '../../utils/db.ts'
import { users } from '../../database/schema.ts'
import { eq } from 'drizzle-orm'
import { SignJWT } from 'jose'
import { createHash } from 'crypto'
import { parseJsonBody } from '../../utils/body.ts'
import { safeSetCookie, getCookieOptions } from '../../utils/cookies.ts'

export default defineEventHandler(async (event) => {
  try {
    const { email, password, remember_me } = await parseJsonBody(event)

    // Validation côté serveur
    if (!email || !email.trim()) {
      throw createError({ 
        statusCode: 400, 
        message: 'L\'adresse email est requise' 
      })
    }

    if (!email.includes('@') || !email.includes('.')) {
      throw createError({ 
        statusCode: 400, 
        message: 'Veuillez entrer une adresse email valide' 
      })
    }

    if (!password || !password.trim()) {
      throw createError({ 
        statusCode: 400, 
        message: 'Le mot de passe est requis' 
      })
    }

    if (password.length < 6) {
      throw createError({ 
        statusCode: 400, 
        message: 'Le mot de passe doit contenir au moins 6 caractères' 
      })
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))

    const hash = createHash('sha256').update(password).digest('hex')

    if (!user || user.password !== hash) {
      throw createError({
        statusCode: 401,
        message: 'Identifiants incorrects'
      })
    }

    const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
    const token  = await new SignJWT({
      id:     user.id,
      role:   user.role,
      nom:    user.nom,
      prenom: user.prenom,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(remember_me ? '30d' : '7d')
      .sign(secret)

    // Sauvegarder le token + remember_me en BDD
    await db.update(users).set({
      token:       token,
      remember_me: remember_me ?? false,
    }).where(eq(users.id, user.id))

    // Configurer le cookie avec les bonnes options pour reverse proxy
    const cookieOptions = getCookieOptions(event, {
      maxAge: remember_me ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7,
    })

    safeSetCookie(event, 'auth_token', token, cookieOptions)

    return {
      success: true,
      message: 'Connexion réussie',
      user: {
        nom:    user.nom,
        prenom: user.prenom,
        role:   user.role,
      }
    }
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Auth Login POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de la connexion',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})