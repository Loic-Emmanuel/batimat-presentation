<script setup lang="ts">
import { AlertCircle, Save, Send, Upload, RotateCcw, X, Eye, Clock, Tag, Image as ImageIcon } from 'lucide-vue-next'

definePageMeta({ layout: "admin" });
useAdminPage('Créer un article')

const { autoSlug } = useSlug();
const { getCategories, createArticle, uploadMedia } = useApi();
const { data: categories } = await getCategories();

// États
const loading = ref(false);
const savingDraft = ref(false);
const publishing = ref(false);
const showPreview = ref(false);
const previewContent = ref('');
const errorMessage = ref<{ title: string; message: string } | null>(null);
const successMessage = ref<{ title: string; message: string } | null>(null);

const errors = reactive<Record<string, string>>({
  titre: '',
  slug: '',
  contenu: '',
  image: '',
});

const form = reactive({
  titre: "",
  slug: "",
  extrait: "",
  contenu: "",
  image: "",
  categorie_id: null as number | null,
  publie: false,
  publie_le: "",
});

// Slug automatique
const slugAuto = autoSlug(toRef(form, "titre"));
watch(slugAuto, (val) => {
  if (!form.slug) form.slug = val;
});

// Image - Utiliser ref séparées pour éviter les conflits
const mainImageFile = ref<File | null>(null);
const mainImagePreview = ref<string | null>(null);
const isImageUploading = ref(false);

// Vérifier les messages flash au montage
const { consumeFlashMessage } = useFeedbackMessage('articles-feedback');

onMounted(() => {
  const flashMessage = consumeFlashMessage();
  if (flashMessage) {
    successMessage.value = {
      title: flashMessage.title,
      message: flashMessage.message,
    };
  }
  loadDraft();
  autoSaveInterval = setInterval(autoSave, 30000);
  
  watch([() => form.titre, () => form.contenu, () => form.extrait], () => {
    autoSave();
  }, { deep: true });
  
  // Raccourcis clavier
  const handleKeydown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      submit(false);
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
      e.preventDefault();
      submit(true);
    }
  };
  
  window.addEventListener('keydown', handleKeydown);
  return () => {
    if (autoSaveInterval) clearInterval(autoSaveInterval);
    if (slugTimeout) clearTimeout(slugTimeout);
    window.removeEventListener('keydown', handleKeydown);
  };
});

// Validation en temps réel
const titreValidation = computed(() => {
  if (!form.titre.trim()) return { isValid: false, message: 'Le titre est requis' };
  if (form.titre.length < 3) return { isValid: false, message: 'Minimum 3 caractères' };
  return { isValid: true, message: '' };
});

const contenuValidation = computed(() => {
  if (!form.contenu.trim()) return { isValid: false, message: 'Le contenu est requis' };
  if (form.contenu.length < 10) return { isValid: false, message: 'Minimum 10 caractères' };
  return { isValid: true, message: '' };
});

// Slug automatique avec debounce
let slugTimeout: NodeJS.Timeout;
const generateSlugDelayed = () => {
  clearTimeout(slugTimeout);
  slugTimeout = setTimeout(() => {
    if (form.titre.trim() && !form.slug) {
      form.slug = autoSlug(toRef(form, "titre")).value;
    }
  }, 500);
};

watch(() => form.titre, () => {
  if (!form.slug || autoSlug(toRef(form, "titre")).value === form.slug) {
    generateSlugDelayed();
  }
});

const generateSlug = () => {
  if (form.titre.trim()) {
    form.slug = autoSlug(toRef(form, "titre")).value;
  }
};

// Gestion image - Version améliorée
const handleImage = async (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  
  if (!file) return;
  
  // Validation
  const maxSize = 5 * 1024 * 1024;
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  
  if (!allowedTypes.includes(file.type)) {
    errors.image = 'Format non supporté. Utilisez JPG, PNG ou WEBP';
    input.value = ''; // Reset input
    return;
  }
  
  if (file.size > maxSize) {
    errors.image = 'L\'image ne doit pas dépasser 5MB';
    input.value = ''; // Reset input
    return;
  }
  
  // Nettoyer l'ancienne preview
  if (mainImagePreview.value) {
    URL.revokeObjectURL(mainImagePreview.value);
  }
  
  // Créer nouvelle preview
  mainImageFile.value = file;
  mainImagePreview.value = URL.createObjectURL(file);
  form.image = ''; // Reset l'URL existante
  
  // Effacer l'erreur
  errors.image = '';
  
  // Reset input pour permettre de re-sélectionner le même fichier
  input.value = '';
};

