# Design

## Context

- Le DSFR documente une « Liste déroulante riche » (identifiant `combobox`) en bêta, sans code : sélection d’options dans une liste, avec recherche interne. `DsfrMultiselect` l’implémente. Rien dans le DSFR ne couvre un champ texte libre avec suggestions (voir proposal.md, Why).
- `meta/component-resolver.js` est le seul endroit du dépôt qui dépend du préfixe `Dsfr` (`componentName.startsWith('Dsfr')`).
- `ci/check-exports.mjs` génère `src/components/index.ts` à partir de tous les `.vue` et `.types.ts` de `src/components/**` : un dossier `EdsfrAutocomplete/` y est pris en compte sans modification. `src/composables/index.ts` est écrit à la main.
- `DsfrInputGroup` gère le libellé, l’aide, les messages d’erreur et de succès et `descriptionId`. Son slot par défaut reçoit `isValid`, `isInvalid` et `descriptionId`, et remplace alors le `DsfrInput` interne, tout en gardant les messages en dessous. `DsfrInput` transmet `$attrs` à son `<input>`, expose `focus()`, et son `<label>` n’a pas d’identifiant.
- La bibliothèque a déjà des composants génériques (`DsfrMultiselect` avec `generic="T extends ..."`, `DsfrTags`) et utilise `useRandomId` (`src/utils/random-utils.ts`) pour les identifiants.
- Aucune dépendance utilitaire (`@vueuse/core`, `p-debounce`) n’est disponible dans la bibliothèque.

## Goals / Non-Goals

**Goals :**

- Un composant entièrement contrôlé par le parent, sans état caché autre que l’ouverture de la liste et l’option active.
- Toute la logique asynchrone (délai, annulation, réponses obsolètes) dans le composable, testable sans DOM.
- Un rendu indiscernable des autres champs DSFR, en réutilisant `DsfrInputGroup` et `DsfrInput` sans les modifier.

**Non-Goals :**

- Positionnement intelligent de la liste (au-dessus du champ quand la place manque) : la liste s’affiche sous le champ. Ce positionnement sera traité dans une version ultérieure, avec une priorité qui dépendra des retours des utilisateurs.
- Virtualisation des longues listes : le nombre de suggestions est de la responsabilité de la fonction de recherche.
- Mémoire cache des recherches dans le composable.

## Decisions

### D1. Composant contrôlé (option A) plutôt qu’une fonction de recherche dans le composant

Le composant reçoit `options` et `loading` ; il ne charge rien lui-même.

- **Pourquoi** : API simple et prévisible, filtrage local par un simple `computed`, possibilité pour le parent de gérer ses données comme il veut.
- **Alternative écartée : prop `search` dans le composant (option B).** Elle aurait centralisé la gestion des réponses obsolètes, mais imposé ce mode de chargement à tous. Le composable `useAutocompleteSearch` apporte cette fiabilité à ceux qui la veulent, sans la rendre obligatoire.

### D2. Construction sur `DsfrInputGroup` via son slot par défaut

`EdsfrAutocomplete` rend `DsfrInputGroup` et utilise son slot par défaut pour y placer `DsfrInput` (avec `label`, `hint`, `descriptionId`, `isValid`, `isInvalid` reçus du slot) suivi de la liste de suggestions. La liste se trouve ainsi entre le champ et les messages d’erreur ou de succès.

- **Alternative écartée : liste placée après `DsfrInputGroup`.** Elle se serait affichée sous les messages d’erreur, loin du champ.
- **Alternative écartée : balisage `fr-input-group` propre.** Il aurait dupliqué la gestion de l’aide et des messages.
- Les attributs du combobox (`role`, `aria-*`) et les écouteurs (`keydown`, `blur`, `focus`) sont passés à `DsfrInput`, qui les transmet à l’`<input>`.
- Les attributs non déclarés passés à `EdsfrAutocomplete` (`placeholder`, `disabled`, `name`, `autocomplete`…) vont au champ, pas au conteneur (`inheritAttrs: false` et `v-bind="$attrs"` sur `DsfrInput`). `autocomplete="off"` est appliqué par défaut pour éviter que les suggestions du navigateur ne recouvrent la liste.

