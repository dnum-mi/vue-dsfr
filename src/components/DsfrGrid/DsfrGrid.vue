<script lang="ts" setup>
import type { DsfrGridProps } from './DsfrGrid.types'

export type { DsfrGridProps }

withDefaults(defineProps<DsfrGridProps>(), {
  tag: 'div',
})
</script>

<template>
  <component
    :is="tag"
    class="fr-grid-row"
    :class="{
      'fr-grid-row--gutters': gutters,
      [`fr-grid-row--${justify}`]: justify,
      [`fr-grid-row--${align}`]: align,
    }"
  >
    <slot />
  </component>
</template>
