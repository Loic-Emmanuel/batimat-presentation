<template>
    <div ref="el">
        <slot />
    </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
    delay?: number
    duration?: number
    y?: number
    once?: boolean
}>(), {
    delay: 0,
    duration: 1,
    y: 60,
    once: true,
})

const el = useTemplateRef('el')
const { scrollReveal } = useGsap()

onMounted(() => {
    if (!el.value) return
    scrollReveal(el.value, {
        y: props.y,
        duration: props.duration,
        delay: props.delay,
    })
})
</script>