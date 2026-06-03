<script setup lang="ts">
import { AlertCircle, Save, Send, Upload, RotateCcw, X, Tag, Image as ImageIcon, MapPin, Calendar, Images, Loader2, Trash2 } from 'lucide-vue-next'

definePageMeta({ layout: "admin" });
useAdminPage('Modifier le projet');

const route = useRoute();
const id = route.params.id as string;
const { autoSlug } = useSlug();
const {
  getTypeTravaux,
  getProjetById,
  updateProjet,
  deleteProjet: deleteProjetApi,
  uploadMedia,
} = useApi();
const { data: typeTravauxData } = await getTypeTravaux();

// États
const loading = ref(false);
const savingDraft = ref(false);
const publishing = ref(false);
const deleting = ref(false);
const errorMessage = ref<{ title: string; message: string } | null>(null);
const successMessage = ref<{ title: string; message: string } | null>(null);
const showDeleteModal = ref(false);
type ProjetImage = { id: number; url: string; ordre: number; alt?: string | null };
const existingImages = ref<ProjetImage[]>([]);
const imagesToDelete = ref<number[]>([]);

const errors = reactive<Record<string, string>>({
  titre: '',
  slug: '',
  description: '',
  image_principale: '',
  galerie: '',
});

const originalPublie = ref<boolean | null>(null);

const form = reactive({
  titre: "",
  slug: "",
  description: "",
  image_principale: "",
  localisation: "",
  type_travaux_id: null as number | null,
  date_realisation: "",
  publie: false,
});

// Slug automatique
const slugAuto = autoSlug(toRef(form, "titre"));
watch(slugAuto, (val) => {
  if (!form.slug) form.slug = val;
});

// Images
const mainImageFile = ref<File | null>(null);
const mainImagePreview = ref<string | null>(null);
const galerieFiles = ref<{ file: File; preview: string }[]>([]);

// Validation complète
const validateForm = (): boolean => {
  errors.titre = '';
  errors.slug = '';
  errors.description = '';
  errors.image_principale = '';
  errors.galerie = '';
  errors.date_realisation = '';
  errors.localisation = '';
  errors.type_travaux_id = '';
  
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

  if (!form.description.trim()) {
    errors.description = 'La description est requise';
  } else if (form.description.length < 10) {
    errors.description = 'La description doit contenir au moins 10 caractères';
  }

  const totalImages = existingImages.value.filter(img => !imagesToDelete.value.includes(img.id)).length + galerieFiles.value.length;
  if (totalImages < 2) {
    errors.galerie = 'Ajoutez au minimum 2 images dans la galerie';
  }

  // Validation date_realisation - ne doit pas être vide
  if (!form.date_realisation || !form.date_realisation.trim()) {
    errors.date_realisation = 'La date de réalisation est requise';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date_realisation)) {
    errors.date_realisation = 'La date de réalisation doit être au format YYYY-MM-DD';
  }

  if (!form.localisation.trim()) {
    errors.localisation = 'La localisation est requise';
  }

  if (!form.type_travaux_id) {
    errors.type_travaux_id = 'Le type de travaux est requis';
  }

  return Object.values(errors).every((v) => !v);
};

const generateSlug = () => {
  if (form.titre.trim()) {
    form.slug = autoSlug(toRef(form, "titre")).value;
  }
};

// Gestion image principale
const handleMainImage = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  
  const maxSize = 5 * 1024 * 1024;
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  
  if (!allowedTypes.includes(file.type)) {
    errors.image_principale = 'Format non supporte. Utilisez JPG, PNG ou WEBP';
    return;
  }
  
  if (file.size > maxSize) {
    errors.image_principale = 'L\'image ne doit pas dépasser 5MB';
    return;
  }
  
  if (mainImagePreview.value && !form.image_principale) {
    URL.revokeObjectURL(mainImagePreview.value);
  }

  mainImageFile.value = file;
  mainImagePreview.value = URL.createObjectURL(file);
  errors.image_principale = '';
};

const removeMainImage = () => {
  mainImageFile.value = null;
  form.image_principale = '';
  if (mainImagePreview.value) {
    URL.revokeObjectURL(mainImagePreview.value);
  }
  mainImagePreview.value = null;
};

