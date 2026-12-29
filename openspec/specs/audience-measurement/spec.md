# audience-measurement Specification

## Purpose

Permettre à une application qui utilise VueDsfr d’activer, si elle le souhaite, la mesure d’audience du DSFR (Eulerian), avec des pages vues correctes dans une SPA, sans alourdir les applications qui ne l’utilisent pas.

## Requirements

### Requirement: Point d’entrée facultatif

La mesure d’audience MUST être fournie par le sous-chemin `@gouvminint/vue-dsfr/analytics`, qui expose le plugin `createDsfrAnalytics` et le composable `useDsfrAnalytics`. L’entrée principale `@gouvminint/vue-dsfr` MUST NOT contenir ni charger le JS `core` ou `analytics` du DSFR.

#### Scenario: Application sans mesure d’audience

- **GIVEN** une application qui importe des composants depuis `@gouvminint/vue-dsfr` sans importer `@gouvminint/vue-dsfr/analytics`
- **WHEN** l’application est construite puis chargée dans le navigateur
- **THEN** aucun fichier JS du DSFR n’est inclus dans son bundle ni chargé par la page

#### Scenario: Application avec mesure d’audience

- **WHEN** une application importe `createDsfrAnalytics` depuis `@gouvminint/vue-dsfr/analytics`
- **THEN** l’import est résolu avec ses types TypeScript

### Requirement: Chargement à la demande du JS du DSFR

À l’installation du plugin, les modules `core` et `analytics` du DSFR MUST être chargés de façon asynchrone, depuis la copie de `@gouvfr/dsfr` installée dans l’application, sans bloquer le montage de l’application. Si le `core` du DSFR est déjà présent dans la page, il MUST NOT être chargé une seconde fois.

#### Scenario: Montage non bloqué

- **WHEN** l’application installe le plugin puis se monte
- **THEN** le premier rendu de l’application n’attend pas la fin du chargement des modules du DSFR

#### Scenario: Core déjà présent

- **GIVEN** une page où `window.dsfr.core` existe déjà
- **WHEN** le plugin est installé
- **THEN** seul le module `analytics` est chargé

### Requirement: Chargement partagé

Si le module `analytics` du DSFR est déjà présent dans la page, le plugin MUST le réutiliser tel quel, sans le remplacer ni le recharger. Plusieurs installations du plugin dans le même document, successives ou simultanées, MUST partager le même chargement.

#### Scenario: Module analytics déjà présent

- **GIVEN** une page où `window.dsfr.analytics` est déjà le module analytics du DSFR
- **WHEN** le plugin est installé
- **THEN** aucun module du DSFR n’est chargé et le plugin utilise ce module

#### Scenario: Application recréée

- **GIVEN** une application qui a installé le plugin, puis a été démontée
- **WHEN** une nouvelle application installe le plugin dans le même document
- **THEN** elle réutilise le module déjà chargé et envoie ses pages vues
- **AND** la configuration de la première installation est conservée, car le DSFR ne la lit qu’au chargement

### Requirement: Configuration transmise au module DSFR

Le plugin MUST transmettre au module `analytics` du DSFR la configuration fournie dans `DsfrAnalyticsOptions` (domaine Eulerian, site, utilisateur…) en mode de collecte manuel. Il MUST fusionner cette configuration avec un `window.dsfr` existant, sans écraser ses autres propriétés.

#### Scenario: Configuration existante conservée

- **GIVEN** `window.dsfr` vaut `{ verbose: false, mode: 'vue' }`
- **WHEN** le plugin est installé avec un domaine et des informations de site
- **THEN** `window.dsfr` conserve `verbose` et `mode`, et contient la configuration `analytics` fournie

### Requirement: Aucun effet côté serveur

Le plugin MUST NOT accéder à `window` ni à `document`, ni charger de module, lorsqu’il est installé hors d’un navigateur (rendu côté serveur).

#### Scenario: Rendu côté serveur

- **WHEN** l’application est rendue côté serveur avec le plugin installé
- **THEN** le rendu réussit sans erreur et aucune collecte n’est déclenchée

### Requirement: Mesure indisponible sans erreur

Si le script Eulerian ne peut pas être chargé (bloqueur, domaine incorrect, refus de la mesure par le visiteur), le plugin MUST NOT lever d’erreur ni perturber l’application. Aucune collecte n’est alors déclenchée, et les appels faits via `useDsfrAnalytics` MUST être ignorés sans erreur.

