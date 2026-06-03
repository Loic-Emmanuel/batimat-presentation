<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- En-tête responsif -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
      <div class="min-w-0">
        <h1 class="text-2xl sm:text-3xl font-black text-gray-900 truncate">Partenaires</h1>
        <p class="mt-1 text-xs sm:text-sm text-gray-500">Gerez vos partenaires visibles sur le site public</p>
      </div>

      <NuxtLink
        to="/admin/partenaires/create"
        class="flex items-center justify-center sm:justify-start gap-2 rounded-lg bg-orange-500 px-3 sm:px-4 py-2.5 sm:py-3 font-semibold text-white text-sm transition-colors hover:bg-orange-600 shrink-0"
      >
        <Plus :size="16" />
        <span>Ajouter</span>
      </NuxtLink>
    </div>

    <AppAlert
      v-if="successMessage"
      type="success"
      :title="successMessage.title"
      :message="successMessage.message"
      @close="successMessage = null"
    />

    <AppAlert
      v-if="errorMessage"
      type="error"
      :title="errorMessage.title"
      :message="errorMessage.message"
      @close="errorMessage = null"
    />

    <div class="flex flex-col sm:flex-row gap-3 lg:gap-4">
      <div class="flex-1 flex items-center gap-3 rounded-lg sm:rounded-xl border border-gray-200 bg-white px-3 sm:px-4 py-2.5 sm:py-3">
        <Search class="shrink-0 text-gray-400" :size="16" />
        <input
          v-model="search"
          type="text"
          placeholder="Rechercher..."
          class="w-full bg-transparent text-xs sm:text-sm text-gray-900 outline-none placeholder:text-gray-400"
        >
      </div>

      <select
        v-model="statusFilter"
        class="rounded-lg sm:rounded-xl border border-gray-200 bg-white px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-gray-700 outline-none transition-colors focus:border-orange-500 whitespace-nowrap"
      >
        <option value="all">Tous les statuts</option>
        <option value="active">Actifs</option>
        <option value="inactive">Masques</option>
      </select>
    </div>

    <div v-if="loading" class="py-12 text-center">
      <Loader2 class="mx-auto mb-3 animate-spin text-gray-400" :size="24" />
      <p class="text-sm text-gray-500">Chargement des partenaires...</p>
    </div>

    <div v-else-if="filteredPartenaires.length" class="grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="partenaire in filteredPartenaires"
        :key="partenaire.id"
        class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
      >
        <div class="flex items-start justify-between gap-3 border-b border-gray-100 p-5">
          <div class="flex min-w-0 items-center gap-4">
            <div class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
              <img
                v-if="partenaire.logo"
                :src="partenaire.logo"
                :alt="partenaire.nom"
                class="h-full w-full object-cover"
              >
              <span v-else class="text-lg font-black text-slate-500">
                {{ getInitials(partenaire.nom) }}
              </span>
            </div>

            <div class="min-w-0">
              <p class="truncate text-lg font-black text-gray-900">{{ partenaire.nom }}</p>
              <p class="mt-1 text-sm text-gray-500">
                {{ partenaire.type_collaboration || 'Collaboration non precisee' }}
              </p>
            </div>
          </div>

          <div class="flex flex-col items-end gap-2">
            <span
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
              :class="partenaire.actif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
            >
              <span class="h-1.5 w-1.5 rounded-full" :class="partenaire.actif ? 'bg-green-600' : 'bg-gray-500'" />
              {{ partenaire.actif ? 'Actif' : 'Masque' }}
            </span>

            <span
              v-if="partenaire.mise_en_avant"
              class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700"
            >
              <Star :size="12" />
              Mis en avant
            </span>
          </div>
        </div>

        <div class="space-y-4 p-5">
          <p class="line-clamp-4 text-sm leading-relaxed text-gray-600">
            {{ partenaire.description }}
          </p>

          <div class="space-y-2 text-sm text-gray-500">
            <div class="flex items-center gap-2">
              <MapPin class="shrink-0 text-gray-400" :size="16" />
              <span>{{ partenaire.localisation || 'Localisation non renseignee' }}</span>
            </div>

            <div class="flex items-center gap-2">
              <Globe class="shrink-0 text-gray-400" :size="16" />
              <a
                v-if="partenaire.site_web"
                :href="partenaire.site_web"
                target="_blank"
                rel="noopener noreferrer"
                class="truncate text-orange-600 hover:underline"
              >
                {{ partenaire.site_web }}
              </a>
              <span v-else>Site web non renseigne</span>
            </div>
          </div>

          <div class="flex items-center justify-between border-t border-gray-100 pt-4">
            <div class="text-sm text-gray-500">
              Ordre <span class="font-semibold text-gray-900">{{ partenaire.ordre }}</span>
            </div>

            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
              :class="partenaire.actif ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-green-100 text-green-700 hover:bg-green-200'"
              :disabled="togglingId === partenaire.id"
              @click="toggleActif(partenaire)"
            >
              <Loader2 v-if="togglingId === partenaire.id" :size="16" class="animate-spin" />
              <component v-else :is="partenaire.actif ? EyeOff : Eye" :size="16" />
              {{ partenaire.actif ? 'Masquer' : 'Publier' }}
            </button>
          </div>

          <div class="flex flex-wrap gap-2">
            <NuxtLink
              :to="`/admin/partenaires/${partenaire.id}`"
              class="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
            >
              <Edit2 :size="16" />
              Editer
            </NuxtLink>

            <button
              type="button"
              class="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
              @click="openDeleteModal(partenaire)"
            >
              <Trash2 :size="16" />
              Supprimer
            </button>
          </div>
        </div>
      </article>
    </div>

    <div v-else class="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
      <Handshake class="mx-auto mb-4 text-gray-300" :size="48" />
      <p class="font-medium text-gray-700">
        {{ search ? 'Aucun partenaire ne correspond a votre recherche' : 'Aucun partenaire pour le moment' }}
      </p>
      <p class="mt-1 text-sm text-gray-400">
        {{ search ? 'Essayez de modifier les filtres.' : 'Ajoutez vos premiers partenaires depuis le back-office.' }}
      </p>
    </div>

    <AppModal
      :open="Boolean(partenaireToDelete)"
      title="Supprimer ce partenaire ?"
      :description="partenaireToDelete ? `Le partenaire ${partenaireToDelete.nom} sera supprime definitivement.` : ''"
      confirm-label="Oui, supprimer"
      cancel-label="Annuler"
      confirm-variant="danger"
      :busy="deleting"
      @close="closeDeleteModal"
      @confirm="deletePartenaire"
    >
      <p class="text-sm leading-relaxed text-slate-600">
        Cette action est irreversible.
      </p>
    </AppModal>
  </div>