// Gestion galerie
const handleGalerie = (e: Event) => {
  const files = Array.from((e.target as HTMLInputElement).files ?? []);
  
  for (const file of files) {
    const maxSize = 5 * 1024 * 1024;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    
    if (!allowedTypes.includes(file.type)) {
      errorMessage.value = {
        title: 'Format non supporté',
        message: `${file.name} : format non supporte. Utilisez JPG, PNG ou WEBP`,
      };
      continue;
    }
    
    if (file.size > maxSize) {
      errorMessage.value = {
        title: 'Fichier trop volumineux',
        message: `${file.name} : ne doit pas dépasser 5MB`,
      };
      continue;
    }
    
    const previewUrl = URL.createObjectURL(file);
    galerieFiles.value.push({
      file,
      preview: previewUrl,
    });
  }

  const totalImages = existingImages.value.filter(img => !imagesToDelete.value.includes(img.id)).length + galerieFiles.value.length;
  if (totalImages >= 2) {
    errors.galerie = '';
  }
};

const removeGalerieImg = (i: number) => {
  URL.revokeObjectURL(galerieFiles.value[i]?.preview ?? '');
  galerieFiles.value.splice(i, 1);
};

const removeExistingImage = (imageId: number) => {
  imagesToDelete.value.push(imageId);
  const totalImages = existingImages.value.filter(img => !imagesToDelete.value.includes(img.id)).length + galerieFiles.value.length;
  if (totalImages < 2) {
    errors.galerie = 'Ajoutez au minimum 2 images dans la galerie';
  } else {
    errors.galerie = '';
  }
};

const restoreExistingImage = (imageId: number) => {
  imagesToDelete.value = imagesToDelete.value.filter(id => id !== imageId);
  const totalImages = existingImages.value.filter(img => !imagesToDelete.value.includes(img.id)).length + galerieFiles.value.length;
  if (totalImages >= 2) {
    errors.galerie = '';
  }
};

onBeforeUnmount(() => {
  if (mainImagePreview.value && !form.image_principale) {
    URL.revokeObjectURL(mainImagePreview.value);
  }
  galerieFiles.value.forEach((img) => URL.revokeObjectURL(img.preview));
});

const uploadSingleImage = async (file: File) => {
  const uploaded = await uploadMedia(file);
  return uploaded.url;
};

// Charger les données existantes
const loadProjet = async () => {
  loading.value = true;
  try {
    const projectData = await getProjetById(id);
    
    form.titre = projectData.titre;
    form.slug = projectData.slug;
    form.description = projectData.description;
    form.image_principale = projectData.image_principale;
    form.localisation = projectData.localisation || '';
    form.type_travaux_id = projectData.type_travaux_id ?? null;
    // Si la date est null ou undefined, on met la date du jour par défaut
    form.date_realisation = projectData.date_realisation
      ? String(projectData.date_realisation).slice(0, 10)
      : new Date().toISOString().slice(0, 10); // Date du jour par défaut
    form.publie = projectData.publie;
    originalPublie.value = projectData.publie;
    
    if (projectData.image_principale) {
      mainImagePreview.value = projectData.image_principale;
    }
    
    if (projectData.images) existingImages.value = projectData.images as ProjetImage[];
  } catch (error) {
    console.error('Erreur lors du chargement:', error);
    errorMessage.value = {
      title: 'Erreur',
      message: 'Impossible de charger les données du projet',
    };
  } finally {
    loading.value = false;
  }
};

