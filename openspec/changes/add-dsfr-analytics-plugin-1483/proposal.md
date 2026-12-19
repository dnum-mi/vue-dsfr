# Proposal

Issue : [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)

## Why

VueDsfr n’embarque pas le JS du DSFR, pour limiter le poids d’une bibliothèque qui fournit déjà plus de 2 Mo de CSS. Ses utilisateurs n’ont donc pas accès au module `analytics` du DSFR (mesure d’audience Eulerian), qui les intéresse. Dans une SPA, même en chargeant ce module à la main, une seule page vue est mesurée : celle du premier chargement.

## What Changes

- Nouveau point d’entrée facultatif `@gouvminint/vue-dsfr/analytics`, distinct de l’entrée principale.
- Plugin Vue `createDsfrAnalytics(options)` qui :
  - configure `window.dsfr.analytics` (domaine Eulerian, site, utilisateur…) ;
  - charge à la demande, et seulement dans le navigateur, les modules `core` et `analytics` du DSFR ;
  - envoie une page vue à chaque navigation de Vue Router.
- Description des pages par `route.meta.title` et `route.meta.analytics`, avec repli sur `document.title` et une fonction facultative `getPage(to, page)` pour les cas dynamiques.
- Composable `useDsfrAnalytics()` qui donne accès à l’API du module (page, utilisateur, recherche, tunnel, consentement, collecte manuelle).
- Extension du type `RouteMeta` de vue-router avec `title` et `analytics`.
- Suivi automatique des clics sur les éléments DSFR génériques (`.fr-btn`, `.fr-link`, `.fr-card`, `.fr-tile`…), fourni par le module DSFR lui-même.
- Hors périmètre (palier 2, change ultérieur) : le suivi des ouvertures et fermetures de composants (accordéons, modales, onglets, navigation, menu latéral).
- Aucun changement pour les applications qui n’utilisent pas le plugin : l’entrée principale n’inclut ni `core` ni `analytics`.

## Capabilities

### New Capabilities

- `audience-measurement` : intégration facultative de la mesure d’audience du DSFR dans une application VueDsfr (chargement à la demande, pages vues liées au routeur, description des pages, API d’accès, absence d’effet côté serveur et sur les applications non concernées).

### Modified Capabilities

Aucune.

## Impact

- **Build** : nouvelle entrée de bibliothèque dans `vite.config.ts` et nouveau sous-chemin `./analytics` dans le champ `exports` de `package.json`, avec ses types.
- **Dépendances** : aucune nouvelle. `@gouvfr/dsfr` est déjà une dépendance et `vue-router` une peerDependency.
- **Code** : nouveau répertoire pour le plugin et son composable. Aucun composant existant n’est modifié pour ce palier.
- **Composants VueDsfr** : à vérifier, le module `core` du DSFR prend en charge les éléments `.fr-collapse` (accordéon, navigation, menu latéral) au démarrage, ce qui peut entrer en conflit avec la gestion faite par Vue.
- **Documentation** : nouvelle page VitePress (installation, configuration, description des pages, limites).
- **Applications consommatrices** : chargement d’environ 127 Ko de JS minifié (`core` + `analytics`), puis du script Eulerian, uniquement si elles activent le plugin.
