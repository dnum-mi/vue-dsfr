# autocomplete Specification

## Purpose

Offrir un champ texte de formulaire qui propose des suggestions pendant la saisie, accessible au clavier et aux lecteurs d’écran, sans imposer de choisir l’une d’elles, et qui donne accès à l’objet complet de la suggestion choisie.

## Requirements

### Requirement: Champ de formulaire DSFR

`EdsfrAutocomplete` MUST se présenter comme un champ texte DSFR : libellé, texte d’aide, messages d’erreur et de succès, et états correspondants, avec les mêmes props et le même rendu que `DsfrInputGroup` (`label`, `labelVisible`, `hint`, `errorMessage`, `validMessage`).

#### Scenario: Champ en erreur

- **WHEN** `EdsfrAutocomplete` est rendu avec `label="Commune"` et `error-message="Commune inconnue"`
- **THEN** le champ est libellé « Commune », le groupe porte la classe `fr-input-group--error`
- **AND** le message « Commune inconnue » est lié au champ par `aria-describedby`

### Requirement: Saisie libre

La valeur de `v-model` MUST être le texte du champ, mis à jour à chaque saisie, que ce texte corresponde ou non à une suggestion.

#### Scenario: Texte sans suggestion correspondante

- **GIVEN** les suggestions sont « Pau » et « Paris »
- **WHEN** l’utilisateur tape « Pantin »
- **THEN** `v-model` vaut « Pantin »

### Requirement: Sémantique de combobox

Le champ MUST porter `role="combobox"`, `aria-autocomplete="list"`, `aria-controls` vers la liste de suggestions et `aria-expanded`, qui reflète l’ouverture de la liste. Quand une option est active, le champ MUST porter `aria-activedescendant` avec l’identifiant de cette option ; sinon, il MUST NOT le porter.

#### Scenario: Liste ouverte sans option active

- **WHEN** la liste des suggestions est ouverte et qu’aucune option n’est active
- **THEN** le champ porte `role="combobox"`, `aria-autocomplete="list"` et `aria-expanded="true"`
- **AND** il ne porte pas `aria-activedescendant`

### Requirement: Liste de suggestions

Les suggestions MUST être rendues dans un élément `role="listbox"` dont l’identifiant est celui d’`aria-controls`, avec un élément `role="option"` par suggestion, doté d’un identifiant unique. Le texte de chaque option MUST être `optionLabel(option)`, ou `String(option)` sans `optionLabel`.

#### Scenario: Suggestions sous forme d’objets

- **GIVEN** `options` contient `{ nom: 'Pau', codesPostaux: ['64000'] }` et `optionLabel` renvoie `` `${c.nom} ${c.codesPostaux[0]}` ``
- **WHEN** la liste est ouverte
- **THEN** elle contient une option `role="option"` dont le texte est « Pau 64000 »

#### Scenario: Suggestions sous forme de chaînes

- **WHEN** `options` vaut `['Pau', 'Paris']` sans `optionLabel`
- **THEN** la liste contient deux options, « Pau » et « Paris »

### Requirement: Ouverture et fermeture de la liste

La liste MUST s’ouvrir quand le champ a le focus, que l’utilisateur a saisi du texte depuis la dernière sélection et que `options` n’est pas vide. Elle MUST se fermer quand `options` devient vide ou que le champ perd le focus.

#### Scenario: Arrivée des suggestions

- **GIVEN** le champ a le focus et l’utilisateur a tapé « Pa »
- **WHEN** `options` passe d’une liste vide à deux suggestions
- **THEN** la liste s’ouvre et `aria-expanded` vaut `true`

#### Scenario: Perte du focus

- **WHEN** le focus quitte le champ alors que la liste est ouverte
- **THEN** la liste se ferme sans changer `v-model`

### Requirement: Aucune option active par défaut

À l’ouverture de la liste, et chaque fois que `options` change, y compris par une modification en place du tableau (`splice`, `push`, remplacement d’un élément), toutes les options MUST être inactives. Entrée MUST NOT sélectionner une suggestion qui n’existe plus.

#### Scenario: Nouvelles suggestions

