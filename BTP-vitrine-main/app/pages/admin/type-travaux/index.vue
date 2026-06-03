<template>
  <div class="space-y-4 sm:space-y-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-gray-900 sm:text-3xl">Types de travaux</h1>
        <p class="mt-1 text-sm text-gray-500">
          Gerez tous les types de travaux dans cette section
        </p>
      </div>
      <button
        type="button"
        class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600 sm:w-auto"
        @click="openCreateModal"
      >
        <Plus :size="18" />
        Ajouter
      </button>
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

    <div v-if="loading" class="py-10 text-center">
      <Loader2 class="mx-auto mb-2 animate-spin text-gray-400" />
      <p class="text-gray-500">Chargement des types de travaux...</p>
    </div>

    <div
      v-else-if="typeTravaux.length > 0"
      class="space-y-3"
    >
      <div class="grid gap-3 sm:hidden">
        <div
          v-for="item in typeTravaux"
          :key="item.id"
          class="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        >
          <p class="truncate font-semibold text-gray-900">{{ item.nom }}</p>
          <code class="mt-2 inline-block max-w-full truncate rounded bg-gray-100 px-2 py-1 text-xs text-gray-500">
            {{ item.slug }}
          </code>

          <div class="mt-4 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3">
            <button
              type="button"
              class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700 transition-colors hover:bg-blue-100"
              @click="openEditModal(item)"
            >
              <Edit2 :size="15" />
              Editer
            </button>
            <button
              type="button"
              class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 transition-colors hover:bg-red-100"
              @click="openDeleteModal(item)"
            >
              <Trash2 :size="15" />
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <div class="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm sm:block">
        <table class="w-full">
          <thead class="border-b border-gray-200 bg-gray-50">
            <tr>
              <th
                class="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-700"
              >
                Nom
              </th>
              <th
                class="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-700"
              >
                Slug
              </th>
              <th
                class="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-700"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
            v-for="item in typeTravaux"
            :key="item.id"
            class="border-b border-gray-100 transition-colors hover:bg-gray-50"
            >
              <td class="px-6 py-4 font-medium text-gray-900">{{ item.nom }}</td>
              <td class="px-6 py-4 text-sm text-gray-500">
                <code class="rounded bg-gray-100 px-2 py-1 text-xs">{{
                  item.slug
                }}</code>
              </td>
              <td class="space-x-2 px-6 py-4">
                <button
                  type="button"
                  class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-sm text-blue-700 transition-colors hover:bg-blue-100"
                  @click="openEditModal(item)"
                >
                  <Edit2 :size="16" />
                  Editer
                </button>
                <button
                  type="button"
                  class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-700 transition-colors hover:bg-red-100"
                  @click="openDeleteModal(item)"
                >
                  <Trash2 :size="16" />
                  Supprimer
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="py-16 text-center">
      <FolderOpen class="mx-auto mb-4 text-gray-300" :size="48" />
      <p class="font-medium text-gray-600">
        Aucun type de travaux pour le moment
      </p>
      <p class="mt-1 text-sm text-gray-400">
        Commencez par en créer un avec le bouton ci-dessus
      </p>
    </div>

    <!-- Modal de création/édition -->
    <AppModal
      :open="isFormModalOpen"
      :title="
        editingTypeTravaux
          ? 'Éditer le type de travaux'
          : 'Ajouter un type de travaux'
      "
      :description="
        editingTypeTravaux
          ? 'Mettez à jour les informations du type de travaux'
          : 'Créez un nouveau type de travaux'
      "
      confirm-label="Enregistrer"
      cancel-label="Annuler"
      :busy="isSaving"
      @close="closeFormModal"
      @confirm="saveTypeTravaux"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">
            Nom du type de travaux
          </label>
          <input
            v-model="formData.nom"
            type="text"
            placeholder="Ex: Maçonnerie, Électricité, Plomberie"
            class="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
          />
          <p v-if="formErrors.nom" class="mt-1 text-sm text-red-600">
            {{ formErrors.nom }}
          </p>
        </div>
      </div>
    </AppModal>

    <!-- Modal de suppression -->
    <AppModal
      :open="Boolean(itemToDelete)"
      title="Supprimer ce type de travaux ?"
      :description="
        itemToDelete
          ? `Le type de travaux ${itemToDelete.nom} sera supprimé définitivement.`
          : ''
      "
      confirm-label="Oui, supprimer"
      cancel-label="Annuler"
      confirm-variant="danger"
      :busy="isDeleting"
      @close="closeDeleteModal"
      @confirm="deleteTypeTravaux"
    >
      <p class="text-sm leading-relaxed text-slate-600">
        Cette action est irréversible.
      </p>
    </AppModal>
  </div>
</template>

<script setup lang="ts">
import { Edit2, Loader2, Plus, Trash2, FolderOpen } from "lucide-vue-next";
import type { TypeTravaux } from "~/types";

definePageMeta({
  layout: "admin",
  middleware: "auth",
});

useAdminPage("Gestion des types de travaux");

type PageMessage = {
  title?: string;
  message: string;
};

