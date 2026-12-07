# Tasks

## 1. Convention des composants complémentaires

- [x] 1.1 Étendre `meta/component-resolver.js` aux noms commençant par `Edsfr` (design D9) et ajouter `meta/component-resolver.spec.js` couvrant `DsfrButton`, `EdsfrAutocomplete`, `VIcon` et un nom étranger, et vérifier que `pnpm vitest run meta` passe
- [x] 1.2 Ajouter la règle de préfixe `Dsfr` / `Edsfr` (« Extra DSFR ») et sa justification dans la section « Standards de développement » de `docs/guide/guide-contributeur.md`, et vérifier son rendu avec `pnpm docs:dev`
- [x] 1.3 Ajouter la catégorie `Composants complémentaires` après `Composants` dans `storySort.order` de `.storybook/preview.ts`, et vérifier que `pnpm lint` ne signale rien sur ce fichier

## 2. Composable useAutocompleteSearch

- [x] 2.1 Créer `src/composables/useAutocompleteSearch.ts` (délai par `setTimeout`, `AbortController`, compteur de recherches, `AbortError` ignorée, `onScopeDispose`, voir design D8) avec les types exportés de ses options et de son retour, et vérifier qu’il compile avec `pnpm type-gen`
- [x] 2.2 Écrire `src/composables/useAutocompleteSearch.spec.ts` couvrant chaque scénario de `specs/autocomplete-search/spec.md` (faux minuteurs, réponses dans le désordre, fonction qui ignore le signal, erreur réseau, `AbortError`, recherche synchrone, démontage pendant le délai), et vérifier que `pnpm vitest run src/composables` passe
- [x] 2.3 Exporter le composable depuis `src/composables/index.ts`, et vérifier que `import { useAutocompleteSearch } from '@/index'` est défini dans un test
- [x] 2.4 Écrire `src/composables/useAutocompleteSearch.md` et sa démo dans `src/composables/docs-demo/`, l’ajouter à `docs/composables.md` et à la liste `composables` de `.vitepress/config.ts`, et vérifier le rendu avec `pnpm docs:dev`

## 3. Composant EdsfrAutocomplete

- [x] 3.1 Créer `src/components/EdsfrAutocomplete/EdsfrAutocomplete.types.ts` (props génériques, textes d’annonce, slot `option`), et vérifier qu’il compile avec `pnpm type-gen`
- [x] 3.2 Créer `EdsfrAutocomplete.vue` : générique `T`, deux `defineModel` (design D4), `DsfrInputGroup` et son slot par défaut (D2), attributs du combobox et identifiants (D5), `mousedown.prevent` sur les options (D6), zone `aria-live` et `minLength` (D7), et vérifier que `pnpm lint` ne signale rien sur le dossier
- [x] 3.3 Écrire `EdsfrAutocomplete.spec.ts` couvrant chaque scénario de `specs/autocomplete/spec.md` (attributs ARIA, ouverture et fermeture, flèches avec retour au début, Entrée avec et sans option active, Échap, Tab, clic sans perte de focus, effets d’une sélection, remise à zéro de `selection`, slot `option`, annonces, messages d’erreur), et vérifier que `pnpm vitest run src/components/EdsfrAutocomplete` passe
- [x] 3.4 Écrire `EdsfrAutocomplete.stories.ts` sous le titre `Composants complémentaires/EdsfrAutocomplete`, avec des suggestions locales sous forme de chaînes et d’objets, et des fonctions `play` qui parcourent les options au clavier et sélectionnent l’une d’elles, et vérifier que `pnpm vitest run --project=storybook src/components/EdsfrAutocomplete` passe
- [x] 3.5 Écrire `EdsfrAutocomplete.md` avec l’avertissement « hors DSFR » sous le titre (design D9), les props, les modèles, l’événement, le slot, le comportement au clavier et un lien vers la recette, et ses démos locales dans `docs-demo/`, et vérifier le rendu avec `pnpm docs:dev`
- [x] 3.6 Générer les exports avec `node ci/check-exports.mjs --fix`, ajouter l’entrée « Composants complémentaires (hors DSFR) » à la barre latérale de `.vitepress/config.ts` et l’intertitre correspondant à `docs/composants.md`, et vérifier que `pnpm check-exports-ci` passe

## 4. Recette

- [x] 4.1 Écrire `docs/recettes/autocompletion.md` : problème des réponses désordonnées, utilisation conjointe de `EdsfrAutocomplete` et `useAutocompleteSearch` avec `geo.api.gouv.fr` et `v-model:selection`, même `minLength` des deux côtés, et version manuelle avec `AbortController` et compteur ; l’ajouter à `docs/recettes/index.md` et à la liste `recipes` de `.vitepress/config.ts`, et lier la recette depuis les pages du composant et du composable ; vérifier le rendu et les liens avec `pnpm docs:dev`

## 5. Application de démonstration

- [x] 5.1 Remplacer `FdrAutoComplete` par `EdsfrAutocomplete` et `useAutocompleteSearch` dans `demo-app/views/AppHome.vue` (suggestions de communes sous forme d’objets, affichage de la commune choisie), supprimer `demo-app/components/FdrAutoComplete.vue`, et vérifier dans `pnpm demo` que la recherche, la navigation au clavier et la sélection fonctionnent

## 6. Vérifications d’ensemble

- [x] 6.1 Vérifier que `pnpm lint` et `pnpm test` passent sur tout le dépôt
- [x] 6.2 Vérifier que `pnpm build` produit `EdsfrAutocomplete` et `useAutocompleteSearch` dans `dist/` et leurs déclarations dans `types/`
- [x] 6.3 Vérifier que `pnpm docs:build` réussit et que les pages du composant, du composable et de la recette figurent dans `llms.txt`
- [x] 6.4 Vérifier que `pnpm build-storybook` réussit et que la catégorie « Composants complémentaires » apparaît dans l’index des stories

## Workflow follow-up

- Tester le composant avec un lecteur d’écran (VoiceOver ou NVDA) avant la revue : les tests unitaires vérifient les attributs, pas les annonces réelles.
- Ouvrir la PR vers `develop` avec `/create-pr`, liée à l’issue #1464.
- Après la revue, archiver le change en dernier commit de la PR (`openspec archive edsfr-autocomplete-1464`).
