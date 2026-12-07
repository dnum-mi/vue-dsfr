# autocomplete-search Specification

## Purpose

Charger les suggestions d’un champ d’autocomplétion à partir du texte saisi, de façon fiable : sans appel à chaque frappe, sans appel pour un texte trop court, et sans qu’une réponse obsolète remplace les suggestions de la recherche la plus récente.

## Requirements

### Requirement: Recherche après un délai de saisie

`useAutocompleteSearch(query, search, options)` MUST appeler `search` avec la valeur courante de `query` seulement après un délai sans modification de `query`, de 300 ms par défaut et configurable par l’option `debounce`. `query` MUST pouvoir être une `ref`, une `ref` calculée ou une fonction.

#### Scenario: Frappe rapide

- **GIVEN** `debounce` vaut 300
- **WHEN** `query` vaut successivement « P », « Pa » et « Pau » à moins de 300 ms d’intervalle
- **THEN** `search` est appelée une seule fois, avec « Pau », 300 ms après la dernière modification

### Requirement: Longueur minimale

Quand `query` contient moins de `minLength` caractères (2 par défaut), le composable MUST NOT appeler `search`. Il MUST alors annuler toute recherche en cours, vider `options`, et mettre `loading` à `false` et `error` à `null`.

#### Scenario: Texte trop court

- **GIVEN** `minLength` vaut 2 et `options` contient des suggestions pour « Pa »
- **WHEN** `query` devient « P »
- **THEN** `search` n’est pas appelée, `options` est vide et `loading` vaut `false`

### Requirement: Annulation de la recherche précédente

`search` MUST recevoir, en second argument, un `AbortSignal`. Quand une nouvelle recherche démarre, le signal de la recherche précédente MUST être annulé.

#### Scenario: Nouvelle recherche pendant un chargement

- **GIVEN** une recherche pour « Pa » est en cours
- **WHEN** une recherche pour « Pau » démarre
- **THEN** le signal transmis à la recherche pour « Pa » est annulé (`signal.aborted` vaut `true`)

### Requirement: Réponses obsolètes ignorées

Seule la réponse de la recherche la plus récente MUST mettre à jour `options`, `loading` et `error`, même si une recherche précédente se termine après elle, et même si sa fonction ignore le signal d’annulation.

#### Scenario: Réponses dans le désordre

- **GIVEN** une recherche pour « Pa » puis une recherche pour « Pau » ont démarré
- **WHEN** la réponse pour « Pau » arrive, puis celle pour « Pa »
- **THEN** `options` contient les suggestions de « Pau »

### Requirement: État de chargement

`loading` MUST valoir `true` dès que `query` change et atteint `minLength` caractères, y compris pendant le délai de saisie, et ne repasser à `false` que lorsque la recherche la plus récente se termine, avec succès ou en erreur. Une modification de `query` MUST annuler immédiatement la recherche en cours.

#### Scenario: Pendant le délai de saisie

- **GIVEN** `debounce` vaut 300 et `options` est vide
- **WHEN** `query` devient « Pa »
- **THEN** `loading` vaut `true` immédiatement, avant l’appel à `search`

#### Scenario: Recherche annulée par une plus récente

- **GIVEN** une recherche pour « Pa » est en cours
- **WHEN** une recherche pour « Pau » démarre, puis la recherche pour « Pa » se termine
- **THEN** `loading` vaut toujours `true` tant que la recherche pour « Pau » n’est pas terminée

### Requirement: Erreurs de recherche

Quand la recherche la plus récente échoue, `error` MUST contenir l’erreur et `options` MUST être vide. Une annulation (erreur `AbortError`) MUST NOT être traitée comme une erreur. `error` MUST repasser à `null` au démarrage de la recherche suivante.

#### Scenario: Échec de l’API

- **WHEN** la recherche la plus récente rejette une erreur réseau
- **THEN** `error` contient cette erreur, `options` est vide et `loading` vaut `false`

#### Scenario: Annulation

- **WHEN** une recherche rejette une `AbortError` parce qu’une recherche plus récente l’a annulée
- **THEN** `error` vaut toujours `null`

### Requirement: Recherche synchrone

`search` MUST pouvoir renvoyer directement un tableau au lieu d’une promesse, pour filtrer des suggestions locales.

#### Scenario: Filtrage local

- **GIVEN** `search` filtre de façon synchrone une liste de communes chargée à l’avance
- **WHEN** `query` vaut « Pau » et le délai est écoulé
- **THEN** `options` contient les communes filtrées

### Requirement: Nettoyage à la destruction

Quand la portée réactive qui a créé le composable est détruite (par exemple au démontage du composant), toute recherche en cours MUST être annulée, et `search` MUST NOT être appelée ensuite.

#### Scenario: Démontage pendant un délai

- **GIVEN** une modification de `query` attend la fin du délai
- **WHEN** le composant qui utilise le composable est démonté
- **THEN** `search` n’est pas appelée

### Requirement: Composable disponible depuis la bibliothèque

`useAutocompleteSearch` et les types de ses options et de son retour MUST être exportés par le paquet `@gouvminint/vue-dsfr`.

#### Scenario: Import nommé

- **WHEN** un projet importe `{ useAutocompleteSearch }` depuis `@gouvminint/vue-dsfr`
- **THEN** le composable est défini
