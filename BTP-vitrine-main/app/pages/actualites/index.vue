<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const site = usePublicSite()

useSeo({
  title: 'Actualites',
  description:
    "Suivez les actualites de BATIMAT CORPORATION autour des chantiers, de la distribution de materiaux, de la logistique et de l'eau minerale.",
  image: site.visuals.heroNews,
  url: '/actualites',
})

const { getArticles, getCategories } = useApi()
const { data: articlesData } = await getArticles()
const { data: categoriesData } = await getCategories()

const {
  ScrollTrigger,
  countUp,
  floating,
  gsap,
  hoverTilt,
  magnetic,
  scrollRevealBatch,
  textReveal,
  track,
} = useGsap()

const selectedCat = ref<number | null>(null)

const getQueryValue = (value: unknown) => {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return null
}

const articles = computed(() =>
  selectedCat.value
    ? articlesData.value?.data?.filter(a => a.categorie?.id === selectedCat.value)
    : articlesData.value?.data,
)

const featured = computed(() => selectedCat.value === null ? articles.value?.[0] : null)
const listArticles = computed(() =>
  selectedCat.value === null
    ? articles.value?.slice(1) ?? []
    : articles.value ?? [],
)

const newsroomTopics = [
  { label: 'Vie de chantier', icon: 'HardHat' },
  { label: 'Distribution de materiaux', icon: 'Package' },
  { label: 'Logistique et livraisons', icon: 'Truck' },
  { label: "Distribution d'eau minerale", icon: 'Droplets' },
] as const

const newsroomHighlights = [
  {
    title: 'Reportages terrain',
    description: "Les publications peuvent mettre en avant les chantiers livres, les etapes clefs et les interventions techniques.",
    icon: 'Megaphone',
  },
  {
    title: 'Approvisionnement et distribution',
    description: "La communication valorise aussi la disponibilite des materiaux et la reactivite logistique de BATIMAT.",
    icon: 'Boxes',
  },
  {
    title: "Solutions eau et fontaines",
    description: "Le pole distribution liquide et divers peut relayer ses offres, contrats d'approvisionnement et services d'entretien.",
    icon: 'Droplets',
  },
  {
    title: 'Vie de l entreprise',
    description: "Cette rubrique accueille egalement les annonces, partenariats et temps forts de l'entreprise.",
    icon: 'Building2',
  },
] as const

const newsroomMetrics = computed(() => [
  {
    label: 'Articles',
    value: articlesData.value?.data?.length ?? 0,
    icon: 'Newspaper',
  },
  {
    label: 'Categories',
    value: categoriesData.value?.data?.length ?? 0,
    icon: 'PanelsTopLeft',
  },
  {
    label: 'Lignes editoriales',
    value: newsroomHighlights.length,
    icon: 'Speech',
  },
])

const heroTitle = useTemplateRef<HTMLElement>('heroTitle')
const heroSub = useTemplateRef<HTMLElement>('heroSub')
const heroCta = useTemplateRef<HTMLElement>('heroCta')

watch([() => route.query.categorie, () => categoriesData.value?.data], () => {
  const categorySlug = getQueryValue(route.query.categorie)
  const matchedCategoryId = categorySlug
    ? (categoriesData.value?.data?.find(category => category.slug === categorySlug)?.id ?? null)
    : null

  if (selectedCat.value !== matchedCategoryId) {
    selectedCat.value = matchedCategoryId
  }
}, { immediate: true })

