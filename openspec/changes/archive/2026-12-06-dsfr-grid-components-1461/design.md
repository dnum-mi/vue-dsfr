# Design

## Context

- La grille vient entièrement du CSS de `@gouvfr/dsfr` (1.14.4), déjà chargé par les projets : ce change ne produit que des classes, sans CSS propre ni JavaScript du DSFR.
- Le DSFR compte cinq paliers : mobile (sans infixe), `sm` (576 px), `md` (768 px), `lg` (992 px) et `xl` (1248 px). Chaque classe de colonne, de décalage et de conteneur existe pour chacun d’eux.
- Les gouttières de `fr-grid-row--gutters` reposent sur des marges négatives, que le padding de `fr-container` absorbe (ou que `--fluid` masque avec `overflow: hidden`). Conteneur, ligne et colonne forment donc trois niveaux distincts.
- Le résolveur `meta/component-resolver.js` résout déjà tout nom commençant par `Dsfr` : il n’a pas besoin d’être modifié.
- Quand un dossier contient plusieurs composants, le dépôt a deux usages : un jeu de fichiers par composant (`DsfrTile`/`DsfrTiles`) ou un fichier de tests commun (`DsfrTabs.spec.ts` couvre aussi `DsfrTabItem` et `DsfrTabContent`). Chaque `.md` d’un dossier de composant est publié sous `/composants/` par `rewritePage` dans `.vitepress/config.ts`.

## Goals / Non-Goals

**Goals :**

- Un nom de prop correspond à une famille de classes DSFR, et une valeur à une classe précise : la correspondance doit se lire sans documentation.
- Les valeurs invalides sont rejetées à la vérification des types, pas au runtime.
- Les composants restent sans état et sans logique au-delà du calcul des classes.

**Non-Goals :**

- Corriger ou contourner le comportement du CSS du DSFR (voir Risks).
- Valider au runtime les valeurs de props ou la structure (une `DsfrGridItem` hors d’une `DsfrGrid` n’est pas signalée).
- Communication entre `DsfrGrid` et `DsfrGridItem` (`provide`/`inject`) : aucune n’est nécessaire, chaque composant calcule ses classes seul.

## Decisions

### D1. Trois composants, dont un conteneur séparé

`DsfrContainer`, `DsfrGrid` et `DsfrGridItem` correspondent aux trois niveaux du DSFR.

- **Alternative écartée : une prop `withContainer` sur `DsfrGrid`.** L’élément racine changerait selon la prop, et avec lui la cible de `class`, des attributs transmis et d’une `ref`. Un conteneur contient souvent plus qu’une grille (titre, texte, plusieurs lignes), et ses variantes (`from`, `fluid`) ajouteraient à la grille des props qui ne la concernent pas. Un raccourci pourra être ajouté plus tard au-dessus de `DsfrContainer`, sans rupture.

### D2. Props à plat pour les points de rupture

`span`, `sm`, `md`, `lg`, `xl`, puis `offset`, `offsetSm`… `offsetXl`, sur le modèle de `v-col` de Vuetify.

- **Alternative écartée : une prop objet** (`offset: { md: 2 }`). Moins cohérente avec les largeurs, et inutile : le développeur qui préfère un objet peut écrire `v-bind="{ offset, offsetMd }"`.
- `span` désigne le palier mobile, qui n’a pas d’infixe dans le DSFR (`fr-col-N`).

### D3. `span` absent vaut `'auto'`

Sans `span`, la colonne porte `fr-col`, même si d’autres paliers sont renseignés (`:md="6"` donne `fr-col fr-col-md-6`), comme le fait Vuetify.

- **Pourquoi** : sans classe de base, une colonne n’a aucune règle `flex` sous son premier palier et prend la largeur de son contenu, ce qui surprend presque toujours. `fr-col` partage l’espace restant, et les classes de palier, définies plus loin dans le CSS dans des media queries, prennent le dessus.
- **Alternative écartée : `fr-col-12` par défaut.** Une colonne sans aucune prop prendrait toute la largeur au lieu de partager la ligne, ce qui contredit l’usage le plus simple (`<DsfrGridItem>` répété pour des colonnes égales). Le cas « pleine largeur sur mobile » reste explicite avec `:span="12"`.

### D4. `offsetRight` est un booléen global

Il remplace chaque classe `fr-col-offset[-bp]-N` par `fr-col-offset[-bp]-N--right`. Dans le CSS du DSFR, la forme `--right` est une classe autonome (`margin-right`), et la forme à gauche l’exclut explicitement (`:not(.fr-col-offset-N--right)`) : il faut donc produire l’une **ou** l’autre, jamais les deux.

