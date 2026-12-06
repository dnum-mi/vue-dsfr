# grid-layout Specification

## Purpose

Permettre de mettre en page avec la grille du DSFR (conteneur, ligne et colonnes) au moyen de composants Vue, sans connaître ni écrire les classes `fr-container`, `fr-grid-row` et `fr-col-*`.

## Requirements

### Requirement: Conteneur de mise en page

Le composant `DsfrContainer` SHALL rendre un élément portant la classe `fr-container` et afficher son contenu par le slot par défaut.

#### Scenario: Conteneur sans prop

- **WHEN** `DsfrContainer` est rendu sans prop avec un contenu dans son slot par défaut
- **THEN** l’élément racine est un `div` qui porte la classe `fr-container`
- **AND** le contenu du slot est rendu dans cet élément

### Requirement: Conteneur à partir d’un point de rupture

Quand la prop `from` vaut `'sm'`, `'md'`, `'lg'` ou `'xl'`, `DsfrContainer` MUST porter la classe `fr-container-<from>` à la place de `fr-container`.

#### Scenario: Conteneur à partir de md

- **WHEN** `DsfrContainer` est rendu avec `from="md"`
- **THEN** l’élément racine porte la classe `fr-container-md`
- **AND** il ne porte pas la classe `fr-container`

### Requirement: Conteneur fluide

Quand la prop `fluid` est vraie, `DsfrContainer` MUST ajouter la variante `--fluid` à sa classe de conteneur, que `from` soit renseignée ou non.

#### Scenario: Conteneur fluide

- **WHEN** `DsfrContainer` est rendu avec `fluid`
- **THEN** l’élément racine porte les classes `fr-container` et `fr-container--fluid`

#### Scenario: Conteneur fluide à partir de lg

- **WHEN** `DsfrContainer` est rendu avec `from="lg"` et `fluid`
- **THEN** l’élément racine porte les classes `fr-container-lg` et `fr-container-lg--fluid`

### Requirement: Ligne de grille

Le composant `DsfrGrid` SHALL rendre un élément portant la classe `fr-grid-row` et afficher son contenu par le slot par défaut.

#### Scenario: Ligne sans prop

- **WHEN** `DsfrGrid` est rendu sans prop avec des `DsfrGridItem` dans son slot par défaut
- **THEN** l’élément racine est un `div` qui porte la classe `fr-grid-row`
- **AND** les colonnes sont rendues comme enfants directs de cet élément

### Requirement: Gouttières de la ligne

Quand la prop `gutters` est vraie, `DsfrGrid` MUST porter la classe `fr-grid-row--gutters`. Sinon, il MUST NOT la porter.

#### Scenario: Ligne avec gouttières

- **WHEN** `DsfrGrid` est rendu avec `gutters`
- **THEN** l’élément racine porte les classes `fr-grid-row` et `fr-grid-row--gutters`

#### Scenario: Ligne sans gouttières

- **WHEN** `DsfrGrid` est rendu sans `gutters`
- **THEN** l’élément racine ne porte pas la classe `fr-grid-row--gutters`

### Requirement: Justification horizontale de la ligne

Quand la prop `justify` vaut `'left'`, `'center'` ou `'right'`, `DsfrGrid` MUST porter la classe `fr-grid-row--<justify>`.

#### Scenario: Colonnes centrées

- **WHEN** `DsfrGrid` est rendu avec `justify="center"`
- **THEN** l’élément racine porte la classe `fr-grid-row--center`

### Requirement: Alignement vertical de la ligne

Quand la prop `align` vaut `'top'`, `'middle'` ou `'bottom'`, `DsfrGrid` MUST porter la classe `fr-grid-row--<align>`.

#### Scenario: Colonnes alignées en bas

- **WHEN** `DsfrGrid` est rendu avec `align="bottom"`
- **THEN** l’élément racine porte la classe `fr-grid-row--bottom`

### Requirement: Colonne automatique par défaut

Quand la prop `span` n’est pas renseignée ou vaut `'auto'`, le composant `DsfrGridItem` MUST porter la classe `fr-col`, qui partage l’espace restant de la ligne entre les colonnes.

#### Scenario: Colonne sans prop

- **WHEN** `DsfrGridItem` est rendu sans prop avec un contenu dans son slot par défaut
- **THEN** l’élément racine est un `div` qui porte uniquement la classe `fr-col`
- **AND** le contenu du slot est rendu dans cet élément

#### Scenario: Colonne automatique avec une largeur à partir de md

- **WHEN** `DsfrGridItem` est rendu avec `:md="6"` et sans `span`
- **THEN** l’élément racine porte les classes `fr-col` et `fr-col-md-6`

### Requirement: Largeur de colonne par point de rupture

Pour chaque prop de largeur renseignée avec un nombre `N` de 1 à 12, `DsfrGridItem` MUST porter la classe correspondante : `fr-col-N` pour `span`, et `fr-col-<bp>-N` pour `sm`, `md`, `lg` et `xl`.

#### Scenario: Largeurs combinées

- **WHEN** `DsfrGridItem` est rendu avec `:span="12"`, `:sm="6"`, `:md="4"`, `:lg="3"` et `:xl="2"`
- **THEN** l’élément racine porte les classes `fr-col-12`, `fr-col-sm-6`, `fr-col-md-4`, `fr-col-lg-3` et `fr-col-xl-2`
- **AND** il ne porte pas la classe `fr-col`

