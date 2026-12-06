<script lang="ts" setup>
import type { DsfrGridColumnCount, DsfrGridItemProps, DsfrGridSpan } from './DsfrGrid.types'

import { computed } from 'vue'

export type { DsfrGridItemProps }

const props = withDefaults(defineProps<DsfrGridItemProps>(), {
  tag: 'div',
})

/**
 * Classe de largeur pour un préfixe donné (`fr-col` ou `fr-col-<bp>`) :
 * `'auto'` donne le préfixe seul, un nombre lui est ajouté.
 */
function getSpanClass (prefix: string, span: DsfrGridSpan | undefined): string | undefined {
  if (span === undefined) {
    return undefined
  }
  return span === 'auto' ? prefix : `${prefix}-${span}`
}

/**
 * Classe de décalage pour un préfixe donné (`fr-col-offset` ou `fr-col-offset-<bp>`).
 * Dans le DSFR, la forme `--right` est une classe autonome que la forme à gauche exclut :
 * il faut produire l’une ou l’autre, jamais les deux.
 */
function getOffsetClass (prefix: string, offset: DsfrGridColumnCount | undefined): string | undefined {
  if (offset === undefined) {
    return undefined
  }
  return `${prefix}-${offset}${props.offsetRight ? '--right' : ''}`
}

const classes = computed(() => [
  // Sans largeur mobile, la colonne est automatique : sans classe de base, elle prendrait
  // la largeur de son contenu sous son premier point de rupture.
  getSpanClass('fr-col', props.span ?? 'auto'),
  getSpanClass('fr-col-sm', props.sm),
  getSpanClass('fr-col-md', props.md),
  getSpanClass('fr-col-lg', props.lg),
  getSpanClass('fr-col-xl', props.xl),
  getOffsetClass('fr-col-offset', props.offset),
  getOffsetClass('fr-col-offset-sm', props.offsetSm),
  getOffsetClass('fr-col-offset-md', props.offsetMd),
  getOffsetClass('fr-col-offset-lg', props.offsetLg),
  getOffsetClass('fr-col-offset-xl', props.offsetXl),
  props.align && `fr-col--${props.align}`,
].filter(Boolean))
</script>

<template>
  <component
    :is="tag"
    :class="classes"
  >
    <slot />
  </component>
</template>
