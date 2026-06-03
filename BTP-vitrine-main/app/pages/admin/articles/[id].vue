<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- En-tête -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-gray-900 sm:text-3xl">Éditer l'article</h1>
        <p class="mt-1 text-sm text-gray-500">Mettez à jour les informations de l'article</p>
      </div>
      <NuxtLink to="/admin/articles" 
        class="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto">
        <ArrowLeft :size="18" />
        Retour
      </NuxtLink>
    </div>

    <!-- Alertes -->
    <AppAlert v-if="successMessage" type="success" :title="successMessage.title" :message="successMessage.message"
      @close="successMessage = null" />

    <AppAlert v-if="errorMessage" type="error" :title="errorMessage.title" :message="errorMessage.message"
      @close="errorMessage = null" />

    <!-- Chargement -->
    <div v-if="loading" class="py-10 text-center">
      <Loader2 class="mx-auto mb-2 animate-spin text-gray-400" />
      <p class="text-gray-500">Chargement de l'article...</p>
    </div>

    <!-- Formulaire -->
    <div v-else-if="article" class="space-y-6">
      <div class="grid gap-4 lg:grid-cols-3 lg:gap-6">
        <!-- Contenu principal -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Titre -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <label class="block text-sm font-semibold text-gray-700 mb-2">Titre *</label>
            <input
              v-model="article.titre"
              type="text"
              placeholder="Titre de l'article"
              class="w-full px-4 py-3 border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 rounded-lg outline-none text-gray-900 text-lg font-semibold placeholder-gray-300 transition-all"
            />
            <p v-if="errors.titre" class="mt-1 text-sm text-red-600">{{ errors.titre }}</p>
          </div>

          <!-- Slug -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <label class="block text-sm font-semibold text-gray-700 mb-2">Slug URL *</label>
            <div class="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div class="flex-1 flex items-center gap-2 px-4 py-3 border border-gray-200 focus-within:border-orange-500 rounded-lg transition-all">
                <span class="text-gray-400 text-sm">/actualites/</span>
                <input
                  v-model="article.slug"
                  type="text"
                  placeholder="slug-de-l-article"
                  class="flex-1 outline-none text-gray-900 text-sm bg-transparent"
                />
              </div>
              <button
                type="button"
                @click="generateSlug"
                :disabled="!article.titre?.trim()"
                class="flex items-center gap-2 px-4 py-3 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 text-gray-700 font-medium text-sm transition-all"
              >
                <RotateCcw :size="16" />
                Générer
              </button>
            </div>
            <p v-if="errors.slug" class="mt-1 text-sm text-red-600">{{ errors.slug }}</p>
          </div>

          <!-- Extrait -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <label class="block text-sm font-semibold text-gray-700 mb-2">Extrait</label>
            <textarea
              v-model="article.extrait"
              rows="3"
              maxlength="300"
              placeholder="Résumé court affiché dans les cartes..."
              class="w-full px-4 py-3 border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 rounded-lg outline-none text-gray-900 placeholder-gray-300 resize-none transition-all text-sm"
            />
            <p class="text-xs text-gray-400 text-right mt-1">
              {{ (article.extrait || '').length }}/300
            </p>
          </div>

          <!-- Contenu -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <label class="block text-sm font-semibold text-gray-700 mb-2">Contenu *</label>
            <textarea
              v-model="article.contenu"
              rows="16"
              placeholder="Contenu de l'article..."
              class="w-full px-4 py-3 border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 rounded-lg outline-none text-gray-900 placeholder-gray-300 resize-none transition-all font-mono text-sm leading-relaxed"
            />
            <p v-if="errors.contenu" class="mt-1 text-sm text-red-600">{{ errors.contenu }}</p>
          </div>
        </div>

        <!-- Sidebar options -->
        <div class="space-y-6">
          <!-- Image -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <div class="flex items-center justify-between mb-3">
              <label class="block text-sm font-semibold text-gray-700">Image principale</label>
              <button
                v-if="article.image"
                type="button"
                @click="removeImage"
                class="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-all"
              >
                <X :size="14" />
                Supprimer
              </button>
            </div>

            <!-- Preview avec overlay -->
            <div v-if="article.image" class="relative group mb-3">
              <div class="aspect-video rounded-lg overflow-hidden bg-gray-100">
                <NuxtImg :src="article.image" :alt="article.titre" class="w-full h-full object-cover" />
              </div>
              <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-lg transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                <span class="text-white text-sm font-medium">Cliquer pour changer</span>
              </div>
            </div>

            <!-- URL manuelle -->
            <input
              v-model="article.image"
              type="text"
              placeholder="URL de l'image..."
              class="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none text-sm text-gray-900 placeholder-gray-300 focus:border-orange-500 transition-all"
            />
          </div>

          <!-- Catégorie -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <label class="block text-sm font-semibold text-gray-700 mb-3">Catégorie</label>
            <select
              v-model.number="article.categorie_id"
              class="w-full px-4 py-3 border border-gray-200 focus:border-orange-500 rounded-lg outline-none text-gray-900 text-sm bg-white transition-all"
            >
              <option :value="null">— Aucune —</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                {{ cat.nom }}
              </option>
            </select>
          </div>

          <!-- Statut publication -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <label class="flex items-center gap-3 cursor-pointer">
              <input
                v-model="article.publie"
                type="checkbox"
                class="w-5 h-5 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
              />
              <span class="text-sm font-semibold text-gray-700">Publié</span>
            </label>
          </div>

          <!-- Date publication -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <label class="block text-sm font-semibold text-gray-700 mb-3">Date de publication</label>
            <input
              v-model="article.publie_le"
              type="datetime-local"
              class="w-full px-4 py-3 border border-gray-200 focus:border-orange-500 rounded-lg outline-none text-gray-900 text-sm transition-all"
            />
          </div>

          <!-- Actions -->
          <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
            <button
              @click="saveArticle"
              :disabled="saving"
              class="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold px-4 py-3 rounded-lg transition-all"
            >
              <Save v-if="!saving" :size="18" />
              <Loader2 v-else :size="18" class="animate-spin" />
              {{ saving ? 'Sauvegarde...' : 'Sauvegarder' }}
            </button>
            <button
              @click="openDeleteModal"
              :disabled="saving"
              class="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 disabled:bg-red-50 text-red-700 font-semibold px-4 py-3 rounded-lg transition-all"
            >
              <Trash2 :size="18" />
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Article non trouvé -->
    <div v-else class="py-16 text-center">
      <FileText class="mx-auto mb-4 text-gray-300" :size="48" />
      <p class="font-medium text-gray-600">Article non trouvé</p>
    </div>

    <!-- Modal de suppression -->
    <AppModal :open="Boolean(showDeleteModal)" title="Supprimer cet article ?"
      :description="article ? `L'article ${article.titre} sera supprimé définitivement.` : ''"
      confirm-label="Oui, supprimer" cancel-label="Annuler" confirm-variant="danger" :busy="deleting"
      @close="showDeleteModal = false" @confirm="deleteArticle">
      <p class="text-sm leading-relaxed text-slate-600">
        Cette action est irréversible.
      </p>
    </AppModal>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Loader2, Save, Trash2, FileText, RotateCcw, X } from 'lucide-vue-next'

