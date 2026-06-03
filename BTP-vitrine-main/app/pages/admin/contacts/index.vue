<script setup lang="ts">
import {
  Mail,
  Phone,
  Calendar,
  User,
  CheckCircle,
  Circle,
  Inbox,
  Filter,
  ChevronRight,
  RefreshCw,
  Send,
  Star,
  Archive,
  FileText,
  Briefcase,
  HelpCircle,
  MessageSquare,
  Search
} from 'lucide-vue-next'

definePageMeta({ layout: "admin" });
useAdminPage('Gestion des contacts')

const { getContacts, updateContact } = useApi();
const { data, refresh } = await getContacts();
const contacts = computed(() => data.value?.data ?? []);
const selected = ref<any>(null);
const filterLu = ref<boolean | null>(null);
const isLoading = ref(false);
const searchQuery = ref('');

const filtered = computed(() => {
  let result = contacts.value;

  if (filterLu.value !== null) {
    result = result.filter((c) => c.lu === filterLu.value);
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter((c) =>
      c.nom.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.message.toLowerCase().includes(query)
    );
  }

  return result;
});

const nonLus = computed(() => contacts.value.filter((c) => !c.lu).length);

const marquerLu = async (contact: any) => {
  if (contact.lu) return;
  await updateContact(contact.id, { lu: true });
  contact.lu = true;
  await refresh();
};

const formatDate = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(d));

const formatRelativeDate = (d: string) => {
  const date = new Date(d);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "Aujourd'hui";
  if (days === 1) return "Hier";
  if (days < 7) return `Il y a ${days} jours`;
  return formatDate(d);
};

// Nouveau mapping avec icônes Lucide
const sujetConfig: Record<string, { bg: string; text: string; icon: any; label: string }> = {
  devis: {
    bg: "bg-orange-100",
    text: "text-orange-700",
    icon: FileText,
    label: "Demande de devis"
  },
  information: {
    bg: "bg-blue-100",
    text: "text-blue-700",
    icon: HelpCircle,
    label: "Demande d'information"
  },
  partenariat: {
    bg: "bg-purple-100",
    text: "text-purple-700",
    icon: Briefcase,
    label: "Partenariat"
  },
  autre: {
    bg: "bg-gray-100",
    text: "text-gray-600",
    icon: MessageSquare,
    label: "Autre"
  },
};

const sujetLabels: Record<string, string> = {
  devis: "Demande de devis",
  information: "Demande d'information",
  partenariat: "Partenariat",
  autre: "Autre",
};

const refreshMessages = async () => {
  isLoading.value = true;
  await refresh();
  isLoading.value = false;
};

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};
</script>

