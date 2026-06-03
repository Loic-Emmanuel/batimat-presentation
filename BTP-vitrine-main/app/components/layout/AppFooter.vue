<script setup lang="ts">
import { ArrowRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-vue-next'

const year = new Date().getFullYear()
const site = usePublicSite()

const footerNavigation = computed(() =>
  site.navigation.filter(link => link.to !== site.cta.primaryTo),
)
</script>

<template>
  <footer class="border-t border-slate-800 bg-[linear-gradient(180deg,#0f172a_0%,#020617_100%)] text-slate-300">
    <div class="border-b border-slate-800/80">
      <div class="container mx-auto flex flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div class="max-w-3xl">
          <NuxtImg
            :src="site.logos.rectangle"
            :alt="site.company.name"
            class="h-14 w-auto object-contain"
          />

          <p class="mt-5 text-sm font-semibold uppercase tracking-[0.28em] text-orange-300">
            {{ site.company.activityLine }}
          </p>
          <p class="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {{ site.company.description }}
          </p>

          <div class="mt-5 flex flex-wrap gap-3">
            <span
              v-for="point in site.trustPoints"
              :key="point"
              class="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200"
            >
              <ShieldCheck :size="14" class="text-orange-300" />
              {{ point }}
            </span>
          </div>
        </div>

        <NuxtLink
          :to="site.cta.primaryTo"
          class="inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-orange-400"
        >
          {{ site.cta.primaryLabel }}
          <ArrowRight :size="16" />
        </NuxtLink>
      </div>
    </div>

    <div class="container mx-auto grid gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.1fr_0.7fr_0.8fr_1.1fr] lg:px-8">
      <div>
        <p class="text-sm font-semibold uppercase tracking-[0.28em] text-orange-300">
          Slogan
        </p>
        <h3 class="mt-4 text-2xl font-black text-white">
          {{ site.company.slogan }}
        </h3>
        <p class="mt-4 text-sm leading-relaxed text-slate-300">
          BATIMAT CORPORATION allie performance commerciale, qualite des materiaux, capacite logistique et execution terrain.
        </p>
      </div>

      <div>
        <h4 class="text-sm font-semibold uppercase tracking-[0.28em] text-orange-300">
          Navigation
        </h4>
        <ul class="mt-5 space-y-3">
          <li v-for="link in footerNavigation" :key="link.to">
            <NuxtLink
              :to="link.to"
              class="text-sm text-slate-300 transition-colors hover:text-orange-300"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </div>

      <div>
        <h4 class="text-sm font-semibold uppercase tracking-[0.28em] text-orange-300">
          Activites
        </h4>
        <ul class="mt-5 space-y-3">
          <li v-for="item in site.expertise" :key="item.title" class="text-sm text-slate-300">
            {{ item.title }}
          </li>
        </ul>
      </div>

      <div>
        <h4 class="text-sm font-semibold uppercase tracking-[0.28em] text-orange-300">
          Contact
        </h4>
        <div class="mt-5 space-y-4 text-sm">
          <a
            v-for="phone in site.contact.phones"
            :key="phone.label"
            :href="phone.href"
            class="flex items-start gap-3 text-slate-300 transition-colors hover:text-orange-300"
          >
            <Phone :size="16" class="mt-0.5 shrink-0 text-orange-300" />
            <span>{{ phone.label }}</span>
          </a>

          <a
            :href="site.contact.emailHref"
            class="flex items-start gap-3 text-slate-300 transition-colors hover:text-orange-300"
          >
            <Mail :size="16" class="mt-0.5 shrink-0 text-orange-300" />
            <span>{{ site.contact.emailLabel }}</span>
          </a>

          <div class="flex items-start gap-3 text-slate-300">
            <MapPin :size="16" class="mt-0.5 shrink-0 text-orange-300" />
            <div class="space-y-1">
              <p v-for="line in site.contact.addressLines" :key="line">
                {{ line }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="border-t border-slate-800/80">
      <div class="container mx-auto flex flex-col gap-3 px-4 py-5 text-xs text-slate-400 sm:px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>&copy; {{ year }} {{ site.company.name }}. Tous droits reserves.</p>

        <div class="flex flex-wrap items-center gap-5">
          <NuxtLink :to="site.cta.secondaryTo" class="transition-colors hover:text-orange-300">
            {{ site.cta.secondaryLabel }}
          </NuxtLink>
          <NuxtLink :to="site.cta.primaryTo" class="transition-colors hover:text-orange-300">
            {{ site.cta.primaryLabel }}
          </NuxtLink>
          <NuxtLink :to="site.adminLink.to" class="transition-colors hover:text-orange-300">
            {{ site.adminLink.label }}
          </NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>
