export const useUpload = () => {
  const { uploadMedia } = useApi();
  const loading = ref(false);
  const error = ref<string | null>(null);
  const preview = ref<string | null>(null);

  const upload = async (file: File): Promise<string | null> => {
    // Validation locale
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      error.value = "Format non autorisé (jpg, png, webp uniquement)";
      return null;
    }

    if (file.size > 5 * 1024 * 1024) {
      error.value = "Fichier trop lourd (5Mo maximum)";
      return null;
    }

    // Aperçu local immédiat
    preview.value = URL.createObjectURL(file);

    loading.value = true;
    error.value = null;

    try {
      const data = await uploadMedia(file);

      return data.url;
    } catch (e: any) {
      error.value = e?.data?.message ?? "Erreur lors de l'upload";
      preview.value = null;
      return null;
    } finally {
      loading.value = false;
    }
  };

  const reset = () => {
    const currentPreview = preview.value;
    preview.value = null;
    error.value = null;
    if (currentPreview) URL.revokeObjectURL(currentPreview);
  };

  return {
    upload,
    reset,
    loading,
    error,
    preview,
  };
};
