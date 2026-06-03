<script setup lang="ts">
definePageMeta({ layout: "admin" });

const {
  getProjets,
  getTypeTravaux,
  deleteProjet: deleteProjetRequest,
  updateProjet,
} = useApi();
const { data, refresh } = await getProjets();
const { data: typeTravauxData } = await getTypeTravaux();
const successMessage = ref(null);
const errorMessage = ref(null);
const isDeleting = ref(false);
const projetToDelete = ref(null);

const projets = computed(() => data.value?.data ?? []);
const search = ref("");
const filterType = ref<number | null>(null);

const filtered = computed(() =>
  projets.value
    .filter((p) => p.titre.toLowerCase().includes(search.value.toLowerCase()))
    .filter(
      (p) =>
        filterType.value === null || p.type_travaux?.id === filterType.value,
    ),
);

const openDeleteModal = (projet) => {
  projetToDelete.value = projet;
};

const closeDeleteModal = () => {
  if (isDeleting.value) return;
  projetToDelete.value = null;
};

const deleteProjet = async () => {
  if (!projetToDelete.value) return;
  
  isDeleting.value = true;
  try {
    await deleteProjetRequest(projetToDelete.value.id);
    await refresh();
    successMessage.value = {
      title: 'Projet supprimé',
      message: `${projetToDelete.value.titre} a été supprimé avec succès.`,
    };
    closeDeleteModal();
  } catch (err: any) {
    errorMessage.value = {
      title: 'Suppression impossible',
      message: err?.data?.message || 'Erreur lors de la suppression',
    };
  } finally {
    isDeleting.value = false;
  }
};

const togglePublie = async (projet: any) => {
  try {
    await updateProjet(projet.id, { publie: !projet.publie });
    await refresh();
    successMessage.value = {
      title: projet.publie ? 'Projet masqué' : 'Projet publié',
      message: `${projet.titre} a été ${projet.publie ? 'masqué' : 'publié'} avec succès.`,
    };
  } catch (err: any) {
    errorMessage.value = {
      title: 'Erreur',
      message: err?.data?.message || 'Erreur lors de la mise à jour',
    };
  }
};

const formatDate = (d: string | null) => {
  if (!d) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(d));
};
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <!-- En-tête -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
      <div class="min-w-0">
        <h1 class="text-2xl sm:text-3xl font-black text-gray-900 truncate">Projets</h1>
        <p class="mt-1 text-xs sm:text-sm text-gray-500">Gérez tous vos projets dans cette section</p>
      </div>
      <NuxtLink
        to="/admin/projets/create"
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
        v-model="filterType"
        class="rounded-lg border border-gray-200 bg-white px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-gray-700 outline-none focus:border-orange-500 transition-colors"
      >
        <option :value="null">Tous les types</option>
        <option v-for="type in typeTravauxData?.data" :key="type.id" :value="type.id">
          {{ type.nom }}
        </option>
      </select>
    </div>

    <!-- Grille projets -->
    <div v-if="filtered.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      <div
        v-for="projet in filtered"
        :key="projet.id"
        class="group rounded-xl border border-gray-200 bg-white overflow-hidden transition-all hover:shadow-md"
      >
        <!-- Image -->
        <div class="relative aspect-video bg-gray-100 overflow-hidden">
          <NuxtImg
            v-if="projet.image_principale"
            :src="projet.image_principale"
            :alt="projet.titre"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
            <ImageIcon :size="36" />
          </div>

          <!-- Actions -->
          <div class="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <NuxtLink
              :to="`/admin/projets/${projet.id}`"
              class="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm text-blue-700 shadow transition-colors hover:bg-blue-50"
            >
              <Pencil :size="14" />
              Éditer
            </NuxtLink>
            <button
              class="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm text-red-700 shadow transition-colors hover:bg-red-50"
              @click="openDeleteModal(projet)"
            >
              <Trash2 :size="14" />
              Supprimer
            </button>
          </div>

          <!-- Badge type -->
          <span
            v-if="projet.type_travaux"
            class="absolute bottom-3 left-3 inline-flex items-center rounded-full bg-gray-900/80 backdrop-blur-sm px-2.5 py-0.5 text-xs font-medium text-white"
          >
            {{ projet.type_travaux.nom }}
          </span>
        </div>

        <!-- Infos -->
        <div class="p-5">
          <div class="flex items-start justify-between gap-3">
            <div class="flex-1 min-w-0">
              <h3 class="font-black text-gray-900 line-clamp-1">
                {{ projet.titre }}
              </h3>
              <p class="mt-1 text-sm text-gray-500 line-clamp-2">
                {{ projet.description }}
              </p>
            </div>

            <!-- Toggle statut -->
            <button
              @click="togglePublie(projet)"
              :class="[
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                projet.publie
                  ? 'bg-green-100 text-green-800 hover:bg-green-200'
                  : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
              ]"
            >
              <span class="h-1.5 w-1.5 rounded-full" :class="projet.publie ? 'bg-green-600' : 'bg-amber-600'" />
              {{ projet.publie ? "Publié" : "Brouillon" }}
            </button>
          </div>

          <!-- Métadonnées -->
          <div class="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
            <span v-if="projet.localisation" class="flex items-center gap-1">
              <MapPin :size="11" /> {{ projet.localisation }}
            </span>
            <span class="flex items-center gap-1">
              <Calendar :size="11" /> {{ formatDate(projet.date_realisation) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="py-16 text-center">
      <HardHat class="mx-auto mb-4 text-gray-300" :size="48" />
      <p class="font-medium text-gray-600">
        {{ search ? 'Aucun projet trouvé' : 'Aucun projet pour le moment' }}
      </p>
      <p class="mt-1 text-sm text-gray-400">
        {{ search ? 'Essayez une autre recherche' : 'Commencez par en créer un avec le bouton ci-dessus' }}
      </p>
    </div>

    <!-- Modal de suppression -->
    <AppModal 
      :open="Boolean(projetToDelete)" 
      title="Supprimer ce projet ?"
      :description="projetToDelete ? `Le projet ${projetToDelete.titre} sera supprimé définitivement.` : ''"
      confirm-label="Oui, supprimer" 
      cancel-label="Annuler" 
      confirm-variant="danger" 
      :busy="isDeleting"
      @close="closeDeleteModal" 
      @confirm="deleteProjet"
    >
      <p class="text-sm leading-relaxed text-slate-600">
        Cette action est irréversible.
      </p>
    </AppModal>
  </div>
</template>
