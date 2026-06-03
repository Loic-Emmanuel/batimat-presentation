<script setup lang="ts">
const site = usePublicSite()

useSeo({
  title: 'A propos',
  description: `${site.company.name} presente son histoire, son equipe d'administration et la vision de son fondateur.`,
})

const { parallax, scrollReveal, staggerReveal, textReveal, clearAnimations } = useGsap()

const heroTitle = useTemplateRef<HTMLElement>('heroTitle')
const heroSub = useTemplateRef<HTMLElement>('heroSub')
const heroCta = useTemplateRef<HTMLElement>('heroCta')

// État pour le modal
const isModalOpen = ref(false)
const isZoomed = ref(false)

const openModal = () => {
  isModalOpen.value = true
  document.body.style.overflow = 'hidden'
}

const closeModal = () => {
  isModalOpen.value = false
  isZoomed.value = false
  document.body.style.overflow = ''
}

const toggleZoom = () => {
  isZoomed.value = !isZoomed.value
}

// Gestion de la touche Echap
onMounted(() => {
  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isModalOpen.value) {
      closeModal()
    }
  }
  window.addEventListener('keydown', handleEscape)

  onUnmounted(() => {
    window.removeEventListener('keydown', handleEscape)
  })
})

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

  scrollReveal('.story-card')
  scrollReveal('.timeline-card')
  staggerReveal('.team-card')
  scrollReveal('.org-chart-copy')
  scrollReveal('.org-chart-card', { delay: 0.1 })
  scrollReveal('.message-card')
})

