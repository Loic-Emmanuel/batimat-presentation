<script setup lang="ts">
import { Mail, Send, ArrowLeft, Phone, Calendar, Tag, AlertCircle, Loader2, Paperclip, X, ChevronDown, ChevronUp, CheckCircle } from 'lucide-vue-next'

definePageMeta({ layout: "admin" });
useAdminPage('Repondre au message')

const route = useRoute();
const router = useRouter();
const messageId = computed(() => parseInt(route.params.id as string));

const isLoading = ref(true);
const isSending = ref(false);
const contact = ref<any>(null);
const successMessage = ref<{ title: string; message: string } | null>(null);
const errorMessage = ref<{ title: string; message: string } | null>(null);
const quoteExpanded = ref(false);
const charCount = computed(() => replyForm.message.length);
const wordCount = computed(() => replyForm.message.split(/\s+/).filter(w => w.length).length);

const replyForm = reactive({
  subject: '',
  message: '',
  ccMe: true,
  attachments: [] as File[],
});

const subjectSuggestions = ref([
  'Merci pour votre message',
  'Réponse à votre demande',
  'Suite de notre échange',
  'Informations complémentaires',
  'Devis personnalisé',
]);

const {
  getContactById,
  updateContact,
  uploadMedia,
  sendContactReply,
} = useApi();

const sujetLabels: Record<string, string> = {
  devis: "Demande de devis",
  information: "Demande d'information",
  partenariat: "Partenariat",
  autre: "Autre",
};

const getSujetLabel = (sujet: string) => sujetLabels[sujet] || sujet;

const sujetColors: Record<string, string> = {
  devis: "bg-orange-100 text-orange-700",
  information: "bg-blue-100 text-blue-700",
  partenariat: "bg-purple-100 text-purple-700",
  autre: "bg-gray-100 text-gray-600",
};

const loadContact = async () => {
  isLoading.value = true;
  try {
    const found = await getContactById(messageId.value);
    contact.value = found;
    replyForm.subject = `Re : ${getSujetLabel(found.sujet)} — ${found.nom}`;
    if (!found.lu) {
      await updateContact(found.id, { lu: true });
      found.lu = true;
    }
  } catch (err: any) {
    errorMessage.value = {
      title: err?.statusCode === 404 ? 'Message introuvable' : 'Erreur',
      message: err?.data?.message || 'Impossible de charger le message',
    };
  } finally {
    isLoading.value = false;
  }
};

const formatDate = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(new Date(d));

const getInitials = (name: string) =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const handleAttachment = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const files = Array.from(input.files || []);
  const maxSize = 10 * 1024 * 1024;
  const allowedTypes = ['image/jpeg','image/png','image/webp','application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  for (const file of files) {
    if (replyForm.attachments.length >= 5) {
      errorMessage.value = { title: 'Trop de fichiers', message: 'Maximum 5 fichiers.' };
      break;
    }
    if (!allowedTypes.includes(file.type) && !file.type.startsWith('image/')) {
      errorMessage.value = { title: 'Format non supporté', message: `${file.name} : format non supporté.` };
      continue;
    }
    if (file.size > maxSize) {
      errorMessage.value = { title: 'Fichier trop volumineux', message: `${file.name} dépasse 10MB.` };
      continue;
    }
    replyForm.attachments.push(file);
  }
  input.value = '';
};

const removeAttachment = (index: number) => replyForm.attachments.splice(index, 1);

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

const submitReply = async () => {
  if (!replyForm.subject.trim()) {
    errorMessage.value = { title: 'Objet requis', message: 'Veuillez saisir un objet.' };
    return;
  }
  if (!replyForm.message.trim()) {
    errorMessage.value = { title: 'Message requis', message: 'Veuillez saisir votre message.' };
    return;
  }
  if (!contact.value) return;

  isSending.value = true;
  errorMessage.value = null;

  try {
    const attachmentUrls: string[] = [];
    for (const file of replyForm.attachments) {
      const uploaded = await uploadMedia(file);
      attachmentUrls.push(uploaded.url);
    }

    await sendContactReply({
      to: contact.value.email,
      toName: contact.value.nom,
      subject: replyForm.subject,
      message: replyForm.message,
      ccMe: replyForm.ccMe,
      attachments: attachmentUrls,
      originalMessage: {
        sujet: contact.value.sujet,
        message: contact.value.message,
        date: contact.value.created_at,
      },
    });

    successMessage.value = {
      title: 'Message envoyé',
      message: `Votre réponse a été envoyée à ${contact.value.email}`,
    };
    setTimeout(() => router.push('/admin/contacts'), 2000);
  } catch (err: any) {
    errorMessage.value = {
      title: "Erreur d'envoi",
      message: err?.data?.message || "Impossible d'envoyer le message",
    };
  } finally {
    isSending.value = false;
  }
};