const submit = async (publieParam?: boolean) => {
  // Utilise la valeur du formulaire si aucun paramètre n'est passé
  const publie = publieParam !== undefined ? publieParam : form.publie;
  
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
    let mainImageUrl = form.image_principale;
    
    if (mainImageFile.value) {
      mainImageUrl = await uploadSingleImage(mainImageFile.value);
    }

    const galerieUrls = await Promise.all(
      galerieFiles.value.map((img) => uploadSingleImage(img.file))
    );

    const payload = {
      ...form,
      image_principale: mainImageUrl,
      type_travaux_id: form.type_travaux_id ?? undefined,
      publie, // Utilise la variable locale, pas form.publie
    };

    await updateProjet(id, {
      ...payload,
      images: [
        ...existingImages.value
          .filter(img => !imagesToDelete.value.includes(img.id))
          .map(img => ({ id: img.id, url: img.url, ordre: img.ordre })),
        ...galerieUrls.map((url, i) => ({
          url,
          ordre: (existingImages.value.length + i),
        }))
      ],
      imagesToDelete: imagesToDelete.value,
    });

    // Met à jour originalPublie après sauvegarde réussie
    originalPublie.value = publie;
    
    // Met à jour form.publie pour refléter l'état sauvegardé
    form.publie = publie;

    let title = 'Projet mis à jour';
    let message = `${form.titre} a été mis à jour avec succès.`;

    if (originalPublie.value !== null && originalPublie.value !== publie) {
      if (publie) {
        title = 'Projet publié';
        message = `${form.titre} a été publié avec succès.`;
      } else {
        title = 'Projet repassé en brouillon';
        message = `${form.titre} est maintenant en brouillon.`;
      }
    } else if (publie) {
      title = 'Projet publié';
      message = `${form.titre} a été publié avec succès.`;
    }

    successMessage.value = { title, message };

    useFeedbackMessage('projets-feedback').setFlashMessage({
      type: 'success',
      title,
      message,
    });

    setTimeout(() => {
      navigateTo("/admin/projets");
    }, 1500);
  } catch (e: unknown) {
    errorMessage.value = {
      title: 'Erreur',
      message: (e as { data?: { message?: string } })?.data?.message ?? 'Erreur lors de la sauvegarde du projet',
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    savingDraft.value = false;
    publishing.value = false;
  }
};

const openDeleteModal = () => {
  errorMessage.value = null;
  showDeleteModal.value = true;
};

const deleteProjet = async () => {
  deleting.value = true;
  try {
    await deleteProjetApi(id as string);
    useFeedbackMessage('projets-feedback').setFlashMessage({
      type: 'success',
      title: 'Projet supprimé',
      message: `${form.titre} a été supprimé avec succès.`,
    });
    await navigateTo('/admin/projets');
  } catch (error: unknown) {
    showDeleteModal.value = false;
    errorMessage.value = {
      title: 'Erreur',
      message: (error as { data?: { message?: string } })?.data?.message ?? 'Impossible de supprimer le projet',
    };
  } finally {
    deleting.value = false;
  }
};

