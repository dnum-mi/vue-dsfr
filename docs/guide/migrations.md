# Migrations

## Migration vers 10.x (DSFR 1.15+)

::: danger Changement de comportement à l'installation

À partir de `@gouvfr/dsfr` 1.15 (utilisé par VueDsfr 10.x), **`npm install` / `pnpm install` / `yarn install`
peut désormais échouer** si les CGU du DSFR n'ont pas été validées dans votre projet. Ce n'est pas un bug :
c'est une contrainte introduite par le DSFR lui-même, que VueDsfr ne peut pas contourner.

:::

### Ce qui change

- `@gouvfr/dsfr` embarque un script `preinstall` qui vérifie la présence et la validité d'un fichier
  `.dsfr.yml` à la racine de votre projet.
- Ce fichier est créé/mis à jour par l'assistant officiel du DSFR (`pnpm create @gouvfr/dsfr` /
  `npm create @gouvfr/dsfr` / `yarn create @gouvfr/dsfr`), qui vous présente les CGU à valider.
- Avec **pnpm ≥ 10**, il faut en plus autoriser explicitement l'exécution de ce script (bloqué par défaut) :
  `pnpm approve-builds @gouvfr/dsfr` ou `pnpm add ... --allow-build=@gouvfr/dsfr`.
- `DsfrBadge` : le type par défaut passe de `info` à `standard` (le défaut du DSFR 1.15). Pour conserver
  l'ancien rendu bleu, passez explicitement `type="info"`.

Voir la procédure complète dans le [guide « Pour commencer »](./pour-commencer.md#ajouter-la-bibliothèque-à-un-projet-existant).

### Comment migrer

1. Mettez à jour VueDsfr :

   ```shell
   npm install @gouvminint/vue-dsfr@latest
   ```

2. Si l'installation échoue avec un message mentionnant `.dsfr.yml` ou une version de CGU obsolète,
   lancez :

   ```shell
   npm create @gouvfr/dsfr
   ```

   et validez les CGU à jour.

3. Avec pnpm, si vous obtenez `ERR_PNPM_IGNORED_BUILDS: Ignored build scripts: @gouvfr/dsfr`, lancez :

   ```shell
   pnpm approve-builds @gouvfr/dsfr
   ```

4. Relancez l'installation.

### CI/CD

Pour éviter que vos pipelines échouent sur la validation interactive, utilisez la variable
d'environnement `DSFR_ACCEPT_LICENSE=1` (après avoir vous-même validé les CGU au moins une fois côté
développement), et pré-approuvez le build dans le `pnpm-workspace.yaml` **versionné** du projet (en
l'ajoutant au fichier existant, sans l'écraser) :

```yaml
allowBuilds:
  '@gouvfr/dsfr': true
```

## Migration vers 9.x (depuis 8.x)

La seule rupture de compatibilité de la version 9 concerne le composant [`DsfrDataTable`](/composants/DsfrDataTable). Deux autres changements de ce composant modifient un comportement visible. Ils sont présentés ci-dessous, du plus au moins susceptible de vous concerner.

### `DsfrDataTable` : identification des lignes (`rowKey`)

En 8.x, la prop `rowKey` valait `0` par défaut. Pour des lignes-tableaux, cette valeur désignait par accident la **première colonne**. En 9.x, `rowKey` n’a plus de valeur par défaut. Sans `rowKey`, chaque ligne est identifiée par sa position.

Vous êtes concerné si :

- vous utilisez `selectable-rows` (et `v-model:selection`) **sans** `row-key` ;
- vos tests de bout en bout ou vos sélecteurs CSS ciblent l’attribut `data-row-key` des lignes.

| | 8.x | 9.x |
| --- | --- | --- |
| Sélection, sans `row-key` (lignes-tableaux, en-têtes en chaînes) | valeurs de la 1re colonne (`[1, 2]`) | position (`['row-0', 'row-1']`) |
| Sélection, avec `row-key` | valeurs de la colonne `row-key` | inchangé |
| `data-row-key`, sans `row-key` | `"1"`, `"2"`… | `"row-0"`, `"row-1"`… |
| `data-row-key`, avec `row-key` | `"1"`, `"2"`… | valeurs de la colonne `row-key` |
| « Tout sélectionner », sans `row-key` (en-têtes objets ou lignes-objets) | tableau de `undefined` (bug) | `['row-0', 'row-1'…]` |

