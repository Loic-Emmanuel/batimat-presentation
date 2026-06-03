<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { AlertTriangle, X } from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  open: boolean
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  confirmVariant?: 'primary' | 'danger'
  busy?: boolean
  closeOnOverlay?: boolean
}>(), {
  description: '',
  confirmLabel: 'Confirmer',
  cancelLabel: 'Annuler',
  confirmVariant: 'primary',
  busy: false,
  closeOnOverlay: true,
})

const emit = defineEmits<{
  close: []
  cancel: []
  confirm: []
}>()

const confirmButtonClass = computed(() =>
  props.confirmVariant === 'danger'
    ? 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300'
    : 'bg-orange-500 text-white hover:bg-orange-600 disabled:bg-orange-300',
)

const closeModal = () => {
  if (props.busy) return
  emit('close')
}

const cancelModal = () => {
  if (props.busy) return
  emit('cancel')
  emit('close')
}

const handleOverlayClick = () => {
  if (!props.closeOnOverlay) return
  closeModal()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.open) {
    closeModal()
  }
}

watch(() => props.open, (isOpen) => {
  if (!import.meta.client) return

  if (isOpen) {
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeydown)
    return
  }

  document.body.style.overflow = ''
  window.removeEventListener('keydown', handleKeydown)
}, { immediate: true })

onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.body.style.overflow = ''
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="fixed inset-0 z-[200] flex items-end justify-center p-3 sm:items-center sm:p-4">
        <div class="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" @click="handleOverlayClick" />

        <div class="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-[1.75rem]">
          <div class="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl"
              :class="props.confirmVariant === 'danger' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'"
            >
              <AlertTriangle :size="20" />
            </div>

            <div class="min-w-0 flex-1">
              <h2 class="text-lg font-black leading-tight text-slate-950 sm:text-xl">
                {{ title }}
              </h2>
              <p v-if="description" class="mt-2 text-sm leading-relaxed text-slate-600">
                {{ description }}
              </p>
            </div>

            <button
              type="button"
              class="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 sm:h-10 sm:w-10"
              :disabled="busy"
              @click="closeModal"
            >
              <X :size="18" />
            </button>
          </div>

          <div v-if="$slots.default" class="overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
            <slot />
          </div>

          <div class="flex flex-col-reverse gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:justify-end sm:px-6 sm:py-5">
            <slot name="footer">
              <button
                type="button"
                class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                :disabled="busy"
                @click="cancelModal"
              >
                {{ cancelLabel }}
              </button>
              <button
                type="button"
                class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                :class="confirmButtonClass"
                :disabled="busy"
                @click="emit('confirm')"
              >
                {{ confirmLabel }}
              </button>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
