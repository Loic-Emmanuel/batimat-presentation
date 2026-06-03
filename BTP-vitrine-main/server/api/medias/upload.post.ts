import { copyFile, mkdir } from 'fs/promises'
import { randomUUID } from 'crypto'
import { join } from 'path'
import formidable from 'formidable'

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

const MAX_FILE_SIZE = 10 * 1024 * 1024

export default defineEventHandler(async (event) => {
  try {
    const req = event.node?.req
    if (!req) {
      throw createError({
        statusCode: 500,
        message: 'Environnement serveur incompatible pour upload'
      })
    }

    const form = formidable({
      multiples: false,
      maxFiles: 1,
      maxFileSize: MAX_FILE_SIZE,
    })

    const { files } = await new Promise<{ files: formidable.Files }>((resolve, reject) => {
      form.parse(req, (err, _fields, parsedFiles) => {
        if (err) {
          reject(err)
          return
        }
        resolve({ files: parsedFiles })
      })
    })

    const uploaded = files.file
    const file = Array.isArray(uploaded) ? uploaded[0] : uploaded

    if (!file || !file.originalFilename) {
      throw createError({
        statusCode: 400,
        message: 'Aucun fichier recu'
      })
    }

    if (!ALLOWED_TYPES.includes(file.mimetype ?? '')) {
      throw createError({
        statusCode: 400,
        message: 'Format non autorise. Formats acceptes: JPEG, PNG, WebP, PDF, DOC, DOCX'
      })
    }

    const uploadDir = join(process.cwd(), 'public', 'uploads')
    await mkdir(uploadDir, { recursive: true })

    const ext = file.originalFilename.split('.').pop() ?? 'bin'
    const filename = `${Date.now()}-${randomUUID()}.${ext}`
    const filepath = join(uploadDir, filename)

    await copyFile(file.filepath, filepath)

    return {
      success: true,
      url: `/uploads/${filename}`,
      message: 'Fichier uploade avec succes'
    }
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('maxfilesize')) {
      throw createError({
        statusCode: 400,
        message: 'La taille du fichier ne doit pas depasser 10MB'
      })
    }
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    console.error('[Medias Upload POST] Erreur:', error)
    throw createError({
      statusCode: 500,
      message: 'Erreur lors de l\'upload du fichier',
      data: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
    })
  }
})