onMounted(() => {
  loadContact();
  const handleKeydown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      submitReply();
    }
  };
  window.addEventListener('keydown', handleKeydown);
  return () => window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <div class="flex min-h-[calc(100dvh-8rem)] flex-col overflow-visible lg:h-[calc(100vh-8rem)] lg:overflow-hidden">

    <!-- Topbar -->
    <div class="mb-4 flex flex-shrink-0 items-center justify-between gap-3 sm:mb-5">
      <NuxtLink
        to="/admin/contacts"
        class="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors group"
      >
        <ArrowLeft :size="16" class="group-hover:-translate-x-0.5 transition-transform" />
        Retour aux messages
      </NuxtLink>
      <span class="text-xs text-gray-400 hidden sm:flex items-center gap-1.5">
        <kbd>Ctrl</kbd> + <kbd>Enter</kbd> pour envoyer
      </span>
    </div>

    <!-- Alerts -->
    <div class="flex-shrink-0 space-y-2 mb-4">
      <AppAlert v-if="successMessage" type="success" :title="successMessage.title" :message="successMessage.message" @close="successMessage = null" />
      <AppAlert v-if="errorMessage" type="error" :title="errorMessage.title" :message="errorMessage.message" @close="errorMessage = null" />
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="flex-1 flex items-center justify-center">
      <div class="text-center">
        <Loader2 class="mx-auto mb-3 animate-spin text-orange-400" :size="36" />
        <p class="text-sm text-gray-400">Chargement du message...</p>
      </div>
    </div>

    <!-- 404 -->
    <div v-else-if="!contact" class="flex-1 flex items-center justify-center text-center">
      <div>
        <AlertCircle class="mx-auto mb-4 text-gray-300" :size="48" />
        <p class="font-medium text-gray-600 mb-3">Message introuvable</p>
        <NuxtLink to="/admin/contacts" class="inline-flex items-center gap-2 text-sm text-orange-500 hover:underline">
          <ArrowLeft :size="14" /> Retour à la liste
        </NuxtLink>
      </div>
    </div>

    <!-- Compose card -->
    <div v-else class="mx-auto flex w-full max-w-3xl flex-1 flex-col lg:min-h-0">
      <div class="flex-1 min-h-0 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">

        <!-- Recipient header -->
        <div class="flex-shrink-0 flex flex-col gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
          <div class="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0">
            {{ getInitials(contact.nom) }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-semibold text-gray-900 text-sm">{{ contact.nom }}</span>
              <span class="text-gray-400 text-sm">·</span>
              <a :href="`mailto:${contact.email}`" class="text-sm text-orange-500 hover:underline truncate">
                {{ contact.email }}
              </a>
              <span
                class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium sm:ml-auto"
                :class="sujetColors[contact.sujet]"
              >
                {{ getSujetLabel(contact.sujet) }}
              </span>
            </div>
            <p class="text-xs text-gray-400 mt-0.5">Reçu le {{ formatDate(contact.created_at) }}</p>
          </div>
        </div>

        <!-- Subject -->
        <div class="flex-shrink-0 flex flex-col gap-2 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:gap-3 sm:px-6">
          <span class="w-14 flex-shrink-0 text-xs font-semibold uppercase tracking-wider text-gray-400">Objet</span>
          <input
            v-model="replyForm.subject"
            type="text"
            class="flex-1 text-sm text-gray-900 outline-none placeholder-gray-300 bg-transparent"
            placeholder="Objet de votre message"
          />
        </div>

        <!-- Subject suggestions -->
        <div class="flex-shrink-0 flex items-center gap-2 overflow-x-auto border-b border-gray-100 bg-gray-50/50 px-4 py-2.5 sm:px-6">
          <span class="text-xs text-gray-400 flex-shrink-0">Suggestion :</span>
          <button
            v-for="s in subjectSuggestions"
            :key="s"
            @click="replyForm.subject = s"
            class="flex-shrink-0 text-xs px-2.5 py-1 rounded-full border border-gray-200 text-gray-500 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 transition-all"
          >
            {{ s }}
          </button>
        </div>

        <!-- Textarea (scrollable) -->
        <div class="flex-1 min-h-0 overflow-y-auto flex flex-col">
          <textarea
            v-model="replyForm.message"
            class="min-h-[260px] flex-1 resize-none px-4 py-4 text-sm leading-relaxed text-gray-800 outline-none placeholder-gray-300 sm:px-6 sm:py-5 lg:min-h-[200px]"
            placeholder="Écrivez votre réponse ici..."
          />

          <!-- Quoted original message -->
          <div class="mx-4 mb-2 border-t border-gray-100 sm:mx-6">
            <button
              @click="quoteExpanded = !quoteExpanded"
              class="flex items-center gap-2 py-2.5 text-xs text-gray-400 hover:text-gray-600 transition-colors w-full group"
            >
              <div class="flex gap-0.5">
                <span class="w-1 h-3.5 bg-gray-300 group-hover:bg-orange-400 rounded-full transition-colors"></span>
                <span class="w-1 h-3.5 bg-gray-200 group-hover:bg-orange-300 rounded-full transition-colors"></span>
              </div>
              <span>Message original — {{ contact.nom }}, {{ formatDate(contact.created_at) }}</span>
              <ChevronDown v-if="!quoteExpanded" :size="14" class="ml-auto" />
              <ChevronUp v-else :size="14" class="ml-auto" />
            </button>
            <div v-if="quoteExpanded" class="pl-4 border-l-2 border-gray-200 pb-4">
              <p class="text-xs text-gray-500 leading-relaxed whitespace-pre-wrap">{{ contact.message }}</p>
            </div>
          </div>
        </div>

        <!-- Attachments list -->
        <div v-if="replyForm.attachments.length" class="flex-shrink-0 flex flex-wrap gap-2 px-4 pb-3 sm:px-6">
          <div
            v-for="(file, i) in replyForm.attachments"
            :key="i"
            class="inline-flex items-center gap-1.5 bg-gray-100 rounded-lg px-3 py-1.5 text-xs text-gray-600"
          >
            <Paperclip :size="12" class="text-gray-400" />
            <span class="max-w-[140px] truncate">{{ file.name }}</span>
            <span class="text-gray-400">({{ formatFileSize(file.size) }})</span>
            <button @click="removeAttachment(i)" class="ml-1 hover:text-red-500 transition-colors">
              <X :size="12" />
            </button>
          </div>
        </div>

        <!-- Toolbar / footer -->
        <div class="flex-shrink-0 border-t border-gray-100 bg-gray-50/30 px-4 py-4 sm:px-6">
          <div class="flex flex-wrap items-center gap-3">

          <!-- Attach -->
          <label class="p-2 rounded-lg text-gray-400 hover:text-orange-500 hover:bg-orange-50 cursor-pointer transition-all" title="Joindre un fichier">
            <Paperclip :size="18" />
            <input type="file" multiple class="hidden" @change="handleAttachment" />
          </label>

          <!-- CC me -->
          <label class="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer select-none">
            <input v-model="replyForm.ccMe" type="checkbox" class="w-3.5 h-3.5 rounded border-gray-300 text-orange-500 focus:ring-orange-500" />
            Copie à moi
          </label>

          <!-- Stats -->
          <span class="text-xs text-gray-300 ml-2 hidden sm:block">{{ wordCount }} mot{{ wordCount > 1 ? 's' : '' }}</span>

          <!-- Spacer -->
          <div class="hidden flex-1 sm:block" />

          <!-- Cancel -->
          <NuxtLink
            to="/admin/contacts"
            class="flex-1 rounded-xl px-4 py-2 text-center text-sm text-gray-500 transition-all hover:bg-gray-100 sm:flex-none"
          >
            Annuler
          </NuxtLink>

          <!-- Send -->
          <button
            @click="submitReply"
            :disabled="isSending"
            class="group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-orange-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            <Loader2 v-if="isSending" class="animate-spin" :size="16" />
            <Send v-else :size="16" class="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            {{ isSending ? 'Envoi…' : 'Envoyer' }}
          </button>
          </div>
        </div>

      </div>

      <!-- Bottom hint -->
      <p class="text-center text-xs text-gray-400 mt-3">
        <kbd>Ctrl</kbd> + <kbd>Enter</kbd> pour envoyer rapidement
      </p>
    </div>

  </div>
</template>

<style scoped>
kbd {
  font-family: monospace;
  font-size: 0.7rem;
  padding: 0.125rem 0.4rem;
  background: rgb(243 244 246);
  border-radius: 0.25rem;
  box-shadow: inset 0 -1px 0 rgb(209 213 219);
}
</style>