### D3. Générique sur le type des suggestions

`<script setup lang="ts" generic="T">`, avec `options: T[]`, `optionLabel?: (option: T) => string` (`String(option)` par défaut), `v-model:selection: T | null` et l’événement `select: [option: T]`.

- **Pourquoi** : une chaîne reste utilisable telle quelle, et un objet garde toutes ses données (code INSEE, coordonnées…), sans imposer de forme `{ label, value }`.
- Les clés de rendu utilisent l’index de l’option, car deux suggestions peuvent avoir le même libellé (une commune avec plusieurs codes postaux, une fois le code retiré du libellé).

### D4. Deux modèles : `v-model` (texte) et `v-model:selection` (objet)

`defineModel<string>({ default: '' })` et `defineModel<T | null>('selection', { default: null })`.

- La remise à zéro (spec « Remise à zéro de la sélection ») est un `watch` sur le texte : si `selection` n’est pas `null` et que `optionLabel(selection) !== text`, `selection` passe à `null`. Comparer au libellé, plutôt que de remettre à zéro à chaque saisie, permet au parent de réécrire le même texte sans perdre la sélection.
- **Statut** : ce comportement est une première version, à valider en usage réel. La spec le décrit précisément pour qu’on puisse l’ajuster dans un change ultérieur.

### D5. Motif combobox de l’APG, focus toujours dans le champ

- Liste et options identifiées par `useRandomId('edsfr-autocomplete', 'listbox')` et `${listboxId}-option-${index}`.
- L’option active est un index (`activeIndex`, `-1` sans option active), remis à `-1` quand `options` change, à l’ouverture et à la fermeture.
- La liste n’a pas d’identifiant de libellé disponible (le `<label>` de `DsfrInput` n’en a pas) : elle porte `aria-label` avec le texte de `label`.
- L’option active est rendue visible avec `scrollIntoView({ block: 'nearest' })`, sans animation, pour ne pas faire défiler la page.
- État d’ouverture : `isOpen = hasFocus && hasTypedSinceSelection && options.length > 0`. `hasTypedSinceSelection` passe à `true` à chaque saisie et à `false` après une sélection ou un Échap ; c’est ce qui garde la liste fermée quand `options` change après une sélection.
- Flèches avec la liste fermée : remettent `hasTypedSinceSelection` à `true` pour l’ouvrir, conformément à la spec.

### D6. Clic sans perte de focus

Les options écoutent `mousedown` avec `preventDefault()` : le champ ne perd jamais le focus pendant le clic, et la sélection se fait sur `click`.

- **Alternative écartée : délai avant la fermeture au `blur`** (`setTimeout` de 100 ms de `FdrAutoComplete`). Elle échoue sur un appareil lent ou un appui long.

### D7. Annonces et `minLength` côté composant

Une zone `aria-live="polite"`, masquée visuellement (classe `fr-sr-only` du DSFR), contient le texte d’état.

- Le composant a sa propre prop `minLength` (1 par défaut) : sans elle, il ne pourrait pas distinguer « texte trop court » de « aucun résultat » et annoncerait « Aucune suggestion » dès la première lettre. La documentation recommande de lui donner la même valeur que l’option `minLength` du composable.
- Textes personnalisables par les props `loadingText` (« Chargement… »), `noResultText` (« Aucune suggestion ») et `resultsText` (fonction `(count) => string`, « 1 suggestion » / « N suggestions » par défaut).
- La zone est vidée quand le champ perd le focus, pour ne pas annoncer d’état hors contexte.

### D8. Composable `useAutocompleteSearch`

