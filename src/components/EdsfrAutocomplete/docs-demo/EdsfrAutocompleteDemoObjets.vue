<script lang="ts" setup>
import { computed, ref } from 'vue'

import DsfrTag from '../../DsfrTag/DsfrTag.vue'
import EdsfrAutocomplete from '../EdsfrAutocomplete.vue'

interface Commune {
  nom: string
  code: string
  codesPostaux: string[]
}

// Extrait de l’API https://geo.api.gouv.fr/communes, pour une démo sans appel réseau
const communes: Commune[] = [
  { nom: 'Paars', code: '02581', codesPostaux: ['02220'] },
  { nom: 'Pantin', code: '93055', codesPostaux: ['93500'] },
  { nom: 'Paris', code: '75056', codesPostaux: ['75001'] },
  { nom: 'Pau', code: '64445', codesPostaux: ['64000'] },
  { nom: 'Pessac', code: '33318', codesPostaux: ['33600'] },
]

const MIN_LENGTH = 2

const query = ref('')
// Commune choisie : repasse à `null` dès que le texte du champ est modifié
const commune = ref<Commune | null>(null)

const suggestions = computed(() => {
  const text = query.value.toLocaleLowerCase()
  return text.length >= MIN_LENGTH ? communes.filter(({ nom }) => nom.toLocaleLowerCase().includes(text)) : []
})

// Libellé court et recherchable : si l’utilisateur modifie le texte après une sélection,
// la recherche porte encore sur un nom de commune. Le code postal est affiché par le slot `option`.
const communeLabel = (option: Commune) => option.nom
</script>

<template>
  <p v-if="commune">
    <DsfrTag
      :label="`${commune.nom} (code INSEE ${commune.code})`"
      :link="`?code=${commune.code}`"
    />
  </p>
  <EdsfrAutocomplete
    v-model="query"
    v-model:selection="commune"
    :options="suggestions"
    :option-label="communeLabel"
    :min-length="MIN_LENGTH"
    label="Commune"
    label-visible
    hint="Par exemple&nbsp;: Pau"
  >
    <template #option="{ option }">
      <strong>{{ option.nom }}</strong> {{ option.codesPostaux[0] }}
    </template>
  </EdsfrAutocomplete>
</template>