definePageMeta({
  layout: 'admin',
  middleware: 'auth'
})

useAdminPage('Éditer l\'article')

const route = useRoute()
const { slugify } = useSlug()

type PageMessage = {
  title?: string
  message: string
}

const id = route.params.id as string
const article = ref<any>(null)
const categories = ref<any[]>([])
const loading = ref(true)
const saving = ref(false)
const deleting = ref(false)
const showDeleteModal = ref(false)
const errorMessage = ref<PageMessage | null>(null)
const successMessage = ref<PageMessage | null>(null)

const errors = reactive({
  titre: '',
  slug: '',
  contenu: '',
})

const {
  getArticleById,
  fetchCategories,
  updateArticle,
  deleteArticle: deleteArticleRequest,
} = useApi()

onMounted(async () => {
  try {
    const [articleData, categoriesData] = await Promise.all([
      getArticleById(id),
      fetchCategories()
    ])
    article.value = articleData
    categories.value = categoriesData.data || []
  } catch (error: any) {
    errorMessage.value = {
      title: 'Erreur',
      message: error?.data?.message || 'Erreur lors du chargement de l\'article',
    }
    console.error('Erreur:', error)
  } finally {
    loading.value = false
  }
})

const generateSlug = () => {
  if (article.value && article.value.titre?.trim()) {
    article.value.slug = slugify(article.value.titre);
  }
};

const removeImage = () => {
  if (article.value) {
    article.value.image = '';
  }
};

const validateForm = (): boolean => {
  errors.titre = ''
  errors.slug = ''
  errors.contenu = ''

  if (!article.value.titre?.trim()) {
    errors.titre = 'Le titre est requis'
  } else if (article.value.titre.length < 3) {
    errors.titre = 'Le titre doit contenir au moins 3 caractères'
  }

  if (!article.value.slug?.trim()) {
    errors.slug = 'Le slug est requis'
  } else if (article.value.slug.length < 3) {
    errors.slug = 'Le slug doit contenir au moins 3 caractères'
  }

  if (!article.value.contenu?.trim()) {
    errors.contenu = 'Le contenu est requis'
  } else if (article.value.contenu.length < 10) {
    errors.contenu = 'Le contenu doit contenir au moins 10 caractères'
  }

  return Object.values(errors).every(e => !e)
}

const saveArticle = async () => {
  if (!article.value || !validateForm()) return

  saving.value = true
  errorMessage.value = null

  try {
    await updateArticle(id, {
      titre: article.value.titre.trim(),
      slug: article.value.slug.trim(),
      extrait: article.value.extrait?.trim(),
      contenu: article.value.contenu.trim(),
      image: article.value.image?.trim(),
      categorie_id: article.value.categorie_id,
      publie: article.value.publie,
      publie_le: article.value.publie_le,
    })
    successMessage.value = {
      title: 'Article mis à jour',
      message: `${article.value.titre} a été mise à jour avec succès.`,
    }
    setTimeout(() => {
      navigateTo('/admin/articles')
    }, 1500)
  } catch (error: any) {
    errorMessage.value = {
      title: 'Erreur',
      message: error?.data?.message || 'Erreur lors de la sauvegarde de l\'article',
    }
    console.error('Erreur:', error)
  } finally {
    saving.value = false
  }
}

const openDeleteModal = () => {
  errorMessage.value = null
  showDeleteModal.value = true
}

const deleteArticle = async () => {
  if (!article.value) return

  deleting.value = true
  errorMessage.value = null
  const articleTitle = article.value.titre

  try {
    await deleteArticleRequest(id)
    successMessage.value = {
      title: 'Article supprimé',
      message: `${articleTitle} a été supprimé avec succès.`,
    }
    setTimeout(() => {
      navigateTo('/admin/articles')
    }, 1500)
  } catch (error: any) {
    showDeleteModal.value = false
    errorMessage.value = {
      title: 'Erreur',
      message: error?.data?.message || 'Erreur lors de la suppression de l\'article',
    }
    console.error('Erreur:', error)
  } finally {
    deleting.value = false
  }
}
</script>
