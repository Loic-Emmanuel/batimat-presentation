export default defineEventHandler(() => {
  const config = useRuntimeConfig()
  const baseUrl = config.public.siteUrl || 'http://localhost:3000'

  const pages = [
    '/',
    '/services',
    '/realisations',
    '/actualites',
    '/a-propos',
    '/partenaires',
    '/contact',
  ]

  const urls = pages.map(page => `
    <url>
      <loc>${baseUrl}${page}</loc>
    </url>
  `).join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    ${urls}
  </urlset>`
})
