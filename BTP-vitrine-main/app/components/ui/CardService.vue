<script setup lang="ts">
import type { Service } from '~/types'
import * as Icons from 'lucide-vue-next'

const props = defineProps<{ service: Service }>()

const IconComponent = computed(() => {
  if (!props.service.icone) return Icons.Wrench

  return (Icons as any)[props.service.icone] ?? Icons.Wrench
})
</script>

<template>
  <div class="group flex h-full flex-col rounded-[1.75rem] border border-slate-200/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
    <div class="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 transition-colors duration-300 group-hover:bg-orange-500">
      <component
        :is="IconComponent"
        :size="24"
        class="text-orange-500 transition-colors duration-300 group-hover:text-white"
      />
    </div>

    <h3 class="mb-2 text-lg font-bold text-gray-900">
      {{ service.titre }}
    </h3>
    <p class="text-sm leading-relaxed text-gray-500">
      {{ service.description }}
    </p>
  </div>
</template>
