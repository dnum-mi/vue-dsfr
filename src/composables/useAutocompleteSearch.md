# `useAutocompleteSearch`

Ce composable charge les suggestions d’un champ d’autocomplétion à partir du texte saisi. Il est conçu pour [`EdsfrAutocomplete`](/composants/EdsfrAutocomplete), mais fonctionne avec n’importe quel champ.

Il règle trois problèmes qu’il est facile d’oublier :

- **Trop d’appels** : la recherche n’est lancée qu’après un délai sans saisie (`debounce`), et seulement à partir d’un nombre minimal de caractères (`minLength`).
- **Requêtes inutiles** : la recherche précédente est annulée par un `AbortSignal` dès que le texte change.
- **Réponses dans le désordre** : si la réponse pour « Pa » arrive après celle pour « Pau », elle est ignorée. Les suggestions affichées correspondent toujours à la recherche la plus récente, même si la fonction de recherche ne tient pas compte du signal.

La [recette sur l’autocomplétion](/recettes/autocompletion) montre comment l’utiliser avec `EdsfrAutocomplete` et l’API des communes, et explique ces problèmes en détail.

## Utilisation

```ts
import { ref } from 'vue'
import { useAutocompleteSearch } from '@gouvminint/vue-dsfr'

const query = ref('')

const { options, loading, error } = useAutocompleteSearch(
  query,
  (text, signal) => fetch(`https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(text)}`, { signal })
    .then(response => response.json()),
  { debounce: 300, minLength: 2 },
)
```

## Paramètres

| Nom                 | Type                                                            | Par défaut | Description |
|---------------------|-----------------------------------------------------------------|------------|-------------|
| `query`             | `MaybeRefOrGetter<string>`                                      |            | Texte saisi : une `ref`, une `ref` calculée ou une fonction. |
| `search`            | `(query: string, signal: AbortSignal) => T[] \| Promise<T[]>`   |            | Fonction de recherche. Transmettez `signal` à `fetch` pour annuler les requêtes devenues inutiles. Elle peut renvoyer directement un tableau pour filtrer des données locales. |
| `options.debounce`  | `number`                                                        | `300`      | Délai sans saisie avant de lancer la recherche, en millisecondes. |
| `options.minLength` | `number`                                                        | `2`        | Nombre minimal de caractères pour lancer une recherche. En dessous, les suggestions sont vidées. |

## Valeur renvoyée

| Nom       | Type                   | Description |
|-----------|------------------------|-------------|
| `options` | `ComputedRef<T[]>`     | Suggestions de la recherche la plus récente. Vide en dessous de `minLength` ou après une erreur. |
| `loading` | `ComputedRef<boolean>` | Vrai dès que le texte change et atteint `minLength`, délai compris, jusqu’à la fin de la recherche la plus récente. |
| `error`   | `ComputedRef<unknown>` | Erreur de la recherche la plus récente, ou `null`. Une annulation n’est jamais considérée comme une erreur. |

La recherche en cours est annulée quand le composant qui utilise le composable est démonté.

::: tip Avec `EdsfrAutocomplete`
Donnez la même valeur à `minLength` ici et sur le composant : c’est ce qui lui permet de distinguer un texte trop court d’une recherche sans résultat, et donc d’annoncer « Aucune suggestion » au bon moment.
:::

## Démo

La recherche de la démo est simulée : elle répond après un délai aléatoire, pour que les réponses arrivent parfois dans le désordre.

::: code-group

<Story data-title="Démo" min-h="300px">
  <UseAutocompleteSearchDemo />
</Story>

<<< docs-demo/UseAutocompleteSearchDemo.vue [Code de la démo]

<<< useAutocompleteSearch.ts

:::

<script setup lang="ts">
import UseAutocompleteSearchDemo from './docs-demo/UseAutocompleteSearchDemo.vue'
</script>