### Requirement: Colonne automatique à partir d’un point de rupture

Quand une prop `sm`, `md`, `lg` ou `xl` vaut `'auto'`, `DsfrGridItem` MUST porter la classe `fr-col-<bp>` sans nombre.

#### Scenario: Colonne automatique à partir de lg

- **WHEN** `DsfrGridItem` est rendu avec `:span="12"` et `lg="auto"`
- **THEN** l’élément racine porte les classes `fr-col-12` et `fr-col-lg`

### Requirement: Décalage de colonne

Pour chaque prop de décalage renseignée avec un nombre `N` de 1 à 12, `DsfrGridItem` MUST porter la classe correspondante : `fr-col-offset-N` pour `offset`, et `fr-col-offset-<bp>-N` pour `offsetSm`, `offsetMd`, `offsetLg` et `offsetXl`.

#### Scenario: Décalage à partir de md

- **WHEN** `DsfrGridItem` est rendu avec `:md="6"` et `:offset-md="3"`
- **THEN** l’élément racine porte les classes `fr-col-md-6` et `fr-col-offset-md-3`

### Requirement: Décalage à droite

Quand la prop `offsetRight` est vraie, chaque classe de décalage produite par `DsfrGridItem` MUST porter le suffixe `--right` à la place de sa forme à gauche. Sans décalage renseigné, `offsetRight` MUST NOT ajouter de classe.

#### Scenario: Décalages à droite

- **WHEN** `DsfrGridItem` est rendu avec `:offset="1"`, `:offset-lg="2"` et `offset-right`
- **THEN** l’élément racine porte les classes `fr-col-offset-1--right` et `fr-col-offset-lg-2--right`
- **AND** il ne porte ni `fr-col-offset-1` ni `fr-col-offset-lg-2`

#### Scenario: Décalage à droite sans décalage

- **WHEN** `DsfrGridItem` est rendu avec `offset-right` et sans prop de décalage
- **THEN** l’élément racine ne porte aucune classe commençant par `fr-col-offset`

### Requirement: Alignement vertical propre à une colonne

Quand la prop `align` vaut `'top'`, `'middle'` ou `'bottom'`, `DsfrGridItem` MUST porter la classe `fr-col--<align>`.

#### Scenario: Colonne centrée verticalement

- **WHEN** `DsfrGridItem` est rendu avec `align="middle"`
- **THEN** l’élément racine porte la classe `fr-col--middle`

### Requirement: Élément HTML configurable

Les composants `DsfrContainer`, `DsfrGrid` et `DsfrGridItem` MUST rendre l’élément HTML indiqué par leur prop `tag`, et un `div` quand elle n’est pas renseignée, sans changer les classes produites.

#### Scenario: Grille rendue comme une liste

- **WHEN** `DsfrGrid` est rendu avec `tag="ul"` et contient des `DsfrGridItem` avec `tag="li"`
- **THEN** l’élément racine de la ligne est un `ul` qui porte la classe `fr-grid-row`
- **AND** chaque colonne est un `li` enfant direct de ce `ul`

#### Scenario: Conteneur rendu comme une section

- **WHEN** `DsfrContainer` est rendu avec `tag="section"`
- **THEN** l’élément racine est une `section` qui porte la classe `fr-container`

### Requirement: Attributs transmis à l’élément racine

Les attributs non déclarés comme props (`class`, `id`, `aria-*`, `data-*`…) passés à `DsfrContainer`, `DsfrGrid` ou `DsfrGridItem` MUST être appliqués à leur élément racine, et les classes passées MUST s’ajouter aux classes produites sans les remplacer.

#### Scenario: Classe et identifiant ajoutés à une ligne

- **WHEN** `DsfrGrid` est rendu avec `gutters`, `class="ma-ligne"` et `id="resultats"`
- **THEN** l’élément racine porte les classes `fr-grid-row`, `fr-grid-row--gutters` et `ma-ligne`
- **AND** il porte l’attribut `id="resultats"`

### Requirement: Valeurs de props restreintes par les types

Les types des props MUST n’accepter que les valeurs prévues par le DSFR : de 1 à 12 ou `'auto'` pour les largeurs, de 1 à 12 pour les décalages, et les seules valeurs listées pour `from`, `justify` et `align`. Une autre valeur MUST être signalée par la vérification des types.

#### Scenario: Largeur hors limites

- **WHEN** un développeur écrit `<DsfrGridItem :span="13" />` dans un projet TypeScript
- **THEN** la vérification des types (`vue-tsc`) signale une erreur sur la prop `span`

### Requirement: Composants disponibles depuis la bibliothèque

`DsfrContainer`, `DsfrGrid` et `DsfrGridItem` ainsi que les types de leurs props MUST être exportés par le paquet `@gouvminint/vue-dsfr`, et le résolveur d’auto-import de VueDsfr MUST les résoudre comme les autres composants.

#### Scenario: Import nommé

- **WHEN** un projet importe `{ DsfrContainer, DsfrGrid, DsfrGridItem }` depuis `@gouvminint/vue-dsfr`
- **THEN** les trois composants sont définis

#### Scenario: Auto-import

- **WHEN** le résolveur `vueDsfrComponentResolver` reçoit le nom `DsfrGridItem`
- **THEN** il renvoie une résolution vers le paquet `@gouvminint/vue-dsfr`
