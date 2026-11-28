# Interrupteur - `DsfrToggleSwitch`

## 🌟 Introduction

Le `DsfrToggleSwitch` est un composant Vue versatile, conçu pour permettre à l’utilisateur de faire un choix entre deux états opposés (activé / désactivé).

🏅 La documentation sur **les interrupteurs** sur le [DSFR](https://www.systeme-de-design.gouv.fr/composants-et-modeles/composants/interrupteur)

<VIcon name="vi-file-type-storybook" /> La story sur la carte sur le storybook de [VueDsfr](https://storybook.vue-ds.fr/?path=/docs/composants-dsfrtoggleswitch--docs)

## 🛠️ Props

| Nom            | Type      | Défaut                  | Obligatoire | Description                                                               |
|----------------|-----------|-------------------------|:-----------:|---------------------------------------------------------------------------|
| `modelValue`   | `boolean` |                         |             | Valeur booléenne associée à la case à cocher                              |
| `disabled`     | `boolean` |                         |             | Valeur booléenne pour désactiver le toggle                                |
| `hint`         | `string`  |                         |             | Texte d'information complémentaire affiché en dessous de l'interrupteur   |
| `label`        | `string`  | `''`                    |             | Texte du label associé à l'interrupteur                                   |
| `name`         | `string`  | `undefined`             |             | Attribut `name` de l’input                                                |
| `labelLeft`    | `boolean` | `false`                 |             | ⚠️ prop obsolète (donc désactivée) ♿️                                      |
| `borderBottom` | `boolean` | `false`                 |             | Affiche une bordure sous l'interrupteur et le label                       |
| `inputId`      | `string`  | `useRandomId('toggle')` |             | Identifiant unique pour le toggle. Utilisé pour l'accessibilité.          |
| `activeText`   | `string`  | `Activé`                |             | Texte à afficher sous l'interrupteur lorsqu'il est activé                 |
| `inactiveText` | `string`  | `Désactivé`             |             | Texte à afficher sous l'interrupteur lorsqu'il est désactivé              |
| `noText`       | `boolean` | `false`                 |             | Désactive l'affichage de activeText et inactiveText                       |
| `status`       | `string`  | `undefined`             |             | statut du message.                                                        |
| `validMessage` | `string`  |                         |             | Message de validité                                                       |
| `errorMessage` | `string`  |                         |             | Message d'erreur                                                          |

## 📡Évenements

`DsfrToggleSwitch` émet l'événement suivant :

| Nom                  | type         | Description                                                  |
|----------------------|--------------| -------------------------------------------------------------|
| `update:modelValue`  | *`boolean`*  | Est émis lorsque la valeur de l'interrupteur change          |

## 🧩 Slots

Aucun slot n'est prévu dans ce composant. Le contenu est entièrement basé sur les props.

## 📝 Exemples

### Exemple Basique

::: code-group

<Story data-title="Démo" min-h="300px">
  <DsfrToggleSwitchDemo label="Label action interrupteur" />
</Story>

<<< docs-demo/DsfrToggleSwitchDemo.vue

:::

### Exemple en erreur

::: code-group

<Story data-title="Démo" min-h="300px">
  <DsfrToggleSwitchDemoStatutErreur label="Label action interrupteur" />
</Story>

<<< docs-demo/DsfrToggleSwitchDemoStatutErreur.vue

:::

## ⚙️ Code source du composant

::: code-group

<llm-exclude>

<<< DsfrToggleSwitch.vue

</llm-exclude>

<<< DsfrToggleSwitch.types.ts

:::

<script setup lang="ts">
import DsfrToggleSwitchDemo from './docs-demo/DsfrToggleSwitchDemo.vue'
import DsfrToggleSwitchDemoStatutErreur from './docs-demo/DsfrToggleSwitchDemoStatutErreur.vue'
</script>