</template>

<script setup lang="ts">
import { Eye, EyeOff, Edit2, Globe, Handshake, Loader2, MapPin, Plus, Search, Star, Trash2 } from 'lucide-vue-next'
import type { Partenaire } from '~/types'

definePageMeta({
  layout: 'admin',
  middleware: 'auth',
})

useAdminPage('Gestion des partenaires')

type PageMessage = {
  title?: string
  message: string
}

type StatusFilter = 'all' | 'active' | 'inactive'

const partenaires = ref<Partenaire[]>([])
const loading = ref(true)
const deleting = ref(false)
const togglingId = ref<number | null>(null)
const deleteTargetId = ref<number | null>(null)
const search = ref('')
const statusFilter = ref<StatusFilter>('all')
const errorMessage = ref<PageMessage | null>(null)
const successMessage = ref<PageMessage | null>(null)

const { consumeFlashMessage } = useFeedbackMessage('partenaires-feedback')
const {
  fetchPartenaires,
  updatePartenaire: updatePartenaireRequest,
  deletePartenaire: deletePartenaireRequest,
} = useApi()

const partenaireToDelete = computed(() =>
  partenaires.value.find((partenaire) => partenaire.id === deleteTargetId.value) ?? null,
)

const filteredPartenaires = computed(() => {
  const term = search.value.trim().toLowerCase()

  return partenaires.value.filter((partenaire) => {
    const matchesSearch = !term || [
      partenaire.nom,
      partenaire.type_collaboration,
      partenaire.localisation,
      partenaire.description,
    ]
      .filter(Boolean)
      .some(value => String(value).toLowerCase().includes(term))

    const matchesStatus = statusFilter.value === 'all'
      || (statusFilter.value === 'active' && partenaire.actif)
      || (statusFilter.value === 'inactive' && !partenaire.actif)

    return matchesSearch && matchesStatus
  })
})

