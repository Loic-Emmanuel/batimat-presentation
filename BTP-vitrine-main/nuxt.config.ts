import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
    {
      path: resolve(process.cwd(), 'node_modules/lucide-vue-next/dist/esm/icons'),
      pathPrefix: false,
      global: true,
      extensions: ['js'],
    },
  ],

  vite: {
    plugins: [
      tailwindcss(),
    ],
    ssr: { 
      noExternal: ['hookable', 'unhead', '@unhead/vue', 'ohash', 'defu', 'destr']
    }
  },

  future: {
    compatibilityVersion: 4
  },

  // devServer: {
  //   port: 4000
  // },

  alias: {
    '@db': '/server/database'
  },

  typescript: {
    tsConfig: {
      compilerOptions: {
        allowImportingTsExtensions: true,
      },
    },
  },

  modules: [    
    '@nuxt/ui',
    '@nuxt/fonts',
    '@nuxt/image',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    'nuxt-swiper',
    '@nuxt/eslint',
    '@nuxt/icon'
  ],

  nitro: {
    preset: 'node-server',
    typescript: {
      tsConfig: {
        compilerOptions: {
          allowImportingTsExtensions: true,
        },
      },
    },
    serveStatic: true,
    publicAssets: [
      {
        baseURL: '/uploads',
        dir: './public/uploads'
      }
    ],
    externals: false,
  },

  runtimeConfig: {
    // Privé — server/ uniquement
    dbHost: process.env.DB_HOST ?? 'batimat-cpt.numerisk.net',
    dbUser: process.env.DB_USER ?? 'yvmj1262_batimatUser',
    dbPort: Number(process.env.DB_PORT) ?? 3306,
    dbPassword: process.env.DB_PASSWORD,
    dbName: process.env.DB_NAME ?? 'yvmj1262_batimat',
    authSecret: process.env.AUTH_SECRET ?? '',

    // Public — accessible client + server
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL ?? 'https://batimat-cpt.numerisk.net',
    }
  },

   routeRules: {
    "/_nuxt/builds/**": {
      headers: {
        "cache-control": "no-cache",
      },
    },

    "/_nuxt/**": {
      headers: {
        "cache-control": "public, max-age=31536000, immutable",
      },
    },

    // ON SUPPRIME LE PRERENDER (important)
    "/": { ssr: true },
    "/services": { ssr: true },
    "/a-propos": { ssr: true },

    "/realisations": { ssr: false },
    "/realisations/**": { ssr: false },

    "/actualites": { ssr: false },
    "/actualites/**": { ssr: false },

    "/contact": { ssr: false },

    "/admin": { ssr: false },
    "/admin/**": { ssr: false },

    "/api/**": { cors: true },
  },

  fonts: {
    provider: 'local',
    families: [
      { name: 'Montserrat', provider: 'google' },
      { name: 'Inter', provider: 'google' }
    ]
  },

  image: {
    quality: 80,
    format: ['webp', 'jpg'],
    screens: {
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280
    }
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'fr',
      },
      titleTemplate: '%s | BATIMAT CORPORATION',
      meta: [
        {
          name: 'description',
          content: 'BATIMAT CORPORATION accompagne la distribution de materiaux de construction, les chantiers BTP, la logistique et la distribution d eau minerale depuis Abidjan.',
        },
        { name: 'theme-color', content: '#0f172a' },
        { name: 'application-name', content: 'BATIMAT CORPORATION' },
        { name: 'apple-mobile-web-app-title', content: 'BATIMAT CORPORATION' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon_io/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon_io/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon_io/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/favicon_io/apple-touch-icon.png' },
        { rel: 'manifest', href: '/favicon_io/site.webmanifest' }
      ]
    }
  }
})