<script setup lang="ts">
const site = usePublicSite()

useSeo({
  title: 'Partenaires',
  description: `${site.company.name} s'appuie sur des partenaires operationnels, techniques et logistiques pour soutenir ses activites de distribution, de BTP et de livraison.`,
  image: site.visuals.heroPartners,
  url: '/partenaires',
})

const { getPartenaires } = useApi()
const { data: partenairesData } = await getPartenaires()

const {
  countUp,
  floating,
  gsap,
  hoverTilt,
  magnetic,
  scrollRevealBatch,
  textReveal,
  track,
} = useGsap()

const selectedType = ref<'all' | string>('all')

const partenaires = computed(() => partenairesData.value?.data ?? [])

const collaborationTypes = computed(() =>
  Array.from(
    new Set(
      partenaires.value
        .map(partenaire => partenaire.type_collaboration?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ),
)

const filteredPartenaires = computed(() =>
  selectedType.value === 'all'
    ? partenaires.value
    : partenaires.value.filter(partenaire => partenaire.type_collaboration === selectedType.value),
)

const featuredPartenaires = computed(() => {
  const featured = filteredPartenaires.value.filter(partenaire => partenaire.mise_en_avant)
  if (featured.length) return featured.slice(0, 3)
  return filteredPartenaires.value.slice(0, 3)
})

const directoryPartenaires = computed(() => {
  const featuredIds = new Set(featuredPartenaires.value.map(partenaire => partenaire.id))
  return filteredPartenaires.value.filter(partenaire => !featuredIds.has(partenaire.id))
})

const directoryDisplayPartenaires = computed(() =>
  selectedType.value === 'all'
    ? directoryPartenaires.value
    : filteredPartenaires.value,
)

const partnerMetrics = computed(() => [
  {
    label: 'Partenaires actifs',
    value: partenaires.value.length,
    icon: 'Handshake',
  },
  {
    label: 'Types de collaboration',
    value: collaborationTypes.value.length,
    icon: 'Network',
  },
  {
    label: 'Mises en avant',
    value: partenaires.value.filter(partenaire => partenaire.mise_en_avant).length,
    icon: 'Star',
  },
] as const)

const collaborationPillars = [
  {
    title: 'Approvisionnement fiable',
    description:
      "Des partenaires selectionnes pour securiser les materiaux, les flux et la disponibilite des produits sur les chantiers comme en distribution.",
    icon: 'PackageCheck',
  },
  {
    title: 'Execution coordonnee',
    description:
      "Une collaboration terrain entre acteurs techniques, prestataires et equipes BATIMAT pour maintenir le rythme d'execution.",
    icon: 'HardHat',
  },
  {
    title: 'Logistique et service',
    description:
      "Des relais logistiques et operationnels pour soutenir la livraison, l'installation et la qualite de service au quotidien.",
    icon: 'Truck',
  },
] as const

const getInitials = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase() ?? '')
    .join('')

/* Couleur d'accent par index pour les avatars initiales */
const accentColors = [
  'from-orange-500 to-amber-400',
  'from-slate-700 to-slate-500',
  'from-amber-600 to-orange-400',
  'from-stone-600 to-stone-400',
]
const getAccent = (index: number) => accentColors[index % accentColors.length]

const heroTitle = useTemplateRef<HTMLElement>('heroTitle')
const heroSub = useTemplateRef<HTMLElement>('heroSub')
const heroCta = useTemplateRef<HTMLElement>('heroCta')

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
  const fallback = img.nextElementSibling as HTMLElement
  if (fallback) fallback.style.display = 'flex'
}

