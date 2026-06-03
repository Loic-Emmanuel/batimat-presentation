<script setup lang="ts">
const site = usePublicSite()

useSeo({
  title: 'Contact',
  description: `Contactez ${site.company.name} pour vos besoins en materiaux de construction, BTP, logistique ou distribution d'eau minerale.`,
})

const { form, errors, loading, success, submit } = useContact()
const {
  floating,
  gsap,
  hoverTilt,
  magnetic,
  scrollRevealBatch,
  textReveal,
  track,
} = useGsap()

const sujets = [
  { value: 'devis', label: 'Demande de devis', icon: 'ClipboardPenLine' },
  { value: 'information', label: 'Renseignement', icon: 'MessageSquareMore' },
  { value: 'partenariat', label: 'Partenariat', icon: 'BriefcaseBusiness' },
  { value: 'autre', label: 'Autre', icon: 'Speech' },
] as const

const contactPromises = [
  {
    title: 'Prise de brief',
    description: 'Votre besoin est clarifie avant devis, commande ou prise de rendez-vous.',
    icon: 'Headset',
  },
  {
    title: 'Orientation rapide',
    description: 'Le bon interlocuteur BATIMAT reprend votre demande selon sa nature.',
    icon: 'Workflow',
  },
  {
    title: 'Suivi concret',
    description: 'Approvisionnement, chantier ou partenariat: le dossier reste traque jusqu a reponse.',
    icon: 'BadgeCheck',
  },
] as const

const heroTitle = useTemplateRef<HTMLElement>('heroTitle')
const heroSub = useTemplateRef<HTMLElement>('heroSub')
const heroCta = useTemplateRef<HTMLElement>('heroCta')

