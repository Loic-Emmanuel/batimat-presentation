<script setup lang="ts">
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, EffectCoverflow, Navigation, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-coverflow'

const route = useRoute()
const router = useRouter()
const site = usePublicSite()

useSeo({
  title: 'Nos Realisations',
  description:
    "Depuis 2019, BATIMAT CORPORATION realise des travaux de renovation, de gros oeuvre, de second oeuvre et des projets cles en main.",
  image: site.visuals.crane,
  url: '/realisations',
})

const { getProjets, getTypeTravaux } = useApi()
const { data: projetsData } = await getProjets()
const { data: typeTravauxData } = await getTypeTravaux()

const selectedType = ref<number | null>(null)

const getQueryValue = (value: unknown) => {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return null
}

const projets = computed(() =>
  selectedType.value
    ? projetsData.value?.data?.filter(p => p.type_travaux?.id === selectedType.value)
    : projetsData.value?.data,
)

const featuredProjets = computed(() => projetsData.value?.data?.slice(0, 6) ?? [])

const chantierFocus = [
  { label: 'Renovation', icon: 'Hammer' },
  { label: 'Gros oeuvre', icon: 'Construction' },
  { label: 'Second oeuvre', icon: 'Ruler' },
  { label: 'Cle en main', icon: 'HousePlus' },
] as const

const chantierHighlights = [
  {
    title: 'Renovation d habitation',
    description: "Interventions sur les projets de rehabilitation et de remise a niveau des espaces de vie.",
    icon: 'Hammer',
  },
  {
    title: 'Gros oeuvre et second oeuvre',
    description: "Participation aux immeubles d'envergure avec une execution suivie et des materiaux adaptes.",
    icon: 'Construction',
  },
  {
    title: 'Habitations cle en main',
    description: 'Accompagnement des projets jusqu a la livraison avec une vision globale du chantier.',
    icon: 'HousePlus',
  },
  {
    title: 'Approvisionnement du chantier',
    description: 'Capacite commerciale et logistique pour maintenir la disponibilite des materiaux.',
    icon: 'Truck',
  },
] as const

const projectMetrics = computed(() => [
  {
    label: 'Pole BTP actif',
    value: site.company.btpSince,
    icon: 'CalendarRange',
  },
  {
    label: 'Projets phares',
    value: featuredProjets.value.length,
    icon: 'SquareChartGantt',
  },
  {
    label: 'Types de travaux',
    value: typeTravauxData.value?.data?.length ?? 0,
    icon: 'PanelsTopLeft',
  },
])

const {
  ScrollTrigger,
  countUp,
  floating,
  gsap,
  hoverTilt,
  magnetic,
  parallax,
  scrollRevealBatch,
  textReveal,
  track,
} = useGsap()

const heroTitle = useTemplateRef<HTMLElement>('heroTitle')
const heroSub = useTemplateRef<HTMLElement>('heroSub')
const heroCta = useTemplateRef<HTMLElement>('heroCta')