onMounted(() => {
  const tl = track(gsap.timeline({ delay: 0.18 }))

  if (heroTitle.value) {
    tl.from(heroTitle.value, { y: 70, opacity: 0, duration: 1, ease: 'power4.out' })
  }
  if (heroSub.value) {
    tl.from(heroSub.value, { y: 32, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.55')
  }
  if (heroCta.value) {
    tl.from(heroCta.value.children, {
      y: 30, opacity: 0, scale: 0.94, duration: 0.78, stagger: 0.08, ease: 'power3.out',
    }, '-=0.45')
  }
  if (heroTitle.value) textReveal(heroTitle.value)

  floating('.partner-float')
  scrollRevealBatch('.partner-feature-card')
  scrollRevealBatch('.partner-card')
  scrollRevealBatch('.partner-pillar')

  hoverTilt('.partner-feature-card', { moveX: 8, moveY: 6, rotateX: 6, rotateY: 8, scale: 1.02 })
  hoverTilt('.partner-card', { moveX: 7, moveY: 5, rotateX: 5, rotateY: 6, scale: 1.02 })

  magnetic('.partner-chip', { scale: 1.02, strength: 0.08 })
  magnetic('.partner-cta', { scale: 1.04, strength: 0.12 })

  gsap.utils.toArray<HTMLElement>('.partner-metric-value').forEach((element) => {
    countUp(element, Number(element.dataset.value ?? 0), { duration: 1.7, ease: 'power2.out' })
  })
})

watch(selectedType, async () => {
  await nextTick()
  gsap.fromTo('.partner-card',
    { y: 14, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: 'power2.out', clearProps: 'all' },
  )
})
</script>

<template>
  <div>
    <!-- ═══════════════════════════════════════ HERO ═══════════════════════════════════════ -->
    <section class="relative flex min-h-[78vh] items-center overflow-hidden bg-amber-50">
      <div class="absolute inset-0">
        <NuxtImg
          :src="site.visuals.heroPartners"
          alt="Partenaires BATIMAT CORPORATION"
          class="h-full w-full scale-[1.04] object-cover object-center opacity-56"
        />
        <div
          class="absolute inset-0 bg-[linear-gradient(118deg,rgba(255,251,235,0.88),rgba(255,255,255,0.76)),radial-gradient(circle_at_top_right,rgba(249,115,22,0.2),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(15,23,42,0.12),transparent_30%)]"
        />
      </div>

      <div class="absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
      <div class="absolute right-10 top-1/4 h-36 w-36 rounded-full bg-orange-300/30 blur-3xl" />

      <div
        class="partner-float absolute left-[8%] top-24 hidden items-center gap-3 rounded-full border border-white/70 bg-white/88 px-4 py-3 shadow-lg backdrop-blur-md xl:flex"
      >
        <Handshake class="text-orange-500" :size="18" />
        <span class="text-sm font-semibold text-slate-700">Collaborations operationnelles</span>
      </div>
      <div
        class="partner-float absolute bottom-24 right-[8%] hidden items-center gap-3 rounded-full border border-orange-100 bg-slate-950/88 px-4 py-3 text-white shadow-lg backdrop-blur-md xl:flex"
      >
        <Truck class="text-orange-300" :size="18" />
        <span class="text-sm font-semibold">Reseau technique et logistique</span>
      </div>

      <div class="container relative z-10 mx-auto px-6 pb-16 pt-28 lg:px-10">
        <div class="max-w-4xl">
          <div class="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/82 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
            <span class="text-sm font-medium uppercase tracking-wide text-orange-600">Nos partenaires</span>
          </div>

          <h1
            ref="heroTitle"
            class="text-4xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-5xl lg:text-7xl"
          >
            Un reseau de partenaires au service des chantiers.
          </h1>

          <p ref="heroSub" class="mt-6 max-w-3xl text-lg leading-relaxed text-slate-700 lg:text-xl">
            BATIMAT CORPORATION s'appuie sur des partenaires de confiance pour consolider l'approvisionnement,
            l'execution des travaux et la logistique terrain.
          </p>

          <div ref="heroCta" class="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              class="partner-chip inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm"
              @click="selectedType = 'all'"
            >
              <Layers3 :size="18" class="text-orange-500" />
              Tous les partenaires
            </button>
            <NuxtLink
              :to="site.cta.primaryTo"
              class="partner-chip inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-sm"
            >
              <ArrowRight :size="18" />
              Devenir partenaire
            </NuxtLink>
          </div>

          <div class="mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            <article
              v-for="metric in partnerMetrics"
              :key="metric.label"
              class="rounded-[1.6rem] border border-white/75 bg-slate-950 px-5 py-5 text-white shadow-lg"
            >
              <div class="flex items-center gap-3">
                <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-orange-300">
                  <component :is="metric.icon" :size="20" />
                </div>
                <div>
                  <p class="text-3xl font-black">
                    <span class="partner-metric-value" :data-value="metric.value">0</span>
                  </p>
                  <p class="mt-1 text-xs uppercase tracking-[0.26em] text-slate-300">{{ metric.label }}</p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════ FEATURED — Logo en vedette ═══════════════════════ -->
    <section v-if="featuredPartenaires.length" class="bg-white py-20 sm:py-28">
      <div class="container mx-auto px-6">
        <div class="mx-auto mb-16 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Partenaires a la une
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Les collaborations actuellement mises en avant.
          </h2>
        </div>

        <div class="grid gap-8 lg:grid-cols-3">
          <article
            v-for="(partenaire, index) in featuredPartenaires"
            :key="partenaire.id"
            class="partner-feature-card group relative overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-sm transition-all duration-500 hover:shadow-2xl hover:-translate-y-1"
          >
            <!-- ── Zone logo : image de fond + overlays ── -->
            <div class="relative flex h-52 items-center justify-center overflow-hidden bg-slate-900">
              <!-- Image de fond -->
              <NuxtImg
                :src="site.visuals.otherBrochure"
                alt=""
                aria-hidden="true"
                class="absolute inset-0 h-full w-full object-cover object-center opacity-40 scale-[1.04] transition-transform duration-700 group-hover:scale-110"
              />

              <!-- Overlay dégradé pour lisibilité du logo -->
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-slate-900/40" />
              <div class="absolute inset-0 bg-gradient-to-br from-orange-900/20 to-transparent" />

              <!-- ── Logo principal ── -->
              <div class="relative z-10 flex h-36 w-36 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-100 transition-all duration-500 group-hover:scale-110 group-hover:shadow-2xl group-hover:ring-orange-200">
                <NuxtImg
                  v-if="partenaire.logo"
                  :src="partenaire.logo"
                  :alt="partenaire.nom"
                  class="h-full w-full object-contain p-4"
                  @error="handleImageError"
                />
                <!-- Fallback initiales -->
                <div
                  class="hidden h-full w-full items-center justify-center bg-gradient-to-br"
                  :class="getAccent(index)"
                >
                  <span class="text-3xl font-black text-white">{{ getInitials(partenaire.nom) }}</span>
                </div>
              </div>

              <!-- Badge mise en avant -->
              <div class="absolute right-4 top-4 z-10">
                <span class="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-orange-200">
                  <Star :size="11" />
                  Mis en avant
                </span>
              </div>

              <!-- Trait décoratif bas -->
              <div class="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent" />
            </div>

            <!-- ── Corps de la carte ── -->
            <div class="p-7">
              <p class="text-xs font-bold uppercase tracking-[0.28em] text-orange-500">
                {{ partenaire.type_collaboration || 'Partenaire' }}
              </p>
              <h3 class="mt-2 text-2xl font-black text-slate-950 group-hover:text-orange-600 transition-colors duration-300">
                {{ partenaire.nom }}
              </h3>
              <p class="mt-4 text-sm leading-relaxed text-slate-500">
                {{ partenaire.description }}
              </p>
            </div>

            <!-- ── Pied de carte ── -->
            <div class="border-t border-slate-100 px-7 py-5">
              <div class="flex items-center justify-between gap-4">
                <div class="flex items-center gap-2 text-sm text-slate-400 min-w-0">
                  <MapPin :size="15" class="shrink-0 text-slate-300" />
                  <span class="truncate">{{ partenaire.localisation || 'Localisation non renseignee' }}</span>
                </div>
                <a
                  v-if="partenaire.site_web"
                  :href="partenaire.site_web"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-600 transition-all duration-200 hover:bg-orange-500 hover:text-white hover:border-orange-500"
                >
                  <Globe :size="13" />
                  Site web
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════ ANNUAIRE — Logo compact mis en valeur ═══════════════════════ -->
    <section class="bg-slate-50 py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <!-- En-tête + filtres -->
        <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-3xl">
            <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Annuaire des partenaires
            </span>
            <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
              Explorez notre ecosysteme de collaboration.
            </h2>
            <p class="mt-4 text-lg leading-relaxed text-slate-600">
              Filtrez par type de collaboration pour retrouver rapidement les profils mobilises.
            </p>
          </div>

          <div class="flex flex-wrap gap-3">
            <button
              type="button"
              class="partner-chip rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200"
              :class="selectedType === 'all' ? 'bg-orange-500 text-white shadow-md shadow-orange-200' : 'bg-white text-slate-700 hover:bg-orange-50'"
              @click="selectedType = 'all'"
            >
              Tous
            </button>
            <button
              v-for="type in collaborationTypes"
              :key="type"
              type="button"
              class="partner-chip rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200"
              :class="selectedType === type ? 'bg-orange-500 text-white shadow-md shadow-orange-200' : 'bg-white text-slate-700 hover:bg-orange-50'"
              @click="selectedType = type"
            >
              {{ type }}
            </button>
          </div>
        </div>

        <!-- Grille partenaires -->
        <div v-if="directoryDisplayPartenaires.length" class="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <article
            v-for="(partenaire, index) in directoryDisplayPartenaires"
            :key="partenaire.id"
            class="partner-card group relative overflow-hidden rounded-[1.8rem] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
          >
            <!-- ── Bandeau logo en haut de chaque carte ── -->
            <div class="relative flex h-28 items-center justify-center overflow-hidden bg-slate-50">
              <!-- Fond pointillé subtil -->
              <svg class="absolute inset-0 h-full w-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="dots-dir" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="10" cy="10" r="1" fill="rgb(15,23,42)" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#dots-dir)" />
              </svg>

              <!-- Halo couleur -->
              <div
                class="absolute h-32 w-32 rounded-full opacity-0 blur-2xl transition-all duration-500 group-hover:opacity-15"
                :class="index % 2 === 0 ? 'bg-orange-400' : 'bg-amber-300'"
              />

              <!-- ── Logo ── -->
              <div class="relative z-10 flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-slate-100 transition-all duration-400 group-hover:scale-110 group-hover:shadow-xl group-hover:ring-orange-200">
                <NuxtImg
                  v-if="partenaire.logo"
                  :src="partenaire.logo"
                  :alt="partenaire.nom"
                  class="h-full w-full object-contain p-2.5"
                  @error="handleImageError"
                />
                <!-- Fallback initiales -->
                <div
                  class="hidden h-full w-full items-center justify-center bg-gradient-to-br"
                  :class="getAccent(index)"
                >
                  <span class="text-xl font-black text-white">{{ getInitials(partenaire.nom) }}</span>
                </div>
              </div>

              <!-- Trait déco bas -->
              <div class="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent group-hover:via-orange-200 transition-colors duration-300" />

              <!-- Badge "A la une" -->
              <span
                v-if="partenaire.mise_en_avant"
                class="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm"
              >
                <Star :size="9" />
                Une
              </span>
            </div>

            <!-- ── Corps ── -->
            <div class="px-6 pt-5 pb-6">
              <p class="text-[10px] font-bold uppercase tracking-[0.28em] text-orange-500">
                {{ partenaire.type_collaboration || 'Partenaire' }}
              </p>
              <h3 class="mt-1.5 text-lg font-black text-slate-950 group-hover:text-orange-600 transition-colors duration-300">
                {{ partenaire.nom }}
              </h3>
              <p class="mt-3 text-sm leading-relaxed text-slate-500 line-clamp-2">
                {{ partenaire.description }}
              </p>

              <div class="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div class="flex items-center gap-1.5 min-w-0 text-sm text-slate-400">
                  <MapPin :size="14" class="shrink-0 text-slate-300" />
                  <span class="truncate">{{ partenaire.localisation || 'Non renseigne' }}</span>
                </div>
                <a
                  v-if="partenaire.site_web"
                  :href="partenaire.site_web"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
                >
                  <Globe :size="12" />
                  Site web
                </a>
              </div>
            </div>
          </article>
        </div>

        <!-- État vide -->
        <div v-else class="mt-12 rounded-[2rem] border border-dashed border-slate-300 bg-white py-16 text-center">
          <Handshake class="mx-auto mb-4 text-slate-300" :size="48" />
          <p class="font-medium text-slate-700">
            {{ selectedType === 'all'
              ? 'Tous les partenaires disponibles sont deja mis en avant ci-dessus.'
              : 'Aucun partenaire disponible pour ce filtre.' }}
          </p>
          <p class="mt-1 text-sm text-slate-400">
            {{ selectedType === 'all'
              ? "Ajoutez de nouveaux partenaires dans l'admin pour enrichir l'annuaire."
              : 'Essayez un autre type de collaboration.' }}
          </p>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════ PILIERS ═══════════════════════ -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="mx-auto mb-14 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">Notre approche</span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Des partenariats construits pour durer.
          </h2>
        </div>

        <div class="grid gap-6 lg:grid-cols-3">
          <article
            v-for="pillar in collaborationPillars"
            :key="pillar.title"
            class="partner-pillar rounded-[1.8rem] border border-slate-200 bg-slate-50 p-8 transition-all duration-300 hover:shadow-lg"
          >
            <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-md shadow-orange-100">
              <component :is="pillar.icon" :size="24" />
            </div>
            <h3 class="mt-6 text-2xl font-black text-slate-950">{{ pillar.title }}</h3>
            <p class="mt-4 text-sm leading-relaxed text-slate-600">{{ pillar.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════ CTA ═══════════════════════ -->
    <section class="relative overflow-hidden bg-orange-500 py-20">
      <NuxtImg
        :src="site.visuals.logistics"
        alt="Logistique BATIMAT CORPORATION"
        class="absolute inset-0 h-full w-full object-cover opacity-10"
      />
      <div class="container relative mx-auto px-6 text-center">
        <h2 class="text-4xl font-black text-white">
          Vous souhaitez collaborer avec BATIMAT CORPORATION ?
        </h2>
        <p class="mt-4 text-lg text-orange-50">
          Parlons de vos capacites, de votre zone d'intervention et de la valeur que nous pouvons construire ensemble.
        </p>
        <NuxtLink
          :to="site.cta.primaryTo"
          class="partner-cta mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-8 py-4 font-bold text-orange-600 transition-all duration-200 hover:scale-105 hover:shadow-xl"
        >
          {{ site.cta.primaryLabel }}
          <ArrowRight :size="18" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.partner-feature-card,
.partner-card,
.partner-pillar {
  will-change: transform;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>