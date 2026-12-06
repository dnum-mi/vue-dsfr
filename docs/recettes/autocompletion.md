# Champ avec suggestions chargées depuis une API

Cette recette montre comment proposer des communes pendant la saisie, avec le composant [`EdsfrAutocomplete`](/composants/EdsfrAutocomplete) et le composable [`useAutocompleteSearch`](/composables/useAutocompleteSearch), à partir de l’[API Découpage administratif](https://geo.api.gouv.fr/decoupage-administratif/communes).

- `EdsfrAutocomplete` affiche le champ et les suggestions, gère le clavier et l’accessibilité, mais **ne charge rien** : il affiche les `options` qu’on lui donne.
- `useAutocompleteSearch` **charge les suggestions** à partir du texte saisi, et règle les problèmes décrits ci-dessous.

## Le problème : les réponses dans le désordre

Quand on lance une requête à chaque frappe, rien ne garantit que les réponses arrivent dans l’ordre des requêtes :

```text
tape "Pa"   --> requête "Pa"  ------------------------------> réponse "Pa"   (lente)
tape "Pau"  --> requête "Pau" -------> réponse "Pau" (rapide)
                                          |                       |
                                 suggestions de "Pau"    remplacées par celles de "Pa" !
```

L’utilisateur a tapé « Pau », mais voit les suggestions de « Pa ». Ce défaut est discret : il n’apparaît qu’avec un réseau lent ou irrégulier, donc rarement pendant le développement.

S’y ajoutent deux problèmes plus visibles :

- une requête par frappe surcharge l’API, et les premières ne servent à rien ;
- une requête pour une seule lettre renvoie trop de résultats pour être utile.

## La solution avec `useAutocompleteSearch`

Le composable attend un délai sans saisie (`debounce`), ne cherche qu’à partir d’un nombre minimal de caractères (`minLength`), annule la requête précédente avec un `AbortSignal`, et ignore toute réponse qui ne correspond pas à la recherche la plus récente.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { EdsfrAutocomplete, useAutocompleteSearch } from '@gouvminint/vue-dsfr'

interface Commune {
  nom: string
  code: string
  codesPostaux: string[]
}

// La même valeur pour le composable et pour le composant :
// c’est ce qui permet au composant d’annoncer « Aucune suggestion » au bon moment.
const MIN_LENGTH = 2

const query = ref('')
const commune = ref<Commune | null>(null)

async function searchCommunes (text: string, signal: AbortSignal): Promise<Commune[]> {
  const url = `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(text)}&fields=nom,code,codesPostaux&limit=10`
  // `signal` annule la requête dès que le texte change
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Erreur ${response.status}`)
  }
  return response.json()
}

const { options, loading, error } = useAutocompleteSearch(query, searchCommunes, {
  debounce: 300,
  minLength: MIN_LENGTH,
})

// Libellé court et recherchable : il est inséré dans le champ, puis renvoyé à l’API
// si l’utilisateur modifie le texte. Le code postal est affiché par le slot `option`.
const communeLabel = (option: Commune) => option.nom
</script>

<template>
  <EdsfrAutocomplete
    v-model="query"
    v-model:selection="commune"
    :options="options"
    :loading="loading"
    :option-label="communeLabel"
    :min-length="MIN_LENGTH"
    :error-message="error ? 'La recherche des communes a échoué, veuillez réessayer.' : undefined"
    label="Commune"
    label-visible
  >
    <template #option="{ option }">
      {{ option.nom }} ({{ option.codesPostaux.join(', ') }})
    </template>
  </EdsfrAutocomplete>

  <p v-if="commune">
    Code INSEE de {{ commune.nom }} : {{ commune.code }}
  </p>
</template>
```

Quelques points à noter :

- **`v-model`** contient toujours le texte du champ, même s’il ne correspond à aucune commune ; **`v-model:selection`** contient la commune choisie, et repasse à `null` dès que l’utilisateur modifie le texte. C’est `v-model:selection` qu’il faut utiliser pour savoir si une commune valide a été choisie.
- **Une erreur** de l’API vide les suggestions et remplit `error`. Une requête annulée, en revanche, n’est jamais considérée comme une erreur.
- **Le libellé (`optionLabel`) doit rester un texte que la recherche sait retrouver.** Après une sélection, c’est lui qui est dans le champ : si l’utilisateur le modifie, c’est ce texte qui est envoyé à l’API. Avec un libellé comme « Pau (64000) », la recherche de « Pau (6400 » ne trouverait rien, et la liste ne réapparaîtrait pas. Gardez le nom seul dans le libellé, et affichez les détails (code postal, département…) avec le slot `option`.
- **Une commune avec plusieurs codes postaux** n’apparaît qu’une fois ici. Pour proposer une suggestion par code postal, transformez la réponse dans `searchCommunes` : l’objet complet reste disponible dans `v-model:selection`.

## Sans le composable : la version manuelle

Si vous chargez les suggestions autrement (par exemple dans un store), voici les mécanismes à reproduire. Il en faut deux, car ils ne protègent pas des mêmes choses :

- **`AbortController`** annule la requête précédente : elle ne consomme plus de réseau, et sa réponse n’arrive jamais. Mais seules les fonctions qui écoutent le signal s’arrêtent vraiment (`fetch`, ou `axios` avec l’option `signal`).
- **Un compteur de recherches** permet de vérifier, à l’arrivée d’une réponse, qu’elle correspond toujours à la dernière recherche. C’est ce qui protège dans tous les cas, même quand la fonction de recherche ignore le signal.

```ts
import { ref, watch } from 'vue'

const query = ref('')
const options = ref<Commune[]>([])
const loading = ref(false)

let timer: ReturnType<typeof setTimeout> | undefined
let controller: AbortController | undefined
let latestSearchId = 0

watch(query, (text) => {
  // Une nouvelle saisie rend obsolète tout ce qui est en cours
  clearTimeout(timer)
  controller?.abort()
  const searchId = ++latestSearchId

  if (text.length < 2) {
    options.value = []
    loading.value = false
    return
  }

  // En chargement dès la saisie, délai compris
  loading.value = true

  timer = setTimeout(async () => {
    controller = new AbortController()
    try {
      const results = await searchCommunes(text, controller.signal)
      // Réponse obsolète : une recherche plus récente a démarré entre-temps
      if (searchId === latestSearchId) {
        options.value = results
      }
    } catch (error) {
      // Une annulation n’est pas une erreur à afficher
      if (searchId === latestSearchId && (error as Error).name !== 'AbortError') {
        options.value = []
      }
    } finally {
      // Seule la dernière recherche peut mettre fin au chargement
      if (searchId === latestSearchId) {
        loading.value = false
      }
    }
  }, 300)
})
```

Les trois pièges les plus fréquents :

1. **Traiter l’`AbortError` comme une erreur** : chaque frappe afficherait un message d’erreur.
2. **Remettre `loading` à `false` dans toutes les réponses** : la requête annulée y mettrait fin alors que la suivante est encore en cours.
3. **Ne compter que sur `abort()`** : une fonction de recherche qui ignore le signal (SDK, calcul local asynchrone) renverra quand même sa réponse, en retard.

Pensez aussi à annuler le délai et la requête en cours quand le composant est démonté (`onScopeDispose`), ce que `useAutocompleteSearch` fait pour vous.