#### Scenario: Script Eulerian bloqué

- **GIVEN** le chargement du script Eulerian échoue
- **WHEN** le visiteur navigue dans l’application et qu’un composant renseigne une recherche via `useDsfrAnalytics`
- **THEN** aucune erreur n’est levée, aucune collecte n’est déclenchée et l’application fonctionne normalement

### Requirement: Page vue au chargement initial

Le plugin MUST déclencher une collecte pour la route courante quand le routeur a résolu la navigation initiale et que le module `analytics` est prêt.

#### Scenario: Arrivée directe sur une page

- **WHEN** un visiteur ouvre directement l’URL `/demarches`
- **THEN** une seule collecte est déclenchée, avec le chemin `/demarches`

### Requirement: Page vue à chaque navigation

Le plugin MUST déclencher une collecte après chaque navigation réussie dont le chemin retenu (voir l’exigence « Chemin de la page ») diffère de celui de la page précédente. Une navigation annulée, redirigée ou en échec MUST NOT déclencher de collecte.

#### Scenario: Changement de page

- **WHEN** le visiteur navigue de `/accueil` vers `/demarches`
- **THEN** une collecte est déclenchée avec le chemin `/demarches`

#### Scenario: Changement de paramètre de route

- **WHEN** le visiteur navigue de `/demarches/12` vers `/demarches/34`
- **THEN** une collecte est déclenchée avec le chemin `/demarches/34`

#### Scenario: Navigation bloquée par un garde

- **WHEN** un garde de navigation annule la navigation vers `/admin`
- **THEN** aucune collecte n’est déclenchée

### Requirement: Chemin de la page

Le chemin transmis au module `analytics` MUST être le chemin de la route sans requête ni ancre par défaut. L’option `pagePath` MUST accepter `'path'` (valeur par défaut) et `'fullPath'`. Avec `'fullPath'`, le chemin MUST inclure la requête et l’ancre. La comparaison entre deux navigations MUST porter sur ce même chemin.

#### Scenario: Requête modifiée avec la valeur par défaut

- **GIVEN** l’option `pagePath` n’est pas renseignée
- **WHEN** le visiteur navigue de `/recherche?q=a` vers `/recherche?q=b`
- **THEN** aucune collecte n’est déclenchée

#### Scenario: Requête modifiée avec fullPath

- **GIVEN** l’option `pagePath` vaut `'fullPath'`
- **WHEN** le visiteur navigue de `/recherche?q=a` vers `/recherche?q=b`
- **THEN** une collecte est déclenchée avec le chemin `/recherche?q=b`

#### Scenario: Ancre modifiée avec la valeur par défaut

- **GIVEN** l’option `pagePath` n’est pas renseignée
- **WHEN** le visiteur navigue de `/guide` vers `/guide#installation`
- **THEN** aucune collecte n’est déclenchée

#### Scenario: Ancre modifiée avec fullPath

- **GIVEN** l’option `pagePath` vaut `'fullPath'`
- **WHEN** le visiteur navigue de `/guide` vers `/guide#installation`
- **THEN** une collecte est déclenchée avec le chemin `/guide#installation`

### Requirement: Description de la page par les métadonnées de route

Le titre de la page MUST provenir de `route.meta.title` et, s’il est absent, de `document.title`. Les autres données de page (gabarit, groupe, segment…) MUST provenir de `route.meta.analytics`, de type `DsfrAnalyticsPageMeta`. Ces métadonnées sont des valeurs statiques.

#### Scenario: Route décrite

- **GIVEN** la route `/demarches` a `meta.title` égal à `Démarches` et `meta.analytics` égal à `{ template: 'liste', group: 'demarches' }`
- **WHEN** une collecte est déclenchée pour cette route
- **THEN** la page transmise a pour titre `Démarches`, pour gabarit `liste` et pour groupe `demarches`

#### Scenario: Route sans titre

- **GIVEN** une route sans `meta.title`
- **WHEN** une collecte est déclenchée pour cette route
- **THEN** la page transmise a pour titre la valeur de `document.title` à cet instant

### Requirement: Personnalisation de la page

L’option facultative `getPage` MUST recevoir la route de destination et la page construite à partir des métadonnées. La page qu’elle renvoie MUST être celle transmise au module `analytics`, y compris pour le chemin.

#### Scenario: Titre dynamique