watch([() => route.query.type, () => typeTravauxData.value?.data], () => {
  const typeSlug = getQueryValue(route.query.type)
  const matchedTypeId = typeSlug
    ? (typeTravauxData.value?.data?.find(type => type.slug === typeSlug)?.id ?? null)
    : null

  if (selectedType.value !== matchedTypeId) {
    selectedType.value = matchedTypeId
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

  // Animation parallax réduite pour éviter les conflits
  if (window.innerWidth > 1024) {
    parallax('.hero-spot', 0.1)
  }

  floating('.project-float')

  // Scroll reveal avec animations plus douces
  scrollRevealBatch('.projet-card', {
    y: 20,
    duration: 0.5,
    stagger: 0.05
  })

  scrollRevealBatch('.visual-card', {
    y: 30,
    duration: 0.6,
    opacity: 0
  })

  scrollRevealBatch('.highlight-card', {
    y: 15,
    duration: 0.4,
    stagger: 0.08
  })

  scrollRevealBatch('.project-metric-card', {
    y: 20,
    duration: 0.5,
    stagger: 0.1
  })

  // Hover tilt avec valeurs réduites pour éviter les cassures
  hoverTilt('.featured-project-card', {
    moveX: 5,
    moveY: 4,
    rotateX: 3,
    rotateY: 4,
    scale: 1.02,
  })

  hoverTilt('.projet-card', {
    moveX: 4,
    moveY: 3,
    rotateX: 2,
    rotateY: 3,
    scale: 1.015,
  })

  // SUPPRIMÉ : hoverTilt sur .visual-inner (causait des conflits)

  hoverTilt('.highlight-card', {
    moveX: 3,
    moveY: 2,
    rotateX: 2,
    rotateY: 2,
    scale: 1.01,
  })

  magnetic('.project-filter', {
    scale: 1.02,
    strength: 0.08,
  })

  magnetic('.project-focus', {
    scale: 1.02,
    strength: 0.06,
  })

  // ScrollTrigger simplifié et sans conflits
  track(
    gsap.timeline({
      scrollTrigger: {
        trigger: '.projects-signature',
        start: 'top 80%',
        end: 'bottom 60%',
        scrub: 0.6,
      },
    })
      .fromTo('.visual-card',
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power2.out',
        },
        0
      )
      .fromTo('.signature-panel',
        {
          x: 30,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
        },
        0.1
      )
      .fromTo('.highlight-card',
        {
          y: 40,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          stagger: 0.06,
          duration: 0.6,
          ease: 'power2.out',
        },
        0.15
      )
  )

  // CountUp avec vérification
  gsap.utils.toArray<HTMLElement>('.project-metric-value').forEach((element) => {
    const value = Number(element.dataset.value ?? 0)
    if (value > 0) {
      countUp(element, value, {
        duration: 1.5,
        ease: 'power2.out',
      })
    }
  })
})

