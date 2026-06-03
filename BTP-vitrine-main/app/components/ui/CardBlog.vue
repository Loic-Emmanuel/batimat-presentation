<script setup lang="ts">
import type { Article } from '~/types'

defineProps<{ article: Article }>()

const formatDate = (date: string | null) => {
  if (!date) return ''

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}
</script>

<template>
  <NuxtLink
    :to="`/actualites/${article.slug}`"
    class="group relative block h-full overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
  >
    <div
      data-tilt-glare
      class="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.38),transparent_52%)] opacity-0 mix-blend-screen"
    />

    <div data-tilt-layer class="relative aspect-video overflow-hidden bg-gray-100">
      <NuxtImg
        v-if="article.image"
        :src="article.image"
        :alt="article.titre"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div v-else class="flex h-full w-full items-center justify-center text-gray-300">
        <ImageIcon :size="48" />
      </div>

      <span
        v-if="article.categorie"
        class="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-orange-500 shadow"
      >
        {{ article.categorie.nom }}
      </span>
    </div>

    <div data-tilt-layer class="flex h-full flex-col p-5">
      <p class="mb-2 text-xs text-gray-400">
        {{ formatDate(article.publie_le) }}
      </p>
      <h3 class="line-clamp-2 text-lg font-bold text-gray-900 transition-colors group-hover:text-orange-500">
        {{ article.titre }}
      </h3>
      <p class="mt-2 line-clamp-3 text-sm text-gray-500">
        {{ article.extrait }}
      </p>

      <div v-if="article.auteur" class="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4">
        <div class="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
          {{ article.auteur.prenom.charAt(0) }}{{ article.auteur.nom.charAt(0) }}
        </div>
        <span class="text-xs text-gray-500">
          {{ article.auteur.prenom }} {{ article.auteur.nom }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>