- **GIVEN** `getPage` renvoie la page reçue avec le titre `Démarche 34` lorsque la route a pour paramètre `id` la valeur `34`
- **WHEN** le visiteur navigue vers `/demarches/34`
- **THEN** la page transmise a pour titre `Démarche 34`, et ses autres données proviennent de `meta.analytics`

### Requirement: Typage des métadonnées de route

Le sous-chemin `@gouvminint/vue-dsfr/analytics` MUST étendre le type `RouteMeta` de vue-router avec `title?: string` et `analytics?: DsfrAnalyticsPageMeta`.

#### Scenario: Autocomplétion dans la définition des routes

- **GIVEN** une application TypeScript qui importe `@gouvminint/vue-dsfr/analytics`
- **WHEN** elle déclare une route avec `meta: { title: 'Accueil', analytics: { template: 'accueil' } }`
- **THEN** la vérification de types réussit, et une valeur de type incorrect pour `analytics` est signalée

### Requirement: Accès à l’API de mesure

Le composable `useDsfrAnalytics` MUST donner accès, une fois le module `analytics` prêt, aux données de page, d’utilisateur, de recherche et de tunnel, au consentement (activation et désactivation de la mesure) et au déclenchement manuel d’une collecte. Appelé alors que le plugin n’est pas installé, il MUST lever une erreur explicite en français.

#### Scenario: Appel avant que le module soit prêt

- **GIVEN** le module `analytics` est encore en cours de chargement
- **WHEN** l’application renseigne une recherche via `useDsfrAnalytics`
- **THEN** l’opération est appliquée dès que le module est prêt, sans erreur

#### Scenario: Plugin non installé

- **WHEN** un composant appelle `useDsfrAnalytics` dans une application qui n’a pas installé le plugin
- **THEN** une erreur est levée, dont le message en français indique d’installer `createDsfrAnalytics`

### Requirement: Messages du DSFR masqués en production

Lorsque le plugin charge lui-même le `core` du DSFR et que `site.environment` vaut `production`, il MUST activer l’option `production` du DSFR, qui masque ses messages de console (dont l’avertissement sur les éléments suivis sans attribut `id`). Une valeur `production` déjà définie dans `window.dsfr` par l’application MUST être conservée.

#### Scenario: Site en production

- **GIVEN** le plugin est installé avec `site.environment` égal à `production`, sans `production` dans `window.dsfr`
- **WHEN** le `core` du DSFR est chargé
- **THEN** la configuration lue par le `core` contient `production: true`

#### Scenario: Site hors production

- **GIVEN** le plugin est installé sans `site.environment`, ou avec une autre valeur que `production`
- **WHEN** le `core` du DSFR est chargé
- **THEN** la configuration lue par le `core` ne contient pas `production: true`, et les messages du DSFR restent visibles

#### Scenario: Choix explicite de l’application

- **GIVEN** `window.dsfr` contient `production: false` et `site.environment` vaut `production`
- **WHEN** le `core` du DSFR est chargé
- **THEN** la configuration lue par le `core` contient `production: false`

### Requirement: Suivi des clics sur les éléments génériques

Lorsque l’option `isActionEnabled` est activée, les clics sur les éléments DSFR génériques rendus par VueDsfr et suivis par le module `analytics` (boutons, liens, cartes, tuiles, tags…) MUST être transmis à la mesure d’audience. Lorsque l’option est absente ou désactivée, comme dans le DSFR, le plugin MUST NOT transmettre de clic.

#### Scenario: Clic sur une carte avec les actions activées

- **GIVEN** le plugin est actif avec `isActionEnabled` activé
- **WHEN** le visiteur clique sur un `DsfrCard`
- **THEN** une action de clic est transmise à la mesure d’audience

#### Scenario: Clic sur une carte sans option

- **GIVEN** le plugin est actif sans l’option `isActionEnabled`
- **WHEN** le visiteur clique sur un `DsfrCard`
- **THEN** aucune action n’est transmise, et les pages vues continuent d’être transmises

### Requirement: Comportement des composants inchangé

L’activation du plugin MUST NOT modifier le comportement ni les attributs d’accessibilité des composants VueDsfr, notamment ceux qui utilisent `.fr-collapse` (accordéon, navigation, menu latéral).

#### Scenario: Accordéon avec le plugin actif

- **GIVEN** le plugin est actif
- **WHEN** le visiteur ouvre puis ferme un `DsfrAccordion`
- **THEN** son ouverture, sa fermeture, son animation et son attribut `aria-expanded` sont identiques à ceux observés sans le plugin
