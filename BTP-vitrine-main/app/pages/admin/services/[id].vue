<template>
  <div class="space-y-4 sm:space-y-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-gray-900 sm:text-3xl">Editer le service</h1>
        <p class="mt-1 text-sm text-gray-500">Modifiez les informations de ce service</p>
      </div>
      <NuxtLink to="/admin/services" class="inline-flex w-full items-center justify-center rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-300 sm:w-auto">
        &larr; Retour
      </NuxtLink>
    </div>

    <AppAlert v-if="errorMessage" type="error" :title="errorMessage.title" :message="errorMessage.message"
      @close="errorMessage = null" />

    <div v-if="loading" class="py-10 text-center">
      <Loader2 class="mx-auto mb-2 animate-spin text-gray-400" />
      <p class="text-gray-500">Chargement du service...</p>
    </div>

    <div v-else-if="service" class="w-full max-w-2xl rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
      <form class="space-y-5 sm:space-y-6" @submit.prevent="saveService">
        <div>
          <label class="mb-2 block text-sm font-semibold text-gray-900">
            Titre du service *
          </label>
          <input v-model="service.titre" type="text" placeholder="ex: Terrassement" maxlength="200"
            class="w-full rounded-lg border px-4 py-3 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500"
            :class="errors.titre ? 'border-red-300' : 'border-gray-300'">
          <p v-if="errors.titre" class="mt-1.5 text-sm text-red-600">{{ errors.titre }}</p>
          <p class="mt-1 text-xs text-gray-500">{{ service.titre.length }}/200 caracteres</p>
        </div>

        <div>
          <label class="mb-2 block text-sm font-semibold text-gray-900">
            Description *
          </label>
          <textarea v-model="service.description" rows="6" placeholder="Decrivez ce service en detail..."
            class="w-full resize-none rounded-lg border px-4 py-3 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500"
            :class="errors.description ? 'border-red-300' : 'border-gray-300'" />
          <p v-if="errors.description" class="mt-1.5 text-sm text-red-600">{{ errors.description }}</p>
          <p class="mt-1 text-xs text-gray-500">{{ service.description.length }} caracteres</p>
        </div>

        <div>
          <label class="mb-2 block text-sm font-semibold text-gray-900">
            Icone (optionnel)
          </label>

          <input v-model="iconSearch" type="text" placeholder="Rechercher une icone... (ex: marteau, electricite)"
            class="mb-3 w-full rounded-lg border border-gray-300 px-4 py-3 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500">

          <div class="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-5">
            <button type="button"
              class="flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-2 transition-all" :class="service.icone === ''
                ? 'border-orange-500 bg-orange-50 text-orange-500'
                : 'border-gray-200 text-gray-400 hover:border-orange-300 hover:bg-orange-50'"
              @click="service.icone = ''">
              <Ban :size="20" />
              <span class="text-center text-xs leading-tight">Aucune</span>
            </button>

            <button v-for="icon in filteredIcons" :key="icon.name" type="button"
              class="flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-2 transition-all" :class="service.icone === icon.name
                ? 'border-orange-500 bg-orange-50 text-orange-500'
                : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50'"
              @click="service.icone = service.icone === icon.name ? '' : icon.name">
              <component :is="icon.component" :size="20" />
              <span class="text-center text-xs leading-tight">{{ icon.label }}</span>
            </button>
          </div>

          <p v-if="filteredIcons.length === 0" class="py-4 text-center text-sm text-gray-400">
            Aucune icone trouvee pour "{{ iconSearch }}"
          </p>

          <div v-if="service.icone"
            class="mt-3 flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2">
            <component :is="selectedIconComponent" :size="16" class="text-orange-500" />
            <span class="text-sm font-medium text-orange-700">{{ service.icone }}</span>
            <button type="button" class="ml-auto cursor-pointer text-orange-400 hover:text-orange-600"
              @click="service.icone = ''">
              <X :size="14" />
            </button>
          </div>
        </div>

        <div>
          <label class="mb-2 block text-sm font-semibold text-gray-900">
            Ordre d'affichage
          </label>
          <input v-model.number="service.ordre" type="number" min="0" placeholder="0"
            class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500">
          <p class="mt-1 text-xs text-gray-500">Les services s'affichent du plus bas au plus haut numero</p>
        </div>

        <div class="flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row">
          <button type="submit" :disabled="saving || deleting"
            class="flex flex-1 items-center cursor-pointer justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-orange-600">
            <Loader2 v-if="saving" :size="18" class="animate-spin" />
            <Check v-else :size="18" />
            {{ saving ? 'Sauvegarde...' : 'Sauvegarder' }}
          </button>
          <button type="button" :disabled="saving || deleting"
            class="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-3 font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-red-600"
            @click="openDeleteModal">
            <Trash2 v-if="!deleting" :size="18" />
            {{ deleting ? 'Suppression...' : 'Supprimer' }}
          </button>
        </div>
      </form>
    </div>

    <div v-else class="py-10 text-center">
      <AlertCircle class="mx-auto mb-4 text-red-400" :size="48" />
      <p class="font-medium text-red-600">Service non trouve</p>
    </div>

    <AppModal :open="isDeleteModalOpen" title="Supprimer ce service ?"
      :description="service ? `Le service ${service.titre} sera supprime definitivement.` : ''"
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
  AlertCircle,
  Ban,
  Building,
  Building2,
  Cable,
  Check,
  ClipboardList,
  Cpu,
  Droplets,
  Flame,
  Hammer,
  HardHat,
  Home,
  Layers,
  Loader2,
  Mountain,
  Package,
  PaintRoller,
  Plug,
  Ruler,
  Shield,
  Shovel,
  Trash2,
  TreePine,
  Truck,
  Warehouse,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-vue-next'