::: warning Une erreur silencieuse

Si votre code envoie la sélection à une API, il reçoit désormais des `'row-0'`, `'row-1'`… au lieu des identifiants attendus, sans aucune erreur. Vérifiez chaque tableau qui utilise `selectable-rows`.

:::

Pour retrouver le comportement 8.x, indiquez explicitement la colonne qui identifie les lignes. La valeur de `row-key` est la **clé d’une colonne**, et sa forme dépend de vos données.

Avec des lignes-tableaux et des en-têtes en chaînes, les clés de colonnes sont leurs positions, c’est-à-dire des **nombres** :

```diff
 <DsfrDataTable
   v-model:selection="selection"
   :headers-row="['ID', 'Nom', 'Email']"
   :rows="[[1, 'John Doe', 'john.doe@gmail.com'], [2, 'Jane Doe', 'jane.doe@gmail.com']]"
   selectable-rows
+  :row-key="0"
 />
```

::: danger `:row-key="0"`, pas `row-key="0"`

Sans les deux-points, `row-key="0"` passe la **chaîne** `'0'`, qui ne correspond à aucune clé de colonne (le **nombre** `0`). La sélection continue alors de contenir des `'row-N'`.

:::

Avec des en-têtes objets (`headersRow` ou `columns`) qui ont une `key`, ou des lignes-objets, utilisez cette clé :

```diff
 <DsfrDataTable
   v-model:selection="selection"
   :headers-row="[{ key: 'id', label: 'ID' }, { key: 'name', label: 'Nom' }]"
   :rows="[{ id: 1, name: 'John Doe' }, { id: 2, name: 'Jane Doe' }]"
   selectable-rows
+  row-key="id"
 />
```

