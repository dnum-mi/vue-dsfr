# Documentation du composant `DsfrFileUpload`

## 🌟 Introduction

Le composant `DsfrFileUpload` permet à l’utilisateur de sélectionner un ou plusieurs fichiers depuis son poste pour les joindre à un formulaire. Il affiche un libellé, un texte d’aide (formats et poids acceptés) et, le cas échéant, un message d’erreur ou de succès.

🏅 La documentation sur l’ajout de fichier sur le [DSFR](https://www.systeme-de-design.gouv.fr/composants-et-modeles/composants/ajout-de-fichier)

<VIcon name="vi-file-type-storybook" /> La story sur l’ajout de fichier sur le storybook de [VueDsfr](https://storybook.vue-ds.fr/?path=/story/composants-dsfrfileupload--docs)

## 🛠️ Props

| Nom            | Type        | Défaut                  | Obligatoire   | Description                                                    |
|----------------|-------------|-------------------------|---------------|----------------------------------------------------------------|
| `id`           | `Function`  | `() => useRandomId(...)`|               | Identifiant unique pour le composant de téléchargement de fichier. Si non spécifié, un ID aléatoire est généré.    |
| `label`        | `string`    | `'Ajouter un fichier'`  |               | Libellé pour le bouton de téléchargement de fichier.          |
| `accept`       | `string \| string[]`  | `undefined`   |               | Types de fichiers acceptés, spécifiés sous forme de chaîne de caractères (comme l’attribut `accept` de HTML) ou d'un tableau de chaînes de caractères (qui sera transformé en chaîne).   |
| `hint`         | `string`    | `''`                    |               | Texte d'indice pour guider l'utilisateur.                    |
| `validMessage` | `string`    | `''`                    |               | Message indiquant que le fichier téléchargé est valide.       |
| `error`        | `string`    | `''`                    |               | Message d'erreur à afficher en cas de problème lors du téléchargement. |
| `modelValue`   | `string`    | `''`                    |               | Valeur liée au modèle de l'input de téléchargement de fichier.|

## 📡Événements

| Nom                | Description                                                                        |
|--------------------|------------------------------------------------------------------------------------|
| `update:modelValue`| Événement émis lors de la mise à jour de la valeur du modèle liée au fichier.      |
| `change`           | Événement émis lors du changement du fichier sélectionné.                           |

## 📝 Exemples

Voici comment vous pourriez utiliser `DsfrFileUpload` :

::: code-group

<Story data-title="Démo" min-h="300px">
  <DsfrFileUploadDemo />
</Story>

<<< docs-demo/DsfrFileUploadDemo.vue

:::

## ⚙️ Code source du composant

::: code-group

<llm-exclude>

<<< DsfrFileUpload.vue

</llm-exclude>

<<< DsfrFileUpload.types.ts

:::

<script setup lang="ts">
import DsfrFileUploadDemo from './docs-demo/DsfrFileUploadDemo.vue'
</script>
