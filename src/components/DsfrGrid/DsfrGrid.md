# Grille - `DsfrGrid` et `DsfrGridItem`

## 🌟 Introduction

Les composants `DsfrGrid` et `DsfrGridItem` permettent d’utiliser la grille de 12 colonnes du DSFR sans connaître ses classes : `DsfrGrid` est une ligne (`fr-grid-row`), et chaque `DsfrGridItem` est une colonne (`fr-col-*`) dont on règle la largeur et le décalage pour chaque point de rupture.

Une grille se place en général dans un [`DsfrContainer`](/composants/DsfrContainer), qui absorbe les marges négatives des gouttières.

🏅 La documentation sur la grille sur le [DSFR](https://www.systeme-de-design.gouv.fr/version-courante/fr/fondamentaux/grille-et-points-de-rupture)

<VIcon name="vi-file-type-storybook" /> La story sur la grille sur le storybook de [VueDsfr](https://storybook.vue-ds.fr/?path=/docs/composants-dsfrgrid--docs)

## 📐 Structure

```text
DsfrContainer           .fr-container
  DsfrGrid              .fr-grid-row
    DsfrGridItem        .fr-col-*
    DsfrGridItem        .fr-col-*
```

Le DSFR définit cinq tailles d’écran. Chaque prop de largeur ou de décalage de `DsfrGridItem` s’applique à partir de son point de rupture, jusqu’à ce qu’une prop d’un point de rupture supérieur prenne le relais :

| Point de rupture | À partir de | Largeur | Décalage   |
|------------------|-------------|---------|------------|
| mobile           | 0           | `span`  | `offset`   |
| `sm`             | 576 px      | `sm`    | `offsetSm` |
| `md`             | 768 px      | `md`    | `offsetMd` |
| `lg`             | 992 px      | `lg`    | `offsetLg` |
| `xl`             | 1248 px     | `xl`    | `offsetXl` |

Pour une grille sémantique, par exemple une liste de cartes, utilisez `tag="ul"` sur `DsfrGrid` et `tag="li"` sur chaque `DsfrGridItem`.

## 🛠️ Props

### `DsfrGrid`

| Nom       | Type                              | Par défaut  | Description |
|-----------|-----------------------------------|-------------|-------------|
| `gutters` | `boolean`                         | `false`     | Ajoute des gouttières entre les colonnes (`fr-grid-row--gutters`). |
| `justify` | `'left' \| 'center' \| 'right'`   | `undefined` | Justification horizontale des colonnes (`fr-grid-row--<justify>`). |
| `align`   | `'top' \| 'middle' \| 'bottom'`   | `undefined` | Alignement vertical des colonnes (`fr-grid-row--<align>`). |
| `tag`     | `string`                          | `'div'`     | Élément HTML à rendre, par exemple `ul`. |

### `DsfrGridItem`

| Nom                                                      | Type                                           | Par défaut  | Description |
|----------------------------------------------------------|------------------------------------------------|-------------|-------------|
| `span`                                                   | `1` à `12` \| `'auto'`                         | `'auto'`    | Largeur sur mobile (`fr-col-<span>`). Sans valeur ou avec `'auto'`, la colonne partage l’espace restant de la ligne (`fr-col`). |
| `sm`, `md`, `lg`, `xl`                                   | `1` à `12` \| `'auto'`                         | `undefined` | Largeur à partir du point de rupture (`fr-col-<bp>-<n>`, ou `fr-col-<bp>` avec `'auto'`). |
| `offset`, `offsetSm`, `offsetMd`, `offsetLg`, `offsetXl` | `1` à `12`                                     | `undefined` | Décalage à partir du point de rupture (`fr-col-offset-<n>`, `fr-col-offset-<bp>-<n>`). |
| `offsetRight`                                            | `boolean`                                      | `false`     | Place tous les décalages à droite plutôt qu’à gauche (suffixe `--right`). |
| `align`                                                  | `'top' \| 'middle' \| 'bottom'`                | `undefined` | Alignement vertical propre à la colonne (`fr-col--<align>`). |
| `tag`                                                    | `string`                                       | `'div'`     | Élément HTML à rendre, par exemple `li`. |

Les largeurs et les décalages sont des nombres : écrivez `:span="6"`, et non `span="6"`, pour que la vérification des types les contrôle. Une valeur hors de l’intervalle 1 à 12 est signalée par `vue-tsc`.

Pour les deux composants, les autres attributs (`class`, `id`, `aria-*`…) sont appliqués à l’élément racine.

## 🧩 Slots

| Composant      | Nom       | Description |
|----------------|-----------|-------------|
| `DsfrGrid`     | `default` | Les colonnes de la ligne, en général des `DsfrGridItem`. |
| `DsfrGridItem` | `default` | Le contenu de la colonne. Pour imbriquer une grille, placez une nouvelle `DsfrGrid` dans une colonne. |

## ⚠️ Points d’attention

- **Sans `span`, une colonne est automatique, même si d’autres points de rupture sont renseignés.** `<DsfrGridItem :md="6">` produit `fr-col fr-col-md-6` : sur mobile, la colonne partage la ligne avec ses voisines. Pour une colonne pleine largeur sur mobile, indiquez `:span="12"`.
- **Une colonne de largeur fixe ne devient pas automatique à un point de rupture supérieur.** Avec `:span="6"` et `md="auto"`, la colonne garde une largeur maximale de 50 % à partir de `md`, car la classe `fr-col-md` du DSFR ne redéfinit pas la largeur maximale de `fr-col-6`. Pour une colonne automatique, laissez `span` vide ou à `'auto'`.
- **`offsetRight` s’applique à tous les décalages de la colonne.** Pour combiner un décalage à gauche et un décalage à droite selon le point de rupture, ajoutez la classe du DSFR avec `class`, par exemple `class="fr-col-offset-lg-2--right"`.

## 📝 Exemples

```vue
<DsfrContainer>
  <DsfrGrid gutters>
    <DsfrGridItem :span="12" :md="6" :lg="4">…</DsfrGridItem>
    <DsfrGridItem :span="12" :md="6" :lg="4">…</DsfrGridItem>
    <DsfrGridItem :span="12" :lg="4">…</DsfrGridItem>
  </DsfrGrid>
</DsfrContainer>
```

### Largeurs et alignements

::: code-group

<Story data-title="Démo" min-h="500px">
  <DsfrGridDemo />
</Story>

<<< docs-demo/DsfrGridDemo.vue [Code de la démo]

:::

### Décalages

::: code-group

<Story data-title="Démo" min-h="250px">
  <DsfrGridOffsetDemo />
</Story>

<<< docs-demo/DsfrGridOffsetDemo.vue [Code de la démo]

:::

### Grille en liste

::: code-group

<Story data-title="Démo" min-h="250px">
  <DsfrGridListDemo />
</Story>

<<< docs-demo/DsfrGridListDemo.vue [Code de la démo]

:::

## ⚙️ Code source des composants

::: code-group

<llm-exclude>

<<< DsfrGrid.vue

<<< DsfrGridItem.vue

</llm-exclude>

<<< DsfrGrid.types.ts

:::

<script setup lang="ts">
import DsfrGridDemo from './docs-demo/DsfrGridDemo.vue'
import DsfrGridListDemo from './docs-demo/DsfrGridListDemo.vue'
import DsfrGridOffsetDemo from './docs-demo/DsfrGridOffsetDemo.vue'
</script>