Pour un exemple complet, voir la [démo complexe](/composants/DsfrDataTable#exemple-complexe) (lignes-tableaux) et la [démo plus complexe](/composants/DsfrDataTable#exemple-plus-complexe) (lignes-objets). Toutes deux affichent la sélection en direct.

Pour vos tests, ciblez la valeur de la colonne choisie (par exemple `[data-row-key="1"]` avec `row-key="id"`) plutôt qu’une position.

### `DsfrDataTable` : copie des cellules au clavier

En 8.x, toutes les cellules recevaient `tabindex="0"` et pouvaient être copiées avec `Ctrl+C`/`Cmd+C`. Sur un tableau de 10 lignes et 4 colonnes, cela ajoutait 40 arrêts de tabulation avant la suite de la page. En 9.x, la copie au clavier est désactivée par défaut.

Vous êtes concerné si vos utilisateurs copient une cellule au clavier. Activez alors la prop `copyable-cells` :

```diff
 <DsfrDataTable
   :headers-row="headers"
   :rows="rows"
+  copyable-cells
 />
```

Voir la section [Accessibilité](/composants/DsfrDataTable#accessibilite) de la page du composant.

### `DsfrDataTable` : slot `#cell` (facultatif)

Le slot `#cell` reçoit maintenant, en plus de `colKey` et `cell` :

- `row` : la ligne source complète, y compris les champs qui ne sont pas affichés dans une colonne ;
- `rowIndex` : la position de la ligne.

Si vous dupliquiez un identifiant dans une colonne affichée, ou si vous le retrouviez à partir de la valeur de la cellule, pour construire un lien par exemple, vous pouvez utiliser `row` à la place :

```vue
<DsfrDataTable
  :headers-row="[{ key: 'name', label: 'Nom' }, { key: 'email', label: 'Email' }]"
  :rows="[{ id: 1, name: 'John Doe', email: 'john.doe@gmail.com' }]"
>
  <template #cell="{ colKey, cell, row }">
    <a
      v-if="colKey === 'name'"
      :href="`/utilisateurs/${row.id}`"
    >{{ cell }}</a>
    <template v-else>
      {{ cell }}
    </template>
  </template>
</DsfrDataTable>
```

La [démo complexe](/composants/DsfrDataTable#exemple-complexe) construit ainsi un lien à partir de la première colonne de la ligne.

Enfin, pour une cellule vide, `cell` vaut désormais `''` au lieu de l’objet de la ligne. Seul le code qui testait `typeof cell === 'object'` pour détecter une cellule vide est concerné.

## Migration vers 8.x (depuis 7.x)

Avant la v8, certaines fonctions qui ne devaient pas être dans le bundle final l’étaient : `vueDsfrComponentResolver` et `vueDsfrAutoimportPreset`.

Ils sont désormais dans un export à part, ce qui allège le bundle de la bibliothèque, et sépare bien la bibliothèque des fonctions méta.

Voici ce qui doit être changé dans votre `vite.config.ts` (uniquement si vous utilisiez déjà ces deux fonctions) :

```diff
 import {
   vueDsfrAutoimportPreset,
   vueDsfrComponentResolver,
-} from '@gouvminint/vue-dsfr'
+} from '@gouvminint/vue-dsfr/meta'
```

Et c’est tout ce que vous devrez changer.

Maintenant, si vous souhaitez ne plus avoir d’appels réseaux et utiliser les icônes de `@iconify/vue`, nous vous invitons à lire la documentation améliorée en ce sens [ici](/guide/icones.md).

## Migration vers 7.x (depuis 4.x, 5.x ou 6.x)

Avant la v7, le tableau `modelValue` de [`DsfrCheckboxSet`](/composants/DsfrCheckboxSet) était un tableau de `string` avec les valeurs des propriétés de l’attribut `name` de chaque case à cocher.

Ce n’était ni une API idéale, ni le comportement attendu en Vue natif ou en HTML/JS natif.

::: code-group
<Story data-title="Démo" min-h="350px">
  <DsfrCheckboxSetV7Demo />
</Story>

<<< ../docs-demo/DsfrCheckboxSetV7Demo.vue [Code de la démo]

:::

2. Les onglets
3. Les accordéons

### Les icônes

Le gros changement est le suivant : `@iconify/vue` remplace `oh-vue-icons`.

#### Pourquoi

Il y a plusieurs raisons à ce changement, et par ordre décroissant d’importance :

1. `oh-vue-icons` semble bloqué en 1.0.0-rc3 depuis très longtemps, et le dernier commit sur le projet remonte à il y a 2 ans ;
2. `@iconify/vue` est plus simple à implémenter dans un projet ;
3. `@iconify/vue` repose sur le projet iconify qui est très bien maintenu et depuis très longtemps ;
4. `@iconify/vue` propose encore plus de collections d’icônes.

#### Comment

Pour rendre la migration la plus douce possible un composant `VIcon` a été ajouté à la bibliothèque et est exporté comme les autres, cf. la documentation sur les icônes.

#### Implication et changements à faire sur vos projets

##### Vue + vite

Il vous suffira donc dans vos projets d’importer VIcon depuis `@gouvminint/vue-dsfr` dans tous les fichiers où vous utilisez VIcon de OhVueIcons.

Il faudra enlever les références à `oh-vue-icons`, par exemple dans `main.ts` :

::: code-group

```ts [main.ts]
import { addIcons, OhVueIcon } from 'oh-vue-icons'
import { createApp } from 'vue'
import '@gouvfr/dsfr/dist/core/core.main.min.css'
import '@gouvfr/dsfr/dist/component/component.main.min.css'

import '@gouvfr/dsfr/dist/utility/utility.main.min.css'
import '@gouvminint/vue-dsfr/styles'

import '@gouvfr/dsfr/dist/scheme/scheme.min.css'
import '@gouvfr/dsfr/dist/utility/icons/icons.min.css' // [!code --]

import App from './App.vue'
import * as icons from './icons'
import router from './router/index' // [!code --]

import './main.css'

addIcons(...Object.values(icons)) // [!code --]

createApp(App)
  .use(router)
  .component('VIcon', OhVueIcon) // [!code --]
  .mount('#app')
```

:::

Il faudra supprimer le fichier `icons.ts` qui n’est plus utile.

Si vous importiez vous-même `OhVueIcon` de `oh-vue-icons` dans certains composants, il faudra remplacer le module de l’import par `@gouvminint/vue-dsfr` :

```vue
<script lang="ts" setup>
import { OhVueIcon as VIcon } from 'oh-vue-icons' // [!code --]

import { VIcon } from '@gouvminint/vue-dsfr' // [!code ++]
</script>
```

Il faudra peut-être dans certains cas renommer les icônes car la syntaxe attendue par `@iconify/vue` est `nom-de-collection:nom-d-icone` alors que `oh-vue-icon` attendait simplement `nom-de-collection-nom-d-icone` et les noms de collections ne sont pas forcément identiques entre `oh-vue-icons` et `@iconify/vue`.

::: tip Astuce
Si vous en êtes resté aux icônes remix icons, le nom de la collection étant d’une part sans tiret `-` et d’autre part identique entre `oh-vue-icons` et `@iconify/vue` (`ri`), vous n’aurez rien à modifier. Idem pour Bootstrap Icons (`bi`).
:::

Dans les cas ou le nom de la collection ne contient pas de tiret `-`, alors le `-` est accepté en tant que séparateur entre le nom de collection et le nom d’icône.

##### Nuxt

Il faudra utiliser la [v2](https://github.com/laruiss/vue-dsfr-nuxt-module/releases/tag/v2.0.0) de [`vue-dsfr-nuxt-module`](https://github.com/laruiss/vue-dsfr-nuxt-module), et enlever `oh-vue-icons` des dépendances et supprimer les références à `oh-vue-icons` :

Dans `nuxt.config.ts` :

```diff
-import * as icons from './icons'
 // (...)
 export default defineNuxtConfig({
   // (...)
-  runtimeConfig: {
-    public: {
-      vueDsfr: {
-        icons: Object.values(icons),
-      },
-    },
-  },

```

et supprimer le fichier `icons.ts` si vous en avez un

Il faudra peut-être dans certains cas renommer les icônes car la syntaxe attendue par `@iconify/vue` est `nom-de-collection:nom-d-icone` alors que `oh-vue-icon` attendait simplement `nom-de-collection-nom-d-icone` et les noms de collections ne sont pas forcément identiques entre `oh-vue-icons` et `@iconify/vue`.

Dans les cas ou le nom de la collection ne contient pas de tiret `-`, alors le `-` est accepté en tant que séparateur entre le nom de collection et le nom d’icône.

::: tip Astuce
Si vous en êtes resté aux icônes remix icons, le nom de la collection étant d’une part sans tiret `-` et d’autre part identique entre `oh-vue-icons` et `@iconify/vue` (`ri`), vous n’aurez rien à modifier. Idem pour Bootstrap Icons (`bi`).
:::

### Les onglets

Avant la version 6.x de VueDsfr, pour activer un onglet particulier, il fallait passer la prop `selected` au bon titre d’onglet et à la bonne zone de contenu.

Nous avions exposé un composable `useTabs()` pour faciliter un peu cette gestion. C’était pourtant déjà trop compliqué à notre goût.

Désormais c’est beaucoup plus simple, il suffit d’utiliser `v-model` sur le composant parent [`DsfrTabs`](/composants/DsfrTabs).

### Les accordéons

Désormais, comme pour les onglets, pour choisir un accordéon particulier à ouvrir, il faudra utiliser `v-model` sur le composant [`DsfrAccordionsGroup`](/composants/DsfrAccordionsGroup), tel que décrit dans la [documentation](/composants/DsfrAccordionsGroup).

## Migration vers 3.x (depuis 1.x ou 2.x)

La migration de la version 1.x ou 2.x vers la version 3.x nécessite un certain nombre de changements
dont voici la liste que nous espérons exhaustive.

### Commun à Vue.js et Nuxt

#### Ajout de la dépendance `@gouvfr/dsfr`

Que vous utilisiez simplement Vue.js ou que vous l’utilisiez avec Nuxt, il faudra ajouter dans
vos dépendances la bibliothèque officielle du DSFR pour ajouter le CSS de cette bibliothèque.

```sh
pnpm i @gouvfr/dsfr
```

Ou

```sh
npm i @gouvfr/dsfr
```

Ou

```sh
yarn add @gouvfr/dsfr
```

#### Le dossier `/public/icons` est désormais inutile

Depuis la version 1.5, il fallait copier et coller les icones du DSFR dans le dossier `/public/icons`.
Ce n’est plus nécessaire, vous pouvez donc le supprimer.

### Vue.js (sans Nuxt)

#### Ajout du CSS du DSFR

Il faut ajouter le CSS du DSFR dans le fichier qui est le point d’entrée de votre application (en général `src/main.js`)

##### Méthode simple

Utiliser tout le CSS des deux bibliothèques :

```javascript
import '@gouvfr/dsfr/dist/dsfr.min.css'
import '@gouvminint/vue-dsfr/styles'
```

##### Méthode pour un bundle optimisé

Utiliser le minimum de CSS du DSFR :

- le **core**
- les **styles des liens** du DSFR
- les **classes utilitaires** du DSFR
- le **CSS de VueDsfr**
- éventuellement d’autres parties du CSS (notamment pour les icônes, cf. [la documentation officielle du DSFR](https://www.systeme-de-design.gouv.fr/version-courante/fr/fondamentaux-techniques/icones))

```javascript
import '@gouvfr/dsfr/dist/core/core.main.min.css' // Le CSS minimal du DSFR
import '@gouvfr/dsfr/dist/component/component.main.min.css' // Styles de tous les composants
import '@gouvfr/dsfr/dist/utility/utility.main.min.css' // Classes utilitaires : les composants de VueDsfr en ont besoin
import '@gouvminint/vue-dsfr/styles' // Les styles propres aux composants de VueDsfr

import '@gouvfr/dsfr/dist/scheme/scheme.min.css' // Facultatif : Si les thèmes sont utilisés (thème sombre, thème clair)
import '@gouvfr/dsfr/dist/utility/icons/icons.min.css' // Facultatif : Si des icônes sont utilisées avec les classes "fr-icon-..."
```

### Nuxt 3

Pour l’utilisation de VueDsfr 3 avec Nuxt 3, il faut changer le `nuxt.config.ts` :

Avant :

```javascript
export default defineNuxtConfig({
  css: [
    '@gouvminint/vue-dsfr/styles',
  ],
  ignore: [
    '**/*.test.*',
    '**/*.spec.*',
    '**/*.cy.*',
  ],
})
```

Après :

```javascript
export default defineNuxtConfig({
  css: [
    '@gouvfr/dsfr/dist/dsfr.min.css', // Le CSS du DSFR
    '@gouvminint/vue-dsfr/styles', // Les styles propres aux composants de VueDsfr

    '@gouvfr/dsfr/dist/utility/icons/icons.min.css', // Facultatif : Si des icônes sont utilisées avec les classes "fr-icon-..."
  ],
  ignore: [
    '**/*.test.*',
    '**/*.spec.*',
    '**/*.cy.*',
  ],
})
```

Ou

```javascript
export default defineNuxtConfig({
  css: [
    '@gouvfr/dsfr/dist/core/core.main.min.css', // Le CSS du DSFR
    '@gouvfr/dsfr/dist/component/component.main.min.css', // Styles de tous les composants du DSFR
    '@gouvfr/dsfr/dist/utility/utility.main.min.css', // Classes utilitaires : les composants de VueDsfr en ont besoin
    '@gouvminint/vue-dsfr/styles', // Les styles propres aux composants de VueDsfr

    '@gouvfr/dsfr/dist/scheme/scheme.min.css', // Facultatif : Si les thèmes sont utilisés (thème sombre, thème en berne)
    '@gouvfr/dsfr/dist/utility/icons/icons.min.css', // Facultatif : Si des icônes sont utilisées avec les classes "fr-icon-..."
  ],
  ignore: [
    '**/*.test.*',
    '**/*.spec.*',
    '**/*.cy.*',
  ],
})
```

<script setup>
import DsfrCheckboxSetV7Demo from '../docs-demo/DsfrCheckboxSetV7Demo.vue'
</script>