// Charger les données au montage
onMounted(() => {
  loadProjet();
});
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- En-tête -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-gray-900 sm:text-3xl">Modifier le projet</h1>
        <p class="mt-1 text-sm text-gray-500">
          Gérez et publiez vos réalisations
          <span class="ml-0 mt-1 block text-xs text-gray-400 sm:ml-2 sm:mt-0 sm:inline">
            <kbd class="px-1 py-0.5 bg-gray-100 rounded">⌘</kbd>+<kbd class="px-1 py-0.5 bg-gray-100 rounded">S</kbd> pour sauvegarder
          </span>
        </p>
      </div>
      <div class="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
  <button
    class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition-all hover:border-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
    :disabled="savingDraft"
    @click="submit(false)"
  >
    <Save :size="18" :class="{ 'animate-spin': savingDraft && !publishing }" />
    {{ savingDraft ? 'Sauvegarde...' : 'Sauvegarder' }}
  </button>
  <button
    class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
    :disabled="publishing"
    @click="submit(true)"
  >
    <Send :size="18" :class="{ 'animate-spin': publishing }" />
    {{ publishing ? 'Publication...' : 'Publier' }}
  </button>
  <button
    type="button"
    @click="openDeleteModal"
    class="col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-red-600 disabled:opacity-50 sm:col-span-1"
    :disabled="savingDraft || publishing || deleting"
  >
    <Trash2 :size="18" :class="{ 'animate-pulse': deleting }" />
    Supprimer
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

    <div v-if="loading" class="text-center py-20">
      <Loader2 :size="48" class="animate-spin text-orange-500 mx-auto" />
      <p class="mt-4 text-gray-500">Chargement du projet...</p>
    </div>

    <div v-else class="grid gap-4 lg:grid-cols-3 lg:gap-6">
      <!-- Contenu principal -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Titre -->
        <div class="bg-white rounded-xl border border-gray-200 p-6" data-error="titre">
          <label class="block text-sm font-semibold text-gray-700 mb-2">
            Titre du projet *
            <span class="text-xs font-normal text-gray-400 ml-2">(3-100 caractères)</span>
          </label>
          <input
            v-model="form.titre"
            type="text"
            placeholder="Ex: Rénovation complète villa Montmartre"
            :class="[
              'w-full px-4 py-3 border rounded-lg outline-none text-gray-900 text-lg font-semibold placeholder-gray-300 transition-all',
              errors.titre ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
            ]"
          />
          <div v-if="errors.titre" class="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle :size="14" />
            {{ errors.titre }}
          </div>
          <div v-else-if="form.titre" class="mt-1 text-xs text-green-600">
            ✓ Valide
          </div>
        </div>

        <!-- Slug -->
        <div class="bg-white rounded-xl border border-gray-200 p-6" data-error="slug">
          <label class="block text-sm font-semibold text-gray-700 mb-2">Slug URL *</label>
          <div class="flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <div class="flex-1 flex items-center gap-2 px-4 py-3 border rounded-lg transition-all" :class="errors.slug ? 'border-red-300' : 'border-gray-200 focus-within:border-orange-500'">
              <span class="text-gray-400 text-sm shrink-0">/realisations/</span>
              <input
                v-model="form.slug"
                type="text"
                class="flex-1 outline-none text-gray-900 text-sm bg-transparent min-w-0"
                placeholder="renovation-villa-montmartre"
              />
            </div>
            <button
              type="button"
              @click="generateSlug"
              :disabled="!form.titre.trim()"
              class="shrink-0 flex items-center gap-2 px-4 py-3 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 text-gray-700 font-medium text-sm transition-all"
            >
              <RotateCcw :size="16" />
              Générer
            </button>
          </div>
          <div v-if="errors.slug" class="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle :size="14" />
            {{ errors.slug }}
          </div>
          <p v-else-if="form.slug" class="mt-1 text-xs text-gray-400">
            URL finale : /realisations/{{ form.slug }}
          </p>
        </div>

        <!-- Description -->
        <div class="bg-white rounded-xl border border-gray-200 p-6" data-error="description">
          <label class="block text-sm font-semibold text-gray-700 mb-2">
            Description *
            <span class="text-xs font-normal text-gray-400 ml-2">Minimum 10 caractères</span>
          </label>
          <textarea
            v-model="form.description"
            rows="8"
            placeholder="Décrivez le projet en détail..."
            :class="[
              'w-full px-4 py-3 border rounded-lg outline-none text-gray-900 placeholder-gray-300 resize-none transition-all text-sm leading-relaxed',
              errors.description ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
            ]"
          />
          <div v-if="errors.description" class="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle :size="14" />
            {{ errors.description }}
          </div>
          <div v-else class="mt-1 text-xs text-gray-400">
            {{ form.description.split(/\s+/).filter(w => w.length).length }} mots · environ {{ Math.ceil(form.description.split(/\s+/).filter(w => w.length).length / 200) }} min de lecture
          </div>
        </div>

        <!-- Galerie images -->
        <div class="bg-white rounded-xl border border-gray-200 p-6" data-error="galerie">
          <div class="flex items-center justify-between mb-4">
            <label class="block text-sm font-semibold text-gray-700">
              <Images :size="16" class="inline mr-1" />
              Galerie photos
              <span class="text-gray-400 font-normal ml-1">
                ({{ existingImages.filter(img => !imagesToDelete.includes(img.id)).length + galerieFiles.length }} photo{{ (existingImages.filter(img => !imagesToDelete.includes(img.id)).length + galerieFiles.length) > 1 ? 's' : '' }})
              </span>
            </label>
          </div>

          <!-- Images existantes -->
          <div v-if="existingImages.length" class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div
              v-for="img in existingImages.filter(img => !imagesToDelete.includes(img.id))"
              :key="img.id"
              class="relative group aspect-video rounded-lg overflow-hidden bg-gray-100"
            >
              <img
                :src="img.url"
                :alt="`Photo existante`"
                class="w-full h-full object-cover"
              />
              <button
                class="absolute top-2 right-2 w-7 h-7 flex items-center justify-center bg-red-500 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity"
                @click="removeExistingImage(img.id)"
              >
                <X :size="14" />
              </button>
              <div class="absolute bottom-2 left-2 bg-blue-600/80 text-white text-xs px-2 py-0.5 rounded-full">
                Existant
              </div>
            </div>
          </div>

          <!-- Images à supprimer (tags) -->
          <div v-if="imagesToDelete.length" class="mb-4">
            <div class="flex flex-wrap gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
              <span class="text-xs text-red-600 font-medium">Images à supprimer :</span>
              <span
                v-for="imgId in imagesToDelete"
                :key="imgId"
                class="inline-flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-1 rounded"
              >
                ID: {{ imgId }}
                <button @click="restoreExistingImage(imgId)" class="hover:text-red-900">
                  <RotateCcw :size="12" />
                </button>
              </span>
            </div>
          </div>

          <!-- Nouvelles images ajoutées -->
          <div v-if="galerieFiles.length" class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div
              v-for="(img, i) in galerieFiles"
              :key="'new-' + i"
              class="relative group aspect-video rounded-lg overflow-hidden bg-gray-100"
            >
              <img
                :src="img.preview"
                :alt="`Photo ${i + 1}`"
                class="w-full h-full object-cover"
              />
              <button
                class="absolute top-2 right-2 w-7 h-7 flex items-center justify-center bg-red-500 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity"
                @click="removeGalerieImg(i)"
              >
                <X :size="14" />
              </button>
              <div class="absolute bottom-2 left-2 bg-green-600/80 text-white text-xs px-2 py-0.5 rounded-full">
                Nouvelle
              </div>
            </div>
          </div>

          <!-- Upload galerie -->
          <label
            class="flex flex-col items-center gap-2 border-2 border-dashed border-gray-200 hover:border-orange-400 rounded-lg p-6 cursor-pointer transition-all group"
          >
            <Upload class="text-gray-300 group-hover:text-orange-400 transition-colors" :size="24" />
            <span class="text-sm text-gray-400 group-hover:text-orange-500 transition-colors font-medium">
              Ajouter des photos à la galerie
            </span>
            <span class="text-xs text-gray-300">JPG, PNG, WEBP · Selection multiple · 5Mo max</span>
            <input
              type="file"
              accept="image/*"
              multiple
              class="hidden"
              @change="handleGalerie"
            />
          </label>
          <p v-if="errors.galerie" class="mt-2 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle :size="14" />
            {{ errors.galerie }}
          </p>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="space-y-6">
        <!-- Image principale -->
        <div class="bg-white rounded-xl border border-gray-200 p-6" data-error="image_principale">
          <div class="flex items-center justify-between mb-3">
            <label class="block text-sm font-semibold text-gray-700">
              <ImageIcon :size="16" class="inline mr-1" />
              Image principale
            </label>
            <button
              v-if="mainImagePreview"
              type="button"
              @click="removeMainImage"
              class="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-all"
            >
              <X :size="14" />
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
              <Upload class="text-white opacity-0 group-hover:opacity-100 transition-all" :size="24" />
              <input type="file" accept="image/*" class="hidden" @change="handleMainImage" />
            </label>
          </div>

          <!-- Upload zone -->
          <label
            v-else
            class="flex flex-col items-center gap-2 border-2 border-dashed border-gray-200 hover:border-orange-400 rounded-lg p-6 cursor-pointer transition-all group"
          >
            <Upload class="text-gray-300 group-hover:text-orange-400 transition-colors" :size="24" />
            <span class="text-sm text-gray-400 group-hover:text-orange-500 transition-colors font-medium">
              Cliquer pour uploader
            </span>
            <span class="text-xs text-gray-300">JPG, PNG, WEBP · 5Mo max</span>
            <input type="file" accept="image/*" class="hidden" @change="handleMainImage" />
          </label>

          <p v-if="errors.image_principale" class="mt-2 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle :size="14" />
            {{ errors.image_principale }}
          </p>
        </div>

        <!-- Infos projet -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h3 class="text-sm font-black text-gray-700 uppercase tracking-wider mb-4">
            Informations
          </h3>

          <div class="space-y-4">
            <!-- Localisation -->
            <div>
              <label class="block text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
                <MapPin :size="12" />
                Localisation
              </label>
              <input
                v-model="form.localisation"
                type="text"
                placeholder="Ex: Paris 75001"
                class="w-full px-3 py-2.5 border border-gray-200 focus:border-orange-500 rounded-lg outline-none text-gray-900 text-sm transition-all placeholder-gray-300"
              />
              <p v-if="errors.localisation" class="mt-2 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle :size="14" />
            {{ errors.localisation }}
          </p>
            </div>

            <!-- Type travaux -->
            <div>
              <label class="block text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
                <Tag :size="12" />
                Type de travaux
              </label>
              <select
                v-model="form.type_travaux_id"
                class="w-full px-3 py-2.5 border border-gray-200 focus:border-orange-500 rounded-lg outline-none text-gray-900 text-sm bg-white transition-all cursor-pointer"
              >
                <option :value="null">— Choisir —</option>
                <option
                  v-for="type in typeTravauxData?.data"
                  :key="type.id"
                  :value="type.id"
                >
                  {{ type.nom }}
                </option>
              </select>
              <p class="mt-2 text-xs text-gray-400">
                {{ typeTravauxData?.data?.length || 0 }} type(s) disponible(s)
              </p>
              <p v-if="errors.type_travaux_id" class="mt-2 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle :size="14" />
            {{ errors.type_travaux_id }}
          </p>
            </div>

            <!-- Date réalisation -->
