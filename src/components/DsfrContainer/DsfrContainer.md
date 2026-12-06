# Conteneur - `DsfrContainer`

## 🌟 Introduction

Le composant `DsfrContainer` centre le contenu d’une page et lui donne les marges latérales et la largeur maximale du DSFR, sans avoir à écrire les classes `fr-container`. C’est le premier niveau de la grille, qui contient les lignes [`DsfrGrid`](/composants/DsfrGrid).

🏅 La documentation sur la grille sur le [DSFR](https://www.systeme-de-design.gouv.fr/version-courante/fr/fondamentaux/grille-et-points-de-rupture)

<VIcon name="vi-file-type-storybook" /> La story sur le conteneur sur le storybook de [VueDsfr](https://storybook.vue-ds.fr/?path=/docs/composants-dsfrcontainer--docs)

## 📐 Structure

- `<DsfrContainer>` : un élément (`div` par défaut) qui porte la classe `fr-container`.
  - Sur mobile, il occupe toute la largeur avec des marges latérales de 1 rem.
  - À partir du point de rupture `md`, ses marges passent à 1,5 rem et sa largeur est limitée à 78 rem, centrée.

Les gouttières de [`DsfrGrid`](/composants/DsfrGrid) reposent sur des marges négatives que le conteneur absorbe : placez une grille avec gouttières dans un `DsfrContainer`.

## 🛠️ Props

| Nom     | Type                               | Par défaut  | Description |
|---------|------------------------------------|-------------|-------------|
| `from`  | `'sm' \| 'md' \| 'lg' \| 'xl'`     | `undefined` | Point de rupture à partir duquel le conteneur s’applique (`fr-container-<from>`). En dessous, le contenu est bord à bord. Sans valeur, le conteneur s’applique à toutes les tailles d’écran. |
| `fluid` | `boolean`                          | `false`     | Variante fluide, sans marges latérales ni largeur maximale (`fr-container--fluid`, ou `fr-container-<from>--fluid` avec `from`). |
| `tag`   | `string`                           | `'div'`     | Élément HTML à rendre, par exemple `main` ou `section`. |

Les autres attributs (`class`, `id`, `aria-*`…) sont appliqués à l’élément racine.

## 🧩 Slots

| Nom       | Description |
|-----------|-------------|
| `default` | Contenu du conteneur. |

## 📝 Exemples

```vue
<DsfrContainer tag="main">
  <DsfrGrid gutters>
    <DsfrGridItem :span="12" :md="6">…</DsfrGridItem>
    <DsfrGridItem :span="12" :md="6">…</DsfrGridItem>
  </DsfrGrid>
</DsfrContainer>
```

::: code-group

<Story data-title="Démo" min-h="300px">
  <DsfrContainerDemo />
</Story>

<<< docs-demo/DsfrContainerDemo.vue [Code de la démo]

:::

## ⚙️ Code source du composant

::: code-group

<llm-exclude>

<<< DsfrContainer.vue

</llm-exclude>

<<< DsfrContainer.types.ts

:::

<script setup lang="ts">
import DsfrContainerDemo from './docs-demo/DsfrContainerDemo.vue'
</script>