onMounted(() => {
  const tl = track(gsap.timeline({ delay: 0.2 }))

  if (heroTitle.value) {
    tl.from(heroTitle.value, {
      y: 70,
      opacity: 0,
      duration: 1,
      ease: 'power4.out',
    })
  }

  if (heroSub.value) {
    tl.from(heroSub.value, {
      y: 32,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.55')
  }

  if (heroCta.value) {
    tl.from(heroCta.value.children, {
      y: 30,
      opacity: 0,
      scale: 0.94,
      duration: 0.78,
      stagger: 0.08,
      ease: 'power3.out',
    }, '-=0.45')
  }

  if (heroTitle.value) {
    textReveal(heroTitle.value)
  }

  floating('.contact-float')

  scrollRevealBatch('.contact-card', {
    y: 20,
    duration: 0.5,
    stagger: 0.05
  })
  
  scrollRevealBatch('.contact-process-card', {
    y: 15,
    duration: 0.4,
    stagger: 0.08
  })
  
  scrollRevealBatch('.contact-detail-card', {
    y: 20,
    duration: 0.5
  })

  hoverTilt('.contact-detail-card', {
    moveX: 5,
    moveY: 4,
    rotateX: 3,
    rotateY: 4,
    scale: 1.01,
  })
  
  hoverTilt('.contact-process-card', {
    moveX: 4,
    moveY: 3,
    rotateX: 2,
    rotateY: 3,
    scale: 1.01,
  })

  magnetic('.contact-pill', {
    scale: 1.02,
    strength: 0.06,
  })
  
  magnetic('.subject-button', {
    scale: 1.02,
    strength: 0.06,
  })
  
  magnetic('.submit-button', {
    scale: 1.02,
    strength: 0.08,
  })
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative flex min-h-[76vh] items-center overflow-hidden bg-amber-50">
      <div class="absolute inset-0">
        <NuxtImg :src="site.visuals.heroContact" alt="Contact BATIMAT CORPORATION"
          class="h-full w-full scale-[1.04] object-cover object-[center_28%] opacity-54" />
        <div
          class="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,251,235,0.88),rgba(255,255,255,0.76)),radial-gradient(circle_at_top_right,rgba(249,115,22,0.2),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(15,23,42,0.12),transparent_30%)]" />
      </div>

      <div class="hero-spot absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
      <div class="hero-spot absolute right-10 top-1/4 h-36 w-36 rounded-full bg-orange-300/30 blur-3xl" />
      <div
        class="contact-float absolute left-[9%] top-24 hidden items-center gap-3 rounded-full border border-white/70 bg-white/88 px-4 py-3 shadow-lg backdrop-blur-md xl:flex">
        <PhoneCall class="text-orange-500" :size="18" />
        <span class="text-sm font-semibold text-slate-700">Contact direct</span>
      </div>
      <div
        class="contact-float absolute bottom-24 right-[8%] hidden items-center gap-3 rounded-full border border-orange-100 bg-slate-950/88 px-4 py-3 text-white shadow-lg backdrop-blur-md xl:flex">
        <BadgeCheck class="text-orange-300" :size="18" />
        <span class="text-sm font-semibold">Suivi de dossier</span>
      </div>

      <div class="container relative mx-auto px-6 pb-16 pt-28 lg:px-10">
        <div class="max-w-4xl">
          <div
            class="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/82 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
            <span class="text-sm font-medium uppercase tracking-wide text-orange-600">
              Parlons de votre besoin
            </span>
          </div>

          <h1 ref="heroTitle"
            class="text-4xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">
            Contactez BATIMAT CORPORATION
          </h1>
          <p ref="heroSub" class="mt-6 max-w-3xl text-lg leading-relaxed text-slate-700 lg:text-xl">
            Distribution de materiaux, projets BTP, logistique de livraison ou eau minerale : notre equipe est
            disponible pour vous orienter.
          </p>

          <div ref="heroCta" class="mt-8 flex flex-wrap gap-3">
            <span v-for="sujet in sujets.slice(0, 3)" :key="sujet.value"
              class="contact-pill inline-flex items-center gap-3 rounded-full border border-white/70 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:scale-105">
              <component :is="sujet.icon" class="text-orange-500" :size="18" />
              <span>{{ sujet.label }}</span>
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact Flow -->
    <section class="contact-flow bg-slate-50 py-20">
      <div class="container mx-auto px-6">
        <div class="grid gap-16 lg:grid-cols-5">
          <!-- Colonne gauche - Coordonnées -->
          <div class="lg:col-span-2">
            <div class="contact-card">
              <h2 class="mb-8 text-2xl font-black text-slate-950">
                Nos coordonnees
              </h2>

              <div class="space-y-6">
                <a v-for="phone in site.contact.phones" :key="phone.label" :href="phone.href"
                  class="group flex items-start gap-4 transition-transform duration-300 hover:scale-105">
                  <div
                    class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 transition-transform group-hover:scale-110">
                    <Phone class="text-white" :size="22" />
                  </div>
                  <div>
                    <p class="text-sm text-slate-500">Telephone</p>
                    <p class="text-lg font-bold text-slate-950">{{ phone.label }}</p>
                  </div>
                </a>

                <a :href="site.contact.emailHref" class="group flex items-start gap-4 transition-transform duration-300 hover:scale-105">
                  <div
                    class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 transition-transform group-hover:scale-110">
                    <Mail class="text-white" :size="22" />
                  </div>
                  <div>
                    <p class="text-sm text-slate-500">Email</p>
                    <p class="text-lg font-bold text-slate-950">{{ site.contact.emailLabel }}</p>
                  </div>
                </a>

                <div class="flex items-start gap-4">
                  <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500">
                    <MapPin class="text-white" :size="22" />
                  </div>
                  <div>
                    <p class="text-sm text-slate-500">Siege social</p>
                    <p v-for="line in site.contact.addressLines" :key="line" class="text-lg font-bold text-slate-950">
                      {{ line }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Carte détail -->
            <div
              class="contact-card contact-detail-card mt-10 overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md">
              <NuxtImg :src="site.visuals.otherContact" alt="Materiaux et approvisionnement BATIMAT CORPORATION"
                class="h-52 w-full object-cover" />
              <div
                class="flex items-center justify-center bg-[radial-gradient(circle_at_center,_rgba(249,115,22,0.14),_transparent_68%)] px-6 py-8">
                <NuxtImg :src="site.logos.rectangle" :alt="site.company.name" class="h-14 w-auto object-contain" />
              </div>
              <div class="p-8">
                <p class="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">
                  Adresse
                </p>
                <p v-for="line in site.contact.addressLines" :key="line"
                  class="mt-3 text-lg font-bold text-slate-950 first:mt-5">
                  {{ line }}
                </p>
                <p class="mt-5 text-sm leading-relaxed text-slate-600">
                  Notre equipe vous accompagne sur les demandes de devis, d'approvisionnement, de chantier ou de
                  distribution liquide.
                </p>
              </div>
            </div>
          </div>

          <!-- Colonne droite - Formulaire -->
          <div class="lg:col-span-3">
            <!-- Promesses -->
            <div class="mb-6 grid gap-4 md:grid-cols-3">
              <article v-for="item in contactPromises" :key="item.title"
                class="contact-process-card rounded-[1.5rem] border border-slate-200 bg-white px-5 py-5 shadow-sm transition-all duration-300 hover:shadow-md">
                <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                  <component :is="item.icon" :size="18" />
                </div>
                <p class="mt-4 text-sm font-black text-slate-950">{{ item.title }}</p>
                <p class="mt-2 text-sm leading-relaxed text-slate-600">{{ item.description }}</p>
              </article>
            </div>

            <!-- Succès -->
            <div v-if="success" class="rounded-3xl border border-green-200 bg-green-50 p-12 text-center">
              <div class="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-500">
                <Check class="text-white" :size="32" />
              </div>
              <h3 class="text-2xl font-black text-slate-950">Message envoye</h3>
              <p class="mt-3 text-slate-500">
                Notre equipe reviendra vers vous dans les meilleurs delais.
              </p>
            </div>

            <!-- Formulaire -->
            <div v-else class="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm transition-all duration-300 hover:shadow-md lg:p-10">
              <h2 class="mb-8 text-2xl font-black text-slate-950">
                Envoyez-nous un message
              </h2>

              <!-- Sujets -->
              <div class="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button v-for="sujet in sujets" :key="sujet.value" type="button"
                  class="subject-button rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all duration-200"
                  :class="form.sujet === sujet.value
                    ? 'border-orange-500 bg-orange-50 text-orange-600'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'"
                  @click="form.sujet = sujet.value as any">
                  <span class="flex items-center justify-center gap-3">
                    <component :is="sujet.icon" :size="18" />
                    <span>{{ sujet.label }}</span>
                  </span>
                </button>
              </div>

              <!-- Champs -->
              <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-sm font-semibold text-slate-700">Nom *</label>
                  <input v-model="form.nom" type="text" placeholder="Votre nom"
                    class="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-950 outline-none transition-all placeholder-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                    :class="errors.nom ? 'border-red-400' : ''">
                  <p v-if="errors.nom" class="mt-1 text-xs text-red-500">{{ errors.nom }}</p>
                </div>

                <div>
                  <label class="mb-2 block text-sm font-semibold text-slate-700">Email *</label>
                  <input v-model="form.email" type="email" placeholder="votre@email.com"
                    class="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-950 outline-none transition-all placeholder-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                    :class="errors.email ? 'border-red-400' : ''">
                  <p v-if="errors.email" class="mt-1 text-xs text-red-500">{{ errors.email }}</p>
                </div>

                <div class="md:col-span-2">
                  <label class="mb-2 block text-sm font-semibold text-slate-700">Telephone</label>
                  <input v-model="form.telephone" type="tel" placeholder="+225 ..."
                    class="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-950 outline-none transition-all placeholder-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20">
                </div>

                <div class="md:col-span-2">
                  <label class="mb-2 block text-sm font-semibold text-slate-700">Message *</label>
                  <textarea v-model="form.message" rows="5" placeholder="Decrivez votre besoin..."
                    class="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-slate-950 outline-none transition-all placeholder-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                    :class="errors.message ? 'border-red-400' : ''" />
                  <p v-if="errors.message" class="mt-1 text-xs text-red-500">{{ errors.message }}</p>
                </div>
              </div>

              <!-- Submit -->
              <button
                class="submit-button mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-orange-500 py-4 font-bold text-white transition-all duration-200 hover:scale-[1.02] hover:bg-orange-600 disabled:opacity-50"
                :disabled="loading" @click="submit">
                <Loader2 v-if="loading" :size="20" class="animate-spin" />
                <Send v-else :size="20" />
                {{ loading ? 'Envoi en cours...' : 'Envoyer le message' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>