// Animation des filtres simplifiée
watch(selectedType, async (value) => {
  if (import.meta.server) return

  const nextTypeSlug = value
    ? (typeTravauxData.value?.data?.find(type => type.id === value)?.slug ?? null)
    : null
  const currentTypeSlug = getQueryValue(route.query.type)

  if (currentTypeSlug !== nextTypeSlug) {
    const nextQuery = { ...route.query }

    if (nextTypeSlug) {
      nextQuery.type = nextTypeSlug
    } else {
      delete nextQuery.type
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
    gsap.fromTo('.projet-card',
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
    <section class="relative flex min-h-[80vh] items-center overflow-hidden bg-amber-50">
      <div class="absolute inset-0">
        <NuxtImg :src="site.visuals.heroProjects" alt="Realisations BATIMAT CORPORATION"
          class="h-full w-full scale-[1.05] object-cover object-[center_32%] opacity-56" />
        <div
          class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(249,115,22,0.2),_transparent_38%),linear-gradient(118deg,rgba(255,251,235,0.88),rgba(255,255,255,0.76)),radial-gradient(circle_at_bottom_right,_rgba(15,23,42,0.12),_transparent_30%)]" />
      </div>

      <div class="hero-spot absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
      <div class="hero-spot absolute right-12 top-1/4 h-36 w-36 rounded-full bg-orange-300/30 blur-3xl" />
      <div
        class="project-float absolute left-[8%] top-24 hidden items-center gap-3 rounded-full border border-white/70 bg-white/88 px-4 py-3 shadow-lg backdrop-blur-md xl:flex">
        <Construction class="text-orange-500" :size="18" />
        <span class="text-sm font-semibold text-slate-700">References chantier</span>
      </div>
      <div
        class="project-float absolute bottom-24 right-[8%] hidden items-center gap-3 rounded-full border border-orange-100 bg-slate-950/88 px-4 py-3 text-white shadow-lg backdrop-blur-md xl:flex">
        <Truck class="text-orange-300" :size="18" />
        <span class="text-sm font-semibold">Execution + logistique</span>
      </div>

      <div class="container relative z-10 mx-auto px-6 pb-16 pt-28 lg:px-10">
        <div class="max-w-4xl">
          <div
            class="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/82 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
            <span class="text-sm font-medium uppercase tracking-wide text-orange-600">
              Chantiers et references
            </span>
          </div>

          <h1 ref="heroTitle"
            class="text-4xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">
            Nos realisations BTP
          </h1>
          <p ref="heroSub" class="mt-6 max-w-2xl text-lg leading-relaxed text-slate-700 lg:text-xl">
            Depuis {{ site.company.btpSince }}, BATIMAT CORPORATION enchaine les succes sur des projets de renovation,
            de gros oeuvre, de second oeuvre et d'habitations cle en main.
          </p>

          <div ref="heroCta" class="mt-10 flex flex-wrap gap-3">
            <div v-for="item in chantierFocus" :key="item.label"
              class="project-focus inline-flex items-center gap-3 rounded-full border border-white/70 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">
              <component :is="item.icon" class="text-orange-500" :size="18" />
              <span>{{ item.label }}</span>
            </div>
          </div>

          <div class="mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            <article v-for="metric in projectMetrics" :key="metric.label"
              class="project-metric-card rounded-[1.6rem] border border-white/75 bg-slate-950 px-5 py-5 text-white shadow-lg transition-transform duration-300 hover:scale-105">
              <div class="flex items-center gap-3">
                <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-orange-300">
                  <component :is="metric.icon" :size="20" />
                </div>
                <div>
                  <p class="text-3xl font-black">
                    <span class="project-metric-value" :data-value="metric.value">0</span>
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

    <!-- Projets phares -->
    <section class="bg-slate-50 py-20">
      <div class="container mx-auto px-6">
        <div class="section-title mx-auto mb-12 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">Nos realisations</span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">Projets phares</h2>
          <p class="mt-4 text-lg text-slate-600">
            Une selection des projets enregistres dans le back-office, completee par les grandes interventions deja
            portees par BATIMAT.
          </p>
        </div>

        <Swiper v-if="featuredProjets.length" :modules="[Navigation, Pagination, Autoplay, EffectCoverflow]"
          :slides-per-view="1.05" :space-between="24"
          :breakpoints="{ 640: { slidesPerView: 1.2 }, 768: { slidesPerView: 2 }, 1280: { slidesPerView: 3 } }"
          navigation :pagination="{ clickable: true }" :autoplay="{ delay: 4200, disableOnInteraction: false }"
          effect="coverflow" :coverflow-effect="{ rotate: 15, stretch: 0, depth: 150, modifier: 1, slideShadows: true }"
          grab-cursor class="overflow-visible rounded-[2rem] px-1 pb-12">
          <SwiperSlide v-for="projet in featuredProjets" :key="projet.id" class="overflow-hidden rounded-[2rem]">
            <NuxtLink :to="`/realisations/${projet.slug}`"
              class="featured-project-card group block h-full overflow-hidden rounded-[2rem] bg-white shadow-xl transition-all duration-500 hover:shadow-2xl">
              <div class="relative h-96 bg-gray-100">
                <NuxtImg v-if="projet.image_principale" :src="projet.image_principale" :alt="projet.titre"
                  class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div class="absolute right-6 bottom-6 left-6 text-white">
                  <span
                    class="inline-flex items-center gap-2 rounded-full bg-orange-500/90 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em]">Projet</span>
                  <h3 class="mt-4 text-3xl font-black leading-tight">{{ projet.titre }}</h3>
                </div>
              </div>
            </NuxtLink>
          </SwiperSlide>
        </Swiper>

        <div v-else class="grid gap-6 lg:grid-cols-3">
          <article
            class="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-transform duration-300 hover:scale-105">
            <NuxtImg :src="site.visuals.constructionSpark" alt="Renovation d habitation BATIMAT CORPORATION"
              class="h-72 w-full object-cover" />
            <div class="p-6">
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-orange-400">Renovation</p>
              <h3 class="mt-3 text-2xl font-black text-slate-950">Habitations remises a niveau</h3>
              <p class="mt-3 text-sm leading-relaxed text-slate-600">
                BATIMAT intervient sur la rehabilitation de l'habitat avec une execution cadre par cadre.
              </p>
            </div>
          </article>

          <article
            class="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-transform duration-300 hover:scale-105">
            <NuxtImg :src="site.visuals.crane" alt="Gros oeuvre BATIMAT CORPORATION" class="h-72 w-full object-cover" />
            <div class="p-6">
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-orange-400">Gros oeuvre</p>
              <h3 class="mt-3 text-2xl font-black text-slate-950">Immeubles et ouvrages d'envergure</h3>
              <p class="mt-3 text-sm leading-relaxed text-slate-600">
                L'activite BTP se deploie sur des projets ambitieux avec une vraie presence terrain.
              </p>
            </div>
          </article>

          <article
            class="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-transform duration-300 hover:scale-105">
            <NuxtImg :src="site.visuals.logistics" alt="Logistique chantier BATIMAT CORPORATION"
              class="h-72 w-full object-cover" />
            <div class="p-6">
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-orange-400">Logistique</p>
              <h3 class="mt-3 text-2xl font-black text-slate-950">Materiaux disponibles au bon moment</h3>
              <p class="mt-3 text-sm leading-relaxed text-slate-600">
                La distribution et la livraison soutiennent la bonne execution des chantiers.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Filtres -->
    <section id="filtres-realisations" class="sticky top-20 z-40 scroll-mt-32 border-b border-gray-100 bg-white/90 shadow-sm backdrop-blur-md">
      <div class="container mx-auto px-6 py-4">
        <div class="scrollbar-none flex items-center gap-3 overflow-x-auto pb-1">
          <button
            class="project-filter shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200"
            :class="selectedType === null
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'" @click="selectedType = null">
            Tous
          </button>
          <button v-for="type in typeTravauxData?.data" :key="type.id"
            class="project-filter shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200"
            :class="selectedType === type.id
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'" @click="selectedType = type.id">
            {{ type.nom }}
          </button>
        </div>
      </div>
    </section>

    <!-- Projets -->
    <section class="projects-signature min-h-96 bg-white py-16 sm:py-20">
      <div class="container mx-auto px-6">
        <div class="mb-16 grid items-start gap-10 lg:grid-cols-[1.2fr_0.8fr]">

          <!-- IMAGE CARD (sans tilt pour éviter conflits) -->
          <div
            class="visual-card relative h-[360px] sm:h-[420px] lg:h-[480px] overflow-hidden rounded-[2rem] bg-slate-950 transition-transform duration-500 hover:scale-[1.02]">
            <NuxtImg :src="site.visuals.materials" alt="Materiaux BATIMAT CORPORATION"
              class="h-full w-full object-cover object-center opacity-90 transition-transform duration-700 hover:scale-105" />

            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

            <div class="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-orange-400">
                Signature terrain
              </p>
              <h3 class="mt-3 text-2xl sm:text-3xl font-black leading-tight">
                Une execution soutenue par la distribution et la logistique
              </h3>
              <p class="mt-4 max-w-md text-sm leading-relaxed text-slate-200">
                La force de BATIMAT CORPORATION repose sur l'articulation entre approvisionnement, livraison,
                coordination logistique et presence sur le chantier.
              </p>
            </div>
          </div>

          <!-- TEXTE - Sans animations -->
          <div class="space-y-6">
            <div class="signature-panel rounded-[2rem] bg-white p-8 sm:p-10 shadow-sm">
              <span class="text-xs uppercase tracking-widest text-orange-500">
                Ce que nous livrons
              </span>
              <h3 class="mt-4 text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
                Des chantiers suivis avec rigueur, du materiau a la mise en oeuvre.
              </h3>
              <p class="mt-4 text-sm sm:text-base leading-relaxed text-gray-600">
                BATIMAT CORPORATION combine experience technique, capacite commerciale et execution terrain.
              </p>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <article v-for="item in chantierHighlights" :key="item.title"
                class="highlight-card rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm">
                <div class="flex items-start gap-4">
                  <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                    <component :is="item.icon" :size="18" />
                  </div>
                  <div>
                    <p class="text-sm font-bold text-slate-950">
                      {{ item.title }}
                    </p>
                    <p class="mt-2 text-sm leading-relaxed text-slate-600">
                      {{ item.description }}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>

        <div id="liste-realisations" class="scroll-mt-32" />

        <div v-if="projets?.length" class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <CardProjet v-for="projet in projets" :key="projet.id" :projet="projet" class="projet-card" />
        </div>

        <div v-else
          class="rounded-[2rem] border border-dashed border-slate-300 bg-white px-8 py-16 text-center text-slate-500">
          <p class="text-lg font-semibold text-slate-900">Le portefeuille detaille sera alimente depuis
            l'administration.</p>
          <p class="mx-auto mt-3 max-w-2xl text-base leading-relaxed">
            En attendant, la page valorise deja les domaines ou BATIMAT CORPORATION intervient:
            renovation d'habitation, gros oeuvre, second oeuvre et projets cles en main.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Suppression des styles conflictuels */
.visual-card {
  will-change: transform;
}

/* Animation plus fluide pour les filtres */
.project-filter {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Scrollbar personnalisée pour les filtres */
.scrollbar-none::-webkit-scrollbar {
  display: none;
}

.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
