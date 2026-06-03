<script setup lang="ts">
const route = useRoute()
const site = usePublicSite()
const { getArticle, getArticles } = useApi()
const { data } = await getArticle(route.params.slug as string)
const article = computed(() => data.value?.data)
const { data: all } = await getArticles()
const relatedArticlesLink = computed(() => {
  const categorySlug = article.value?.categorie?.slug

  return {
    path: '/actualites',
    hash: '#liste-actualites',
    query: categorySlug ? { categorie: categorySlug } : {},
  }
})

if (!article.value) throw createError({ statusCode: 404 })

useSeo({
  title: article.value.titre,
  description: article.value.extrait ?? article.value.contenu.slice(0, 160),
  image: article.value.image ?? site.visuals.heroNews,
})

const suggestions = computed(() =>
  all.value?.data
    ?.filter(a =>
      a.slug !== article.value!.slug &&
      a.categorie?.id === article.value!.categorie?.id,
    )
    .slice(0, 3) ?? [],
)

const formatDate = (date: string | null) => {
  if (!date) return ''

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

const readingTime = computed(() => {
  const words = article.value?.contenu.split(' ').length ?? 0
  return Math.ceil(words / 200)
})

onMounted(() => {
  useGsap().staggerReveal('.suggestion-card')
})
</script>

<template>
  <div v-if="article">
    <section class="relative overflow-hidden bg-amber-50 pb-20 pt-36">
      <div class="absolute inset-0">
        <NuxtImg
          :src="article.image || site.visuals.heroNews"
          :alt="article.titre"
          class="h-full w-full object-cover opacity-30 blur-[2px] scale-[1.02]"
        />
        <div class="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,251,235,0.96),rgba(255,255,255,0.92)),radial-gradient(circle_at_top_right,rgba(249,115,22,0.18),transparent_32%)]" />
      </div>
      <div class="absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />

      <div class="relative container mx-auto max-w-4xl px-6">
        <FadeInUp>
          <nav class="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <NuxtLink to="/" class="transition-colors hover:text-orange-500">Accueil</NuxtLink>
            <ChevronRight :size="14" />
            <NuxtLink to="/actualites" class="transition-colors hover:text-orange-500">Actualites</NuxtLink>
            <ChevronRight :size="14" />
            <span class="line-clamp-1 text-slate-700">{{ article.titre }}</span>
          </nav>

          <div class="mb-6 flex flex-wrap items-center gap-3">
            <span
              v-if="article.categorie"
              class="rounded-full bg-orange-500 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white"
            >
              {{ article.categorie.nom }}
            </span>
            <span class="flex items-center gap-1.5 text-sm text-slate-600">
              <Clock :size="14" /> {{ readingTime }} min de lecture
            </span>
            <span class="flex items-center gap-1.5 text-sm text-slate-600">
              <Calendar :size="14" /> {{ formatDate(article.publie_le) }}
            </span>
          </div>

          <h1 class="text-4xl font-black leading-tight text-slate-950 lg:text-6xl">
            {{ article.titre }}
          </h1>

          <p
            v-if="article.extrait"
            class="mt-6 text-lg leading-relaxed text-slate-700 lg:text-xl"
          >
            {{ article.extrait }}
          </p>

          <div
            v-if="article.auteur"
            class="mt-8 flex items-center gap-3 border-t border-orange-100 pt-8"
          >
            <div class="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-sm font-black text-white">
              {{ article.auteur.prenom.charAt(0) }}{{ article.auteur.nom.charAt(0) }}
            </div>
            <div>
              <p class="text-sm font-semibold text-slate-950">
                {{ article.auteur.prenom }} {{ article.auteur.nom }}
              </p>
              <p class="text-xs text-slate-500">Auteur</p>
            </div>
          </div>
        </FadeInUp>
      </div>
    </section>

    <div
      v-if="article.image"
      class="relative z-10 -mt-8 container mx-auto max-w-5xl px-6"
    >
      <div class="aspect-video overflow-hidden rounded-3xl bg-gray-100 shadow-2xl shadow-slate-900/10">
        <NuxtImg
          :src="article.image"
          :alt="article.titre"
          class="h-full w-full object-cover"
        />
      </div>
    </div>

    <section class="bg-white py-16 sm:py-20">
      <div class="container mx-auto px-6">
        <div class="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <article>
            <div
              class="prose prose-lg max-w-none prose-headings:font-black prose-headings:text-gray-900 prose-p:leading-relaxed prose-p:text-gray-600 prose-strong:text-gray-900 prose-a:text-orange-500 prose-a:no-underline hover:prose-a:underline prose-img:rounded-2xl prose-blockquote:rounded-r-xl prose-blockquote:border-orange-500 prose-blockquote:bg-orange-50 prose-blockquote:py-1"
              v-html="article.contenu"
            />

            <div class="mt-16 flex flex-col gap-4 border-t border-gray-100 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-medium text-gray-500">Partager :</span>

                <a
                  :href="`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent($config.public.siteUrl + '/actualites/' + article.slug)}`"
                  target="_blank"
                  class="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-all hover:bg-orange-500 hover:text-white"
                >
                  <Linkedin :size="16" />
                </a>

                <a
                  :href="`https://twitter.com/intent/tweet?url=${encodeURIComponent($config.public.siteUrl + '/actualites/' + article.slug)}&text=${encodeURIComponent(article.titre)}`"
                  target="_blank"
                  class="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-all hover:bg-orange-500 hover:text-white"
                >
                  <Twitter :size="16" />
                </a>
              </div>

              <NuxtLink
                :to="relatedArticlesLink"
                class="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition-colors hover:text-orange-500"
              >
                <ArrowLeft :size="16" /> Retour aux actualites
              </NuxtLink>
            </div>
          </article>

          <aside class="lg:block">
            <div class="space-y-6 lg:sticky lg:top-24">
              <div class="rounded-2xl bg-gray-50 p-6">
                <h4 class="mb-4 text-sm font-black uppercase tracking-wider text-gray-900">
                  Dans cet article
                </h4>
                <p class="text-sm leading-relaxed text-gray-500">
                  {{ article.extrait ?? `${article.contenu.slice(0, 120)}...` }}
                </p>
              </div>

              <div class="rounded-2xl bg-orange-500 p-6 text-white">
                <h4 class="mb-2 text-lg font-black leading-tight">
                  Un projet en tete ?
                </h4>
                <p class="mb-4 text-sm text-orange-100">
                  Obtenez un devis gratuit sous 48h.
                </p>
                <NuxtLink
                  to="/contact"
                  class="flex items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold text-orange-600 transition-transform hover:scale-105"
                >
                  Demander un devis <ArrowRight :size="16" />
                </NuxtLink>
              </div>

              <div class="space-y-4 rounded-2xl bg-gray-50 p-6">
                <div v-if="article.categorie">
                  <p class="mb-1 text-xs uppercase tracking-wider text-gray-400">Categorie</p>
                  <span class="text-sm font-semibold text-orange-500">{{ article.categorie.nom }}</span>
                </div>
                <div v-if="article.publie_le">
                  <p class="mb-1 text-xs uppercase tracking-wider text-gray-400">Publie le</p>
                  <p class="text-sm font-semibold text-gray-900">{{ formatDate(article.publie_le) }}</p>
                </div>
                <div v-if="article.auteur">
                  <p class="mb-1 text-xs uppercase tracking-wider text-gray-400">Auteur</p>
                  <p class="text-sm font-semibold text-gray-900">
                    {{ article.auteur.prenom }} {{ article.auteur.nom }}
                  </p>
                </div>
                <div>
                  <p class="mb-1 text-xs uppercase tracking-wider text-gray-400">Lecture</p>
                  <p class="text-sm font-semibold text-gray-900">{{ readingTime }} min</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section v-if="suggestions.length" class="bg-amber-50 py-16 sm:py-20">
      <div class="container mx-auto px-6">
        <div class="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Continuer la lecture
            </span>
            <h2 class="mt-2 text-3xl font-black text-gray-900">
              Articles similaires
            </h2>
          </div>
          <NuxtLink
            :to="relatedArticlesLink"
            class="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition-colors hover:text-orange-500"
          >
            Voir tout <ArrowRight :size="16" />
          </NuxtLink>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <CardBlog
            v-for="a in suggestions"
            :key="a.id"
            :article="a"
            class="suggestion-card"
          />
        </div>
      </div>
    </section>
  </div>
</template>
