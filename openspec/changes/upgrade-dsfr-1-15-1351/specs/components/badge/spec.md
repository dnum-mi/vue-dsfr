# Spec Delta

## Purpose

Définit le rendu des badges de VueDsfr, seuls (`DsfrBadge`) ou en groupe (`DsfrBadgeGroup`), conformément au markup du DSFR.

## ADDED Requirements

### Requirement: Type standard par défaut
Sans prop `type`, `DsfrBadge` MUST afficher un badge standard, comme le DSFR 1.15 : l’élément porte la classe `fr-badge` et aucune classe de type (`fr-badge--info`, `fr-badge--success`…). Le type `info` MUST rester disponible de façon explicite.

#### Scenario: Badge sans type
- **WHEN** une application affiche `<DsfrBadge label="Nouveau" />`
- **THEN** le badge porte la classe `fr-badge` et aucune classe `fr-badge--*` de type

#### Scenario: Ancien rendu bleu
- **WHEN** une application affiche `<DsfrBadge label="Nouveau" type="info" />`
- **THEN** le badge porte la classe `fr-badge--info`

### Requirement: Balise du badge
`DsfrBadge` SHALL rendre un élément `p` par défaut. Avec la prop `tagName` à `span`, il MUST rendre un élément `span`, avec les mêmes classes et le même contenu.

#### Scenario: Badge en ligne
- **WHEN** une application affiche `<DsfrBadge label="Nouveau" tag-name="span" />`
- **THEN** le badge est un élément `span` qui porte la classe `fr-badge`

### Requirement: Groupe de badges
`DsfrBadgeGroup` MUST rendre une liste `ul` de classe `fr-badges-group`, qui contient un `li` par badge de la prop `badges`, dans l’ordre. Chaque badge MUST être rendu en `span`, quelle que soit la valeur de `tagName` fournie.

#### Scenario: Deux badges
- **WHEN** une application affiche `DsfrBadgeGroup` avec deux badges
- **THEN** le rendu est `ul.fr-badges-group > li > span.fr-badge`, avec deux `li` dans l’ordre des badges

### Requirement: Props et attributs des badges du groupe
Chaque objet de `badges` MUST accepter les props de `DsfrBadge` (sauf `tagName`) et des attributs HTML. Les props et les attributs, dont `class` et `style`, MUST être transmis au badge.

#### Scenario: Largeur bornée en troncature
- **WHEN** un badge du groupe a `ellipsis: true` et `style: 'max-width: 10rem'`
- **THEN** le `span.fr-badge` porte ce style, et son libellé la classe `fr-ellipsis`

### Requirement: Export de DsfrBadgeGroup
`DsfrBadgeGroup` et ses types MUST être exportés par la bibliothèque, comme les autres composants.

#### Scenario: Import nommé
- **WHEN** une application importe `DsfrBadgeGroup` depuis `@gouvminint/vue-dsfr`
- **THEN** l’import réussit et le composant s’affiche