onMounted(() => {
  const tl = track(gsap.timeline({ delay: 0.2 }))

  if (heroTitle.value) {
    tl.from(heroTitle.value, {
      y: 70,
      opacity: 0,
      duration: 1,
      ease: 'power4.out',
    })
  }

  if (heroSub.value) {
    tl.from(heroSub.value, {
      y: 32,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.55')
  }

  if (heroCta.value) {
    tl.from(heroCta.value.children, {
      y: 30,
      opacity: 0,
      scale: 0.94,
      duration: 0.78,
      stagger: 0.08,
      ease: 'power3.out',
    }, '-=0.45')
  }

  if (heroTitle.value) {
    textReveal(heroTitle.value)
  }

  floating('.news-float')

  scrollRevealBatch('.article-card', {
    y: 20,
    duration: 0.5,
    stagger: 0.05
  })

  scrollRevealBatch('.news-metric-card', {
    y: 20,
    duration: 0.5,
    stagger: 0.1
  })

  hoverTilt('.featured-story', {
    moveX: 5,
    moveY: 4,
    rotateX: 3,
    rotateY: 4,
    scale: 1.01,
  })

  hoverTilt('.article-card', {
    moveX: 4,
    moveY: 3,
    rotateX: 2,
    rotateY: 3,
    scale: 1.015,
  })

  magnetic('.news-filter', {
    scale: 1.02,
    strength: 0.08,
  })

  magnetic('.news-topic', {
    scale: 1.02,
    strength: 0.06,
  })

  gsap.utils.toArray<HTMLElement>('.news-metric-value').forEach((element) => {
    const value = Number(element.dataset.value ?? 0)
    if (value > 0) {
      countUp(element, value, {
        duration: 1.5,
        ease: 'power2.out',
      })
    }
  })
})

watch(selectedCat, async (value) => {
  if (import.meta.server) return

  const nextCategorySlug = value
    ? (categoriesData.value?.data?.find(category => category.id === value)?.slug ?? null)
    : null
  const currentCategorySlug = getQueryValue(route.query.categorie)

  if (currentCategorySlug !== nextCategorySlug) {
    const nextQuery = { ...route.query }

    if (nextCategorySlug) {
      nextQuery.categorie = nextCategorySlug
    } else {
      delete nextQuery.categorie
    }

    await router.replace({
      path: route.path,
      query: nextQuery,
      hash: route.hash,
    })
  }

  await nextTick()
  setTimeout(() => {
    ScrollTrigger.refresh()
    gsap.fromTo('.article-card',
      {
        y: 15,
        opacity: 0,
      },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        stagger: 0.04,
        ease: 'power2.out',
        clearProps: 'all'
      }
    )
  }, 50)
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative flex min-h-[78vh] items-center overflow-hidden bg-amber-50">
      <div class="absolute inset-0">
        <NuxtImg :src="site.visuals.heroNews" alt="Actualites BATIMAT CORPORATION"
          class="h-full w-full scale-[1.05] object-cover object-[center_34%] opacity-56" />
        <div
          class="absolute inset-0 bg-[linear-gradient(118deg,rgba(255,251,235,0.88),rgba(255,255,255,0.76)),radial-gradient(circle_at_top_right,rgba(249,115,22,0.2),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(15,23,42,0.12),transparent_30%)]" />
      </div>

      <div class="hero-spot absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
      <div class="hero-spot absolute right-10 top-1/4 h-36 w-36 rounded-full bg-orange-300/30 blur-3xl" />
      <div
        class="news-float absolute left-[9%] top-24 hidden items-center gap-3 rounded-full border border-white/70 bg-white/88 px-4 py-3 shadow-lg backdrop-blur-md xl:flex">
        <Newspaper class="text-orange-500" :size="18" />
        <span class="text-sm font-semibold text-slate-700">Flux editorial actif</span>
      </div>
      <div
        class="news-float absolute bottom-24 right-[8%] hidden items-center gap-3 rounded-full border border-orange-100 bg-slate-950/88 px-4 py-3 text-white shadow-lg backdrop-blur-md xl:flex">
        <Megaphone class="text-orange-300" :size="18" />
        <span class="text-sm font-semibold">Annonces et reportages</span>
      </div>

      <div class="container relative z-10 mx-auto px-6 pb-16 pt-28 lg:px-10">
        <div class="max-w-4xl">
          <div
            class="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/82 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
            <span class="text-sm font-medium uppercase tracking-wide text-orange-600">
              Informations et publications
            </span>
          </div>

          <h1 ref="heroTitle"
            class="text-4xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">
            Actualites, reportages et vie de chantier.
          </h1>
          <p ref="heroSub" class="mt-6 max-w-2xl text-lg leading-relaxed text-slate-700 lg:text-xl">
            Un espace editorial pour suivre les chantiers, l'approvisionnement en materiaux,
            la logistique et les temps forts de BATIMAT CORPORATION.
          </p>

          <div ref="heroCta" class="mt-10 flex flex-wrap gap-3">
            <div v-for="topic in newsroomTopics" :key="topic.label"
              class="news-topic inline-flex items-center gap-3 rounded-full border border-white/70 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">
              <component :is="topic.icon" class="text-orange-500" :size="18" />
              <span>{{ topic.label }}</span>
            </div>
          </div>

          <div class="mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            <article v-for="metric in newsroomMetrics" :key="metric.label"
              class="news-metric-card rounded-[1.6rem] border border-white/75 bg-slate-950 px-5 py-5 text-white shadow-lg transition-transform duration-300 hover:scale-105">
              <div class="flex items-center gap-3">
                <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-orange-300">
                  <component :is="metric.icon" :size="20" />
                </div>
                <div>
                  <p class="text-3xl font-black">
                    <span class="news-metric-value" :data-value="metric.value">0</span>
                  </p>
                  <p class="mt-1 text-xs uppercase tracking-[0.26em] text-slate-300">
                    {{ metric.label }}
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- Filtres sticky -->
    <section id="filtres-actualites" class="sticky top-20 z-40 scroll-mt-32 border-b border-gray-100 bg-white/90 shadow-sm backdrop-blur-md">
      <div class="container mx-auto px-6 py-4">
        <div class="scrollbar-none flex items-center gap-3 overflow-x-auto pb-1">
          <button class="news-filter shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200"
            :class="selectedCat === null ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
            @click="selectedCat = null">
            Toutes
          </button>
          <button v-for="cat in categoriesData?.data" :key="cat.id"
            class="news-filter shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200"
            :class="selectedCat === cat.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
            @click="selectedCat = cat.id">
            {{ cat.nom }}
          </button>
        </div>
      </div>
    </section>

    <!-- Contenu principal -->
    <section class="bg-white py-16 sm:py-20">
      <div class="container mx-auto px-6">
        <NuxtLink v-if="featured" :to="`/actualites/${featured.slug}`"
          class="featured-story group mb-12 block overflow-hidden rounded-3xl border border-slate-200 bg-white transition-all duration-300 hover:shadow-xl">
          <div class="grid lg:grid-cols-2">
            <div class="relative aspect-video overflow-hidden lg:aspect-auto">
              <NuxtImg v-if="featured.image" :src="featured.image" :alt="featured.titre"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <NuxtImg v-else :src="site.visuals.materialsAlt" :alt="featured.titre"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div class="flex flex-col justify-center p-8 sm:p-10 lg:p-14">
              <span class="mb-3 text-sm font-semibold uppercase tracking-wider text-orange-500">
                {{ featured.categorie?.nom ?? 'Editorial' }} - A la une
              </span>
              <h2
                class="text-3xl font-black leading-tight text-slate-950 transition-colors group-hover:text-orange-500 lg:text-4xl">
                {{ featured.titre }}
              </h2>
              <p class="mt-4 leading-relaxed text-slate-600">{{ featured.extrait }}</p>
              <div class="mt-8 flex items-center gap-2 font-semibold text-orange-500">
                Lire l'article
                <ArrowRight :size="18" class="transition-transform group-hover:translate-x-2" />
              </div>
            </div>
          </div>
        </NuxtLink>

        <div v-else
          class="mb-12 overflow-hidden rounded-[2rem] border border-slate-200 bg-white text-slate-950 shadow-sm">
          <div class="grid lg:grid-cols-2">
            <div class="relative aspect-video lg:aspect-auto">
              <NuxtImg :src="site.visuals.otherNews" alt="BATIMAT CORPORATION - Espace actualités"
                class="h-full w-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/25 to-transparent" />
            </div>
            <div class="flex flex-col justify-center p-8 sm:p-10 lg:p-14">
              <span class="text-sm font-semibold uppercase tracking-[0.24em] text-orange-400">Espace actualités</span>
              <h2 class="mt-4 text-3xl font-black lg:text-4xl">
                Suivez l'actualité de BATIMAT CORPORATION
              </h2>
              <p class="mt-4 leading-relaxed text-slate-600">
                Découvrez nos derniers chantiers, les livraisons de matériaux, les innovations logistiques
                et les temps forts de l'entreprise. Cette rubrique sera prochainement enrichie avec nos
                reportages terrain et nos communications officielles.
              </p>
              <div class="mt-6 flex items-center gap-4 text-sm text-slate-500">
                <span class="flex items-center gap-2">
                  <div class="h-1.5 w-1.5 rounded-full bg-orange-400"></div>
                  Chantiers en cours
                </span>
                <span class="flex items-center gap-2">
                  <div class="h-1.5 w-1.5 rounded-full bg-orange-400"></div>
                  Livraisons de matériaux
                </span>
                <span class="flex items-center gap-2">
                  <div class="h-1.5 w-1.5 rounded-full bg-orange-400"></div>
                  Événements corporate
                </span>
              </div>
            </div>
          </div>
        </div>

        <div id="liste-actualites" class="scroll-mt-32" />

        <div v-if="listArticles.length" class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <CardBlog v-for="article in listArticles" :key="article.id" :article="article" class="article-card" />
        </div>

        <div v-else
          class="mt-12 rounded-[2rem] border border-dashed border-slate-300 bg-white px-8 py-14 text-center text-slate-500">
          <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <Megaphone class="h-6 w-6 text-slate-400" />
          </div>
          <p class="text-base font-medium text-slate-700">Aucune publication pour le moment</p>
          <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
            Les actualités BATIMAT CORPORATION seront bientôt disponibles.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Scrollbar personnalisée pour les filtres */
.scrollbar-none::-webkit-scrollbar {
  display: none;
}

.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Transition fluide pour les filtres */
.news-filter {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
