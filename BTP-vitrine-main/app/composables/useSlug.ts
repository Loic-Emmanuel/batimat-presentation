export const useSlug = () => {
  const slugify = (text: string): string => {
    return text
      .toString()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Supprime accents
      .replace(/[^a-z0-9\s-]/g, "") // Supprime caractères spéciaux
      .trim()
      .replace(/\s+/g, "-") // Espaces → tirets
      .replace(/-+/g, "-"); // Tirets multiples → un seul
  };

  // Génère le slug automatiquement depuis un titre (réactif)
  const autoSlug = (titre: Ref<string>) => {
    return computed(() => slugify(titre.value));
  };

  return { slugify, autoSlug };
};