const typeTravaux = ref<TypeTravaux[]>([]);
const loading = ref(true);
const isSaving = ref(false);
const isDeleting = ref(false);
const errorMessage = ref<PageMessage | null>(null);
const successMessage = ref<PageMessage | null>(null);
const deleteTargetId = ref<number | null>(null);
const isFormModalOpen = ref(false);
const editingTypeTravaux = ref<TypeTravaux | null>(null);

const formData = reactive({
  nom: "",
});

const formErrors = reactive({
  nom: "",
});

const { consumeFlashMessage } = useFeedbackMessage("type-travaux-feedback");
const {
  fetchTypeTravaux,
  deleteTypeTravaux: deleteRequest,
  createTypeTravaux,
  updateTypeTravaux,
} = useApi();

const itemToDelete = computed(
  () => typeTravaux.value.find((t) => t.id === deleteTargetId.value) ?? null,
);

onMounted(async () => {
  const flashMessage = consumeFlashMessage();
  if (flashMessage) {
    successMessage.value = {
      title: flashMessage.title,
      message: flashMessage.message,
    };
  }

  await loadTypeTravaux();
});

const loadTypeTravaux = async () => {
  loading.value = true;
  try {
    const response = await fetchTypeTravaux();
    typeTravaux.value = response.data || [];
  } catch (err: any) {
    errorMessage.value = {
      title: "Chargement impossible",
      message:
        err?.data?.message || "Erreur lors du chargement des types de travaux",
    };
    console.error("Erreur:", err);
  } finally {
    loading.value = false;
  }
};

const resetForm = () => {
  formData.nom = "";
  formErrors.nom = "";
  editingTypeTravaux.value = null;
};

const openCreateModal = () => {
  resetForm();
  isFormModalOpen.value = true;
  errorMessage.value = null;
};

const openEditModal = (item: TypeTravaux) => {
  resetForm();
  editingTypeTravaux.value = item;
  formData.nom = item.nom;
  isFormModalOpen.value = true;
  errorMessage.value = null;
};

const closeFormModal = () => {
  if (isSaving.value) return;
  isFormModalOpen.value = false;
  resetForm();
};

const validateForm = (): boolean => {
  formErrors.nom = "";

  if (!formData.nom.trim()) {
    formErrors.nom = "Le nom du type de travaux est requis";
    return false;
  }

  if (formData.nom.length > 100) {
    formErrors.nom = "Le nom ne doit pas dépasser 100 caractères";
    return false;
  }

  return true;
};

const saveTypeTravaux = async () => {
  if (!validateForm()) return;

  isSaving.value = true;
  errorMessage.value = null;

  try {
    const payload = { nom: formData.nom.trim() };

    if (editingTypeTravaux.value) {
      // Mise à jour
      await updateTypeTravaux(editingTypeTravaux.value.id, payload);
      const index = typeTravaux.value.findIndex(
        (t) => t.id === editingTypeTravaux.value!.id,
      );
      if (index !== -1) {
        // Recalculer le slug basé sur le nom
        const slug = formData.nom
          .trim()
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^\w\s-]/g, "")
          .replace(/[\s_-]+/g, "-")
          .replace(/^-+|-+$/g, "");
        typeTravaux.value[index] = {
          ...editingTypeTravaux.value,
          nom: formData.nom.trim(),
          slug,
        };
      }
      successMessage.value = {
        title: "Type de travaux mis à jour",
        message: `${formData.nom} a été mis à jour avec succès.`,
      };
    } else {
      // Création
      const result = await createTypeTravaux(payload);
      // Recalculer le slug basé sur le nom
      const slug = formData.nom
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      typeTravaux.value.push({
        id: result.id,
        nom: formData.nom.trim(),
        slug,
      });
      successMessage.value = {
        title: "Type de travaux créé",
        message: `${formData.nom} a été créé avec succès.`,
      };
    }
    isFormModalOpen.value = false;
    resetForm();
  } catch (err: any) {
    errorMessage.value = {
      title: "Erreur",
      message:
        err?.data?.message ||
        "Erreur lors de l'enregistrement du type de travaux",
    };
    console.error("Erreur:", err);
  } finally {
    isSaving.value = false;
  }
};

const openDeleteModal = (item: TypeTravaux) => {
  deleteTargetId.value = item.id;
  errorMessage.value = null;
};

const closeDeleteModal = () => {
  if (isDeleting.value) return;
  deleteTargetId.value = null;
};

const deleteTypeTravaux = async () => {
  if (!itemToDelete.value) return;

  isDeleting.value = true;
  errorMessage.value = null;
  const itemId = itemToDelete.value.id;
  const itemName = itemToDelete.value.nom;

  try {
    await deleteRequest(itemId);
    typeTravaux.value = typeTravaux.value.filter((t) => t.id !== itemId);
    successMessage.value = {
      title: "Type de travaux supprimé",
      message: `${itemName} a été supprimé avec succès.`,
    };
    deleteTargetId.value = null;
  } catch (err: any) {
    deleteTargetId.value = null;
    errorMessage.value = {
      title: "Suppression impossible",
      message:
        err?.data?.message ||
        "Erreur lors de la suppression du type de travaux",
    };
  } finally {
    isDeleting.value = false;
  }
};
</script>
