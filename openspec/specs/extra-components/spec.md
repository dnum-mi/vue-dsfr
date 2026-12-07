# extra-components Specification

## Purpose

Distinguer les composants complémentaires de VueDsfr, qui ne font pas partie du DSFR, des composants qui implémentent le DSFR, par leur nom, par l’auto-import et par la façon dont la documentation et Storybook les présentent.

## Requirements

### Requirement: Préfixe selon l’origine du composant

Un composant de la bibliothèque MUST porter le préfixe `Dsfr` quand il implémente un composant ou un fondamental documenté par le DSFR, y compris en bêta ou seulement sous forme de maquettes. Tout autre composant MUST porter le préfixe `Edsfr`.

#### Scenario: Composant documenté par le DSFR en bêta

- **GIVEN** le DSFR documente la « Liste déroulante riche » en bêta, sans code
- **WHEN** VueDsfr en fournit une implémentation
- **THEN** son nom commence par `Dsfr`, comme `DsfrMultiselect`

#### Scenario: Composant absent du DSFR

- **GIVEN** le DSFR ne documente aucun champ d’autocomplétion
- **WHEN** VueDsfr fournit un champ texte avec suggestions
- **THEN** son nom commence par `Edsfr`, comme `EdsfrAutocomplete`

### Requirement: Règle documentée pour les contributeurs

Le guide du contributeur MUST décrire la règle de choix entre les préfixes `Dsfr` et `Edsfr`, et ce que signifie `Edsfr` (« Extra DSFR »).

#### Scenario: Contributeur qui crée un composant

- **WHEN** un contributeur consulte le guide du contributeur avant de créer un composant
- **THEN** il y trouve la règle de choix du préfixe et sa justification

### Requirement: Résolution par l’auto-import

Le résolveur d’auto-import de VueDsfr MUST résoudre les noms de composants commençant par `Edsfr` vers le paquet `@gouvminint/vue-dsfr`, comme ceux commençant par `Dsfr`.

#### Scenario: Composant complémentaire auto-importé

- **WHEN** le résolveur `vueDsfrComponentResolver` reçoit le nom `EdsfrAutocomplete`
- **THEN** il renvoie `{ name: 'EdsfrAutocomplete', from: '@gouvminint/vue-dsfr' }`

#### Scenario: Nom étranger à la bibliothèque

- **WHEN** le résolveur reçoit le nom `MonComposant`
- **THEN** il ne renvoie aucune résolution

### Requirement: Section dédiée dans la documentation

Le site de documentation MUST regrouper les pages des composants complémentaires dans une section « Composants complémentaires (hors DSFR) », distincte de la liste des composants du DSFR, dans la barre latérale comme dans la page qui liste tous les composants.

#### Scenario: Liste des composants

- **WHEN** un utilisateur ouvre la page qui liste tous les composants
- **THEN** `EdsfrAutocomplete` apparaît sous l’intertitre « Composants complémentaires (hors DSFR) », et non parmi les composants du DSFR

### Requirement: Avertissement en tête de page

La page de documentation de chaque composant complémentaire MUST commencer, juste après son titre, par un avertissement indiquant que le composant ne fait pas partie du DSFR.

#### Scenario: Page d’un composant complémentaire

- **WHEN** un utilisateur ouvre la page de `EdsfrAutocomplete`
- **THEN** il lit, avant l’introduction, que ce composant est un complément de VueDsfr et ne fait pas partie du DSFR

### Requirement: Catégorie dédiée dans Storybook

Les stories des composants complémentaires MUST être classées dans une catégorie « Composants complémentaires » de Storybook, distincte de la catégorie « Composants ».

#### Scenario: Navigation dans Storybook

- **WHEN** un utilisateur parcourt la barre latérale de Storybook
- **THEN** les stories de `EdsfrAutocomplete` figurent sous « Composants complémentaires », après « Composants »
