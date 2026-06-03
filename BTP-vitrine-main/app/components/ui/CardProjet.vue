<script setup lang="ts">
import type { Projet } from '~/types'

defineProps<{ projet: Projet }>()
</script>

<template>
  <NuxtLink
    :to="`/realisations/${projet.slug}`"
    class="group relative block h-full overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
  >
    <div
      data-tilt-glare
      class="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.34),transparent_52%)] opacity-0 mix-blend-screen"
    />

    <div data-tilt-layer class="relative aspect-video overflow-hidden bg-gray-100">
      <NuxtImg
        v-if="projet.image_principale"
        :src="projet.image_principale"
        :alt="projet.titre"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div v-else class="flex h-full w-full items-center justify-center text-gray-300">
        <ImageIcon :size="48" />
      </div>

      <span
        v-if="projet.type_travaux"
        class="absolute left-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-xs font-semibold text-white shadow-sm"
      >
        {{ projet.type_travaux.nom }}
      </span>
    </div>

    <div data-tilt-layer class="flex h-full flex-col p-5">
      <h3 class="line-clamp-2 text-lg font-bold text-gray-900 transition-colors group-hover:text-orange-500">
        {{ projet.titre }}
      </h3>
      <p class="mt-2 line-clamp-3 text-sm text-gray-500">
        {{ projet.description }}
      </p>

      <div class="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-400">
        <span v-if="projet.localisation" class="flex items-center gap-1">
          <MapPin :size="12" /> {{ projet.localisation }}
        </span>
        <span v-if="projet.date_realisation" class="flex items-center gap-1">
          <Calendar :size="12" />
          {{ new Date(projet.date_realisation).getFullYear() }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>