const removeImage = () => {
  // Nettoyer preview
  if (mainImagePreview.value) {
    URL.revokeObjectURL(mainImagePreview.value);
  }
  
  // Reset tous les états image
  mainImageFile.value = null;
  mainImagePreview.value = null;
  form.image = '';
  errors.image = '';
  
  // Reset l'input file si nécessaire
  const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
  if (fileInput) fileInput.value = '';
};

// Validation complète
const validateForm = (): boolean => {
  errors.titre = '';
  errors.slug = '';
  errors.contenu = '';
  errors.image = '';
  
  if (!form.titre.trim()) {
    errors.titre = 'Le titre est requis';
  } else if (form.titre.length < 3) {
    errors.titre = 'Le titre doit contenir au moins 3 caractères';
  }

  if (!form.slug.trim()) {
    errors.slug = 'Le slug est requis';
  } else if (form.slug.length < 3) {
    errors.slug = 'Le slug doit contenir au moins 3 caractères';
  } else if (!/^[a-z0-9-]+$/.test(form.slug)) {
    errors.slug = 'Le slug ne peut contenir que des lettres minuscules, chiffres et tirets';
  }

  if (!form.contenu.trim()) {
    errors.contenu = 'Le contenu est requis';
  } else if (form.contenu.length < 10) {
    errors.contenu = 'Le contenu doit contenir au moins 10 caractères';
  }

  if (!mainImageFile.value && !form.image) {
    errors.image = "L'image principale est obligatoire";
  }

  return Object.values(errors).every((v) => !v);
};

