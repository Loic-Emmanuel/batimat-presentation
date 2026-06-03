<script setup lang="ts">
import * as Icons from 'lucide-vue-next'

const props = defineProps<{
  to: string
  icon: string
  label: string
  collapsed?: boolean
}>()

const IconComponent = computed(() => {
  const icon = (Icons as any)[props.icon]
  return icon ? icon : Icons['Zap']
})
const route = useRoute()
const isActive = computed(() => (
  props.to === '/admin'
    ? route.path === props.to
    : route.path === props.to || route.path.startsWith(`${props.to}/`)
))
</script>

<template>
  <NuxtLink
    :to="to"
    class="group relative flex items-center gap-3 overflow-hidden rounded-lg py-2.5 text-sm font-medium transition-colors duration-200"
    :class="[
      collapsed ? 'justify-center px-2' : 'justify-start px-3',
      isActive
        ? collapsed
          ? 'bg-orange-100 text-orange-700'
          : 'border-l-4 border-orange-500 bg-orange-100 text-orange-700'
        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
    ]"
    :title="collapsed ? label : undefined"
  >
    <component :is="IconComponent" :size="20" class="shrink-0" />
    <span v-if="!collapsed" class="min-w-0 truncate">{{ label }}</span>
  </NuxtLink>
</template>
