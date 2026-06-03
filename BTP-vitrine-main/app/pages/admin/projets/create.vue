<script setup lang="ts">
import { AlertCircle, Save, Send, Upload, RotateCcw, X, Tag, Image as ImageIcon, MapPin, Calendar, Images } from 'lucide-vue-next'

definePageMeta({ layout: "admin" });
useAdminPage('Créer un projet')

const { autoSlug } = useSlug();
const { getTypeTravaux, createProjet, uploadMedia } = useApi();
const { data: typeTravauxData } = await getTypeTravaux();

// États
const loading = ref(false);
const savingDraft = ref(false);
const publishing = ref(false);
const errorMessage = ref<{ title: string; message: string } | null>(null);
const successMessage = ref<{ title: string; message: string } | null>(null);

const errors = reactive<Record<string, string>>({
  titre: '',
  slug: '',
  description: '',
  image_principale: '',
  galerie: '',
});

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

// Validation en temps réel
const titreValidation = computed(() => {
  if (!form.titre.trim()) return { isValid: false, message: 'Le titre est requis' };
  if (form.titre.length < 3) return { isValid: false, message: 'Minimum 3 caractères' };
  return { isValid: true, message: '' };
});

const descriptionValidation = computed(() => {
  if (!form.description.trim()) return { isValid: false, message: 'La description est requise' };
  if (form.description.length < 10) return { isValid: false, message: 'Minimum 10 caractères' };
  return { isValid: true, message: '' };
});

// Validation complète
const validateForm = (): boolean => {
  errors.titre = '';
  errors.slug = '';
  errors.description = '';
  errors.image_principale = '';
  errors.galerie = '';
  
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

  if (!mainImageFile.value) {
    errors.image_principale = "L'image principale est obligatoire";
  }

  if (galerieFiles.value.length < 2) {
    errors.galerie = 'Ajoutez au minimum 2 images dans la galerie';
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
  
  if (mainImagePreview.value) {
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

  if (galerieFiles.value.length >= 2) {
    errors.galerie = '';
  }
};

const removeGalerieImg = (i: number) => {
  URL.revokeObjectURL(galerieFiles.value[i]?.preview ?? '');
  galerieFiles.value.splice(i, 1);
};

onBeforeUnmount(() => {
  if (mainImagePreview.value) {
    URL.revokeObjectURL(mainImagePreview.value);
  }
  galerieFiles.value.forEach((img) => URL.revokeObjectURL(img.preview));
});

const uploadSingleImage = async (file: File) => {
  const uploaded = await uploadMedia(file);
  return uploaded.url;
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
    if (!mainImageFile.value) {
      throw new Error("Image principale manquante");
    }

    const [mainImageUrl, galerieUrls] = await Promise.all([
      uploadSingleImage(mainImageFile.value),
      Promise.all(galerieFiles.value.map((img) => uploadSingleImage(img.file))),
    ]);

    const payload = {
      ...form,
      image_principale: mainImageUrl,
      type_travaux_id: form.type_travaux_id ?? undefined,
      publie,
    };

    await createProjet({
      ...payload,
      images: galerieUrls.map((url, i) => ({
        url,
        ordre: i,
      })),
    });

    successMessage.value = {
      title: publie ? 'Projet publié' : 'Projet créé',
      message: `${form.titre} a été ${publie ? 'publié' : 'créé'} avec succès.`,
    };

    // Message flash pour la page projets
    useFeedbackMessage('projets-feedback').setFlashMessage({
      type: 'success',
      title: publie ? 'Projet publié' : 'Projet créé',
      message: `${form.titre} a été ${publie ? 'publié' : 'créé'} avec succès.`,
    });

    setTimeout(() => {
      navigateTo("/admin/projets");
    }, 1500);
  } catch (e: any) {
    errorMessage.value = {
      title: 'Erreur',
      message: e?.data?.message ?? 'Erreur lors de la sauvegarde du projet',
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
    <!-- En-tête -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-gray-900 sm:text-3xl">Créer un projet</h1>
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

    <div class="grid gap-4 lg:grid-cols-3 lg:gap-6">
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
              <span class="text-gray-400 font-normal ml-1">({{ galerieFiles.length }} photo{{ galerieFiles.length > 1 ? 's' : '' }})</span>
            </label>
          </div>

          <!-- Grille galerie -->
          <div v-if="galerieFiles.length" class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div
              v-for="(img, i) in galerieFiles"
              :key="i"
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
              <div
                class="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full"
              >
                {{ i + 1 }}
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
            </div>

            <!-- Date réalisation -->
            <div>
              <label class="block text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
                <Calendar :size="12" />
                Date de réalisation
              </label>
              <input
                v-model="form.date_realisation"
                type="date"
                class="w-full px-3 py-2.5 border border-gray-200 focus:border-orange-500 rounded-lg outline-none text-gray-900 text-sm transition-all"
              />
              <p class="mt-2 text-xs text-gray-400">
                Laisser vide pour ne pas afficher de date
              </p>
            </div>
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