import type { Service } from '~/types'

definePageMeta({
  layout: 'admin',
  middleware: 'auth',
})

const route = useRoute()
const id = route.params.id

useAdminPage('Editer un service')

type PageMessage = {
  title?: string
  message: string
}

const service = ref<Service | null>(null)
const loading = ref(true)
const saving = ref(false)
const deleting = ref(false)
const isDeleteModalOpen = ref(false)
const errorMessage = ref<PageMessage | null>(null)
const iconSearch = ref('')

const errors = reactive({
  titre: '',
  description: '',
})

const allIcons = [
  {name: 'Package', label: 'Materiaux', component: Package},
  { name: 'HardHat', label: 'Casque', component: HardHat },
  { name: 'Hammer', label: 'Marteau', component: Hammer },
  { name: 'Wrench', label: 'Cle', component: Wrench },
  { name: 'Zap', label: 'Electricite', component: Zap },
  { name: 'Shovel', label: 'Terrassement', component: Shovel },
  { name: 'Ruler', label: 'Regle', component: Ruler },
  { name: 'Building2', label: 'Batiment', component: Building2 },
  { name: 'Building', label: 'Immeuble', component: Building },
  { name: 'Warehouse', label: 'Entrepot', component: Warehouse },
  { name: 'Home', label: 'Maison', component: Home },
  { name: 'Flame', label: 'Plomberie', component: Flame },
  { name: 'Droplets', label: 'Assainissement', component: Droplets },
  { name: 'Wind', label: 'Ventilation', component: Wind },
  { name: 'Plug', label: 'Electromenager', component: Plug },
  { name: 'Cable', label: 'Cablage', component: Cable },
  { name: 'Cpu', label: 'Domotique', component: Cpu },
  { name: 'Mountain', label: 'Terrassement', component: Mountain },
  { name: 'TreePine', label: 'Espaces verts', component: TreePine },
  { name: 'Layers', label: 'Carrelage', component: Layers },
  { name: 'PaintRoller', label: 'Peinture', component: PaintRoller },
  { name: 'Truck', label: 'Transport', component: Truck },
  { name: 'Shield', label: 'Securite', component: Shield },
  { name: 'ClipboardList', label: 'Devis', component: ClipboardList },
]

const filteredIcons = computed(() => {
  const query = iconSearch.value.toLowerCase().trim()
  if (!query) return allIcons

  return allIcons.filter((icon) =>
    icon.label.toLowerCase().includes(query) || icon.name.toLowerCase().includes(query),
  )
})

const selectedIconComponent = computed(() =>
  allIcons.find((icon) => icon.name === service.value?.icone)?.component ?? null,
)

const { setFlashMessage } = useFeedbackMessage('services-feedback')
const {
  getService: getServiceRequest,
  updateService: updateServiceRequest,
  deleteService: deleteServiceRequest,
} = useApi()

onMounted(async () => {
  try {
    const data = await getServiceRequest(id)
    service.value = data
  } catch (err: any) {
    errorMessage.value = {
      title: 'Chargement impossible',
      message: err?.data?.message || 'Erreur lors du chargement du service',
    }
    console.error('Erreur:', err)
  } finally {
    loading.value = false
  }
})

const validateForm = () => {
  errors.titre = ''
  errors.description = ''

  if (!service.value?.titre.trim()) {
    errors.titre = 'Le titre est requis'
    return false
  }

  if (service.value.titre.length > 200) {
    errors.titre = 'Le titre ne peut pas depasser 200 caracteres'
    return false
  }

  if (!service.value.description.trim()) {
    errors.description = 'La description est requise'
    return false
  }

  return true
}

const saveService = async () => {
  if (!service.value || !validateForm()) return

  saving.value = true
  errorMessage.value = null

  try {
    const payload = {
      titre: service.value.titre,
      description: service.value.description,
      icone: service.value.icone,
      ordre: service.value.ordre,
    }

    await updateServiceRequest(id, payload)

    setFlashMessage({
      type: 'success',
      title: 'Service mis a jour',
      message: `${service.value.titre} a ete mis a jour avec succes.`,
    })

    await navigateTo('/admin/services')
  } catch (err: any) {
    errorMessage.value = {
      title: 'Sauvegarde impossible',
      message: err?.data?.message || 'Erreur lors de la sauvegarde du service',
    }
    console.error('Erreur:', err)
  } finally {
    saving.value = false
  }
}

const openDeleteModal = () => {
  errorMessage.value = null
  isDeleteModalOpen.value = true
}

const closeDeleteModal = () => {
  if (deleting.value) return
  isDeleteModalOpen.value = false
}

const deleteService = async () => {
  if (!service.value) return

  deleting.value = true
  errorMessage.value = null
  const serviceTitle = service.value.titre

  try {
    await deleteServiceRequest(id)

    setFlashMessage({
      type: 'success',
      title: 'Service supprime',
      message: `${serviceTitle} a ete supprime avec succes.`,
    })

    isDeleteModalOpen.value = false
    await navigateTo('/admin/services')
  } catch (err: any) {
    isDeleteModalOpen.value = false
    errorMessage.value = {
      title: 'Suppression impossible',
      message: err?.data?.message || 'Erreur lors de la suppression du service',
    }
  } finally {
    deleting.value = false
  }
}
</script>