- **GIVEN** la deuxième option est active
- **WHEN** `options` est remplacé par de nouvelles suggestions
- **THEN** aucune option n’est active et le champ ne porte pas `aria-activedescendant`

#### Scenario: Suggestions modifiées en place

- **GIVEN** la troisième suggestion est active
- **WHEN** le parent la retire du tableau `options` avec `splice`, sans remplacer le tableau
- **THEN** aucune option n’est active et le champ ne porte pas `aria-activedescendant`
- **AND** Entrée ne sélectionne rien et n’est pas interceptée

### Requirement: Navigation au clavier dans les suggestions

Flèche bas MUST activer l’option suivante et Flèche haut l’option précédente, en revenant à la première après la dernière et à la dernière avant la première. Si la liste est fermée et que `options` n’est pas vide, la flèche MUST d’abord ouvrir la liste. Le focus MUST rester dans le champ, et l’option active MUST porter `aria-selected="true"` et être visible dans la liste.

#### Scenario: Parcours des options

- **GIVEN** la liste ouverte contient « Pau », « Paris » et « Pantin », sans option active
- **WHEN** l’utilisateur appuie deux fois sur Flèche bas
- **THEN** « Paris » est active, porte `aria-selected="true"`, et le champ porte `aria-activedescendant` avec son identifiant
- **AND** le focus est toujours dans le champ

#### Scenario: Retour au début

- **GIVEN** « Pantin », la dernière option, est active
- **WHEN** l’utilisateur appuie sur Flèche bas
- **THEN** « Pau », la première option, devient active

### Requirement: Sélection au clavier

Quand une option est active, Entrée MUST la sélectionner (voir « Effets d’une sélection ») sans envoyer le formulaire. Quand aucune option n’est active, ou que la liste est fermée, Entrée MUST NOT être interceptée, pour que le formulaire puisse être envoyé.

#### Scenario: Entrée sur une option active

- **GIVEN** « Paris » est active
- **WHEN** l’utilisateur appuie sur Entrée
- **THEN** « Paris » est sélectionnée et le formulaire n’est pas envoyé

#### Scenario: Entrée sans option active

- **GIVEN** la liste est ouverte sans option active et le champ contient « Pantin »
- **WHEN** l’utilisateur appuie sur Entrée
- **THEN** `v-model` vaut toujours « Pantin » et l’événement n’est pas empêché

### Requirement: Composition IME

Pendant une composition IME (`isComposing` vrai, ou `keyCode` 229), le composant MUST NOT intercepter ni traiter les touches : les flèches et Entrée restent à l’éditeur de méthode d’entrée pour choisir et valider les candidats.

#### Scenario: Validation d’un candidat

- **GIVEN** la liste est ouverte avec une option active
- **WHEN** l’utilisateur appuie sur Entrée pendant une composition IME
- **THEN** l’événement n’est pas empêché, aucune suggestion n’est sélectionnée et le texte n’est pas remplacé

### Requirement: Lecture seule

Quand le champ porte `readonly` ou `disabled`, les flèches MUST NOT ouvrir la liste ni activer d’option, et la sélection d’une suggestion MUST être impossible : le texte, `v-model:selection` et l’événement `select` restent inchangés.

#### Scenario: Flèche puis Entrée en lecture seule

- **GIVEN** le champ porte `readonly`, contient « Pa » et a le focus
- **WHEN** l’utilisateur appuie sur Flèche bas puis Entrée
- **THEN** la liste reste fermée, `v-model` vaut toujours « Pa » et `select` n’est pas émis

### Requirement: Fermeture avec Échap

Échap MUST fermer la liste sans modifier le texte du champ. Il MUST NOT vider le champ, même lors d’un second appui.

#### Scenario: Échap liste ouverte

- **GIVEN** la liste est ouverte et le champ contient « Pa »
- **WHEN** l’utilisateur appuie deux fois sur Échap
- **THEN** la liste est fermée et `v-model` vaut toujours « Pa »

### Requirement: Sortie avec Tab

Tab MUST fermer la liste sans sélectionner l’option active, et laisser le focus passer à l’élément suivant.

#### Scenario: Tab avec une option active

- **GIVEN** « Paris » est active et le champ contient « Pa »
- **WHEN** l’utilisateur appuie sur Tab
- **THEN** la liste se ferme, `v-model` vaut toujours « Pa » et aucun événement `select` n’est émis

