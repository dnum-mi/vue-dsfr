# Spec Delta

## Purpose

Définit le rendu de l’indicateur d’étapes `DsfrStepper`, notamment le niveau de titre de l’étape en cours, que le DSFR demande d’adapter à la hiérarchie de la page.

## ADDED Requirements

### Requirement: Titre de l’étape en cours
`DsfrStepper` MUST afficher le libellé de l’étape en cours et l’état « Étape N sur M » dans un élément de classe `fr-stepper__title`.

#### Scenario: Deuxième étape sur trois
- **WHEN** une application affiche `DsfrStepper` avec trois étapes et `currentStep` à 2
- **THEN** le titre contient le libellé de la deuxième étape et « Étape 2 sur 3 »

### Requirement: Balise du titre configurable
La balise du titre SHALL être `h2` par défaut. Avec la prop `titleTag`, elle MUST être la balise demandée parmi `h2`, `h3`, `h4`, `h5`, `h6` et `p`, sans changer les classes ni le contenu.

#### Scenario: Titre par défaut
- **WHEN** une application affiche `DsfrStepper` sans `titleTag`
- **THEN** le titre est un élément `h2`

#### Scenario: Indicateur placé sous un titre de niveau 2
- **WHEN** une application affiche `DsfrStepper` avec `title-tag="h3"`
- **THEN** le titre est un élément `h3` de classe `fr-stepper__title`
