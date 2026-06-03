import { existsSync } from 'fs'
import { basename, join } from 'path'
import { jwtVerify } from 'jose'
import nodemailer from 'nodemailer'
import { z } from 'zod'
import { parseJsonBody } from '../../utils/body.ts'
import { safeGetCookie } from '../../utils/cookies.ts'

const schema = z.object({
  to: z.string().email('Adresse email destinataire invalide'),
  toName: z.string().trim().optional(),
  subject: z.string().trim().min(1, 'L\'objet est requis'),
  message: z.string().trim().min(1, 'Le message est requis'),
  ccMe: z.boolean().optional(),
  attachments: z.array(z.string().trim().min(1)).optional(),
  originalMessage: z.object({
    sujet: z.string(),
    message: z.string(),
    date: z.string(),
  }).optional(),
})

const resolveAttachment = (url: string, index: number) => {
  if (/^https?:\/\//i.test(url)) {
    return {
      filename: `attachment_${index + 1}`,
      path: url,
    }
  }

  const relativePath = url.replace(/^\/+/, '')
  const localPath = join(process.cwd(), 'public', relativePath)

  if (!existsSync(localPath)) {
    throw createError({
      statusCode: 400,
      message: `Piece jointe introuvable: ${url}`,
    })
  }

  return {
    filename: basename(localPath),
    path: localPath,
  }
}

export default defineEventHandler(async (event) => {
  try {
    const token = safeGetCookie(event, 'auth_token')
    if (!token) {
      throw createError({ statusCode: 401, message: 'Token d\'authentification manquant' })
    }

    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
      await jwtVerify(token, secret)
    } catch {
      throw createError({
        statusCode: 401,
        message: 'Token invalide ou expire'
      })
    }

    const body = schema.parse(await parseJsonBody(event))
    const attachments = (body.attachments ?? []).map(resolveAttachment)

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '1025'),
      secure: process.env.SMTP_SECURE === 'true',
      ...(process.env.SMTP_USER && {
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      }),
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === 'production',
      },
    })

    const original = body.originalMessage
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 20px; border-radius: 12px 12px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; }
          .original-message { background: #f9fafb; padding: 15px; border-radius: 8px; margin-top: 20px; border-left: 3px solid #f97316; border-right: 3px solid #f97316; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af; text-align: center; }
          .badge { display: inline-block; background: #fef3c7; color: #d97706; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; }
          .info-dev { background: #e0f2fe; color: #0369a1; padding: 8px 12px; border-radius: 6px; margin-bottom: 20px; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 24px;">Reponse a votre message</h1>
            <p style="margin: 5px 0 0; opacity: 0.9;">Bonjour ${body.toName || body.to}</p>
          </div>
          <div class="content">
            ${process.env.NODE_ENV !== 'production' ? `
              <div class="info-dev">
                MODE DEVELOPPEMENT - Email capture par Mailpit<br>
                Cet email n'a pas ete envoye reellement.
              </div>
            ` : ''}

            <div style="margin-bottom: 20px;">
              <span class="badge">Reponse de l'equipe</span>
            </div>

            <div style="font-size: 16px; margin-bottom: 30px;">
              ${body.message.replace(/\n/g, '<br>')}
            </div>

            ${original ? `
              <div class="original-message">
                <p style="font-weight: 600; margin: 0 0 10px; color: #ea580c;">Message original :</p>
                <p style="margin: 0; font-size: 13px; color: #6b7280;">
                  <strong>Sujet :</strong> ${original.sujet}<br>
                  <strong>Date :</strong> ${new Date(original.date).toLocaleString('fr-FR')}
                </p>
                <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #e5e7eb;">
                  <p style="font-size: 14px; font-style: italic; margin: 0;">
                    "${original.message}"
                  </p>
                </div>
              </div>
            ` : ''}

            <div style="margin-top: 30px; padding: 15px; background: #fef3c7; border-radius: 8px;">
              <p style="margin: 0; font-size: 13px; color: #92400e;">
                Cet email a ete envoye depuis l'interface d'administration.
              </p>
            </div>
          </div>
          <div class="footer">
            <p>(c) ${new Date().getFullYear()} - Tous droits reserves</p>
            <p style="margin-top: 5px;">Cet email a ete envoye en reponse a votre demande de contact.</p>
          </div>
        </div>
      </body>
      </html>
    `

    const mailOptions: nodemailer.SendMailOptions = {
      from: `"${process.env.SMTP_FROM_NAME || 'BATIMAT CORPORATION'}" <${process.env.SMTP_FROM_EMAIL || 'no-reply@localhost'}>`,
      to: body.to,
      subject: body.subject,
      html,
      text: body.message,
      attachments,
      replyTo: process.env.ADMIN_EMAIL || process.env.SMTP_FROM_EMAIL || undefined,
    }

    const promises = [transporter.sendMail(mailOptions)]

    if (body.ccMe && process.env.ADMIN_EMAIL) {
      promises.push(transporter.sendMail({
        ...mailOptions,
        to: process.env.ADMIN_EMAIL,
        subject: `[COPIE] ${body.subject}`,
      }))
    }

    const results = await Promise.all(promises)

    return {
      success: true,
      message: process.env.NODE_ENV === 'production'
        ? 'Message envoye avec succes'
        : 'Message capture par Mailpit (mode developpement)',
      messageId: results[0]?.messageId ?? '',
    }
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map((entry) => `${entry.path.join('.')}: ${entry.message}`).join(', ')
      throw createError({
        statusCode: 400,
        message: `Validation echouee: ${messages}`,
      })
    }

    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }

    console.error('[Contact Reply POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: error?.message || 'Erreur lors de l\'envoi du message',
    })
  }
})
