<script setup lang="ts">
import {
  ArrowRight,
  ChevronRight,
  Menu,
  Phone,
  X,
} from 'lucide-vue-next'

const route = useRoute()
const site = usePublicSite()

const isScrolled = ref(false)
const isMenuOpen = ref(false)

const desktopLinks = computed(() =>
  site.navigation.filter(link => link.to !== site.cta.primaryTo),
)

const updateScrollState = () => {
  if (import.meta.client) {
    isScrolled.value = window.scrollY > 24
  }
}

const closeMenus = () => {
  isMenuOpen.value = false
}

const isActive = (link: { to: string; exact?: boolean }) => {
  if (link.exact) {
    return route.path === link.to
  }
  return route.path.startsWith(link.to)
}

watch(() => route.fullPath, closeMenus)

watch(isMenuOpen, (open) => {
  if (import.meta.client) {
    document.body.style.overflow = open ? 'hidden' : ''
  }
})

onMounted(() => {
  updateScrollState()
  window.addEventListener('scroll', updateScrollState, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateScrollState)
  document.body.style.overflow = ''
})
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-50">
    <div
      class="border-b transition-all duration-300"
      :class="isScrolled || isMenuOpen
        ? 'border-slate-700/80 bg-slate-900/92 shadow-[0_20px_60px_-30px_rgba(2,6,23,0.65)] backdrop-blur-xl'
        : 'border-transparent bg-slate-900/72 backdrop-blur-md'"
    >
      <div class="container mx-auto flex h-16 md:h-20 items-center justify-between px-3 sm:px-4 md:px-6 lg:px-8">
        
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center gap-2 sm:gap-3 md:gap-4 shrink-0" :aria-label="site.company.name">
          <NuxtImg
            :src="site.logos.rectangle"
            :alt="site.company.name"
            class="h-8 w-auto object-contain drop-shadow-[0_12px_24px_rgba(249,115,22,0.16)] sm:h-10 md:h-11 lg:h-12"
          />
        </NuxtLink>

        <!-- Navigation Desktop : visible à partir de md (768px) -->
        <nav class="hidden md:flex items-center gap-0.5 lg:gap-1 xl:gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/88 px-1.5 lg:px-2 xl:px-3 py-1.5 lg:py-2 shadow-[0_18px_40px_-28px_rgba(2,6,23,0.8)]">
          <template v-for="link in desktopLinks" :key="link.to">
            <NuxtLink
              :to="link.to"
              class="rounded-full px-2 lg:px-3 xl:px-4 py-1.5 lg:py-2 xl:py-2.5 text-xs lg:text-sm font-semibold transition-all duration-200 whitespace-nowrap"
              :class="isActive(link)
                ? 'bg-orange-500/12 text-orange-300'
                : 'text-slate-200 hover:bg-white/8 hover:text-white'"
            >
              {{ link.label }}
            </NuxtLink>
          </template>
        </nav>

        <!-- Actions Desktop : visible à partir de md (768px) -->
        <div class="hidden md:flex items-center gap-2 lg:gap-3 xl:gap-4 shrink-0">
          <a
            :href="site.contact.primaryPhoneHref"
            class="inline-flex items-center gap-1.5 lg:gap-2 rounded-full border border-slate-700 bg-slate-800/85 px-3 lg:px-4 xl:px-5 py-1.5 lg:py-2 xl:py-2.5 text-xs lg:text-sm font-semibold text-slate-200 transition-all duration-200 hover:border-orange-400/40 hover:text-white whitespace-nowrap"
          >
            <Phone :size="13" class="lg:w-[14px] lg:h-[14px] xl:w-[15px] xl:h-[15px]" />
            <span class="hidden xl:inline">{{ site.contact.primaryPhoneLabel }}</span>
            <span class="xl:hidden">Appeler</span>
          </a>

          <NuxtLink
            :to="site.cta.primaryTo"
            class="inline-flex items-center gap-1.5 lg:gap-2 rounded-full bg-orange-500 px-3 lg:px-4 xl:px-5 py-1.5 lg:py-2 xl:py-2.5 text-xs lg:text-sm font-bold text-white transition-all duration-200 hover:bg-orange-400 whitespace-nowrap"
          >
            <span class="hidden sm:inline">{{ site.cta.primaryLabel }}</span>
            <span class="sm:hidden">Devis</span>
            <ArrowRight :size="13" class="lg:w-[14px] lg:h-[14px] xl:w-[15px] xl:h-[15px]" />
          </NuxtLink>
        </div>

        <!-- Bouton Menu Mobile : visible jusqu'à md (768px) -->
        <button
          class="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/85 p-2.5 text-white transition-colors hover:border-orange-400 md:hidden"
          :aria-label="isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
          @click="isMenuOpen = !isMenuOpen"
        >
          <X v-if="isMenuOpen" :size="20" />
          <Menu v-else :size="20" />
        </button>
      </div>
    </div>

    <!-- Menu Mobile Responsive (visible jusqu'à md) -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="isMenuOpen"
        class="border-b border-slate-800 bg-slate-900/96 backdrop-blur-2xl md:hidden max-h-[calc(100vh-4rem)] overflow-y-auto"
      >
        <div class="container mx-auto px-4 py-5">
          
          <!-- Section Info Société -->
          <div class="rounded-2xl border border-slate-700 bg-slate-800/85 p-5">
            <div class="flex items-start gap-4">
              <NuxtImg
                :src="site.logos.square"
                :alt="`${site.company.name} logo`"
                class="h-14 w-14 shrink-0 object-contain"
              />
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold uppercase tracking-[0.28em] text-orange-300">
                  {{ site.company.activityLine }}
                </p>
                <p class="mt-2 text-xl font-black text-white">
                  {{ site.company.name }}
                </p>
                <p class="mt-2 text-sm text-slate-200">
                  {{ site.company.slogan }}
                </p>
                <p class="mt-3 text-sm leading-relaxed text-slate-300">
                  {{ site.company.description }}
                </p>
              </div>
            </div>

            <!-- Trust Points -->
            <div class="mt-5 flex flex-wrap gap-2">
              <span
                v-for="point in site.trustPoints"
                :key="point"
                class="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-slate-200"
              >
                {{ point }}
              </span>
            </div>
          </div>

          <!-- Navigation Mobile -->
          <nav class="mt-6 space-y-2">
            <NuxtLink
              v-for="link in site.navigation"
              :key="link.to"
              :to="link.to"
              class="flex items-center justify-between rounded-2xl border px-4 py-4 text-sm font-semibold transition-all duration-200"
              :class="isActive(link)
                ? 'border-orange-500/40 bg-orange-500/12 text-orange-300'
                : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-500 hover:bg-slate-800/80'"
            >
              <span>{{ link.label }}</span>
              <ChevronRight :size="16" />
            </NuxtLink>
          </nav>

          <!-- Section Contact (bien visible) -->
          <div class="mt-6">
            <div class="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-5">
              <div class="flex items-center gap-3 mb-4">
                <Phone :size="20" class="text-orange-400" />
                <h3 class="text-lg font-bold text-white">Contactez-nous</h3>
              </div>
              
              <div class="space-y-3">
                <a
                  v-for="phone in site.contact.phones"
                  :key="phone.label"
                  :href="phone.href"
                  class="flex items-center justify-between rounded-xl border border-orange-500/20 bg-slate-800/50 px-4 py-3 text-sm font-semibold text-white hover:border-orange-500/40"
                >
                  <span>{{ phone.label }}</span>
                  <ArrowRight :size="16" class="text-orange-400" />
                </a>
              </div>
            </div>
          </div>

          <!-- CTA Principal -->
          <div class="mt-6">
            <NuxtLink
              :to="site.cta.primaryTo"
              class="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-4 py-4 text-sm font-bold text-white transition-colors hover:bg-orange-400"
            >
              {{ site.cta.primaryLabel }}
              <ArrowRight :size="16" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>