<div>
  <label class="block text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
    <Calendar :size="12" />
    Date de réalisation *
  </label>
  <input
    v-model="form.date_realisation"
    type="date"
    :class="[
      'w-full px-3 py-2.5 border rounded-lg outline-none text-gray-900 text-sm transition-all',
      errors.date_realisation ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
    ]"
  />
  <p class="mt-2 text-xs text-gray-400">
    Format: AAAA-MM-JJ
  </p>
  <p v-if="errors.date_realisation" class="mt-2 text-sm text-red-600 flex items-center gap-1">
    <AlertCircle :size="14" />
    {{ errors.date_realisation }}
  </p>
</div>
          </div>
        </div>

<!-- Statut publication -->
<div class="bg-white rounded-xl border border-gray-200 p-6">
  <h3 class="text-sm font-black text-gray-700 uppercase tracking-wider mb-4">
    Statut
  </h3>
  <div class="flex items-center gap-3">
    <div class="flex-1">
      <div class="flex items-center gap-2 mb-1">
        <div :class="form.publie ? 'bg-green-500' : 'bg-gray-400'" class="w-2 h-2 rounded-full"></div>
        <span class="text-sm font-medium">{{ form.publie ? 'Publié' : 'Brouillon' }}</span>
      </div>
      <p class="text-xs text-gray-400">
        {{ form.publie ? 'Visible sur le site' : 'Non visible publiquement' }}
      </p>
    </div>
    <label class="flex items-center gap-2 cursor-pointer">
      <input
        v-model="form.publie"
        type="checkbox"
        class="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
      />
      <span class="text-xs text-gray-600">Publié</span>
    </label>
  </div>
