<template>
  <div class="space-y-4 sm:space-y-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-gray-900 sm:text-3xl">Creer un partenaire</h1>
        <p class="mt-1 text-sm text-gray-500">Ajoutez un nouveau partenaire visible sur la page publique</p>
      </div>

      <NuxtLink to="/admin/partenaires"
        class="inline-flex w-full items-center justify-center rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-300 sm:w-auto">
        &larr; Retour
      </NuxtLink>
    </div>

    <AppAlert v-if="errorMessage" type="error" :title="errorMessage.title" :message="errorMessage.message"
      @close="errorMessage = null" />

    <form class="grid gap-6 xl:grid-cols-[1.3fr_0.8fr]" @submit.prevent="submit">
      <div class="space-y-6">
        <section class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div class="mb-6">
            <h2 class="text-lg font-black text-gray-900">Informations principales</h2>
            <p class="mt-1 text-sm text-gray-500">Le contenu saisi ici alimente la carte publique du partenaire.</p>
          </div>

          <div class="space-y-5">
            <div>
              <label class="mb-2 block text-sm font-semibold text-gray-900">Nom du partenaire *</label>
              <input v-model="form.nom" type="text" maxlength="160" placeholder="Ex: Cimenterie d'Abidjan"
                class="w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition-all"
                :class="errors.nom ? 'border-red-300 focus:border-red-500' : 'border-gray-300 focus:border-orange-500'">
              <p v-if="errors.nom" class="mt-1.5 text-sm text-red-600">{{ errors.nom }}</p>
            </div>

            <div class="grid gap-5 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-semibold text-gray-900">Type de collaboration</label>
                <input v-model="form.type_collaboration" type="text" maxlength="120"
                  placeholder="Ex: Fournisseur materiaux"
                  class="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition-all focus:border-orange-500">
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold text-gray-900">Localisation</label>
                <input v-model="form.localisation" type="text" maxlength="150" placeholder="Ex: Abidjan, Cote d'Ivoire"
                  class="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition-all focus:border-orange-500">
              </div>
            </div>

            <div>
              <label class="mb-2 block text-sm font-semibold text-gray-900">Description *</label>
              <textarea v-model="form.description" rows="8"
                placeholder="Decrivez la relation, le role du partenaire et ce qu'il apporte au projet."
                class="w-full resize-none rounded-xl border px-4 py-3 text-sm leading-relaxed text-gray-900 outline-none transition-all"
                :class="errors.description ? 'border-red-300 focus:border-red-500' : 'border-gray-300 focus:border-orange-500'" />
              <div class="mt-1 flex items-center justify-between">
                <p v-if="errors.description" class="text-sm text-red-600">{{ errors.description }}</p>
                <span class="ml-auto text-xs text-gray-400">{{ form.description.length }} caracteres</span>
              </div>
            </div>

            <div>
              <label class="mb-2 block text-sm font-semibold text-gray-900">Site web</label>
              <input v-model="form.site_web" type="url" maxlength="255" placeholder="https://www.partenaire.com"
                class="w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition-all"
                :class="errors.site_web ? 'border-red-300 focus:border-red-500' : 'border-gray-300 focus:border-orange-500'">
              <p v-if="errors.site_web" class="mt-1.5 text-sm text-red-600">{{ errors.site_web }}</p>
            </div>
          </div>
        </section>
      </div>

      <div class="space-y-6">
        <section class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div class="mb-4">
            <h2 class="text-lg font-black text-gray-900">Logo *</h2>
            <p class="mt-1 text-sm text-gray-500">Ajoutez un visuel pour une meilleure presence publique.</p>
          </div>

          <div class="space-y-4">
            <div v-if="logoPreview" class="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
              <img :src="logoPreview" alt="Apercu du logo" class="h-56 w-full object-cover">
              <button type="button"
                class="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-red-600 shadow-sm transition-colors hover:bg-white"
                @click="removeLogo">
                <X :size="16" />
              </button>
            </div>

            <label v-else
              class="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition-colors hover:border-orange-400 hover:bg-orange-50">
              <Upload class="text-gray-400" :size="26" />
              <div>
                <p class="font-semibold text-gray-700">Choisir un logo</p>
                <p class="mt-1 text-xs text-gray-400">JPG, PNG ou WEBP - 5 Mo max</p>
              </div>
              <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleLogo">
            </label>

            <button v-if="logoPreview" type="button"
              class="inline-flex items-center gap-2 text-sm font-medium text-orange-600 hover:underline"
              @click="triggerLogoChange">
              <RefreshCcw :size="14" />
              Choisir un autre logo
            </button>

            <input ref="logoInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden"
              @change="handleLogo">

            <p v-if="errors.logo" class="text-sm text-red-600">{{ errors.logo }}</p>
          </div>
        </section>

        <section class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div class="mb-4">
            <h2 class="text-lg font-black text-gray-900">Publication</h2>
            <p class="mt-1 text-sm text-gray-500">Controlez l'ordre et la visibilite sur la page partenaires.</p>
          </div>

          <div class="space-y-5">
            <div>
              <label class="mb-2 block text-sm font-semibold text-gray-900">Ordre d'affichage</label>
              <input v-model.number="form.ordre" type="number" min="0"
                class="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition-all focus:border-orange-500">
            </div>

            <label class="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
              <input v-model="form.mise_en_avant" type="checkbox"
                class="mt-1 h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500">
              <div>
                <p class="font-semibold text-gray-900">Mettre en avant</p>
                <p class="mt-1 text-sm text-gray-500">Le partenaire peut remonter dans les blocs hero / selection.</p>
              </div>
            </label>

            <label class="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
              <input v-model="form.actif" type="checkbox"
                class="mt-1 h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500">
              <div>
                <p class="font-semibold text-gray-900">Visible publiquement</p>
                <p class="mt-1 text-sm text-gray-500">Decoche pour preparer le partenaire sans l'afficher sur le site.
                </p>
              </div>
            </label>
          </div>
        </section>

        <section class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div class="flex flex-col gap-3 sm:flex-row">
            <button type="submit" :disabled="saving"
              class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60">
              <Loader2 v-if="saving" :size="18" class="animate-spin" />
              <Check v-else :size="18" />
              {{ saving ? 'Creation...' : 'Creer le partenaire' }}
            </button>

            <NuxtLink to="/admin/partenaires"
              class="inline-flex flex-1 items-center justify-center rounded-xl bg-gray-100 px-4 py-3 font-semibold text-gray-800 transition-colors hover:bg-gray-200">
              Annuler
            </NuxtLink>
          </div>
        </section>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { Check, Loader2, RefreshCcw, Upload, X } from 'lucide-vue-next'

