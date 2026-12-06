# Proposal

Issue : [#1468](https://github.com/dnum-mi/vue-dsfr/issues/1468)

## Why

`DsfrMultiselect` implémente la « Liste déroulante riche » du DSFR (bêta, documentée en maquettes). Son anatomie prévoit une légende et une description du groupe d’options, toutes deux facultatives et masquables à l’écran. Or le composant ne permet ni de masquer la légende, ni d’afficher une description de groupe, et son slot `legend` est rendu à côté des cases à cocher au lieu d’être dans la `<legend>`.

Depuis #1470, tous les attributs du composant, `class` compris, vont au bouton : il n’existe plus de moyen d’ajouter une classe au conteneur `div.fr-select-group`, par exemple pour la mise en page.

## What Changes

- **Nouvelle prop `legendHint`** : description du groupe d’options, affichée sous la légende, à l’intérieur de la `<legend>`.
- **Nouvelles props `legendVisible` et `legendHintVisible`** (`true` par défaut) : masquent visuellement la légende ou la description du groupe, indépendamment l’une de l’autre, sans les retirer de l’arbre d’accessibilité.
- **Nouvelle prop `wrapperClass`** : classe(s) ajoutée(s) au conteneur `div.fr-select-group`, sur le modèle de `DsfrInput`.
- **Correction du slot `legend`** : son contenu est rendu dans la `<legend>` du groupe, et non plus avec les cases à cocher.
- Documentation et stories mises à jour.

### Hors périmètre

- Un slot pour la description du groupe : la prop suffit pour du texte simple.
- Les groupes d’options, mentionnés par le DSFR, à évaluer séparément.

## Capabilities

### New Capabilities

- `rich-select` : structure du groupe d’options de la liste déroulante riche (`DsfrMultiselect`) — légende, description, visibilité — et personnalisation de son conteneur.

### Modified Capabilities

Aucune.

## Impact

- **Code** : `src/components/DsfrMultiselect/DsfrMultiselect.vue` et `DsfrMultiselect.types.ts`.
- **API publique** : quatre props ajoutées, avec des valeurs par défaut qui ne changent pas le rendu actuel. Le slot `legend` change d’emplacement dans le DOM, ce qui corrige un défaut : son contenu devient le nom du groupe pour les technologies d’assistance.
- **Documentation et Storybook** : `DsfrMultiselect.md` et `DsfrMultiSelect.stories.ts`.
- **Dépendances** : aucune.
