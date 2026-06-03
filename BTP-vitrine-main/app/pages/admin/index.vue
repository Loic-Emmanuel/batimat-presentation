<script setup lang="ts">
definePageMeta({ layout: 'admin' })
useAdminPage('Dashboard')

const { getArticles, getProjets, getServices, getPartenaires, getContacts } = useApi()

const { data: articles } = await getArticles()
const { data: projets } = await getProjets()
const { data: services } = await getServices()
const { data: partenaires } = await getPartenaires()
const { data: contacts } = await getContacts()

const stats = computed(() => [
  {
    label:  'Articles',
    value:  articles.value?.data?.length ?? 0,
    icon:   'FileText',
    color:  'bg-blue-50 text-blue-600',
    to:     '/admin/articles',
  },
  {
    label:  'Projets',
    value:  projets.value?.data?.length ?? 0,
    icon:   'HardHat',
    color:  'bg-orange-50 text-orange-600',
    to:     '/admin/projets',
  },
  {
    label:  'Services',
    value:  services.value?.data?.length ?? 0,
    icon:   'Wrench',
    color:  'bg-green-50 text-green-600',
    to:     '/admin/services',
  },
  {
    label:  'Partenaires',
    value:  partenaires.value?.data?.length ?? 0,
    icon:   'Handshake',
    color:  'bg-amber-50 text-amber-600',
    to:     '/admin/partenaires',
  },
  {
    label:  'Messages',
    value:  contacts.value?.data?.length ?? 0,
    icon:   'Mail',
    color:  'bg-purple-50 text-purple-600',
    to:     '/admin/contacts',
  },
])

const recentArticles = computed(() => articles.value?.data?.slice(0, 5))
const recentContacts = computed(() => contacts.value?.data?.slice(0, 5))

const formatDate = (d: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
</script>

<template>
  <div class="space-y-6 md:space-y-8">
    <!-- Stats Grid - Ultra Responsive -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
      <NuxtLink
        v-for="stat in stats"
        :key="stat.label"
        :to="stat.to"
        class="bg-white rounded-xl md:rounded-2xl border border-gray-100 p-4 md:p-5 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group"
      >
        <div class="flex items-center justify-between mb-3 md:mb-4">
          <div class="w-9 h-9 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center text-sm md:text-base" :class="stat.color">
            <component :is="stat.icon" :size="18" />
          </div>
          <ArrowUpRight class="text-gray-300 group-hover:text-gray-500 transition-colors" :size="16" />
        </div>
        <p class="text-2xl md:text-3xl font-black text-gray-900">{{ stat.value }}</p>
        <p class="text-gray-500 text-xs md:text-sm mt-1 truncate">{{ stat.label }}</p>
      </NuxtLink>
    </div>

    <!-- Cards Grid - Responsive -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">

      <!-- Derniers articles -->
      <div class="bg-white rounded-xl md:rounded-2xl border border-gray-100 p-4 md:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 md:mb-5 gap-3 sm:gap-0">
          <h2 class="font-black text-gray-900 text-base md:text-lg">Derniers articles</h2>
          <NuxtLink
            to="/admin/articles"
            class="text-orange-500 text-xs md:text-sm font-semibold hover:underline self-start sm:self-auto"
          >
            Voir tout
          </NuxtLink>
        </div>
        <div class="space-y-2 md:space-y-3">
          <div
            v-for="article in recentArticles"
            :key="article.id"
            class="flex items-start sm:items-center justify-between py-2 md:py-3 border-b border-gray-50 last:border-0 gap-3"
          >
            <div class="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
              <div class="w-7 h-7 md:w-8 md:h-8 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                <NuxtImg
                  v-if="article.image"
                  :src="article.image"
                  :alt="article.titre"
                  class="w-full h-full object-cover"
                />
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-semibold text-gray-900 text-xs md:text-sm line-clamp-1">{{ article.titre }}</p>
                <p class="text-xs text-gray-400">{{ formatDate(article.created_at) }}</p>
              </div>
            </div>
            <span
              class="text-xs font-semibold px-2 py-1 rounded-full shrink-0"
              :class="article.publie
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-500'"
            >
              {{ article.publie ? 'Pub.' : 'Brouillon' }}
            </span>
          </div>
          <p v-if="!recentArticles?.length" class="text-gray-400 text-xs md:text-sm text-center py-4">
            Aucun article
          </p>
        </div>
      </div>

      <!-- Derniers messages -->
      <div class="bg-white rounded-xl md:rounded-2xl border border-gray-100 p-4 md:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 md:mb-5 gap-3 sm:gap-0">
          <h2 class="font-black text-gray-900 text-base md:text-lg">Derniers messages</h2>
          <NuxtLink
            to="/admin/contacts"
            class="text-orange-500 text-xs md:text-sm font-semibold hover:underline self-start sm:self-auto"
          >
            Voir tout
          </NuxtLink>
        </div>
        <div class="space-y-2 md:space-y-3">
          <div
            v-for="contact in recentContacts"
            :key="contact.id"
            class="flex items-start justify-between py-2 md:py-3 border-b border-gray-50 last:border-0 gap-2 md:gap-3"
          >
            <div class="flex items-start md:items-center gap-2 md:gap-3 min-w-0 flex-1">
              <div class="w-7 h-7 md:w-8 md:h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-bold shrink-0">
                {{ contact.nom.charAt(0).toUpperCase() }}
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-semibold text-gray-900 text-xs md:text-sm truncate">{{ contact.nom }}</p>
                <p class="text-xs text-gray-400 truncate">{{ contact.email }}</p>
              </div>
            </div>
            <div class="flex flex-col items-end gap-1 shrink-0">
              <span class="text-xs font-semibold px-2 py-1 rounded-full bg-orange-50 text-orange-600 capitalize whitespace-nowrap">
                {{ contact.sujet.length > 8 ? contact.sujet.substring(0, 8) + '...' : contact.sujet }}
              </span>
              <span
                v-if="!contact.lu"
                class="w-2 h-2 rounded-full bg-orange-500"
              />
            </div>
          </div>
          <p v-if="!recentContacts?.length" class="text-gray-400 text-xs md:text-sm text-center py-4">
            Aucun message
          </p>
        </div>
      </div>

    </div>
  </div>
</template>
