# Champ avec suggestions - `EdsfrAutocomplete`

::: warning Composant complémentaire (hors DSFR)
Ce composant est un complément de VueDsfr : il **ne fait pas partie du DSFR**, qui ne propose pas de champ d’autocomplétion. Il reprend les styles et les règles d’accessibilité du DSFR, mais ne doit pas être présenté comme un composant officiel. Voir la [règle de préfixe `Edsfr`](/guide/guide-contributeur#prefixe-des-composants).
:::

## 🌟 Introduction

`EdsfrAutocomplete` est un champ texte qui propose des suggestions pendant la saisie : une commune, une adresse, un organisme… L’utilisateur peut choisir une suggestion, ou garder le texte qu’il a saisi : **les suggestions ne sont pas imposées**.

Quand l’utilisateur choisit une suggestion, le composant donne accès à l’**objet complet** (code INSEE, coordonnées…), et pas seulement au texte affiché.

Pour choisir parmi une liste fermée d’options, utilisez plutôt [`DsfrSelect`](/composants/DsfrSelect) ou [`DsfrMultiselect`](/composants/DsfrMultiselect).

<VIcon name="vi-file-type-storybook" /> La story sur le champ avec suggestions sur le storybook de [VueDsfr](https://storybook.vue-ds.fr/?path=/docs/composants-compl%C3%A9mentaires-edsfrautocomplete--docs)

## 📐 Structure

Le composant suit le [motif combobox de l’APG](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) (ARIA Authoring Practices Guide), avec une liste de suggestions et une sélection manuelle :

- un champ DSFR (`DsfrInputGroup` et `DsfrInput`) qui porte `role="combobox"` et garde le focus en permanence ;
- une liste `role="listbox"` sous le champ, dont l’option active est indiquée par `aria-activedescendant` ;
- une zone d’annonce, lue par les lecteurs d’écran, qui indique le chargement et le nombre de suggestions.

Le composant n’effectue aucune recherche : il affiche les `options` que lui fournit le parent. Pour les charger depuis une API, utilisez le composable [`useAutocompleteSearch`](/composables/useAutocompleteSearch), qui gère le délai de saisie, l’annulation et les réponses arrivées dans le désordre. La [recette sur l’autocomplétion](/recettes/autocompletion) montre comment les utiliser ensemble.

## 🛠️ Props

| Nom            | Type                          | Par défaut                       | Description |
|----------------|-------------------------------|----------------------------------|-------------|
| `options`      | `T[]`                         | `[]`                             | Suggestions à proposer. |
| `optionLabel`  | `(option: T) => string`       | `String(option)`                 | Texte d’une suggestion, affiché dans la liste et inséré dans le champ à la sélection. Il doit rester recherchable (voir ci-dessous). |
| `loading`      | `boolean`                     | `false`                          | Indique que les suggestions sont en cours de chargement. |
| `minLength`    | `number`                      | `1`                              | Nombre minimal de caractères à partir duquel les annonces sont faites. À aligner sur l’option `minLength` de `useAutocompleteSearch`. |
| `label`        | `string`                      | `''`                             | Libellé du champ. |
| `labelVisible` | `boolean`                     | `false`                          | Affiche le libellé (sinon, il n’est lisible que par les technologies d’assistance). |
| `hint`         | `string`                      | `undefined`                      | Texte d’aide sous le libellé. |
| `errorMessage` | `string \| string[]`          | `undefined`                      | Message(s) d’erreur, qui mettent le champ en erreur. |
| `validMessage` | `string \| string[]`          | `undefined`                      | Message(s) de succès, qui mettent le champ en succès. |
| `id`           | `string`                      | identifiant aléatoire            | Identifiant du champ. |
| `wrapperClass` | `string`                      | `undefined`                      | Classe(s) du conteneur `fr-input-group`. |
| `loadingText`  | `string`                      | `'Chargement…'`                  | Annonce pendant le chargement. |
| `noResultText` | `string`                      | `'Aucune suggestion'`            | Annonce quand aucune suggestion ne correspond. |
| `resultsText`  | `(count: number) => string`   | `'1 suggestion'`, `'N suggestions'` | Annonce du nombre de suggestions. |

Les autres attributs (`placeholder`, `name`, `disabled`, `required`…) sont appliqués au champ. `autocomplete="off"` est appliqué par défaut, pour que les suggestions du navigateur ne recouvrent pas la liste.

::: tip Un libellé recherchable
Après une sélection, le champ contient `optionLabel(option)`. Si l’utilisateur modifie ce texte, c’est lui qui sert à chercher de nouvelles suggestions. Gardez donc un libellé que la recherche sait retrouver, comme le nom d’une commune, et affichez les détails (code postal, département…) avec le slot `option`. Avec un libellé comme « Pau (64000) », la recherche de « Pau (6400 » ne trouverait rien.
:::

## 🔄 Modèles

| Nom                 | Type         | Description |
|---------------------|--------------|-------------|
| `v-model`           | `string`     | Texte du champ : texte libre, ou libellé de la suggestion choisie. |
| `v-model:selection` | `T \| null`  | Suggestion choisie. Elle repasse à `null` dès que le texte ne correspond plus à son libellé, par exemple quand l’utilisateur le modifie. |

## 📡 Événements

| Nom      | Paramètres  | Description |
|----------|-------------|-------------|
| `select` | `option: T` | Émis quand l’utilisateur choisit une suggestion, avec la suggestion complète. |

## 🧩 Slots

| Nom      | Props                                               | Description |
|----------|-----------------------------------------------------|-------------|
| `option` | `{ option: T, index: number, active: boolean }`     | Contenu d’une suggestion dans la liste. Le texte inséré dans le champ reste `optionLabel(option)`. |

## ⌨️ Clavier et souris

| Action                  | Comportement |
|-------------------------|--------------|
| Saisie                  | Met à jour `v-model`. La liste s’ouvre dès qu’il y a des suggestions, sans option active. |
| <kbd>↓</kbd> / <kbd>↑</kbd> | Ouvre la liste si besoin, puis active l’option suivante ou précédente, en boucle. Le focus reste dans le champ. |
| <kbd>Entrée</kbd>       | Avec une option active : la sélectionne. Sans option active : n’est pas interceptée, le formulaire peut être envoyé. |
| <kbd>Échap</kbd>        | Ferme la liste, sans vider le champ. |
| <kbd>Tab</kbd>          | Ferme la liste sans sélectionner, et passe au champ suivant. |
| Clic sur une suggestion | La sélectionne, sans faire perdre le focus au champ. |

Après une sélection, la liste reste fermée jusqu’à la prochaine saisie.

## 📝 Exemples

### Suggestions sous forme de chaînes

::: code-group

<Story data-title="Démo" min-h="400px">
  <EdsfrAutocompleteDemoSimple />
</Story>

<<< docs-demo/EdsfrAutocompleteDemoSimple.vue [Code de la démo]

:::

### Suggestions sous forme d’objets

La commune choisie est récupérée avec `v-model:selection` : elle disparaît dès que l’utilisateur modifie le texte.

::: code-group

<Story data-title="Démo" min-h="400px">
  <EdsfrAutocompleteDemoObjets />
</Story>

<<< docs-demo/EdsfrAutocompleteDemoObjets.vue [Code de la démo]

:::

## ⚙️ Code source du composant

::: code-group

<llm-exclude>

<<< EdsfrAutocomplete.vue

</llm-exclude>

<<< EdsfrAutocomplete.types.ts

:::

<script setup lang="ts">
import EdsfrAutocompleteDemoObjets from './docs-demo/EdsfrAutocompleteDemoObjets.vue'
import EdsfrAutocompleteDemoSimple from './docs-demo/EdsfrAutocompleteDemoSimple.vue'
</script>