const buildPayload = (partenaire: Partenaire, overrides: Partial<Partenaire> = {}) => ({
  nom: overrides.nom ?? partenaire.nom,
  description: overrides.description ?? partenaire.description,
  logo: overrides.logo ?? partenaire.logo,
  site_web: overrides.site_web ?? partenaire.site_web,
  type_collaboration: overrides.type_collaboration ?? partenaire.type_collaboration,
  localisation: overrides.localisation ?? partenaire.localisation,
  ordre: overrides.ordre ?? partenaire.ordre,
  mise_en_avant: overrides.mise_en_avant ?? partenaire.mise_en_avant,
  actif: overrides.actif ?? partenaire.actif,
})

const getInitials = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase() ?? '')
    .join('')

const loadPartenaires = async () => {
  loading.value = true

  try {
    const response = await fetchPartenaires()
    partenaires.value = response.data || []
  } catch (err: any) {
    errorMessage.value = {
      title: 'Chargement impossible',
      message: err?.data?.message || 'Erreur lors du chargement des partenaires',
    }
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const flashMessage = consumeFlashMessage()
  if (flashMessage) {
    successMessage.value = {
      title: flashMessage.title,
      message: flashMessage.message,
    }
  }

  await loadPartenaires()
})

const openDeleteModal = (partenaire: Partenaire) => {
  deleteTargetId.value = partenaire.id
  errorMessage.value = null
}

const closeDeleteModal = () => {
  if (deleting.value) return
  deleteTargetId.value = null
}

const toggleActif = async (partenaire: Partenaire) => {
  togglingId.value = partenaire.id
  errorMessage.value = null

  try {
    const nextActif = !partenaire.actif
    await updatePartenaireRequest(partenaire.id, buildPayload(partenaire, { actif: nextActif }))

    const current = partenaires.value.find(item => item.id === partenaire.id)
    if (current) {
      current.actif = nextActif
    }

    successMessage.value = {
      title: nextActif ? 'Partenaire publie' : 'Partenaire masque',
      message: `${partenaire.nom} a ete ${nextActif ? 'publie' : 'masque'} avec succes.`,
    }
  } catch (err: any) {
    errorMessage.value = {
      title: 'Mise a jour impossible',
      message: err?.data?.message || 'Erreur lors de la mise a jour du statut du partenaire',
    }
  } finally {
    togglingId.value = null
  }
}

const deletePartenaire = async () => {
  if (!partenaireToDelete.value) return

  deleting.value = true
  errorMessage.value = null
  const partenaireId = partenaireToDelete.value.id
  const partenaireNom = partenaireToDelete.value.nom

  try {
    await deletePartenaireRequest(partenaireId)
    partenaires.value = partenaires.value.filter((partenaire) => partenaire.id !== partenaireId)
    successMessage.value = {
      title: 'Partenaire supprime',
      message: `${partenaireNom} a ete supprime avec succes.`,
    }
    deleteTargetId.value = null
  } catch (err: any) {
    deleteTargetId.value = null
    errorMessage.value = {
      title: 'Suppression impossible',
      message: err?.data?.message || 'Erreur lors de la suppression du partenaire',
    }
  } finally {
    deleting.value = false
  }
}
</script>
