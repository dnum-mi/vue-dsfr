# Design

## Context

- `DsfrMultiselect` rend ses cases à cocher dans un `DsfrFieldset`, auquel il passe `legend` et `legendId`, mais ni `hint`, ni `hintClass`, ni `legendClass`.
- `DsfrFieldset` place la description (`hint`, classe `fr-hint-text`) **dans** la `<legend>`, comme le DSFR : elle fait partie du nom accessible du groupe. La `<legend>` n’est rendue que si `legend` ou le slot `legend` est renseigné.
- Le slot `legend` de `DsfrMultiselect` est aujourd’hui écrit dans le contenu par défaut de `DsfrFieldset`, donc rendu à côté des cases à cocher, hors de la `<legend>`.
- Depuis #1470, `DsfrMultiselect` déclare `inheritAttrs: false` : `class` va au bouton. `DsfrInput` propose `wrapperClass` pour son conteneur.

## Goals / Non-Goals

**Goals :**

- Masquer la légende et la description indépendamment, comme le prévoit l’anatomie du DSFR.
- Garder `DsfrFieldset` inchangé.

**Non-Goals :**

- Slot pour la description du groupe, groupes d’options (voir proposal.md).

## Decisions

### D1. Légende transmise par le slot `legend` de `DsfrFieldset`

`DsfrMultiselect` ne passe plus `legend` en prop à `DsfrFieldset`, mais remplit son slot `legend` avec un `<span>` qui contient le texte de la prop `legend` ou le slot `legend` de `DsfrMultiselect`. Ce `<span>` reçoit `fr-sr-only` quand `legendVisible` vaut `false`.

- **Pourquoi** : `fr-sr-only` posé sur la `<legend>` elle-même (via `legendClass`) masquerait aussi la description qu’elle contient. Masquer seulement le texte de la légende permet les deux réglages indépendants demandés.
- **Effet secondaire voulu** : le slot `legend` de `DsfrMultiselect` est enfin rendu dans la `<legend>`.
- `DsfrFieldset` affiche sa `<legend>` dès que son slot `legend` existe : le slot n’est donc fourni que si la prop `legend` ou le slot `legend` de `DsfrMultiselect` est renseigné, pour ne pas créer de `<legend>` vide.

### D2. Description par les props `hint` et `hintClass` de `DsfrFieldset`

`legendHint` est passée à `hint`, et `hintClass` vaut `fr-sr-only` quand `legendHintVisible` vaut `false`.

- Nommée `legendHint` et non `hint`, déjà utilisée pour l’aide du libellé du champ.
- Sans légende, `DsfrFieldset` ne rend pas de `<legend>`, donc pas de description : comportement conservé et documenté.

### D3. Booléens à `true` par défaut

`legendVisible` et `legendHintVisible` valent `true` par défaut, déclarés dans `withDefaults` (la règle du projet n’exclut que les booléens à `false` par défaut). Même logique que `labelVisible`, déjà présente.

### D4. `wrapperClass` sur le modèle de `DsfrInput`

Prop `wrapperClass?: string`, ajoutée au `:class` de `div.fr-select-group`. Avec `inheritAttrs: false`, elle n’atteint pas le bouton.

## Risks / Trade-offs

- **[Risque] Le contenu du slot `legend` change d’emplacement dans le DOM.** Un style ou un test qui le visait à côté des cases à cocher ne le trouvera plus au même endroit. → C’est la correction d’un défaut (le slot devient le nom du groupe) ; à signaler dans le message de commit et la PR.
- **[Compromis] Description inutilisable sans légende.** → Hérité de `DsfrFieldset` et cohérent avec le DSFR, où la description accompagne la légende ; documenté.
