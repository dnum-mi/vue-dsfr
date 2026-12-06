<script lang="ts" setup>
import type { DsfrContainerProps } from './DsfrContainer.types'

import { computed } from 'vue'

export type { DsfrContainerProps }

const props = withDefaults(defineProps<DsfrContainerProps>(), {
  tag: 'div',
})

// La variante fluide reprend le nom de la classe de conteneur (ex. `fr-container-md--fluid`)
const containerClass = computed(() => props.from ? `fr-container-${props.from}` : 'fr-container')
</script>

<template>
  <component
    :is="tag"
    :class="[containerClass, { [`${containerClass}--fluid`]: fluid }]"
  >
    <slot />
  </component>
</template>
