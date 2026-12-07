# Proposal

Issue : [#1464](https://github.com/dnum-mi/vue-dsfr/issues/1464)

## Why

Les formulaires des services publics ont souvent besoin d’un champ avec suggestions (commune, adresse, organisme), mais le DSFR ne propose aucun composant d’autocomplétion : sa « Liste déroulante riche », en bêta et sans code, sert à choisir des options dans une liste, pas à saisir un texte libre. Le seul exemple du dépôt, `FdrAutoComplete` dans l’application de démonstration, n’expose aucune sémantique de combobox (un lecteur d’écran ne sait ni qu’une liste s’ouvre ni quelle option est active), a plusieurs défauts au clavier et laisse des réponses obsolètes remplacer les bonnes suggestions.

VueDsfr doit pouvoir proposer ce type de composant sans le faire passer pour un composant officiel du DSFR : c’est l’occasion de fixer une convention pour tous les composants complémentaires.

## What Changes

- **Convention de préfixe** : `Dsfr` pour un composant documenté par le DSFR, même en bêta ou seulement en maquette (ce qui couvre `DsfrMultiselect`, qui implémente la « Liste déroulante riche ») ; `Edsfr` (« Extra DSFR ») pour un composant complémentaire. La règle est écrite dans le guide du contributeur.
- **Signalement des composants complémentaires** :
  - le résolveur d’auto-import résout aussi les noms commençant par `Edsfr` ;
  - une section « Composants complémentaires (hors DSFR) » regroupe leurs pages dans la documentation et leurs stories dans Storybook ;
  - chaque page commence par un avertissement indiquant que le composant ne fait pas partie du DSFR.
- **Nouveau composant générique `EdsfrAutocomplete<T>`** : champ texte avec suggestions, construit sur `DsfrInputGroup` et `DsfrInput`.
  - `v-model` : texte libre, les suggestions n’étant pas imposées ;
  - `v-model:selection` : suggestion choisie (`T | null`), remise à `null` dès que le texte ne correspond plus à son libellé ;
  - `options`, `optionLabel`, `loading`, événement `select` avec l’objet complet, slot `option` ;
  - motif combobox de l’APG avec sélection manuelle, et annonces des suggestions, du chargement et de l’absence de résultat.
- **Nouveau composable `useAutocompleteSearch`** : à partir du texte saisi et d’une fonction de recherche, fournit `options`, `loading` et `error`, avec un délai de saisie, une longueur minimale, l’annulation des requêtes précédentes et l’abandon des réponses obsolètes.
- **Nouvelle recette** qui relie les documentations du composant et du composable, explique le problème des réponses désordonnées et montre la solution manuelle.
- **Application de démonstration** : `FdrAutoComplete` est remplacé par `EdsfrAutocomplete` et `useAutocompleteSearch`.

### Hors périmètre

- La sélection imposée et la sélection multiple, couvertes par `DsfrMultiselect`.
- La complétion en ligne (texte complété directement dans le champ) et les groupes de suggestions.
- Le renommage de composants existants.
- La mention du statut bêta dans la documentation de `DsfrMultiselect`, traitée dans une issue `docs` séparée.

## Capabilities

### New Capabilities

- `extra-components` : convention de nommage des composants complémentaires (hors DSFR), leur résolution par l’auto-import et leur signalement dans la documentation et dans Storybook.
- `autocomplete` : comportement du champ texte avec suggestions `EdsfrAutocomplete` (valeurs, sélection, clavier, souris, accessibilité).
- `autocomplete-search` : chargement des suggestions par `useAutocompleteSearch` (délai, longueur minimale, annulation, réponses obsolètes, erreurs).

### Modified Capabilities

Aucune.

## Impact

- **Code** : nouveau dossier `src/components/EdsfrAutocomplete/` et nouveau fichier `src/composables/useAutocompleteSearch.ts` ; exports dans `src/components/index.ts` et `src/composables/index.ts` ; résolveur `meta/component-resolver.js`.
- **API publique** : un composant, un composable et leurs types, ajoutés sans modifier les composants existants (ajout rétrocompatible).
- **Documentation** : section « Composants complémentaires » dans `.vitepress/config.ts` et `docs/composants.md`, page du composable dans `docs/composables.md`, recette dans `docs/recettes/`, règle de préfixe dans `docs/guide/guide-contributeur.md`.
- **Storybook** : catégorie « Composants complémentaires » dans `.storybook/preview.ts`.
- **Démo** : `demo-app/views/AppHome.vue`, suppression de `demo-app/components/FdrAutoComplete.vue`.
- **Dépendances** : aucune nouvelle dépendance.
