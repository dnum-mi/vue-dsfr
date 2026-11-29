# Spec Delta

## Purpose

Définit l’état indéterminé des cases à cocher de VueDsfr (`DsfrCheckbox`, `DsfrCheckboxSet`), utile pour une sélection partielle, dont le style est fourni par le DSFR 1.15.

## ADDED Requirements

### Requirement: Case à cocher indéterminée
Avec la prop `indeterminate`, `DsfrCheckbox` MUST mettre la propriété `indeterminate` de son `input` à vrai. Sans cette prop, elle MUST rester à faux.

#### Scenario: Sélection partielle
- **WHEN** une application affiche `<DsfrCheckbox indeterminate … />`
- **THEN** la propriété `indeterminate` de l’`input` vaut `true`

#### Scenario: Case ordinaire
- **WHEN** une application affiche `DsfrCheckbox` sans `indeterminate`
- **THEN** la propriété `indeterminate` de l’`input` vaut `false`

### Requirement: État visuel indépendant de la valeur
L’état indéterminé MUST NOT modifier `modelValue` : une option dont la valeur figure dans `modelValue` reste cochée, même indéterminée. Le calcul de l’état et sa cohérence avec la sélection SHALL rester à la charge de l’application.

#### Scenario: Option cochée et indéterminée
- **GIVEN** une case indéterminée dont la valeur figure dans `modelValue`
- **WHEN** le composant s’affiche
- **THEN** `modelValue` est inchangé et l’`input` est à la fois coché et indéterminé

### Requirement: Options indéterminées d’un groupe
`DsfrCheckboxSet` MUST transmettre la propriété `indeterminate` de chaque option à la case correspondante.

#### Scenario: Une option indéterminée parmi trois
- **WHEN** une application affiche `DsfrCheckboxSet` dont seule la deuxième option a `indeterminate: true`
- **THEN** seul le deuxième `input` a la propriété `indeterminate` à `true`
