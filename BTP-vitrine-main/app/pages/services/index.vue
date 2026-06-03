<script setup lang="ts">
const site = usePublicSite()

useSeo({
  title: 'Nos services',
  description: `${site.company.name} intervient dans la distribution de materiaux, le BTP, la logistique et la distribution d'eau minerale.`,
})

const { getServices } = useApi()
const { data } = await getServices()
const {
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

const serviceMetrics = [
  {
    label: 'Creation',
    value: site.company.foundedIn,
    icon: 'Building2',
  },
  {
    label: 'Pole BTP actif',
    value: site.company.btpSince,
    icon: 'Construction',
  },
  {
    label: 'Eau minerale et fontaines',
    value: site.waterDistribution.offers.length,
    icon: 'Droplets',
  },
] as const

const waterOfferIcons = ['WalletCards', 'Package', 'RefreshCcw', 'ShieldCheck'] as const

const waterOffers = computed(() =>
  site.waterDistribution.offers.map((offer, index) => ({
    label: offer,
    icon: waterOfferIcons[index] ?? 'Droplets',
  })),
)

const heroTitle = useTemplateRef<HTMLElement>('heroTitle')
const heroSub = useTemplateRef<HTMLElement>('heroSub')
const heroCta = useTemplateRef<HTMLElement>('heroCta')

onMounted(() => {
  const tl = track(gsap.timeline({ delay: 0.18 }))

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
      y: 34,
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

  parallax('.hero-spot', 0.18)
  floating('.service-float')

  scrollRevealBatch('.service-item')
  scrollRevealBatch('.activity-card .p-8')
  scrollRevealBatch('.offer-card')

  hoverTilt('.service-item', {
    moveX: 10,
    moveY: 6,
    rotateX: 7,
    rotateY: 9,
    scale: 1.03,
  })
  hoverTilt('.activity-card [data-tilt-layer]', {
    moveX: 11,
    moveY: 8,
    rotateX: 6,
    rotateY: 8,
    scale: 1.02,
  })
  hoverTilt('.offer-card', {
    moveX: 9,
    moveY: 6,
    rotateX: 7,
    rotateY: 9,
    scale: 1.03,
  })

  magnetic('.magnetic-chip', {
    scale: 1.02,
    strength: 0.1,
  })
  magnetic('.magnetic-cta', {
    scale: 1.04,
    strength: 0.16,
  })

  track(
    gsap.timeline({
      scrollTrigger: {
        trigger: '.services-story',
        start: 'top 80%',
        end: 'bottom 60%',
        scrub: 0.6,
      },
    })

      .fromTo('.activity-card[data-card-side="left"]',
        {
          xPercent: -40,
          rotate: -6,
          opacity: 0,
        },
        {
          xPercent: 0,
          rotate: 0,
          opacity: 1,
          ease: 'power2.out',
        }
      )

      .fromTo('.activity-card[data-card-side="right"]',
        {
          xPercent: 40,
          rotate: 6,
          opacity: 0,
        },
        {
          xPercent: 0,
          rotate: 0,
          opacity: 1,
          ease: 'power2.out',
        },
        "<" // synchro
      )
  );

  gsap.set('.activity-card', {
    transformPerspective: 1000,
  })

  gsap.utils.toArray<HTMLElement>('.service-metric-value').forEach((element) => {
    countUp(element, Number(element.dataset.value ?? 0), {
      duration: 1.7,
      ease: 'power2.out',
    })
  })
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative flex min-h-[78vh] items-center overflow-hidden bg-amber-50">
      <div class="absolute inset-0">
        <NuxtImg :src="site.visuals.heroServices" alt="Services BATIMAT CORPORATION"
          class="h-full w-full scale-[1.04] object-cover object-center opacity-58" />
        <div
          class="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,251,235,0.88),rgba(255,255,255,0.76)),radial-gradient(circle_at_top_right,rgba(249,115,22,0.2),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(15,23,42,0.12),transparent_28%)]" />
      </div>

      <div class="hero-spot absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
      <div class="hero-spot absolute right-10 top-1/4 h-36 w-36 rounded-full bg-orange-300/30 blur-3xl" />
      <div
        class="service-float absolute left-[8%] top-24 hidden items-center gap-3 rounded-full border border-white/70 bg-white/88 px-4 py-3 shadow-lg backdrop-blur-md xl:flex">
        <PackageCheck class="text-orange-500" :size="18" />
        <span class="text-sm font-semibold text-slate-700">Approvisionnement rapide</span>
      </div>
      <div
        class="service-float absolute bottom-24 right-[8%] hidden items-center gap-3 rounded-full border border-orange-100 bg-slate-950/88 px-4 py-3 text-white shadow-lg backdrop-blur-md xl:flex">
        <Truck class="text-orange-300" :size="18" />
        <span class="text-sm font-semibold">Logistique synchronisee</span>
      </div>

      <div class="container relative mx-auto px-6 pb-16 pt-28 lg:px-10">
        <div class="max-w-4xl">
          <div
            class="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/82 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
            <span class="text-sm font-medium uppercase tracking-wide text-orange-600">
              Nos services
            </span>
          </div>

          <h1 ref="heroTitle"
            class="text-4xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">
            Distribution, BTP et solutions complementaires.
          </h1>
          <p ref="heroSub" class="mt-6 max-w-3xl text-lg leading-relaxed text-slate-700 lg:text-xl">
            BATIMAT CORPORATION repond aux besoins du chantier, de la grande distribution de materiaux jusqu'a la
            livraison, la renovation et la distribution d'eau minerale.
          </p>

          <div class="mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            <article v-for="metric in serviceMetrics" :key="metric.label"
              class="rounded-[1.6rem] border border-white/75 bg-slate-950 px-5 py-5 text-white shadow-lg">
              <div class="flex items-center gap-3">
                <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-orange-300">
                  <component :is="metric.icon" :size="20" />
                </div>
                <div>
                  <p class="flex items-baseline gap-2 text-3xl font-black">
                    <span class="service-metric-value" :data-value="metric.value">0</span>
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

    <!-- Prestations administrées -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="section-title mx-auto mb-16 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Prestations administrées
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Les services BTP saisis dans l'administration.
          </h2>
        </div>

        <div v-if="data?.data?.length" class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div v-for="service in data.data" :key="service.id"
            class="service-item group relative cursor-default overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-50 p-8 transition-all duration-500 hover:-translate-y-1 hover:border-orange-200 hover:bg-orange-50">
            <div
              class="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-orange-500/5 transition-colors duration-500 group-hover:bg-orange-500/12" />
            <div data-tilt-glare
              class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.45),transparent_52%)] opacity-0 mix-blend-screen" />

            <span data-tilt-layer
              class="text-6xl font-black leading-none text-slate-100 transition-colors duration-500 group-hover:text-orange-100">
              {{ String(service.ordre || 1).padStart(2, '0') }}
            </span>

            <div data-tilt-layer
              class="mt-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 transition-transform duration-300 group-hover:scale-110">
              <component :is="service.icone || 'Wrench'" class="text-white" :size="26" />
            </div>

            <h3 class="mt-5 text-xl font-bold text-slate-950 transition-colors duration-500">
              {{ service.titre }}
            </h3>
            <p data-tilt-layer
              class="mt-3 leading-relaxed text-slate-500 transition-colors duration-500 group-hover:text-slate-600">
              {{ service.description }}
            </p>
          </div>
        </div>

        <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div v-for="item in site.expertise" :key="item.title"
            class="service-item rounded-[2rem] border border-slate-200 bg-slate-50 p-8">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/12 text-orange-500">
              <component :is="item.icon || 'Wrench'" :size="22" />
            </div>
            <p class="mt-5 text-sm font-semibold uppercase tracking-widest text-orange-500">
              {{ item.title }}
            </p>
            <p class="mt-4 text-sm leading-relaxed text-slate-600">
              {{ item.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- service statistique -->
    <section class="services-story bg-slate-50 py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="grid gap-6 lg:grid-cols-2">
          <div data-card-side="left" class="activity-card overflow-hidden rounded-[2rem] bg-white shadow-sm">
            <div data-tilt-layer class="relative">
              <NuxtImg :src="site.visuals.materialsAlt" alt="Grande distribution et logistique"
                class="h-80 w-full object-cover" />
              <div
                class="absolute left-6 top-6 inline-flex items-center gap-2 rounded-full bg-white/92 px-4 py-2 shadow-sm">
                <PackageCheck class="text-orange-500" :size="18" />
                <span class="text-xs font-semibold uppercase tracking-[0.22em] text-slate-700">
                  Grande distribution
                </span>
              </div>
            </div>
            <div class="p-8">
              <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
                Grande distribution
              </span>
              <h2 class="mt-3 text-3xl font-black text-slate-950 lg:text-4xl">
                Des materiaux de construction de toutes sortes.
              </h2>
              <p class="mt-4 text-sm leading-relaxed text-slate-600">
                Avec une forte capacite commerciale et une logistique structuree, BATIMAT CORPORATION assure
                l'approvisionnement en materiaux de construction pour les professionnels comme pour les particuliers.
              </p>
            </div>
          </div>

          <div data-card-side="right" class="activity-card overflow-hidden rounded-[2rem] bg-white shadow-sm">
            <div data-tilt-layer class="relative">
              <NuxtImg :src="site.visuals.constructionSpark" alt="Activite BTP BATIMAT CORPORATION"
                class="h-80 w-full object-cover" />
              <div
                class="absolute left-6 top-6 inline-flex items-center gap-2 rounded-full bg-white/92 px-4 py-2 shadow-sm">
                <HardHat class="text-orange-500" :size="18" />
                <span class="text-xs font-semibold uppercase tracking-[0.22em] text-slate-700">
                  Pole BTP
                </span>
              </div>
            </div>
            <div class="p-8">
              <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
                Pole BTP
              </span>
              <h2 class="mt-3 text-3xl font-black text-slate-950 lg:text-4xl">
                Renovation, gros oeuvre, second oeuvre et habitations cle en main.
              </h2>
              <p class="mt-4 text-sm leading-relaxed text-slate-600">
                Depuis 2019, l'activite BTP de BATIMAT CORPORATION enchaine les succes sur les chantiers d'habitation
                comme sur les projets d'envergure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Eau -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div class="activity-card overflow-hidden rounded-[2rem] bg-slate-100">
            <div
              class="flex min-h-[30rem] items-center justify-center bg-[radial-gradient(circle_at_center,_rgba(249,115,22,0.18),_transparent_68%)] p-10">
              <NuxtImg :src="site.visuals.waterThree" alt="Bombonnes d'eau et fontaines"
                class="max-h-[24rem] w-auto object-contain" />
            </div>
          </div>

          <div>
            <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Eau minerale et fontaines
            </span>
            <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
              {{ site.waterDistribution.title }}
            </h2>
            <p class="mt-5 text-lg leading-relaxed text-slate-600">
              {{ site.waterDistribution.description }}
            </p>

            <div class="mt-8 grid gap-4 sm:grid-cols-2">
              <div v-for="offer in waterOffers" :key="offer.label"
                class="offer-card rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                <div class="flex items-start gap-3">
                  <div
                    class="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-sm">
                    <component :is="offer.icon" :size="18" />
                  </div>
                  <p class="text-sm font-semibold text-slate-700">{{ offer.label }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="relative overflow-hidden bg-orange-500 py-20">
      <NuxtImg :src="site.visuals.logistics" alt="Logistique BATIMAT CORPORATION"
        class="absolute inset-0 h-full w-full object-cover opacity-10" />
      <div class="container relative mx-auto px-6 text-center">
        <h2 class="text-4xl font-black text-white">
          Besoin d'une solution adaptee a votre besoin ?
        </h2>
        <p class="mt-4 text-lg text-orange-50">
          Materiaux, chantier, logistique ou distribution d'eau minerale : parlons-en.
        </p>
        <NuxtLink :to="site.cta.primaryTo"
          class="magnetic-cta mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-8 py-4 font-bold text-orange-600 transition-all duration-200 hover:scale-105">
          {{ site.cta.primaryLabel }}
          <ArrowRight :size="18" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.activity-card {
  will-change: transform;
}
</style>