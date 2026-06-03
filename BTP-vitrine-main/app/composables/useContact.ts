import { z } from "zod";

const schema = z.object({
  nom: z.string().min(2, "Le nom est requis"),
  email: z.string().email("Email invalide"),
  telephone: z.string().optional(),
  sujet: z.enum(["devis", "information", "partenariat", "autre"]),
  message: z.string().min(10, "Le message est trop court"),
});

export type ContactForm = z.infer<typeof schema>;

export const useContact = () => {
  const { createContact } = useApi();
  const loading = ref(false);
  const success = ref(false);
  const error = ref<string | null>(null);

  const form = reactive<ContactForm>({
    nom: "",
    email: "",
    telephone: "",
    sujet: "information",
    message: "",
  });

  const errors = reactive<Partial<Record<keyof ContactForm, string>>>({});

  const validate = (): boolean => {
    const result = schema.safeParse(form);

    // Reset erreurs
    Object.keys(errors).forEach((k) => delete errors[k as keyof ContactForm]);

    if (!result.success) {
      result.error.errors.forEach((e) => {
        const field = e.path[0] as keyof ContactForm;
        errors[field] = e.message;
      });
      return false;
    }

    return true;
  };

  const submit = async () => {
    if (!validate()) return;

    loading.value = true;
    error.value = null;

    try {
      await createContact({ ...form });
      success.value = true;

      // Reset formulaire
      Object.assign(form, {
        nom: "",
        email: "",
        telephone: "",
        sujet: "information",
        message: "",
      });
    } catch (e: any) {
      error.value = e?.data?.message ?? "Une erreur est survenue";
    } finally {
      loading.value = false;
    }
  };

  return {
    form,
    errors,
    loading,
    success,
    error,
    submit,
  };
};
