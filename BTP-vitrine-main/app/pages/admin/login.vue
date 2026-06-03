<script setup lang="ts">
import { Mail, Lock, Eye, EyeOff, Check, AlertCircle, Loader2, LogIn, ArrowLeft } from 'lucide-vue-next'

definePageMeta({ layout: false })

const { login, isAuthenticated, loadUser } = useAuth()

const form = reactive({
  email: '',
  password: '',
  remember_me: false,
})

const loading = ref(false)
const error = ref<string | null>(null)
const showPwd = ref(false)
const fieldErrors = reactive({
  email: '',
  password: ''
})

onMounted(async () => {
  await loadUser()
  if (isAuthenticated.value) {
    await navigateTo('/admin')
  }
})

const toggleRememberMe = () => {
  form.remember_me = !form.remember_me
}

const validateForm = (): boolean => {
  fieldErrors.email = ''
  fieldErrors.password = ''

  if (!form.email.trim()) {
    fieldErrors.email = 'L\'adresse email est requise'
    return false
  }

  if (!form.email.includes('@')) {
    fieldErrors.email = 'Veuillez entrer une adresse email valide'
    return false
  }

  if (!form.password.trim()) {
    fieldErrors.password = 'Le mot de passe est requis'
    return false
  }

  if (form.password.length < 6) {
    fieldErrors.password = 'Le mot de passe doit contenir au moins 6 caractères'
    return false
  }

  return true
}