Signature : `useAutocompleteSearch<T>(query: MaybeRefOrGetter<string>, search: (query: string, signal: AbortSignal) => T[] | Promise<T[]>, options?: { debounce?: number, minLength?: number })`, qui renvoie `{ options: Readonly<Ref<T[]>>, loading: Readonly<Ref<boolean>>, error: Readonly<Ref<unknown>> }`.

- **Délai** : `setTimeout` relancé à chaque modification de `query` (pas de dépendance ajoutée).
- **Annulation** : un `AbortController` par recherche ; le précédent est annulé au démarrage d’une nouvelle recherche, et quand `query` passe sous `minLength`.
- **Réponses obsolètes** : un compteur incrémenté à chaque recherche ; une réponse dont le numéro n’est pas le dernier est ignorée. C’est ce qui protège même quand `search` ignore le signal.
- **Annulation non signalée** : une erreur dont le `name` est `AbortError` est ignorée.
- **Nettoyage** : `onScopeDispose` annule le délai et la recherche en cours.
- Nommé `use…` comme les autres composables (`useScheme`, `useTabs`) ; le préfixe `Edsfr` ne concerne que les composants.

### D9. Convention et signalement des composants complémentaires

- **Résolveur** : `componentName.startsWith('Dsfr') || componentName.startsWith('Edsfr') || componentName === 'VIcon'`.
- **Documentation** : dans `.vitepress/config.ts`, une entrée de premier niveau « Composants complémentaires (hors DSFR) » après la liste des composants du DSFR, avec `EdsfrAutocomplete` ; même intertitre en fin de `docs/composants.md`.
- **Avertissement** : un bloc `::: warning` placé juste sous le titre de la page, avec un texte commun à tous les composants complémentaires.
- **Storybook** : titre `Composants complémentaires/EdsfrAutocomplete` et ajout de la catégorie dans `storySort.order` de `.storybook/preview.ts`, après `Composants`.
- **Guide du contributeur** : règle ajoutée dans la section « Standards de développement ».

### D10. Organisation des fichiers

```text
src/components/EdsfrAutocomplete/
  EdsfrAutocomplete.vue, EdsfrAutocomplete.types.ts, EdsfrAutocomplete.spec.ts,
  EdsfrAutocomplete.stories.ts, EdsfrAutocomplete.md, docs-demo/
src/composables/
  useAutocompleteSearch.ts, useAutocompleteSearch.spec.ts, useAutocompleteSearch.md, docs-demo/
docs/recettes/autocompletion.md
```

- Le composable est le premier à avoir des tests unitaires dans `src/composables/` ; ils utilisent les faux minuteurs de Vitest (`vi.useFakeTimers`) et des promesses contrôlées pour produire des réponses dans le désordre.
- La démo de la doc du composant utilise des suggestions locales, pour ne pas dépendre d’une API externe ; la recette et la démo de l’application utilisent l’API `geo.api.gouv.fr`.

## Risks / Trade-offs

- **[Risque] `minLength` à renseigner deux fois** (composant et composable) : une valeur différente fausse l’annonce « Aucune suggestion ». → La recette et les deux pages de doc montrent la même constante passée aux deux ; une évolution pourrait faire renvoyer `minLength` par le composable.
- **[Risque] Comportement de `v-model:selection` à valider** : la remise à zéro par comparaison au libellé est une première version (D4). → La spec la décrit précisément ; un change ultérieur pourra l’ajuster après usage.
- **[Risque] Liste coupée en bas d’écran ou dans un conteneur `overflow: hidden`.** → Hors périmètre (Non-Goals) ; hauteur maximale avec défilement interne pour limiter le problème.
- **[Compromis] Dépendance au slot par défaut de `DsfrInputGroup`** : une évolution de ce slot affecterait `EdsfrAutocomplete`. → Les tests de `EdsfrAutocomplete` vérifient le libellé, l’aide et les messages, et détecteraient une régression.
- **[Risque] Un préfixe de plus pour les utilisateurs.** → La règle est simple et documentée, et le résolveur d’auto-import rend le préfixe transparent à l’usage.
