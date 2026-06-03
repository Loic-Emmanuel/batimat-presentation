<script setup lang="ts">
const route = useRoute()
const site = usePublicSite()
const { getProjet } = useApi()
const { data } = await getProjet(route.params.slug as string)
const projet = computed(() => data.value?.data)
const relatedProjectsLink = computed(() => {
  const typeSlug = projet.value?.type_travaux?.slug

  return {
    path: '/realisations',
    hash: '#liste-realisations',
    query: typeSlug ? { type: typeSlug } : {},
  }
})
const { fadeInUp, scrollReveal, textReveal } = useGsap()

if (!projet.value) throw createError({ statusCode: 404 })

useSeo({
  title: projet.value.titre,
  description: projet.value.description.slice(0, 160),
  image: projet.value.image_principale ?? site.visuals.heroProjects,
})

onMounted(() => {
  fadeInUp('.project-hero-info')
  textReveal('.project-hero-info h1')
  scrollReveal('.gallery-img')
  scrollReveal('.sidebar-card')
})
</script>

<template>
  <div v-if="projet">
    <section class="relative overflow-hidden bg-amber-50 pt-36 pb-20">
      <NuxtImg
        :src="projet.image_principale || site.visuals.heroProjects"
        :alt="projet.titre"
        class="absolute inset-0 h-full w-full object-cover opacity-34"
      />
      <div class="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,251,235,0.95),rgba(255,255,255,0.9)),radial-gradient(circle_at_top_right,rgba(249,115,22,0.18),transparent_32%)]" />
      <div class="absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />

      <div class="container relative mx-auto px-6 project-hero-info">
        <FadeInUp>
          <div class="mb-4 flex flex-wrap items-center gap-3">
            <span
              v-if="projet.type_travaux"
              class="rounded-full bg-orange-500 px-4 py-1.5 text-sm font-semibold text-white"
            >
              {{ projet.type_travaux.nom }}
            </span>
            <span
              v-if="projet.localisation"
              class="flex items-center gap-1.5 text-sm text-slate-600"
            >
              <MapPin :size="14" /> {{ projet.localisation }}
            </span>
            <span
              v-if="projet.date_realisation"
              class="flex items-center gap-1.5 text-sm text-slate-600"
            >
              <Calendar :size="14" />
              {{ new Date(projet.date_realisation).getFullYear() }}
            </span>
          </div>
          <h1 class="text-4xl font-black leading-tight text-slate-950 lg:text-6xl">
            {{ projet.titre }}
          </h1>
        </FadeInUp>
      </div>
    </section>

    <section class="bg-white py-16 sm:py-20">
      <div class="container mx-auto px-6">
        <div class="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <div>
            <h2 class="mb-6 text-2xl font-black text-gray-900">A propos du projet</h2>
            <p class="text-lg leading-relaxed text-gray-600">{{ projet.description }}</p>

            <div v-if="projet.images?.length" class="mt-12">
              <h3 class="mb-6 text-xl font-black text-gray-900">Galerie photos</h3>
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div
                  v-for="img in projet.images"
                  :key="img.id"
                  class="gallery-img aspect-video overflow-hidden rounded-2xl bg-gray-100 shadow-sm"
                >
                  <NuxtImg
                    :src="img.url"
                    :alt="img.alt ?? projet.titre"
                    class="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </div>

          <aside>
            <div class="sidebar-card rounded-3xl bg-gray-50 p-8 lg:sticky lg:top-24">
              <h3 class="mb-6 text-lg font-black text-gray-900">Details du projet</h3>
              <div class="space-y-4">
                <div v-if="projet.type_travaux" class="flex items-center justify-between gap-4 border-b border-gray-200 py-3">
                  <span class="text-sm text-gray-500">Type de travaux</span>
                  <span class="text-sm font-semibold text-gray-900">{{ projet.type_travaux.nom }}</span>
                </div>
                <div v-if="projet.localisation" class="flex items-center justify-between gap-4 border-b border-gray-200 py-3">
                  <span class="text-sm text-gray-500">Localisation</span>
                  <span class="text-sm font-semibold text-gray-900">{{ projet.localisation }}</span>
                </div>
                <div v-if="projet.date_realisation" class="flex items-center justify-between gap-4 py-3">
                  <span class="text-sm text-gray-500">Annee</span>
                  <span class="text-sm font-semibold text-gray-900">
                    {{ new Date(projet.date_realisation).getFullYear() }}
                  </span>
                </div>
              </div>

              <NuxtLink
                :to="relatedProjectsLink"
                class="mt-8 flex items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 font-bold text-white transition-all duration-200 hover:scale-105 hover:bg-orange-600"
              >
                Projet similaire ? <ArrowRight :size="18" />
              </NuxtLink>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <div class="border-t border-gray-100 bg-gray-50 py-8">
      <div class="container mx-auto flex justify-between px-6">
        <NuxtLink
          :to="relatedProjectsLink"
          class="flex items-center gap-2 font-semibold text-gray-500 transition-colors hover:text-orange-500"
        >
          <ArrowLeft :size="18" /> Toutes les realisations
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