const submit = async (e: Event) => {
  e.preventDefault()

  if (!validateForm()) {
    error.value = null
    return
  }

  loading.value = true
  error.value = null
  try {
    await login(form)
    await navigateTo('/admin')
  } catch (e: any) {
    // Récupérer le message d'erreur du serveur
    error.value = e?.data?.message || e?.message || 'Une erreur est survenue'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-[#0a0f1a] to-[#0d1422] flex items-center justify-center px-4 py-8">

    <!-- Déco background améliorée -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        class="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] sm:w-[800px] h-[500px] sm:h-[800px] bg-orange-500/10 rounded-full blur-3xl animate-pulse" />
      <div
        class="absolute bottom-0 right-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-blue-500/5 rounded-full blur-3xl" />
      <div
        class="absolute top-1/3 -left-40 sm:-left-64 w-64 sm:w-96 h-64 sm:h-96 bg-orange-400/5 rounded-full blur-3xl" />
    </div>

    <div class="relative w-full max-w-md">

      <!-- Logo avec espace pour image -->
      <div class="flex items-center mb-6 sm:mb-10 group cursor-pointer" @click="navigateTo('/')">
        <!-- Zone image du logo -->
        <div
          class="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-l-lg sm:rounded-l-xl flex items-center justify-center shrink-0 shadow-lg">
          <!-- SVG par défaut (à remplacer par ton image) -->
          <svg class="w-5 sm:w-6 h-5 sm:h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" fill="rgba(255,255,255,0.3)" />
          </svg>
        </div>
        <!-- Texte du logo -->
        <div
          class="h-10 sm:h-14 bg-gradient-to-r from-[#1a2b3f] to-[#0f1a2a] rounded-r-lg sm:rounded-r-xl px-3 sm:px-5 flex flex-col justify-center border-r border-t border-b border-[#1a2d45] shadow-lg">
          <span class="font-black text-white text-xs sm:text-sm tracking-wider leading-none font-syne truncate">
            BATIMAT
          </span>
          <span class="text-orange-400/60 text-[7px] sm:text-[9px] tracking-[0.2em] mt-0.5 font-semibold">
            ADMIN
          </span>
        </div>
      </div>

      <!-- Card avec meilleur contraste -->
      <div
        class="relative bg-[#0d1624]/90 backdrop-blur-sm border border-[#1e2d44] rounded-xl sm:rounded-2xl p-5 sm:p-8 shadow-2xl">

        <!-- Accent coin -->
        <div class="absolute top-0 right-0 w-16 h-16 sm:w-20 sm:h-20 overflow-hidden pointer-events-none">
          <div class="absolute top-0 right-0 w-0 h-0 border-solid"
            style="border-width:0 64px 64px 0; border-color:transparent rgba(249,115,22,0.08) transparent transparent" />
        </div>

        <h1 class="text-2xl sm:text-3xl font-black text-white mb-1 sm:mb-2 font-syne tracking-tight">Connexion</h1>
        <p class="text-blue-200/60 text-xs sm:text-sm mb-3 sm:mb-4">Accès réservé aux administrateurs</p>

        <!-- Diviseur orange → bleu -->
        <div class="w-12 h-1 rounded-full mb-6 sm:mb-8 bg-gradient-to-r from-orange-500 via-orange-400 to-blue-500" />

        <!-- Erreur plus visible -->
        <div v-if="error"
          class="flex items-center justify-center gap-2 sm:gap-3 bg-red-500/15 border border-red-500/30 rounded-lg sm:rounded-xl px-3 sm:px-4 py-3 sm:py-4 mb-4 sm:mb-6 backdrop-blur-sm">
          <AlertCircle class="text-red-400 shrink-0" :size="16" />
          <p class="text-red-300 text-center text-xs sm:text-sm font-medium">{{ error }}</p>
        </div>

        <!-- Formulaire -->
        <form @submit="submit" class="space-y-4 sm:space-y-6">
          <!-- Email -->
          <div>
            <label class="flex items-center gap-2 text-xs font-bold text-blue-300 uppercase tracking-wider mb-2">
              <Mail class="w-3 h-3 sm:w-3.5 sm:h-3.5 text-orange-400" />
              Email
            </label>
            <input v-model="form.email" type="email" placeholder="admin@batimat.fr"
              class="w-full px-3 sm:px-4 py-2.5 sm:py-3.5 bg-[#0a111c] border transition-colors duration-200 rounded-lg sm:rounded-xl outline-none text-white placeholder-[#2a3a55] text-sm"
              :class="fieldErrors.email
                ? 'border-red-500/50 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                : 'border-[#1e3048] focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'" />
            <p v-if="fieldErrors.email" class="text-red-400 text-xs mt-1.5">{{ fieldErrors.email }}</p>
          </div>

          <!-- Password -->
          <div>
            <label class="flex items-center gap-2 text-xs font-bold text-blue-300 uppercase tracking-wider mb-2">
              <Lock class="w-3 h-3 sm:w-3.5 sm:h-3.5 text-orange-400" />
              Mot de passe
            </label>
            <div class="relative flex items-center">
              <input v-model="form.password" :type="showPwd ? 'text' : 'password'" placeholder="••••••••"
                class="w-full pl-3 sm:pl-4 pr-10 sm:pr-12 py-2.5 sm:py-3.5 bg-[#0a111c] border transition-colors duration-200 rounded-lg sm:rounded-xl outline-none text-white placeholder-[#2a3a55] text-sm"
                :class="fieldErrors.password
                  ? 'border-red-500/50 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                  : 'border-[#1e3048] focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'" />
              <button type="button"
                class="absolute right-2 sm:right-3 text-blue-400 hover:text-orange-400 transition-all duration-200 p-1 cursor-pointer"
                @click="showPwd = !showPwd">
                <Eye v-if="!showPwd" class="w-4 h-4" />
                <EyeOff v-else class="w-4 h-4" />
              </button>
            </div>
            <p v-if="fieldErrors.password" class="text-red-400 text-xs mt-1.5">{{ fieldErrors.password }}</p>
          </div>

          <!-- Remember me avec réaction immédiate et cursor pointer -->
          <div class="flex items-center gap-2 sm:gap-3 cursor-pointer group" @click="toggleRememberMe">
            <div class="w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-150"
              :class="form.remember_me
                ? 'bg-orange-500 border-orange-500 shadow-lg shadow-orange-500/25'
                : 'border-[#1e3048] group-hover:border-orange-400 bg-[#0a111c]'">
              <Check v-if="form.remember_me" class="text-white" :size="12" />
            </div>
            <span
              class="text-blue-200/80 text-xs sm:text-sm group-hover:text-orange-400 transition-colors duration-200 cursor-pointer select-none">
              Se souvenir
            </span>
          </div>

          <!-- Submit avec cursor pointer -->
          <button type="submit"
            class="w-full flex items-center justify-center gap-2 sm:gap-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 text-white font-bold py-2.5 sm:py-3.5 rounded-lg sm:rounded-xl transition-all duration-200 mt-2 sm:mt-4 font-syne tracking-wide shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 cursor-pointer text-sm"
            :disabled="loading">
            <Loader2 v-if="loading" :size="16" class="animate-spin" />
            <LogIn v-else :size="16" />
            {{ loading ? 'Connexion...' : 'Se connecter' }}
          </button>
        </form>

      </div>

      <!-- Back to site -->
      <div class="text-center mt-6 sm:mt-8">
        <NuxtLink to="/"
          class="text-blue-300/50 hover:text-orange-400 text-xs sm:text-sm transition-all duration-200 inline-flex items-center gap-1.5 group">
          <ArrowLeft class="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform duration-200" />
          <span>Retour</span>
        </NuxtLink>
      </div>

    </div>
  </div>
</template>

<style scoped>
.font-syne {
  font-family: 'Syne', sans-serif;
}

/* Amélioration du contraste des placeholders */
input {
  font-size: 16px;
}

input::placeholder {
  color: #2a3a55;
  opacity: 1;
}

/* Animation douce pour le background */
@keyframes pulse {

  0%,
  100% {
    opacity: 0.5;
  }

  50% {
    opacity: 0.8;
  }
}

.animate-pulse {
  animation: pulse 8s ease-in-out infinite;
}
</style>