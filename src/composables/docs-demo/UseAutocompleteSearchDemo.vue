<script lang="ts" setup>
import { ref } from 'vue'

import DsfrInputGroup from '../../components/DsfrInput/DsfrInputGroup.vue'
import { useAutocompleteSearch } from '../useAutocompleteSearch'

const fruits = ['Abricot', 'Ananas', 'Banane', 'Cerise', 'Citron', 'Clémentine', 'Figue', 'Fraise', 'Framboise', 'Kiwi', 'Mangue', 'Melon', 'Mûre', 'Orange', 'Pamplemousse', 'Pêche', 'Poire', 'Pomme', 'Prune', 'Raisin']

/**
 * Recherche simulée : répond après un délai aléatoire, pour que les réponses arrivent
 * parfois dans le désordre, et respecte le signal d’annulation comme le ferait `fetch`.
 */
function searchFruits (query: string, signal: AbortSignal): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      const normalizedQuery = query.toLocaleLowerCase()
      resolve(fruits.filter(fruit => fruit.toLocaleLowerCase().includes(normalizedQuery)))
    }, 200 + Math.random() * 800)
    signal.addEventListener('abort', () => {
      clearTimeout(timeout)
      reject(new DOMException('Recherche annulée', 'AbortError'))
    })
  })
}

const query = ref('')
const { options, loading, error } = useAutocompleteSearch(query, searchFruits, { debounce: 300, minLength: 2 })
</script>

<template>
  <div>
    <DsfrInputGroup
      v-model="query"
      label="Fruit"
      label-visible
      hint="Saisissez au moins 2 caractères"
    />
    <p
      v-if="loading"
      class="fr-text--sm"
    >
      Chargement…
    </p>
    <p
      v-else-if="error"
      class="fr-error-text"
    >
      La recherche a échoué.
    </p>
    <ul v-else-if="options.length">
      <li
        v-for="fruit of options"
        :key="fruit"
      >
        {{ fruit }}
      </li>
    </ul>
    <p
      v-else-if="query.length >= 2"
      class="fr-text--sm"
    >
      Aucun fruit ne correspond.
    </p>
  </div>
</template>