onUnmounted(() => clearAnimations())
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative flex min-h-[80vh] items-center overflow-hidden bg-amber-50">
      <div class="absolute inset-0">
        <NuxtImg :src="site.visuals.heroAbout" alt="Chantier et structure BATIMAT CORPORATION"
          class="h-full w-full scale-[1.04] object-cover object-[center_30%] opacity-56" />
        <div
          class="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,251,235,0.88),rgba(255,255,255,0.76)),radial-gradient(circle_at_top_left,rgba(249,115,22,0.2),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(15,23,42,0.12),transparent_30%)]" />
      </div>

      <div class="hero-spot absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
      <div class="hero-spot absolute right-12 top-1/4 h-36 w-36 rounded-full bg-orange-300/30 blur-3xl" />

      <div class="container relative mx-auto px-6 pb-16 pt-28 lg:px-10">
        <div class="max-w-4xl">
          <div
            class="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/82 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
            <span class="text-sm font-medium uppercase tracking-wide text-orange-600">
              A propos de {{ site.company.name }}
            </span>
          </div>

          <h1 ref="heroTitle"
            class="max-w-4xl text-4xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">
            Une entreprise nee des materiaux et ancree dans la construction.
          </h1>
          <p ref="heroSub" class="mt-6 max-w-3xl text-lg leading-relaxed text-slate-700 lg:text-xl">
            Creee en {{ site.company.foundedIn }}, BATIMAT CORPORATION s'appuie sur l'experience de son fondateur et sur
            une equipe de professionnels pour repondre aux besoins de la grande distribution, du BTP et de la
            logistique.
          </p>

          <div class="mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
            <div class="rounded-[1.75rem] border border-white/70 bg-white/84 p-5 shadow-sm backdrop-blur-sm">
              <p class="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">
                Vision fondatrice
              </p>
              <p class="mt-3 text-base font-black leading-relaxed text-slate-950">
                {{ site.company.founderName }} porte une trajectoire nourrie par l'experience technique, commerciale et
                terrain.
              </p>
            </div>

            <div class="rounded-[1.75rem] border border-white/70 bg-white/84 p-5 shadow-sm backdrop-blur-sm">
              <p class="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">
                Reperes
              </p>
              <p class="mt-3 text-base font-black leading-relaxed text-slate-950">
                Depuis {{ site.company.foundedIn }}, BATIMAT structure sa croissance entre distribution, logistique et
                execution BTP.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Histoire -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Qui sommes-nous ?
            </span>
            <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
              BATIMAT CORPORATION, entre distribution de materiaux et succes BTP.
            </h2>

            <div class="mt-8 space-y-5 text-lg leading-relaxed text-slate-600">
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
            <div class="story-card overflow-hidden rounded-[2rem] bg-slate-100 shadow-sm">
              <NuxtImg :src="site.visuals.team" alt="Equipe terrain BATIMAT CORPORATION"
                class="h-80 w-full object-cover" />
            </div>
            <div class="story-card rounded-[2rem] border border-orange-100 bg-amber-50 p-8 text-slate-950">
              <p class="text-xs font-semibold uppercase tracking-[0.3em] text-orange-500">
                Vision fondatrice
              </p>
              <h3 class="mt-4 text-3xl font-black">
                {{ site.company.founderName }}
              </h3>
              <p class="mt-2 text-sm font-semibold text-orange-500">
                {{ site.company.founderRole }}
              </p>
              <p class="mt-4 text-sm leading-relaxed text-slate-600">
                Apres pres de vingt ans d'experience dans la cimenterie, le controle qualite, le management
                technico-commercial du ciment et du beton pret a l'emploi, il donne naissance a une entreprise pensee
                pour servir les chantiers et les besoins du marche.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Timeline -->
    <section class="bg-slate-50 py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="mx-auto mb-16 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Notre parcours
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Les etapes qui structurent BATIMAT CORPORATION
          </h2>
        </div>

        <div class="grid gap-6 lg:grid-cols-3">
          <div v-for="item in site.timeline" :key="item.year"
            class="timeline-card rounded-[2rem] bg-white p-8 shadow-sm">
            <p class="text-5xl font-black text-orange-500">{{ item.year }}</p>
            <h3 class="mt-5 text-2xl font-black text-slate-950">{{ item.title }}</h3>
            <p class="mt-4 text-sm leading-relaxed text-slate-600">
              {{ item.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Équipe -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="mx-auto mb-16 max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Administration
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Une equipe jeune, smart, dynamique et soucieuse du service bien fait.
          </h2>
        </div>

        <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <div v-for="member in site.team" :key="member.name"
            class="team-card rounded-[2rem] border border-slate-200 bg-slate-50 p-8">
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
      </div>
    </section>

    <!-- Organigramme avec Modal -->
    <section class="bg-slate-50 py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div class="org-chart-copy mx-auto max-w-3xl text-center">
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Organigramme
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            Une lecture claire de l'organisation de BATIMAT CORPORATION.
          </h2>
          <p class="mt-5 text-lg leading-relaxed text-slate-600">
            L'organigramme ci-dessous presente la structure de l'entreprise et les principaux poles de responsabilite.
            Cliquez sur l'image pour l'agrandir et la consulter en detail.
          </p>
          <button @click="openModal"
            class="mt-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-semibold text-orange-500 transition-all duration-200 hover:border-orange-300 hover:bg-orange-50 hover:scale-105">
            <Maximize2 :size="16" />
            Agrandir l'image
          </button>
        </div>

        <div
          class="org-chart-card relative mt-12 overflow-hidden rounded-[2.5rem] border border-orange-100 bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_52%,#f8fafc_100%)] p-4 shadow-[0_30px_80px_-40px_rgba(249,115,22,0.38)] sm:p-6 lg:p-8 cursor-pointer transition-transform duration-300 hover:scale-[1.01]"
          @click="openModal">
          <div
            class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(249,115,22,0.16),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(15,23,42,0.08),_transparent_28%)]" />
          <div
            class="absolute inset-0 opacity-40 bg-[linear-gradient(rgba(249,115,22,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />

          <div
            class="relative rounded-[2rem] border border-white/80 bg-white/78 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_18px_50px_-34px_rgba(15,23,42,0.32)] backdrop-blur-sm sm:p-6 lg:p-8">
            <NuxtImg src="/organigramme.png" alt="Organigramme de BATIMAT CORPORATION"
              class="mx-auto h-auto w-full max-w-5xl object-contain drop-shadow-[0_18px_36px_rgba(15,23,42,0.18)]" />
          </div>

          <!-- Overlay au survol -->
          <div
            class="absolute inset-0 flex items-center justify-center rounded-[2.5rem] bg-black/40 opacity-0 transition-opacity duration-300 hover:opacity-100">
            <div class="rounded-full bg-white/90 p-3 shadow-lg">
              <Maximize2 :size="24" class="text-orange-500" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Modal Organigramme corrigé -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="isModalOpen" class="fixed inset-0 z-50" @click.self="closeModal">
          <!-- Overlay -->
          <div class="absolute inset-0 bg-black/80 backdrop-blur-sm" @click="closeModal" />

          <!-- Modal Content - avec overflow auto pour permettre le scroll -->
          <div class="relative h-full w-full flex items-center justify-center p-4">
            <div class="relative bg-white rounded-2xl shadow-2xl overflow-hidden"
              style="max-height: 90vh; max-width: 95vw;">
              <!-- Header -->
              <div
                class="absolute top-0 left-0 right-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent p-4">
                <h3 class="text-lg font-semibold text-white">Organigramme BATIMAT CORPORATION</h3>
                <div class="flex gap-2">
                  <button @click="toggleZoom"
                    class="rounded-full bg-white/20 p-2 text-white transition-all hover:bg-white/30">
                    <component :is="isZoomed ? 'Minimize2' : 'ZoomIn'" :size="20" />
                  </button>
                  <button @click="closeModal"
                    class="rounded-full bg-white/20 p-2 text-white transition-all hover:bg-white/30">
                    <X :size="20" />
                  </button>
                </div>
              </div>

              <!-- Zone scrollable horizontale ET verticale -->
              <div class="overflow-auto" style="max-height: 90vh; max-width: 95vw;">
                <div class="p-8" :style="isZoomed ? { minWidth: '200%', minHeight: '200%' } : {}">
                  <img src="/organigramme.png" alt="Organigramme de BATIMAT CORPORATION"
                    class="transition-all duration-300 block" :class="isZoomed ? 'scale-150' : 'scale-100'" :style="{
                      maxWidth: 'none',
                      width: '100%',
                      height: 'auto',
                      cursor: isZoomed ? 'zoom-out' : 'zoom-in'
                    }" @click="toggleZoom" />
                </div>
              </div>

              <!-- Footer -->
              <div class="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/50 to-transparent p-4">
                <div class="flex justify-center gap-3">
                  <a href="/organigramme.png" download="organigramme-batimat-corporation.png"
                    class="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600">
                    <Download :size="16" />
                    Telecharger
                  </a>
                  <button @click="closeModal"
                    class="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
                    <X :size="16" />
                    Fermer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Eau minérale -->
    <section class="bg-amber-50 py-20 sm:py-24">
      <div class="container mx-auto grid gap-12 px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div class="overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-sm">
          <div
            class="flex min-h-[28rem] items-center justify-center bg-[radial-gradient(circle_at_center,_rgba(249,115,22,0.18),_transparent_70%)] p-10">
            <NuxtImg :src="site.visuals.water" alt="Bombonnes d'eau minerale et fontaines"
              class="max-h-[24rem] w-auto object-contain" />
          </div>
        </div>

        <div>
          <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Distribution liquide et divers
          </span>
          <h2 class="mt-3 text-4xl font-black text-slate-950 lg:text-5xl">
            {{ site.waterDistribution.title }}
          </h2>
          <p class="mt-5 text-lg leading-relaxed text-slate-600">
            {{ site.waterDistribution.description }}
          </p>

          <div class="mt-8 grid gap-4 sm:grid-cols-2">
            <div v-for="offer in site.waterDistribution.offers" :key="offer"
              class="rounded-[1.5rem] border border-slate-200 bg-white p-5 text-sm font-semibold text-slate-700">
              {{ offer }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Message du président -->
    <section class="bg-white py-20 sm:py-24">
      <div class="container mx-auto px-6">
        <div
          class="message-card rounded-[2rem] border border-orange-100 bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_100%)] p-8 text-slate-950 shadow-sm lg:p-12">
          <div class="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <span class="text-sm font-semibold uppercase tracking-widest text-orange-500">
                {{ site.presidentMessage.title }}
              </span>
              <h2 class="mt-3 text-4xl font-black leading-tight lg:text-5xl">
                Batir avec rigueur, servir avec constance.
              </h2>
            </div>

            <div>
              <p v-for="paragraph in site.presidentMessage.paragraphs" :key="paragraph"
                class="mb-4 text-sm leading-relaxed text-slate-600 last:mb-0">
                {{ paragraph }}
              </p>

              <div class="mt-8 border-t border-orange-100 pt-5">
                <p class="text-lg font-black text-slate-950">{{ site.presidentMessage.author }}</p>
                <p class="text-sm font-semibold text-orange-500">{{ site.presidentMessage.role }}</p>
                <p class="mt-2 text-sm text-slate-500">{{ site.company.name }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Animation du modal */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.95);
}
</style>