<script setup lang="ts">
import { computed } from 'vue'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-vue-next'

type AlertType = 'success' | 'error' | 'info'

const props = withDefaults(defineProps<{
  type?: AlertType
  title?: string
  message: string
  dismissible?: boolean
}>(), {
  type: 'info',
  title: '',
  dismissible: true,
})

const emit = defineEmits<{
  close: []
}>()

const palette = computed(() => {
  if (props.type === 'success') {
    return {
      container: 'border-emerald-200 bg-emerald-50',
      icon: 'text-emerald-600',
      title: 'text-emerald-900',
      text: 'text-emerald-800',
      button: 'text-emerald-500 hover:bg-emerald-100 hover:text-emerald-700',
    }
  }

  if (props.type === 'error') {
    return {
      container: 'border-red-200 bg-red-50',
      icon: 'text-red-600',
      title: 'text-red-900',
      text: 'text-red-800',
      button: 'text-red-500 hover:bg-red-100 hover:text-red-700',
    }
  }

  return {
    container: 'border-sky-200 bg-sky-50',
    icon: 'text-sky-600',
    title: 'text-sky-900',
    text: 'text-sky-800',
    button: 'text-sky-500 hover:bg-sky-100 hover:text-sky-700',
  }
})

const icon = computed(() => {
  if (props.type === 'success') return CheckCircle2
  if (props.type === 'error') return AlertCircle
  return Info
})
</script>

<template>
  <div
    role="alert"
    class="flex items-start gap-3 rounded-2xl border px-4 py-4 shadow-sm"
    :class="palette.container"
  >
    <component :is="icon" :size="20" class="mt-0.5 shrink-0" :class="palette.icon" />

    <div class="min-w-0 flex-1">
      <p v-if="title" class="text-sm font-semibold" :class="palette.title">
        {{ title }}
      </p>
      <p class="text-sm leading-relaxed" :class="palette.text">
        {{ message }}
      </p>
    </div>

    <button
      v-if="dismissible"
      type="button"
      class="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors"
      :class="palette.button"
      @click="emit('close')"
    >
      <X :size="16" />
    </button>
  </div>
</template>
