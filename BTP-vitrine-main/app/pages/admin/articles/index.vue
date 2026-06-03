<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- En-tête responsif -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
      <div class="min-w-0">
        <h1 class="text-2xl sm:text-3xl font-black text-gray-900 truncate">Articles</h1>
        <p class="mt-1 text-xs sm:text-sm text-gray-500">Gérez tous vos articles dans cette section</p>
      </div>
      <NuxtLink
        to="/admin/articles/create"
        class="flex items-center justify-center sm:justify-start gap-2 rounded-lg bg-orange-500 px-3 sm:px-4 py-2.5 sm:py-3 font-semibold text-white text-sm transition-colors hover:bg-orange-600 shrink-0"
      >
        <Plus :size="16" />
        <span>Ajouter</span>
      </NuxtLink>
    </div>

    <!-- Alertes -->
    <AppAlert v-if="successMessage" type="success" :title="successMessage.title" :message="successMessage.message"
      @close="successMessage = null" />
    <AppAlert v-if="errorMessage" type="error" :title="errorMessage.title" :message="errorMessage.message"
      @close="errorMessage = null" />

    <!-- Barre de recherche et filtre -->
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="flex-1 rounded-lg border border-gray-200 bg-white px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-3">
        <Search class="text-gray-400 shrink-0" :size="16" />
        <input
          v-model="search"
          type="text"
          placeholder="Rechercher..."
          class="flex-1 outline-none text-gray-900 placeholder-gray-400 bg-transparent text-sm"
        />
      </div>
      
      <select
        v-model="filterCategorie"
        class="rounded-lg border border-gray-200 bg-white px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-gray-700 outline-none focus:border-orange-500 transition-colors"
      >
        <option :value="null">Toutes les catégories</option>
        <option v-for="categorie in categories" :key="categorie.id" :value="categorie.id">
          {{ categorie.nom }}
        </option>
      </select>
    </div>

    <!-- Grille articles -->
    <div v-if="filteredArticles.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      <div
        v-for="article in filteredArticles"
        :key="article.id"
        class="group rounded-lg sm:rounded-xl border border-gray-200 bg-white overflow-hidden transition-all hover:shadow-md"
      >
        <!-- Image -->
        <div class="relative aspect-video bg-gray-100 overflow-hidden">
          <NuxtImg
            v-if="article.image"
            :src="article.image"
            :alt="article.titre"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
            <FileText :size="32" />
          </div>

          <!-- Actions -->
          <div class="absolute top-2 right-2 sm:top-3 sm:right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <NuxtLink
              :to="`/admin/articles/${article.id}`"
              class="inline-flex items-center gap-1 sm:gap-2 rounded-lg bg-white px-2 sm:px-3 py-1.5 text-xs sm:text-sm text-blue-700 shadow transition-colors hover:bg-blue-50"
            >
              <Edit2 :size="14" />
              <span class="hidden sm:inline">Éditer</span>
            </NuxtLink>
            <button
              class="inline-flex items-center gap-1 sm:gap-2 rounded-lg bg-white px-2 sm:px-3 py-1.5 text-xs sm:text-sm text-red-700 shadow transition-colors hover:bg-red-50"
              @click="openDeleteModal(article)"
            >
              <Trash2 :size="14" />
              <span class="hidden sm:inline">Supprimer</span>
            </button>
          </div>

          <!-- Badge catégorie -->
          <span
            v-if="article.categorie"
            class="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 inline-flex items-center rounded-full bg-gray-900/80 backdrop-blur-sm px-2 py-1 text-xs font-medium text-white"
          >
            {{ article.categorie.nom }}
          </span>
        </div>

        <!-- Infos -->
        <div class="p-4 sm:p-5">
          <div class="flex items-start justify-between gap-2 sm:gap-3">
            <div class="flex-1 min-w-0">
              <h3 class="font-black text-gray-900 line-clamp-1 text-sm sm:text-base">
                {{ article.titre }}
              </h3>
              <p class="mt-1 text-xs sm:text-sm text-gray-500 line-clamp-2">
                {{ article.extrait || article.contenu?.substring(0, 100) }}
              </p>
            </div>

            <!-- Toggle statut -->
            <button
              @click="togglePublished(article)"
              :class="[
                'inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-colors',
                article.publie
                  ? 'bg-green-100 text-green-800 hover:bg-green-200'
                  : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
              ]"
            >
              <span class="h-1.5 w-1.5 rounded-full" :class="article.publie ? 'bg-green-600' : 'bg-amber-600'" />
              <span class="hidden sm:inline">{{ article.publie ? "Publié" : "Brouillon" }}</span>
            </button>
          </div>

          <!-- Métadonnées -->
          <div class="flex items-center gap-2 sm:gap-4 mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100 text-xs text-gray-400 flex-wrap">
            <span class="flex items-center gap-1">
              <Calendar :size="12" /> {{ formatDate(article.created_at) }}
            </span>
            <span v-if="article.vues" class="flex items-center gap-1">
              <Eye :size="12" /> {{ article.vues }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="py-12 sm:py-16 text-center">
      <FileText class="mx-auto mb-4 text-gray-300" :size="40" />
      <p class="font-medium text-gray-600 text-sm">
        {{ search ? 'Aucun article trouvé' : 'Aucun article pour le moment' }}
      </p>
      <p class="mt-1 text-xs text-gray-400">
        {{ search ? 'Essayez une autre recherche' : 'Commencez par en créer un avec le bouton ci-dessus' }}
      </p>
    </div>

    <!-- Modal de suppression -->
    <AppModal 
      :open="Boolean(articleToDelete)" 
      title="Supprimer cet article ?"
      :description="articleToDelete ? `L'article ${articleToDelete.titre} sera supprimé définitivement.` : ''"
      confirm-label="Oui, supprimer" 
      cancel-label="Annuler" 
      confirm-variant="danger" 
      :busy="isDeleting"
      @close="closeDeleteModal" 
      @confirm="deleteArticle"
    >
      <p class="text-sm leading-relaxed text-slate-600">
        Cette action est irréversible.
      </p>
    </AppModal>
  </div>
</template>

<script setup lang="ts">
import { Edit2, FileText, Plus, Trash2, Search, Calendar, Eye } from 'lucide-vue-next'
import type { Article, Categorie } from '~/types'

definePageMeta({
  layout: 'admin',
  middleware: 'auth',
})

useAdminPage('Gestion des articles')

type PageMessage = {
  title?: string
  message: string
}

const articles = ref<Article[]>([])
const categories = ref<Categorie[]>([])
const loading = ref(true)
const isDeleting = ref(false)
const errorMessage = ref<PageMessage | null>(null)
const successMessage = ref<PageMessage | null>(null)
const deleteTargetId = ref<number | null>(null)
const search = ref('')
const filterCategorie = ref<number | null>(null)

const { consumeFlashMessage } = useFeedbackMessage('articles-feedback')
const {
  fetchArticles,
  fetchCategories,
  deleteArticle: deleteRequest,
  updateArticle,
} = useApi()

const articleToDelete = computed(() =>
  articles.value.find((article) => article.id === deleteTargetId.value) ?? null,
)

const filteredArticles = computed(() =>
  articles.value.filter((article) => {
    const matchSearch = article.titre.toLowerCase().includes(search.value.toLowerCase()) ||
      article.extrait?.toLowerCase().includes(search.value.toLowerCase()) ||
      article.contenu?.toLowerCase().includes(search.value.toLowerCase())
    
    const matchCategorie = filterCategorie.value === null || article.categorie?.id === filterCategorie.value
    
    return matchSearch && matchCategorie
  })
)

const formatDate = (dateString: string) => {
  if (!dateString) return "—"
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

// Charger les catégories
const loadCategories = async () => {
  try {
    const response = await fetchCategories()
    categories.value = response.data || []
  } catch (err) {
    console.error('Erreur chargement catégories:', err)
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

  await Promise.all([loadArticles(), loadCategories()])
})

const loadArticles = async () => {
  loading.value = true
  try {
    const response = await fetchArticles()
    articles.value = response.data || []
  } catch (err: any) {
    errorMessage.value = {
      title: 'Chargement impossible',
      message: err?.data?.message || 'Erreur lors du chargement des articles',
    }
    console.error('Erreur:', err)
  } finally {
    loading.value = false
  }
}

const openDeleteModal = (article: Article) => {
  deleteTargetId.value = article.id
  errorMessage.value = null
}

const closeDeleteModal = () => {
  if (isDeleting.value) return
  deleteTargetId.value = null
}

const deleteArticle = async () => {
  if (!articleToDelete.value) return

  isDeleting.value = true
  errorMessage.value = null
  const articleId = articleToDelete.value.id
  const articleTitle = articleToDelete.value.titre

  try {
    await deleteRequest(articleId)
    articles.value = articles.value.filter((article) => article.id !== articleId)
    successMessage.value = {
      title: 'Article supprimé',
      message: `${articleTitle} a été supprimé avec succès.`,
    }
    deleteTargetId.value = null
  } catch (err: any) {
    deleteTargetId.value = null
    errorMessage.value = {
      title: 'Suppression impossible',
      message: err?.data?.message || 'Erreur lors de la suppression de l\'article',
    }
  } finally {
    isDeleting.value = false
  }
}

const togglePublished = async (article: Article) => {
  try {
    await updateArticle(article.id, { publie: !article.publie })
    const index = articles.value.findIndex((a) => a.id === article.id)
    if (index !== -1) {
      articles.value[index].publie = !articles.value[index].publie
      successMessage.value = {
        title: articles.value[index].publie ? 'Article publié' : 'Article non publié',
        message: `${article.titre} a été ${articles.value[index].publie ? 'publié' : 'dépublié'} avec succès.`,
      }
    }
  } catch (err: any) {
    errorMessage.value = {
      title: 'Erreur',
      message: err?.data?.message || 'Erreur lors de la mise à jour du statut',
    }
  }
}
</script>
