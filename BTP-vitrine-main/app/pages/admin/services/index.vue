<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- En-tête responsif -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-black text-gray-900">Services</h1>
        <p class="mt-1 text-xs sm:text-sm text-gray-500">Gerez tous vos services dans cette section</p>
      </div>
      <NuxtLink to="/admin/services/create"
        class="flex items-center justify-center sm:justify-start gap-2 rounded-lg bg-orange-500 px-3 sm:px-4 py-2.5 sm:py-3 font-semibold text-white text-sm transition-colors hover:bg-orange-600 shrink-0">
        <Plus :size="16" />
        <span>Ajouter</span>
      </NuxtLink>
    </div>

    <AppAlert v-if="successMessage" type="success" :title="successMessage.title" :message="successMessage.message"
      @close="successMessage = null" />

    <AppAlert v-if="errorMessage" type="error" :title="errorMessage.title" :message="errorMessage.message"
      @close="errorMessage = null" />

    <div v-if="loading" class="py-10 text-center">
      <Loader2 class="mx-auto mb-2 animate-spin text-gray-400" />
      <p class="text-gray-500 text-sm">Chargement des services...</p>
    </div>

    <!-- Vue tableau (desktop) -->
    <div v-else-if="services.length > 0" class="hidden sm:block overflow-x-auto rounded-lg sm:rounded-xl border border-gray-200 bg-white shadow-sm">
      <table class="w-full">
        <thead class="border-b border-gray-200 bg-gray-50">
          <tr>
            <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-700">Titre</th>
            <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-700">Description</th>
            <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-700">Icone</th>
            <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-700">Ordre</th>
            <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="service in services" :key="service.id"
            class="border-b border-gray-100 transition-colors hover:bg-gray-50">
            <td class="px-3 sm:px-6 py-3 sm:py-4 font-medium text-gray-900 text-sm">{{ service.titre }}</td>
            <td class="line-clamp-1 px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-600">{{ service.description }}</td>
            <td class="px-3 sm:px-6 py-3 sm:py-4 text-sm text-gray-500">
              <div v-if="service.icone"
                class="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                <component :is="getIconComponent(service.icone)" :size="14" />
              </div>
              <span v-else class="text-xs">-</span>
            </td>
            <td class="px-3 sm:px-6 py-3 sm:py-4 text-gray-600">
              <span
                class="inline-flex items-center rounded-full bg-blue-100 px-2 sm:px-2.5 py-0.5 text-xs font-medium text-blue-800">
                {{ service.ordre }}
              </span>
            </td>
            <td class="px-3 sm:px-6 py-3 sm:py-4 space-x-1">
              <NuxtLink :to="`/admin/services/${service.id}`"
                class="inline-flex items-center gap-1 sm:gap-2 rounded-lg bg-blue-50 px-2 sm:px-3 py-1.5 text-xs sm:text-sm text-blue-700 transition-colors hover:bg-blue-100">
                <Edit2 :size="14" />
                <span class="hidden sm:inline">Editer</span>
              </NuxtLink>
              <button type="button"
                class="inline-flex cursor-pointer items-center gap-1 sm:gap-2 rounded-lg bg-red-50 px-2 sm:px-3 py-1.5 text-xs sm:text-sm text-red-700 transition-colors hover:bg-red-100"
                @click="openDeleteModal(service)">
                <Trash2 :size="14" />
                <span class="hidden sm:inline">Supprimer</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Vue cartes (mobile) -->
    <div v-else-if="services.length > 0" class="sm:hidden grid gap-3">
      <div
        v-for="service in services"
        :key="service.id"
        class="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
        <!-- En-tête de la carte -->
        <div class="flex items-start justify-between gap-3">
          <div class="flex-1 min-w-0">
            <h3 class="font-bold text-gray-900 truncate text-sm">{{ service.titre }}</h3>
            <p class="text-xs text-gray-500 line-clamp-2 mt-1">{{ service.description }}</p>
          </div>
          <div v-if="service.icone" class="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600 shrink-0">
            <component :is="getIconComponent(service.icone)" :size="18" />
          </div>
        </div>

        <!-- Infos de la carte -->
        <div class="flex items-center justify-between text-xs">
          <span class="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 font-medium text-blue-800">
            Ordre: {{ service.ordre }}
          </span>
        </div>

        <!-- Actions -->
        <div class="flex gap-2 border-t border-gray-100 pt-3">
          <NuxtLink :to="`/admin/services/${service.id}`"
            class="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-50 px-2 py-2 text-xs text-blue-700 transition-colors hover:bg-blue-100">
            <Edit2 :size="14" />
            Éditer
          </NuxtLink>
          <button type="button"
            class="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-red-50 px-2 py-2 text-xs text-red-700 transition-colors hover:bg-red-100"
            @click="openDeleteModal(service)">
            <Trash2 :size="14" />
            Supprimer
          </button>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="py-12 sm:py-16 text-center">
      <Package class="mx-auto mb-4 text-gray-300" :size="40" />
      <p class="font-medium text-gray-600 text-sm">Aucun service pour le moment</p>
      <p class="mt-1 text-xs text-gray-400">Commencez par en creer un avec le bouton ci-dessus</p>
    </div>

    <AppModal :open="Boolean(serviceToDelete)" title="Supprimer ce service ?"
      :description="serviceToDelete ? `Le service ${serviceToDelete.titre} sera supprime definitivement.` : ''"
      confirm-label="Oui, supprimer" cancel-label="Annuler" confirm-variant="danger" :busy="deleting"
      @close="closeDeleteModal" @confirm="deleteService">
      <p class="text-sm leading-relaxed text-slate-600">
        Cette action est irreversible.
      </p>
    </AppModal>
  </div>