definePageMeta({
  layout: 'admin',
  middleware: 'auth',
})

useAdminPage('Creer un partenaire')

type PageMessage = {
  title?: string
  message: string
}

const form = reactive({
  nom: '',
  description: '',
  logo: '',
  site_web: '',
  type_collaboration: '',
  localisation: '',
  ordre: 0,
  mise_en_avant: false,
  actif: true,
})

const errors = reactive({
  nom: '',
  description: '',
  logo: '',
  site_web: '',
})

const saving = ref(false)
const errorMessage = ref<PageMessage | null>(null)
const logoFile = ref<File | null>(null)
const logoPreview = ref<string | null>(null)
const logoInput = useTemplateRef<HTMLInputElement>('logoInput')

const { setFlashMessage } = useFeedbackMessage('partenaires-feedback')
const { createPartenaire: createPartenaireRequest, uploadMedia } = useApi()

const resetErrors = () => {
  errors.nom = ''
  errors.description = ''
  errors.logo = ''
  errors.site_web = ''
}

const triggerLogoChange = () => {
  logoInput.value?.click()
}

const isValidUrl = (value: string) => {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol)
  } catch {
    return false
  }
}

const handleLogo = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  const maxSize = 5 * 1024 * 1024

  if (!allowedTypes.includes(file.type)) {
    errors.logo = 'Formats acceptes : JPG, PNG ou WEBP'
    input.value = ''
    return
  }

  if (file.size > maxSize) {
    errors.logo = 'Le logo ne doit pas depasser 5 Mo'
    input.value = ''
    return
  }

  if (logoPreview.value) {
    URL.revokeObjectURL(logoPreview.value)
  }

  errors.logo = ''
  logoFile.value = file
  logoPreview.value = URL.createObjectURL(file)
  form.logo = 'uploaded'
  input.value = ''
}

const removeLogo = () => {
  if (logoPreview.value) {
    URL.revokeObjectURL(logoPreview.value)
  }

  logoPreview.value = null
  logoFile.value = null
  form.logo = '',
    errors.logo = ''
}

const validateForm = () => {
  resetErrors()

  if (!form.nom.trim()) {
    errors.nom = 'Le nom du partenaire est requis'
  } else if (form.nom.trim().length > 160) {
    errors.nom = 'Le nom du partenaire ne doit pas depasser 160 caracteres'
  }

  if (!form.description.trim()) {
    errors.description = 'La description du partenaire est requise'
  } else if (form.description.trim().length < 20) {
    errors.description = 'La description doit contenir au moins 20 caracteres'
  }


  if (form.site_web.trim() && !isValidUrl(form.site_web.trim())) {
    errors.site_web = 'Le site web doit etre une URL valide'
  }

  if (!logoFile.value && !form.logo.trim()) {
    errors.logo = 'Le logo du partenaire est requis'
  }

  return Object.values(errors).every(value => !value)
}

const buildPayload = (logo: string | null) => ({
  nom: form.nom.trim(),
  description: form.description.trim(),
  logo,
  site_web: form.site_web.trim() || null,
  type_collaboration: form.type_collaboration.trim() || null,
  localisation: form.localisation.trim() || null,
  ordre: Number(form.ordre) || 0,
  mise_en_avant: form.mise_en_avant,
  actif: form.actif,
})

const submit = async () => {
  if (!validateForm()) return

  saving.value = true
  errorMessage.value = null

  try {
    let logo = form.logo.trim() || null

    if (logoFile.value) {
      const uploaded = await uploadMedia(logoFile.value)
      logo = uploaded.url
    }

    await createPartenaireRequest(buildPayload(logo))

    setFlashMessage({
      type: 'success',
      title: 'Partenaire cree',
      message: `${form.nom} a ete cree avec succes.`,
    })

    await navigateTo('/admin/partenaires')
  } catch (err: any) {
    errorMessage.value = {
      title: 'Creation impossible',
      message: err?.data?.message || 'Erreur lors de la creation du partenaire',
    }
  } finally {
    saving.value = false
  }
}

onBeforeUnmount(() => {
  if (logoPreview.value) {
    URL.revokeObjectURL(logoPreview.value)
  }
})
</script>