- **Alternative écartée : cinq props `offsetRight*`.** Elles porteraient `DsfrGridItem` à 18 props pour un besoin rare. Un décalage à gauche sur un palier et à droite sur un autre reste possible avec une classe passée par `class`.

### D5. Types de valeurs partagés

`DsfrGrid.types.ts` déclare `DsfrGridColumnCount` (`1 | 2 | … | 12`), `DsfrGridSpan` (`DsfrGridColumnCount | 'auto'`) et `DsfrGridAlign` (`'top' | 'middle' | 'bottom'`), réutilisés par `DsfrGrid` et `DsfrGridItem`, ainsi que `DsfrGridProps` et `DsfrGridItemProps`. `DsfrContainer.types.ts` déclare `DsfrContainerProps` et le type de `from`. Tous sont exportés.

- Les props numériques sont typées comme des nombres : la documentation utilise toujours `:span="6"` (et non `span="6"`), seule forme que la vérification des types contrôle.

### D6. Élément racine dynamique et attributs transmis

Chaque composant rend `<component :is="tag">` avec un seul élément racine. L’héritage d’attributs par défaut de Vue suffit : `class` est fusionnée avec les classes calculées, et `id`, `aria-*`, `data-*` arrivent sur la racine, sans `inheritAttrs: false`.

### D7. Calcul des classes dans un `computed`

Chaque composant calcule un tableau de classes dans un `computed`, à partir des props, en ignorant celles qui sont absentes. Aucun utilitaire partagé n’est ajouté dans `src/utils/` : la logique tient en quelques lignes par composant.

### D8. Organisation des fichiers

```text
src/components/DsfrContainer/   DsfrContainer.vue, .types.ts, .spec.ts, .stories.ts, .md, docs-demo/
src/components/DsfrGrid/        DsfrGrid.vue, DsfrGridItem.vue,
                                DsfrGrid.types.ts, DsfrGrid.spec.ts,
                                DsfrGrid.stories.ts, DsfrGrid.md, docs-demo/
```

- `DsfrContainer` a son dossier, car il s’utilise aussi sans grille.
- `DsfrGrid` et `DsfrGridItem` partagent un seul fichier de chaque type, car `DsfrGridItem` n’a pas de sens hors d’une `DsfrGrid` :
  - `DsfrGrid.spec.ts` contient un `describe` par composant, comme `DsfrTabs.spec.ts` ;
  - `DsfrGrid.md` est une seule page, avec un tableau de props par composant ;
  - `DsfrGrid.stories.ts` déclare `component: DsfrGrid` et des `argTypes` **combinés** : les props de la ligne (`gutters`, `justify`, `align`) et celles des colonnes (`span`, `md`, `offset`…), appliquées aux items dans le `render`. Storybook ne génère des contrôles que pour `component`, et l’essentiel de l’API est dans `DsfrGridItem`.
- Barre latérale : une entrée `DsfrContainer` et une entrée `DsfrGrid`, dans l’ordre alphabétique ; même chose dans `docs/composants.md`.

## Risks / Trade-offs

- **[Risque] Une colonne de taille fixe ne devient pas automatique à un palier supérieur.** `:span="6" md="auto"` produit `fr-col-6 fr-col-md`, mais `fr-col-md` ne redéfinit que `flex` : `max-width: 50 %` de `fr-col-6` reste appliqué. C’est le comportement du CSS du DSFR, que les composants reproduisent fidèlement. → La documentation le signale et recommande `'auto'` sur `span` quand la colonne doit être automatique.
- **[Risque] Une colonne sans `span` change de comportement par rapport aux classes écrites à la main.** Écrire `fr-col-md-6` seul ne donne pas le même rendu que `<DsfrGridItem :md="6">` (D3). → La documentation montre `:span="12"` dans les exemples « pleine largeur sur mobile ».
- **[Compromis] `gutters` sans point de rupture.** On ne peut pas retirer les gouttières à partir d’un palier. → Hors périmètre ; une classe passée par `class` (`fr-grid-row-md--no-gutters`) reste possible.
- **[Risque] Rejet des valeurs invalides seulement à la vérification des types.** Dans un projet en JavaScript, ou sans vérification des types, `:span="13"` n’est pas signalé et produit une classe inexistante (`fr-col-13`). → Assumé (Non-Goals) ; la documentation montre toujours la syntaxe `:span="6"`.