### Requirement: Sélection à la souris

Un clic sur une option MUST la sélectionner (voir « Effets d’une sélection ») et laisser le focus dans le champ, quel que soit le délai entre l’appui et le relâchement du bouton.

#### Scenario: Clic sur une option

- **WHEN** l’utilisateur clique sur « Pau »
- **THEN** « Pau » est sélectionnée et le champ a toujours le focus

### Requirement: Effets d’une sélection

Sélectionner une option MUST, dans cet ordre : mettre `v-model` à `optionLabel(option)`, mettre `v-model:selection` à l’objet de l’option, émettre l’événement `select` avec cet objet, puis fermer la liste. La liste MUST rester fermée jusqu’à la prochaine saisie, même si `options` change.

#### Scenario: Sélection d’une commune

- **GIVEN** l’option active est `{ nom: 'Paars', code: '02581', codesPostaux: ['02220'] }`, libellée « Paars 02220 »
- **WHEN** l’utilisateur la sélectionne
- **THEN** `v-model` vaut « Paars 02220 », `v-model:selection` vaut l’objet complet et `select` est émis avec ce même objet
- **AND** la liste est fermée

#### Scenario: Suggestions rechargées après la sélection

- **GIVEN** l’utilisateur vient de sélectionner une option
- **WHEN** `options` change sans nouvelle saisie
- **THEN** la liste reste fermée

### Requirement: Remise à zéro de la sélection

Quand le texte du champ ne correspond plus au libellé de la suggestion sélectionnée, `v-model:selection` MUST repasser à `null`.

#### Scenario: Modification après sélection

- **GIVEN** l’utilisateur a sélectionné « Pau 64000 » et `v-model:selection` vaut l’objet de Pau
- **WHEN** il efface le dernier caractère du champ
- **THEN** `v-model` vaut « Pau 6400 » et `v-model:selection` vaut `null`

#### Scenario: Texte inchangé

- **GIVEN** `v-model:selection` vaut l’objet de Pau, libellé « Pau 64000 »
- **WHEN** le parent remet `v-model` à « Pau 64000 »
- **THEN** `v-model:selection` vaut toujours l’objet de Pau

### Requirement: Affichage personnalisé des suggestions

Le slot `option` MUST permettre de personnaliser le contenu de chaque option, en recevant la suggestion et son état actif. Le texte inséré dans le champ à la sélection MUST rester `optionLabel(option)`.

#### Scenario: Code postal mis en forme

- **GIVEN** le slot `option` affiche le nom en gras et le code postal à côté
- **WHEN** l’utilisateur sélectionne cette option
- **THEN** le champ contient `optionLabel(option)`, sans la mise en forme du slot

### Requirement: Annonces aux technologies d’assistance

Le composant MUST tenir à jour une zone `aria-live="polite"` qui annonce, quand le champ a le focus et que le texte atteint `minLength` caractères : « Chargement… » pendant `loading`, puis le nombre de suggestions (« 1 suggestion », « N suggestions ») ou « Aucune suggestion ». Ces textes MUST être personnalisables.

#### Scenario: Chargement puis résultats

- **GIVEN** le champ a le focus et contient « Pa »
- **WHEN** `loading` passe à `true`, puis à `false` avec trois suggestions
- **THEN** la zone annonce « Chargement… », puis « 3 suggestions »

#### Scenario: Aucun résultat

- **WHEN** `loading` vaut `false`, `options` est vide et le texte atteint `minLength` caractères
- **THEN** la zone annonce « Aucune suggestion »

#### Scenario: Texte trop court

- **GIVEN** `minLength` vaut 2
- **WHEN** le champ contient « P » et `options` est vide
- **THEN** la zone n’annonce rien

### Requirement: Composant disponible depuis la bibliothèque

`EdsfrAutocomplete` et le type de ses props MUST être exportés par le paquet `@gouvminint/vue-dsfr`.

#### Scenario: Import nommé

- **WHEN** un projet importe `{ EdsfrAutocomplete }` depuis `@gouvminint/vue-dsfr`
- **THEN** le composant est défini
