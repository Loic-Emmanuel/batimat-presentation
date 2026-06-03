<script setup lang="ts">
const props = withDefaults(defineProps<{
  selector?: string
  stagger?: number
  y?: number
}>(), {
  selector: '.stagger-item',
  stagger: 0.15,
  y: 40,
})

const el = useTemplateRef<HTMLElement>('el')
const { staggerReveal, ScrollTrigger } = useGsap()
let trigger: ReturnType<typeof ScrollTrigger.create> | null = null

onMounted(() => {
  if (!el.value) {
    return
  }

  trigger = ScrollTrigger.create({
    trigger: el.value,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      const targets = Array.from(el.value?.querySelectorAll(props.selector) ?? [])

      if (!targets.length) {
        return
      }

      staggerReveal(targets, { stagger: props.stagger, y: props.y })
    },
  })
})

onUnmounted(() => {
  trigger?.kill()
  trigger = null
})
</script>

<template>
  <div ref="el">
    <slot />
  </div>
</template>