<template>
  <div class="flex min-h-[calc(100dvh-8rem)] flex-col space-y-4 lg:h-[calc(100vh-8rem)] lg:space-y-6">
    <!-- En-tête (fixe) -->
    <div class="flex-shrink-0">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="flex flex-wrap items-center gap-2 text-2xl font-black text-gray-900 sm:gap-3 sm:text-3xl">
            Messages
            <span v-if="nonLus > 0"
              class="inline-flex items-center justify-center min-w-[32px] h-8 px-2 rounded-full bg-orange-500 text-white text-sm font-bold animate-pulse">
              {{ nonLus }} nouveau{{ nonLus > 1 ? 'x' : '' }}
            </span>
          </h1>
          <p class="mt-1 text-sm text-gray-500">
            Gérez les messages de contact reçus sur votre site
          </p>
        </div>
        <button @click="refreshMessages" :disabled="isLoading"
          class="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-50 sm:w-auto">
          <RefreshCw :size="16" :class="{ 'animate-spin': isLoading }" />
          Rafraîchir
        </button>
      </div>
    </div>

    <!-- Contenu principal avec hauteur fixe -->
    <div class="grid flex-1 gap-4 lg:min-h-0 lg:grid-cols-12 lg:gap-6">
      <!-- Liste des messages (scrollable individuellement) -->
      <div class="flex min-h-[360px] flex-col lg:col-span-5 lg:min-h-0 xl:col-span-4">
        <div class="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col h-full">
          <!-- Barre de recherche et filtres (fixe) -->
          <div class="flex-shrink-0 p-4 border-b border-gray-200 bg-gray-50/50">
            <!-- Recherche -->
            <div class="relative mb-3">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" :size="16" />
              <input v-model="searchQuery" type="text" placeholder="Rechercher un message..."
                class="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl outline-none text-sm text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all" />
            </div>

            <!-- Filtres -->
            <div class="flex gap-1.5">
              <button v-for="opt in [
                { label: 'Tous', value: null, icon: Inbox },
                { label: 'Non lus', value: false, icon: Circle, badge: nonLus },
                { label: 'Lus', value: true, icon: CheckCircle },
              ]" :key="String(opt.value)"
                class="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all"
                :class="filterLu === opt.value
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  " @click="filterLu = opt.value">
                <component :is="opt.icon" :size="14" />
                {{ opt.label }}
                <span v-if="opt.badge && opt.badge > 0" class="ml-1 text-xs"
                  :class="filterLu === opt.value ? 'text-orange-200' : 'text-orange-500'">
                  ({{ opt.badge }})
                </span>
              </button>
            </div>
          </div>

          <!-- Liste scrollable des messages -->
          <div class="flex-1 min-h-0 overflow-y-auto divide-y divide-gray-100">
            <button v-for="contact in filtered" :key="contact.id"
              class="w-full text-left p-4 transition-all hover:bg-gray-50/80 relative group" :class="[
                selected?.id === contact.id
                  ? 'bg-orange-50 border-l-4 border-l-orange-500'
                  : 'hover:border-l-4 hover:border-l-gray-200',
                !contact.lu && 'bg-amber-50/30'
              ]" @click="
                selected = contact;
              marquerLu(contact);
              ">
              <div class="flex items-start gap-3">
                <!-- Avatar -->
                <div class="relative shrink-0">
                  <div
                    class="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    {{ getInitials(contact.nom) }}
                  </div>
                  <div v-if="!contact.lu"
                    class="absolute -top-0.5 -right-0.5 w-3 h-3 bg-orange-500 rounded-full ring-2 ring-white animate-pulse" />
                </div>

                <!-- Contenu -->
                <div class="flex-1 min-w-0">
                  <div class="mb-1 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                    <p class="font-semibold text-gray-900 text-sm truncate">
                      {{ contact.nom }}
                    </p>
                    <span class="text-xs text-gray-400 shrink-0">
                      {{ formatRelativeDate(contact.created_at) }}
                    </span>
                  </div>
                  <p class="text-xs text-gray-500 truncate mb-1">
                    {{ contact.email }}
                  </p>
                  <p class="text-xs text-gray-400 line-clamp-2">
                    {{ contact.message }}
                  </p>
                  <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span class="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
                      :class="sujetConfig[contact.sujet]?.bg + ' ' + sujetConfig[contact.sujet]?.text">
                      <component :is="sujetConfig[contact.sujet]?.icon" :size="12" />
                      {{ sujetConfig[contact.sujet]?.label }}
                    </span>
                    <ChevronRight :size="14" class="text-gray-300 group-hover:text-orange-400 transition-colors" />
                  </div>
                </div>
              </div>
            </button>

            <!-- Empty state liste -->
            <div v-if="!filtered.length" class="py-16 text-center">
              <Inbox class="mx-auto mb-3 text-gray-300" :size="40" />
              <p class="text-sm font-medium text-gray-500">Aucun message</p>
              <p class="text-xs text-gray-400 mt-1">
                {{ searchQuery ? 'Aucun résultat pour cette recherche' : 'Tous les messages sont lus' }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Détail du message (scrollable individuellement) -->
      <div class="flex min-h-[420px] flex-col lg:col-span-7 lg:min-h-0 xl:col-span-8">
        <div v-if="selected" class="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col h-full">
          <!-- Header avec gradient (fixe) -->
          <div class="flex-shrink-0 bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-5 rounded-t-2xl">
            <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div class="flex items-center gap-4 min-w-0">
                <div
                  class="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-black text-xl shadow-lg flex-shrink-0">
                  {{ getInitials(selected.nom) }}
                </div>
                <div class="text-white min-w-0">
                  <p class="font-black text-xl truncate">
                    {{ selected.nom }}
                  </p>
                  <a :href="`mailto:${selected.email}`"
                    class="text-orange-100 text-sm hover:text-white transition-colors flex items-center gap-1 break-all">
                    <Mail :size="14" class="flex-shrink-0" />
                    <span class="truncate">{{ selected.email }}</span>
                  </a>
                </div>
              </div>
              <span
                class="inline-flex w-fit flex-shrink-0 items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm sm:ml-2">
                <component :is="sujetConfig[selected.sujet]?.icon" :size="12" />
                {{ sujetConfig[selected.sujet]?.label }}
              </span>
            </div>
          </div>

          <!-- Infos (fixe) -->
          <div class="flex-shrink-0 px-6 py-4 border-b border-gray-100 bg-gray-50/30">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Phone :size="14" class="text-gray-500" />
                </div>
                <div class="min-w-0">
                  <p class="text-xs text-gray-400">Téléphone</p>
                  <a v-if="selected.telephone" :href="`tel:${selected.telephone}`"
                    class="text-gray-900 font-medium text-sm hover:text-orange-500 transition-colors break-all">
                    {{ selected.telephone }}
                  </a>
                  <p v-else class="text-gray-400 text-sm">Non renseigné</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Calendar :size="14" class="text-gray-500" />
                </div>
                <div>
                  <p class="text-xs text-gray-400">Reçu le</p>
                  <p class="text-gray-900 font-medium text-sm">
                    {{ formatDate(selected.created_at) }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Message (scrollable) -->
          <div class="flex-1 min-h-0 overflow-y-auto p-6">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-1 h-5 bg-orange-500 rounded-full"></div>
              <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Message
              </p>
            </div>
            <div class="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <p class="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap break-words">
                {{ selected.message }}
              </p>
            </div>
          </div>

          <!-- Actions (fixe) -->
          <div class="flex-shrink-0 px-6 pb-6 flex flex-col sm:flex-row gap-3">
            <a :href="`mailto:${selected.email}?subject=Re: Votre demande - ${sujetLabels[selected.sujet]}&body=Bonjour ${selected.nom},%0D%0A%0D%0A%0D%0A%0D%0ACordialement,%0D%0AL'équipe`"
              target="_blank"
              class="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-all">
              <Mail :size="18" />
              Répondre par email
            </a>

            <NuxtLink :to="`/admin/contacts/reply/${selected.id}`"
              class="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-all hover:shadow-lg group">
              <Send :size="18" class="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              Répondre depuis l'application
            </NuxtLink>
          </div>
        </div>

        <!-- Empty state détail -->
        <div v-else
          class="flex h-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gradient-to-br from-gray-50 to-white p-6 text-center sm:p-12">
          <div class="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
            <Mail :size="32" class="text-gray-400" />
          </div>
          <p class="text-gray-500 font-semibold text-lg mt-4">Aucun message sélectionné</p>
          <p class="text-gray-400 text-sm mt-1">
            Cliquez sur un message dans la liste pour afficher son contenu
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
