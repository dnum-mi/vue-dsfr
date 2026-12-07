# rich-select Specification

## Purpose

Décrire la structure du groupe d’options de la liste déroulante riche (`DsfrMultiselect`), conformément à l’anatomie du DSFR — légende, description du groupe et leur visibilité — ainsi que la personnalisation de son conteneur.

## Requirements

### Requirement: Légende du groupe d’options

Quand la prop `legend` ou le slot `legend` est renseigné, `DsfrMultiselect` MUST rendre son contenu dans l’élément `<legend>` du fieldset qui regroupe les cases à cocher, pour qu’il donne son nom au groupe.

#### Scenario: Légende par la prop

- **WHEN** la liste est ouverte avec `legend="Départements"`
- **THEN** le fieldset des cases à cocher a une `<legend>` qui contient « Départements »

#### Scenario: Légende par le slot

- **WHEN** la liste est ouverte avec un slot `legend` contenant « Départements »
- **THEN** ce contenu est dans la `<legend>` du fieldset, et non à côté des cases à cocher

### Requirement: Description du groupe d’options

Quand la prop `legendHint` est renseignée et qu’une légende existe, `DsfrMultiselect` MUST afficher la description sous la légende, à l’intérieur de la `<legend>`, avec la classe `fr-hint-text`.

#### Scenario: Description sous la légende

- **WHEN** la liste est ouverte avec `legend="Départements"` et `legend-hint="Plusieurs choix possibles"`
- **THEN** la `<legend>` contient un élément `fr-hint-text` avec « Plusieurs choix possibles », après le texte de la légende

#### Scenario: Description sans légende

- **WHEN** la liste est ouverte avec `legend-hint="Plusieurs choix possibles"` et sans légende
- **THEN** aucune `<legend>` ni description n’est rendue

### Requirement: Légende masquable

Quand `legendVisible` vaut `false`, le texte de la légende MUST être masqué visuellement avec la classe `fr-sr-only`, tout en restant dans la `<legend>`. Par défaut (`true`), il MUST rester visible. Ce réglage MUST NOT masquer la description du groupe.

#### Scenario: Légende masquée, description visible

- **WHEN** la liste est ouverte avec `legend="Départements"`, `legend-hint="Plusieurs choix possibles"` et `:legend-visible="false"`
- **THEN** le texte « Départements » porte la classe `fr-sr-only` et reste dans la `<legend>`
- **AND** la description « Plusieurs choix possibles » ne porte pas la classe `fr-sr-only`

### Requirement: Description du groupe masquable

Quand `legendHintVisible` vaut `false`, la description du groupe MUST être masquée visuellement avec la classe `fr-sr-only`, tout en restant dans la `<legend>`. Par défaut (`true`), elle MUST rester visible. Ce réglage MUST NOT masquer la légende.

#### Scenario: Description masquée, légende visible

- **WHEN** la liste est ouverte avec `legend="Départements"`, `legend-hint="Plusieurs choix possibles"` et `:legend-hint-visible="false"`
- **THEN** la description porte la classe `fr-sr-only` et reste dans la `<legend>`
- **AND** le texte de la légende ne porte pas la classe `fr-sr-only`

### Requirement: Classes du conteneur

Les classes de la prop `wrapperClass` MUST être ajoutées au conteneur `div.fr-select-group`, et MUST NOT être appliquées au bouton.

#### Scenario: Classe de mise en page

- **WHEN** `DsfrMultiselect` est rendu avec `wrapper-class="fr-mb-4w"`
- **THEN** le conteneur porte les classes `fr-select-group` et `fr-mb-4w`
- **AND** le bouton ne porte pas la classe `fr-mb-4w`

### Requirement: Rendu inchangé par défaut

Sans les nouvelles props, le rendu de `DsfrMultiselect` MUST rester celui d’avant ce changement, à l’exception de l’emplacement du contenu du slot `legend`.

#### Scenario: Légende simple sans nouvelle prop

- **WHEN** la liste est ouverte avec seulement `legend="Départements"`
- **THEN** la légende est visible, aucune description n’est rendue, et le conteneur ne porte que ses classes habituelles
