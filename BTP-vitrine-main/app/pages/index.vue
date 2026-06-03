<script setup lang="ts">
const site = usePublicSite()

useSeo({
  title: 'Accueil',
  description: `${site.company.name} allie grande distribution de materiaux, BTP et logistique depuis ${site.company.foundedIn}.`,
})

const { getServices, getProjets } = useApi()
const { data: services } = await getServices()
const { data: projets } = await getProjets()

const { countUp, parallax, scrollReveal, scrollRevealBatch, textReveal, clearAnimations } = useGsap()

const heroTitle = useTemplateRef<HTMLElement>('heroTitle')
const heroSub = useTemplateRef<HTMLElement>('heroSub')
const heroCta = useTemplateRef<HTMLElement>('heroCta')

const teamPreview = computed(() => site.team?.slice(0, 4) ?? [])
const featuredProjects = computed(() => projets.value?.data?.slice(0, 3) ?? [])
const featuredServices = computed(() => services.value?.data?.slice(0, 3) ?? [])

onMounted(() => {
  const tl = useNuxtApp().$gsap.timeline({ delay: 0.25 })

  tl.from(heroTitle.value, {
    y: 70,
    opacity: 0,
    duration: 1,
    ease: 'power4.out',
  })
    .from(heroSub.value, {
      y: 32,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.55')
    .from(heroCta.value, {
      y: 20,
      opacity: 0,
      duration: 0.7,
      ease: 'power2.out',
    }, '-=0.45')

  if (heroTitle.value) {
    textReveal(heroTitle.value)
  }

  parallax('.hero-spot', 0.18)

  site.stats.forEach((stat, index) => {
    countUp(`#stat-${index}`, stat.value, { duration: 2.1 })
  })

  scrollReveal('.section-title')
  scrollRevealBatch('.stats-item')
  scrollRevealBatch('.service-card')
  scrollRevealBatch('.info-card')
  scrollRevealBatch('.offer-card')
  scrollRevealBatch('.team-card')
  scrollRevealBatch('.projet-card')
})

onUnmounted(() => clearAnimations())
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative flex min-h-[92vh] items-center overflow-hidden bg-amber-50">
      <div class="absolute inset-0">
        <NuxtImg :src="site.visuals.hero" alt="Chantier BATIMAT CORPORATION"
          class="h-full w-full object-cover object-center opacity-44" />
        <!-- <div class="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,251,235,0.95),rgba(255,255,255,0.88)),radial-gradient(circle_at_top_right,rgba(249,115,22,0.18),transparent_34%)]" /> -->
        <div
          class="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,251,235,0.65),rgba(255,255,255,0.55)),radial-gradient(circle_at_top_right,rgba(249,115,22,0.18),transparent_34%)]" />
      </div>

      <div class="hero-spot absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
      <div class="hero-spot absolute right-10 top-1/4 h-36 w-36 rounded-full bg-orange-300/30 blur-3xl" />

      <div
        class="container relative mx-auto grid items-center gap-10 px-6 pb-16 pt-28 lg:grid-cols-[1.08fr_0.92fr] lg:px-10">
        <div class="max-w-3xl">
          <div
            class="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
            <span class="text-sm font-medium uppercase tracking-wide text-orange-600">
              {{ site.company.activityLine }}
            </span>
          </div>

          <h1 ref="heroTitle"
            class="text-4xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">
            {{ site.company.slogan }}
          </h1>

          <p ref="heroSub" class="mt-6 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg lg:text-xl">
            {{ site.company.description }}
          </p>

          <div ref="heroCta" class="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <NuxtLink :to="site.cta.primaryTo"
              class="inline-flex items-center justify-center gap-3 rounded-xl bg-orange-500 px-8 py-4 font-bold text-white transition-all duration-200 hover:scale-105 hover:bg-orange-400 hover:shadow-2xl hover:shadow-orange-500/25 sm:w-auto">
              {{ site.cta.primaryLabel }}
              <ArrowRight :size="20" />
            </NuxtLink>
            <NuxtLink :to="site.cta.secondaryTo"
              class="inline-flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white/85 px-8 py-4 font-semibold text-slate-700 transition-all duration-200 hover:border-orange-200 hover:bg-white sm:w-auto">
              {{ site.cta.secondaryLabel }}
            </NuxtLink>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
          <div
            class="overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 shadow-[0_24px_60px_-32px_rgba(249,115,22,0.35)] backdrop-blur-sm">
            <NuxtImg :src="site.visuals.materials" alt="Materiaux de construction BATIMAT CORPORATION"
              class="h-48 w-full object-cover sm:h-full lg:h-52" />
            <div class="p-6">
              <NuxtImg :src="site.logos.square" :alt="`${site.company.name} logo`" class="h-16 w-16 object-contain" />
              <p class="mt-5 text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">
                {{ site.contact.badge }}
              </p>
              <p class="mt-3 text-2xl font-black text-slate-950">
                {{ site.company.name }}
              </p>
              <p class="mt-3 text-sm leading-relaxed text-slate-600">
                Une entreprise qui articule materiaux, logistique et execution terrain pour servir les chantiers avec
                davantage de proximite.
              </p>
            </div>
          </div>

          <div class="rounded-[2rem] border border-orange-100 bg-white/88 p-6 shadow-sm">
            <p class="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">
              {{ site.contact.badge }}
            </p>
            <p class="mt-3 text-2xl font-black text-slate-950">
              Expertise complete
            </p>
            <p class="mt-3 text-sm leading-relaxed text-slate-600">
              Fondée par {{ site.company.founderName }}, l'entreprise s'appuie sur une solide experience des materiaux,
              du ciment et du beton pret a l'emploi.
            </p>
            <div v-for="point in site.trustPoints" :key="point"
              class="mt-3 rounded-2xl border border-slate-200 bg-amber-50/80 p-4 text-sm font-semibold text-slate-700 first:mt-5">
              {{ point }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Statistiques -->
    <section class="bg-orange-500 py-16">
      <div class="container mx-auto px-6">
        <div class="grid grid-cols-2 gap-8 lg:grid-cols-4">
          <div v-for="(stat, index) in site.stats" :key="stat.label" class="stats-item text-center">
            <div class="flex items-end justify-center gap-1">
              <span :id="`stat-${index}`" class="text-4xl font-black text-white lg:text-5xl">0</span>
              <span class="mb-1 text-2xl font-bold text-orange-100">{{ stat.suffix }}</span>
            </div>
            <p class="mt-2 text-sm font-medium text-orange-50">{{ stat.label }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Qui sommes nous ? -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="section-title mx-auto mb-16 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Qui sommes-nous ?
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Une entreprise de distribution, de logistique et de BTP ancrée dans le terrain.
          </h2>
        </div>

        <div class="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div class="space-y-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              <p v-for="paragraph in site.story.summary" :key="paragraph">
                {{ paragraph }}
              </p>
            </div>

            <div class="mt-10 flex flex-wrap gap-3">
              <span v-for="item in site.story.achievements" :key="item"
                class="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
                {{ item }}
              </span>
            </div>
          </div>

          <div class="grid gap-6">
            <div class="info-card overflow-hidden rounded-[2rem] bg-slate-100 shadow-sm">
              <NuxtImg :src="site.visuals.team" alt="Equipe et chantier BATIMAT CORPORATION"
                class="h-80 w-full object-cover" />
            </div>
            <div class="grid gap-6 sm:grid-cols-[1.1fr_0.9fr]">
              <div class="info-card rounded-[2rem] border border-orange-100 bg-amber-50 p-8 text-slate-950">
                <p class="text-xs font-semibold uppercase tracking-[0.3em] text-orange-500">
                  Double expertise
                </p>
                <h3 class="mt-4 text-3xl font-black">
                  Materiaux, chantiers et distribution.
                </h3>
                <p class="mt-4 text-sm leading-relaxed text-slate-600">
                  BATIMAT CORPORATION intervient a la fois dans la fourniture de materiaux, les activites BTP et la
                  distribution liquide.
                </p>
              </div>
              <div class="info-card overflow-hidden rounded-[2rem] bg-slate-100">
                <NuxtImg :src="site.visuals.constructionSpark"
                  alt="Travaux et etincelles sur chantier BATIMAT CORPORATION" class="h-full w-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Nos services -->
    <section class="bg-slate-50 py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="section-title mx-auto mb-16 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Nos services
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Des prestations BTP completees par une grande capacite de distribution.
          </h2>
          <p class="mt-4 text-lg text-slate-500">
            Les services administres dans le back-office restent visibles ici, en complement des poles majeurs de
            BATIMAT CORPORATION.
          </p>
        </div>
        
        <div class="flex justify-end py-8">
          <NuxtLink to="/services"
              class="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition-all duration-200 hover:border-orange-500 hover:text-orange-500">
              Voir tous les services
              <ArrowRight :size="16" />
            </NuxtLink>
        </div>

        <div v-if="featuredServices?.length" class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <CardService v-for="service in featuredServices" :key="service.id" :service="service" class="service-card" />
        </div>

        <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div v-for="item in site.expertise" :key="item.title"
            class="service-card rounded-[2rem] bg-white p-8 shadow-sm">
            <p class="text-sm font-semibold uppercase tracking-widest text-orange-500">
              {{ item.title }}
            </p>
            <p class="mt-4 text-sm leading-relaxed text-slate-600">
              {{ item.description }}
            </p>
          </div>
        </div>

        <div class="mt-16 grid gap-6 xl:grid-cols-3">
          <div class="info-card overflow-hidden rounded-[2rem] bg-white shadow-sm">
            <NuxtImg :src="site.visuals.materialsAlt" alt="Distribution de materiaux BATIMAT CORPORATION"
              class="h-72 w-full object-cover" />
            <div class="p-8">
              <p class="text-sm font-semibold uppercase tracking-widest text-orange-500">
                Materiaux
              </p>
              <h3 class="mt-3 text-3xl font-black text-slate-950">
                Une forte capacite commerciale au service des matériaux de construction.
              </h3>
              <p class="mt-4 text-sm leading-relaxed text-slate-600">
                L'entreprise fournit des matériaux de construction de toutes sortes et s'appuie sur une logistique
                structuree pour la reception, l'expedition et la livraison.
              </p>
            </div>
          </div>

          <div class="info-card overflow-hidden rounded-[2rem] bg-white shadow-sm">
            <NuxtImg :src="site.visuals.logistics" alt="Camion et logistique BATIMAT CORPORATION"
              class="h-72 w-full object-cover" />
            <div class="p-8">
              <p class="text-sm font-semibold uppercase tracking-widest text-orange-500">
                Logistique terrain
              </p>
              <h3 class="mt-3 text-3xl font-black text-slate-950">
                Approvisionnement, expedition et livraison coordonnes.
              </h3>
              <p class="mt-4 text-sm leading-relaxed text-slate-600">
                BATIMAT structure la circulation des materiaux pour soutenir les chantiers et garder un haut niveau de
                disponibilite.
              </p>
            </div>
          </div>

          <div class="info-card overflow-hidden rounded-[2rem] bg-white shadow-sm">
            <div
              class="flex h-72 items-center justify-center bg-[radial-gradient(circle_at_center,_rgba(249,115,22,0.14),_transparent_65%)] p-10">
              <NuxtImg :src="site.visuals.waterIndex" alt="Distribution d'eau minerale BATIMAT CORPORATION"
                class="max-h-full w-auto object-contain" />
            </div>
            <div class="p-8">
              <p class="text-sm font-semibold uppercase tracking-widest text-orange-500">
                Distribution liquide et divers
              </p>
              <h3 class="mt-3 text-3xl font-black text-slate-950">
                Une offre complete pour l'eau minerale et les fontaines.
              </h3>
              <p class="mt-4 text-sm leading-relaxed text-slate-600">
                BATIMAT CORPORATION repond aux besoins de la maison comme du bureau avec une logistique dediee a la
                distribution de bombonnes et de fontaines.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Eau minérale et fontaines -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
          <div class="info-card overflow-hidden rounded-[2rem] bg-slate-100">
            <div
              class="flex h-full min-h-[28rem] items-center justify-center bg-[radial-gradient(circle_at_center,_rgba(249,115,22,0.18),_transparent_68%)] p-10">
              <NuxtImg :src="site.visuals.waterThree" alt="Offres eau minerale et fontaines"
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
              <div v-for="offer in site.waterDistribution.offers" :key="offer"
                class="offer-card rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                <p class="text-sm font-semibold text-slate-700">{{ offer }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Mot du president -->
    <section class="relative overflow-hidden bg-amber-50 py-20 sm:py-24">
      <div class="absolute inset-0">
        <NuxtImg :src="site.visuals.crane" alt="Chantier et structure BATIMAT CORPORATION"
          class="h-full w-full object-cover opacity-14" />
        <div
          class="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,247,237,0.94),rgba(255,255,255,0.92)),radial-gradient(circle_at_top_left,rgba(249,115,22,0.16),transparent_34%)]" />
      </div>

      <div class="container relative mx-auto px-6">
        <div class="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
              {{ site.presidentMessage.title }}
            </span>
            <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
              Une vision guidee par la qualite des materiaux et la realite du terrain.
            </h2>
          </div>

          <div class="rounded-[2rem] border border-orange-100 bg-white/85 p-8 shadow-sm backdrop-blur-sm">
            <p v-for="paragraph in site.presidentMessage.paragraphs" :key="paragraph"
              class="mb-4 text-sm leading-relaxed text-slate-600 last:mb-0">
              {{ paragraph }}
            </p>

            <div class="mt-8 border-t border-orange-100 pt-5">
              <p class="text-lg font-black text-slate-950">{{ site.presidentMessage.author }}</p>
              <p class="text-sm font-semibold text-orange-500">{{ site.presidentMessage.role }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Notre équipe -->
    <section class="bg-slate-50 py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="section-title mx-auto mb-16 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Notre equipe
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Une administration jeune, dynamique et orientee service bien fait.
          </h2>
        </div>

        <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div v-for="member in teamPreview" :key="member.name"
            class="team-card rounded-[2rem] border border-slate-200/70 bg-white p-8 shadow-sm">
            <div class="flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-black text-white"
              :class="member.color">
              {{ member.initials }}
            </div>
            <h3 class="mt-6 text-xl font-black text-slate-950">{{ member.name }}</h3>
            <p class="mt-2 text-sm font-semibold text-orange-500">{{ member.role }}</p>
            <p class="mt-4 text-sm leading-relaxed text-slate-600">
              {{ member.summary }}
            </p>
          </div>
        </div>

        <div class="mt-10 text-center">
          <NuxtLink to="/a-propos"
            class="inline-flex items-center gap-2 text-sm font-semibold text-orange-500 transition-all duration-200 hover:gap-4">
            Decouvrir l'entreprise et l'equipe
            <ArrowRight :size="16" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Nos realisations -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="section-title mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Realisations
            </span>
            <h2 class="mt-2 text-4xl font-black text-slate-950 lg:text-5xl">
              Les projets mis en avant par BATIMAT CORPORATION
            </h2>
          </div>

          <NuxtLink to="/realisations"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition-all duration-200 hover:border-orange-500 hover:text-orange-500">
            Voir toutes les realisations
            <ArrowRight :size="16" />
          </NuxtLink>
        </div>

        <div v-if="featuredProjects.length" class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <CardProjet v-for="projet in featuredProjects" :key="projet.id" :projet="projet" class="projet-card" />
        </div>

        <div v-else class="rounded-[2rem] border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p class="text-lg font-semibold text-slate-700">
            Aucune réalisation pour le moment.
          </p>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="relative overflow-hidden bg-orange-500 py-20 sm:py-24">
      <div class="absolute right-0 top-0 h-80 w-80 translate-x-1/3 -translate-y-1/3 rounded-full bg-orange-400/35" />
      <div class="absolute bottom-0 left-0 h-60 w-60 -translate-x-1/3 translate-y-1/3 rounded-full bg-orange-700/25" />
      <NuxtImg :src="site.visuals.heroServices" alt="Services BATIMAT CORPORATION"
        class="absolute inset-0 h-full w-full object-cover opacity-10" />

      <div class="container relative mx-auto px-6 text-center">
        <NuxtImg :src="site.logos.rectangle" :alt="site.company.name" class="mx-auto h-14 w-auto object-contain" />
        <h2 class="mt-8 text-4xl font-black leading-tight text-white lg:text-6xl">
          Un besoin en materiaux, en logistique ou en BTP ?
        </h2>
        <p class="mx-auto mt-6 max-w-3xl text-xl text-orange-50">
          BATIMAT CORPORATION vous accompagne dans vos besoins de distribution, de fourniture, de chantier et de
          services associes.
        </p>
        <div class="mt-10 flex flex-wrap justify-center gap-4">
          <a v-for="phone in site.contact.phones" :key="phone.label" :href="phone.href"
            class="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-4 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15">
            <Phone :size="18" />
            {{ phone.label }}
          </a>
        </div>
      </div>
    </section>
  </div>
</template>
