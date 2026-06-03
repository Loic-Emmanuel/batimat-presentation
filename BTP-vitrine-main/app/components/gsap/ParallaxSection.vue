<script setup lang="ts">
const props = withDefaults(defineProps<{
  speed?: number
  tag?: string
}>(), {
  speed: 0.3,
  tag: 'section',
})

const el = useTemplateRef<HTMLElement>('el')
const { parallax } = useGsap()

onMounted(() => {
  if (!el.value) {
    return
  }

  parallax(el.value, props.speed)
})
</script>

<template>
  <component :is="tag ?? 'section'" ref="el">
    <slot />
  </component>
</template>
