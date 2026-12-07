<script lang="ts" setup>
import { computed, ref } from 'vue'

import EdsfrAutocomplete from '../EdsfrAutocomplete.vue'

const fruits = ['Abricot', 'Ananas', 'Banane', 'Cerise', 'Citron', 'Clémentine', 'Figue', 'Fraise', 'Framboise', 'Kiwi', 'Mangue', 'Melon', 'Orange', 'Pamplemousse', 'Pêche', 'Poire', 'Pomme', 'Prune', 'Raisin']

const fruit = ref('')

// Filtrage local : un simple `computed` suffit
const suggestions = computed(() => {
  const query = fruit.value.toLocaleLowerCase()
  return query ? fruits.filter(name => name.toLocaleLowerCase().includes(query)) : []
})
</script>

<template>
  <EdsfrAutocomplete
    v-model="fruit"
    :options="suggestions"
    label="Fruit"
    label-visible
    hint="Choisissez un fruit dans la liste, ou saisissez-en un autre"
  />
  <p class="fr-mt-2w">
    Texte saisi&nbsp;: <strong>{{ fruit }}</strong>
  </p>
</template>