</div>

        <!-- Stats -->
        <div class="bg-gray-50 rounded-xl border border-gray-200 p-5">
          <div class="space-y-2 text-xs text-gray-500">
            <div class="flex justify-between">
              <span>Mots</span>
              <span class="font-medium">{{ form.description.split(/\s+/).filter(w => w.length).length }}</span>
            </div>
            <div class="flex justify-between">
              <span>Caractères (description)</span>
              <span class="font-medium">{{ form.description.length }}</span>
            </div>
            <div class="flex justify-between">
              <span>Temps de lecture</span>
              <span class="font-medium">{{ Math.ceil(form.description.split(/\s+/).filter(w => w.length).length / 200) }} min</span>
            </div>
            <div class="pt-2 border-t border-gray-200">
              <div class="flex justify-between">
                <span>Complétion</span>
                <span class="font-medium">
                  {{ Math.min(100, Math.floor((form.titre.length + form.description.length) / 100)) }}%
                </span>
              </div>
              <div class="mt-1 w-full bg-gray-200 rounded-full h-1">
                <div class="bg-orange-500 h-1 rounded-full transition-all" :style="{ width: `${Math.min(100, Math.floor((form.titre.length + form.description.length) / 100))}%` }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AppModal
      :open="Boolean(showDeleteModal)"
      title="Supprimer ce projet ?"
      :description="`Le projet ${form.titre || ''} sera supprimé définitivement.`"
      confirm-label="Oui, supprimer"
      cancel-label="Annuler"
      confirm-variant="danger"
      :busy="deleting"
      @close="showDeleteModal = false"
      @confirm="deleteProjet"
    >
      <p class="text-sm leading-relaxed text-slate-600">
        Cette action est irréversible.
      </p>
    </AppModal>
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