</template>

<script setup lang="ts">
import {
  Edit2,
  Loader2,
  Package,
  Plus,
  Trash2,
  HardHat,
  Hammer,
  Wrench,
  Zap,
  Shovel,
  Ruler,
  Building2,
  Building,
  Warehouse,
  Home,
  Flame,
  Droplets,
  Wind,
  Plug,
  Cable,
  Cpu,
  Mountain,
  TreePine,
  Layers,
  PaintRoller,
  Truck,
  Shield,
  ClipboardList
} from 'lucide-vue-next'
import type { Service } from '~/types'

definePageMeta({
  layout: 'admin',
  middleware: 'auth',
})

useAdminPage('Gestion des services')

const getIconComponent = (iconName: string) => {
  const icons: Record<string, any> = {
    HardHat, Hammer, Wrench, Zap, Shovel, Ruler, Building2, Building,
    Warehouse, Home, Flame, Droplets, Wind, Plug, Cable, Cpu, Mountain,
    TreePine, Layers, PaintRoller, Truck, Shield, ClipboardList, Package
  }
  return icons[iconName] || null
}

type PageMessage = {
  title?: string
  message: string
}

const services = ref<Service[]>([])
const loading = ref(true)
const deleting = ref(false)
const errorMessage = ref<PageMessage | null>(null)
const successMessage = ref<PageMessage | null>(null)
const deleteTargetId = ref<number | null>(null)

const { consumeFlashMessage } = useFeedbackMessage('services-feedback')
const { fetchServices, deleteService: deleteServiceRequest } = useApi()

const serviceToDelete = computed(() =>
  services.value.find((service) => service.id === deleteTargetId.value) ?? null,
)

onMounted(async () => {
  const flashMessage = consumeFlashMessage()
  if (flashMessage) {
    successMessage.value = {
      title: flashMessage.title,
      message: flashMessage.message,
    }
  }

  try {
    const response = await fetchServices()
    services.value = response.data || []
  } catch (err: any) {
    errorMessage.value = {
      title: 'Chargement impossible',
      message: err?.data?.message || 'Erreur lors du chargement des services',
    }
    console.error('Erreur:', err)
  } finally {
    loading.value = false
  }
})

const openDeleteModal = (service: Service) => {
  deleteTargetId.value = service.id
  errorMessage.value = null
}

const closeDeleteModal = () => {
  if (deleting.value) return
  deleteTargetId.value = null
}

const deleteService = async () => {
  if (!serviceToDelete.value) return

  deleting.value = true
  errorMessage.value = null
  const serviceId = serviceToDelete.value.id
  const serviceTitle = serviceToDelete.value.titre

  try {
    await deleteServiceRequest(serviceId)
    services.value = services.value.filter((service) => service.id !== serviceId)
    successMessage.value = {
      title: 'Service supprime',
      message: `${serviceTitle} a ete supprime avec succes.`,
    }
    deleteTargetId.value = null
  } catch (err: any) {
    deleteTargetId.value = null
    errorMessage.value = {
      title: 'Suppression impossible',
      message: err?.data?.message || 'Erreur lors de la suppression du service',
    }
  } finally {
    deleting.value = false
  }
}
</script>
