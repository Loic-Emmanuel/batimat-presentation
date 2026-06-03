<script setup lang="ts">
import AppFooter from '~/components/layout/AppFooter.vue'
import AppHeader from '~/components/layout/AppHeader.vue'

const nuxtApp = useNuxtApp()
const route = useRoute()

watch(() => route.fullPath, () => {
  nuxtApp.$lenis?.scrollTo(0, { immediate: true })
})
</script>

<template>
  <div class="min-h-screen overflow-x-clip bg-white text-slate-950">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
    >
      Aller au contenu
    </a>

    <AppHeader />

    <main id="main-content" class="flex-1">
      <slot />
    </main>

    <AppFooter />
  </div>
</template>
