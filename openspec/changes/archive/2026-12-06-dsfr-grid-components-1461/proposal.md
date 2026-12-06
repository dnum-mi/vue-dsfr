# Proposal

Issue : [#1461](https://github.com/dnum-mi/vue-dsfr/issues/1461)

## Why

Pour mettre en page avec la grille du DSFR, il faut aujourd’hui connaître et combiner à la main ses classes : `fr-container`, `fr-grid-row`, `fr-grid-row--gutters`, `fr-col-12 fr-col-md-6`, `fr-col-offset-md-2--right`… VueDsfr couvre presque tous les composants du DSFR, mais pas sa grille, qui sert pourtant dans presque chaque page. La bibliothèque elle-même écrit ces classes en dur dans plusieurs composants (`DsfrTiles`, `DsfrFooter`, `DsfrFollow`, `DsfrNavigationMegaMenu`…).

## What Changes

- **Nouveau composant `DsfrContainer`** (`fr-container`) :
  - `from` : conteneur qui ne s’applique qu’à partir d’un point de rupture (`'sm' | 'md' | 'lg' | 'xl'`) ;
  - `fluid` : variante sans marges latérales ni largeur maximale ;
  - `tag` : élément HTML rendu (`div` par défaut).
- **Nouveau composant `DsfrGrid`** (`fr-grid-row`) :
  - `gutters` : gouttières entre les colonnes ;
  - `justify` : justification horizontale (`'left' | 'center' | 'right'`) ;
  - `align` : alignement vertical des colonnes (`'top' | 'middle' | 'bottom'`) ;
  - `tag` : élément HTML rendu (`div` par défaut, `ul` pour une liste).
- **Nouveau composant `DsfrGridItem`** (`fr-col*`) :
  - `span`, `sm`, `md`, `lg` et `xl` : largeur de la colonne pour chaque point de rupture (de 1 à 12, ou `'auto'`) ; sans `span`, la colonne est automatique (`fr-col`) ;
  - `offset`, `offsetSm`, `offsetMd`, `offsetLg` et `offsetXl` : décalage pour chaque point de rupture (de 1 à 12) ;
  - `offsetRight` : place tous les décalages à droite plutôt qu’à gauche ;
  - `align` : alignement vertical propre à la colonne (`'top' | 'middle' | 'bottom'`) ;
  - `tag` : élément HTML rendu (`div` par défaut, `li` dans une liste).
- **Types, tests, stories Storybook et documentation VitePress** pour les trois composants, exports depuis la bibliothèque et prise en charge par le résolveur d’auto-import.

### Hors périmètre

- Les gouttières par point de rupture (`fr-grid-row-md--gutters`, `--no-gutters`).
- Un raccourci `withContainer` sur `DsfrGrid` : le conteneur reste un composant distinct (voir `design.md`).
- La migration des composants qui écrivent aujourd’hui les classes de grille en dur.
- La classe inexistante `fr-grid-row--start` utilisée par `DsfrFooter`, à traiter dans une issue séparée.

## Capabilities

### New Capabilities

- `grid-layout` : mise en page avec la grille du DSFR (conteneur, ligne et colonnes) au moyen de composants, sans manipuler directement ses classes.

### Modified Capabilities

Aucune.

## Impact

- **Code** : deux nouveaux dossiers, `src/components/DsfrContainer/` et `src/components/DsfrGrid/` ; exports dans `src/components/index.ts`.
- **API publique** : trois nouveaux composants et leurs types, sans changement des composants existants (ajout rétrocompatible).
- **Documentation** : deux nouvelles pages (`DsfrContainer`, `DsfrGrid`), dans la barre latérale de `.vitepress/config.ts` et dans la liste `docs/composants.md`.
- **Dépendances** : aucune nouvelle dépendance ; les classes viennent du CSS de `@gouvfr/dsfr` déjà chargé.
