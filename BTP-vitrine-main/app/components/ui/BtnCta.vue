<script setup lang="ts">
defineProps<{
    label: string
    to?: string
    href?: string
    variant?: 'primary' | 'outline' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
}>()
</script>

<template>
    <NuxtLink v-if="to" :to="to"
        class="inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200" :class="{
            'bg-orange-500 text-white hover:bg-orange-600 shadow-lg hover:shadow-orange-200': variant !== 'outline' && variant !== 'ghost',
            'border-2 border-orange-500 text-orange-500 hover:bg-orange-50': variant === 'outline',
            'text-orange-500 hover:bg-orange-50': variant === 'ghost',
            'px-4 py-2 text-sm': size === 'sm',
            'px-6 py-3 text-sm': !size || size === 'md',
            'px-8 py-4 text-base': size === 'lg',
        }">
        {{ label }}
    </NuxtLink>


    <a v-else-if="href" :href="href" class="inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 bg-orange-500
    text-white hover:bg-orange-600" :class="{
        'px-4 py-2 text-sm': size === 'sm',
        'px-6 py-3 text-sm': !size || size === 'md',
        'px-8 py-4 text-base': size === 'lg',
    }">
        {{ label }}
    </a>
</template>