// Sauvegarde automatique
const autoSave = () => {
  if (form.titre || form.contenu) {
    const draft = {
      titre: form.titre,
      slug: form.slug,
      extrait: form.extrait,
      contenu: form.contenu,
      image: form.image,
      categorie_id: form.categorie_id,
      publie_le: form.publie_le,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem('article_draft', JSON.stringify(draft));
  }
};

const loadDraft = () => {
  const saved = localStorage.getItem('article_draft');
  if (saved) {
    try {
      const draft = JSON.parse(saved);
      if (confirm('Un brouillon non publié a été trouvé. Voulez-vous le charger ?')) {
        Object.assign(form, draft);
        // Si le brouillon avait une image, on ne peut pas la restaurer depuis localStorage
        // mais on garde l'URL pour l'affichage
        if (draft.image) {
          form.image = draft.image;
        }
      }
    } catch (e) {
      console.error('Erreur chargement brouillon', e);
    }
  }
};

const clearDraft = () => {
  localStorage.removeItem('article_draft');
};

let autoSaveInterval: NodeJS.Timeout;

onBeforeUnmount(() => {
  if (mainImagePreview.value) {
    URL.revokeObjectURL(mainImagePreview.value);
  }
});

const uploadSingleImage = async (file: File) => {
  const uploaded = await uploadMedia(file);
  return uploaded.url;
};

const showPreviewModal = () => {
  previewContent.value = form.contenu;
  showPreview.value = true;
};

const submit = async (publie = false) => {
  if (!validateForm()) {
    const firstError = document.querySelector('[data-error]');
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    errorMessage.value = {
      title: 'Formulaire invalide',
      message: 'Veuillez corriger les erreurs avant de continuer.',
    };
    return;
  }

  if (publie) {
    publishing.value = true;
  } else {
    savingDraft.value = true;
  }
  
  errorMessage.value = null;

  try {
    let imageUrl = form.image;
    
    // Si on a un nouveau fichier, on l'upload
    if (mainImageFile.value) {
      imageUrl = await uploadSingleImage(mainImageFile.value);
    } else if (!imageUrl) {
      throw new Error("Image principale manquante");
    }

    const articleData = {
      titre: form.titre.trim(),
      slug: form.slug.trim(),
      extrait: form.extrait.trim() || null,
      contenu: form.contenu.trim(),
      image: imageUrl,
      categorie_id: form.categorie_id,
      publie,
      publie_le: form.publie_le || null,
    };

    await createArticle(articleData);
    
    clearDraft();
    
    // Stocker le message flash pour la page d'articles
    useFeedbackMessage('articles-feedback').setFlashMessage({
      title: publie ? 'Article publié' : 'Article créé',
      message: `${form.titre} a été ${publie ? 'publié' : 'créé'} avec succès.`,
    });
    
    await navigateTo("/admin/articles");
  } catch (e: any) {
    const errorMessageText = e?.data?.message ?? e?.message ?? 'Erreur lors de la sauvegarde de l\'article';
    errorMessage.value = {
      title: 'Erreur',
      message: errorMessageText,
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    savingDraft.value = false;
    publishing.value = false;
  }
};
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- En-tête responsif -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
      <div class="min-w-0">
        <h1 class="text-2xl sm:text-3xl font-black text-gray-900 truncate">Créer un article</h1>
        <p class="mt-1 text-xs sm:text-sm text-gray-500 max-w-md">
          Rédigez et publiez votre contenu
        </p>
        <p class="mt-1 text-xs text-gray-400 truncate">
          <kbd class="px-1 py-0.5 bg-gray-100 rounded text-xs">⌘</kbd>+<kbd class="px-1 py-0.5 bg-gray-100 rounded text-xs">S</kbd>
        </p>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
        <button
          type="button"
          @click="showPreviewModal"
          class="order-2 sm:order-1 flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-all shrink-0"
        >
          <Eye :size="16" />
          <span>Aperçu</span>
        </button>
        <button
          class="order-1 sm:order-2 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 text-gray-600 font-semibold px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          :disabled="savingDraft"
          @click="submit(false)"
        >
          <Save :size="16" :class="{ 'animate-spin': savingDraft && !publishing }" />
          <span class="hidden sm:inline">{{ savingDraft ? 'Sauvegarde...' : 'Sauvegarder' }}</span>
          <span class="sm:hidden">{{ savingDraft ? 'Sauv.' : 'Sauv.' }}</span>
        </button>
        <button
          class="order-3 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          :disabled="publishing"
          @click="submit(true)"
        >
          <Send :size="16" :class="{ 'animate-spin': publishing }" />
          <span class="hidden sm:inline">{{ publishing ? 'Publication...' : 'Publier' }}</span>
          <span class="sm:hidden">{{ publishing ? 'Pub.' : 'Pub.' }}</span>
        </button>
      </div>
    </div>

    <!-- Messages d'alerte -->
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

    <div class="grid md:grid-cols-3 gap-4 sm:gap-6">
      <!-- Contenu principal -->
      <div class="md:col-span-2 space-y-4 sm:space-y-6">
        <!-- Titre -->
        <div class="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-6" data-error="titre">
          <label class="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
            Titre de l'article *
            <span class="text-xs font-normal text-gray-400 ml-2">(3-100)</span>
          </label>
          <input
            v-model="form.titre"
            type="text"
            placeholder="Ex: Les tendances déco 2024"
            :class="[
              'w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-lg outline-none text-gray-900 text-base sm:text-lg font-semibold placeholder-gray-300 transition-all',
              errors.titre ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
            ]"
          />
          <div v-if="errors.titre" class="mt-1 text-xs text-red-600 flex items-center gap-1">
            <AlertCircle :size="12" />
            {{ errors.titre }}
          </div>
          <div v-else-if="form.titre" class="mt-1 text-xs text-green-600">
            ✓ Valide
          </div>
        </div>

        <!-- Slug -->
        <div class="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-6" data-error="slug">
          <label class="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">Slug URL *</label>
          <div class="flex flex-col sm:flex-row gap-2 sm:gap-2 items-stretch">
            <div class="flex-1 flex items-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 border rounded-lg transition-all" :class="errors.slug ? 'border-red-300' : 'border-gray-200 focus-within:border-orange-500'">
              <span class="text-gray-400 text-xs sm:text-sm shrink-0">/actualites/</span>
              <input
                v-model="form.slug"
                type="text"
                class="flex-1 outline-none text-gray-900 text-xs sm:text-sm bg-transparent min-w-0"
                placeholder="tendances-deco-2024"
              />
            </div>
            <button
              type="button"
              @click="generateSlug"
              :disabled="!form.titre.trim()"
              class="shrink-0 flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 text-gray-700 font-medium text-xs sm:text-sm transition-all whitespace-nowrap"
            >
              <RotateCcw :size="14" />
              <span>Générer</span>
            </button>
          </div>
          <div v-if="errors.slug" class="mt-1 text-xs text-red-600 flex items-center gap-1">
            <AlertCircle :size="12" />
            {{ errors.slug }}
          </div>
          <p v-else-if="form.slug" class="mt-1 text-xs text-gray-400 break-all">
            URL : /actualites/{{ form.slug }}
          </p>
        </div>

        <!-- Extrait -->
        <div class="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-6">
          <label class="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
            Extrait
            <span class="text-xs font-normal text-gray-400 ml-2">Optionnel</span>
          </label>
          <textarea
            v-model="form.extrait"
            rows="3"
            maxlength="300"
            placeholder="Résumé court affiché dans les cartes de blog..."
            class="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 rounded-lg outline-none text-gray-900 placeholder-gray-300 resize-none transition-all text-xs sm:text-sm"
          />
          <div class="flex justify-between items-center mt-1">
            <span class="text-xs text-green-600" v-if="form.extrait && form.extrait.length >= 50">✓</span>
            <span class="text-xs" :class="form.extrait.length > 280 ? 'text-orange-500' : 'text-gray-400'">
              {{ form.extrait.length }}/300
            </span>
          </div>
        </div>

        <!-- Contenu -->
        <div class="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-6" data-error="contenu">
          <label class="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
            Contenu *
            <span class="text-xs font-normal text-gray-400 ml-2">Markdown</span>
          </label>
          <textarea
            v-model="form.contenu"
            rows="16"
            placeholder="# Titre

## Sous-titre

Votre contenu ici..."
            :class="[
              'w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-lg outline-none text-gray-900 placeholder-gray-300 resize-none transition-all font-mono text-xs sm:text-sm leading-relaxed',
              errors.contenu ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
            ]"
          />
          <div v-if="errors.contenu" class="mt-1 text-xs text-red-600 flex items-center gap-1">
            <AlertCircle :size="12" />
            {{ errors.contenu }}
          </div>
          <div v-else class="mt-1 text-xs text-gray-400">
            {{ form.contenu.split(/\s+/).filter(w => w.length).length }} mots · {{ Math.ceil(form.contenu.split(/\s+/).filter(w => w.length).length / 200) }} min
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="space-y-4 sm:space-y-6">
        <!-- Image -->
        <div class="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-6" data-error="image">
          <div class="flex items-center justify-between mb-3 gap-2 flex-wrap">
            <label class="block text-xs sm:text-sm font-semibold text-gray-700">
              <ImageIcon :size="14" class="inline mr-1" />
              Image *
            </label>
            <button
              v-if="mainImagePreview || form.image"
              type="button"
              @click="removeImage"
              class="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-all shrink-0"
            >
              <X :size="12" />
              Supprimer
            </button>
          </div>

          <!-- Preview -->
          <div v-if="mainImagePreview" class="relative group mb-3">
            <div class="aspect-video rounded-lg overflow-hidden bg-gray-100">
              <img
                :src="mainImagePreview"
                alt="Preview"
                class="w-full h-full object-cover"
              />
            </div>
            <label class="absolute inset-0 bg-black/0 group-hover:bg-black/40 rounded-lg transition-all flex items-center justify-center cursor-pointer">
              <Upload class="text-white opacity-0 group-hover:opacity-100 transition-all" :size="20" />
              <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleImage" />
            </label>
          </div>

          <!-- Aperçu image existante -->
          <div v-else-if="form.image && !mainImagePreview" class="relative group mb-3">
            <div class="aspect-video rounded-lg overflow-hidden bg-gray-100">
              <img
                :src="form.image"
                alt="Image existante"
                class="w-full h-full object-cover"
              />
            </div>
            <label class="absolute inset-0 bg-black/0 group-hover:bg-black/40 rounded-lg transition-all flex items-center justify-center cursor-pointer">
              <Upload class="text-white opacity-0 group-hover:opacity-100 transition-all" :size="20" />
              <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleImage" />
            </label>
          </div>

          <!-- Upload zone -->
          <label
            v-else
            class="flex flex-col items-center gap-2 border-2 border-dashed border-gray-200 hover:border-orange-400 rounded-lg p-4 sm:p-6 cursor-pointer transition-all group"
          >
            <Upload class="text-gray-300 group-hover:text-orange-400 transition-colors" :size="20" />
            <span class="text-xs sm:text-sm text-gray-400 group-hover:text-orange-500 transition-colors font-medium">
              Cliquer pour uploader
            </span>
            <span class="text-xs text-gray-300">JPG, PNG, WEBP · 5Mo max</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleImage" />
          </label>

          <p v-if="errors.image" class="mt-2 text-xs text-red-600 flex items-center gap-1">
            <AlertCircle :size="12" />
            {{ errors.image }}
          </p>
        </div>

        <!-- Catégorie -->
        <div class="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-6">
          <label class="block text-xs sm:text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1">
            <Tag :size="14" />
            Catégorie
          </label>
          <select
            v-model="form.categorie_id"
            class="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-200 focus:border-orange-500 rounded-lg outline-none text-gray-900 text-xs sm:text-sm bg-white transition-all cursor-pointer"
          >
            <option :value="null">— Non catégorisé —</option>
            <option
              v-for="cat in categories?.data"
              :key="cat.id"
              :value="cat.id"
            >
              {{ cat.nom }}
            </option>
          </select>
        </div>

        <!-- Date publication -->
        <div class="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-6">
          <label class="block text-xs sm:text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1">
            <Clock :size="14" />
            Date publication
          </label>
          <input
            v-model="form.publie_le"
            type="datetime-local"
            class="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-200 focus:border-orange-500 rounded-lg outline-none text-gray-900 text-xs sm:text-sm transition-all"
          />
        </div>

        <!-- Aperçu URL -->
        <div class="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg sm:rounded-xl border border-orange-200 p-4 sm:p-5">
          <p class="text-xs font-semibold text-orange-600 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Eye :size="12" />
            Aperçu URL
          </p>
          <p class="text-xs sm:text-sm text-orange-700 break-all font-mono font-medium">
            /actualites/{{ form.slug || "mon-article" }}
          </p>
        </div>

        <!-- Stats -->
        <div class="bg-gray-50 rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-5">
          <div class="space-y-2 text-xs text-gray-500">
            <div class="flex justify-between">
              <span>Mots</span>
              <span class="font-medium">{{ form.contenu.split(/\s+/).filter(w => w.length).length }}</span>
            </div>
            <div class="flex justify-between">
              <span>Caractères</span>
              <span class="font-medium">{{ form.contenu.length }}</span>
            </div>
            <div class="flex justify-between">
              <span>Lecture</span>
              <span class="font-medium">{{ Math.ceil(form.contenu.split(/\s+/).filter(w => w.length).length / 200) }} min</span>
            </div>
            <div class="pt-2 border-t border-gray-200">
              <div class="flex justify-between">
                <span>Complétion</span>
                <span class="font-medium">
                  {{ Math.min(100, Math.floor((form.titre.length + form.contenu.length) / 100)) }}%
                </span>
              </div>
              <div class="mt-1 w-full bg-gray-200 rounded-full h-1">
                <div class="bg-orange-500 h-1 rounded-full transition-all" :style="{ width: `${Math.min(100, Math.floor((form.titre.length + form.contenu.length) / 100))}%` }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal d'aperçu -->
    <div v-if="showPreview" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" @click.self="showPreview = false">
      <div class="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div class="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 class="font-semibold text-lg">Aperçu de l'article</h3>
          <button @click="showPreview = false" class="p-1 hover:bg-gray-100 rounded transition-all">
            <X :size="20" />
          </button>
        </div>
        <div class="flex-1 overflow-auto p-6">
          <article class="prose prose-orange max-w-none">
            <h1>{{ form.titre || 'Sans titre' }}</h1>
            <div class="whitespace-pre-wrap">{{ previewContent }}</div>
          </article>
        </div>
        <div class="p-4 border-t border-gray-200 flex justify-end">
          <button @click="showPreview = false" class="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">
            Fermer
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
kbd {
  font-family: monospace;
  font-size: 0.75rem;
  padding: 0.125rem 0.375rem;
  background-color: rgb(243 244 246);
  border-radius: 0.25rem;
  box-shadow: inset 0 -1px 0 rgb(209 213 219);
}
</style>
