---
title: Mesure d’audience
---

# Mesurer l’audience avec le module analytics du DSFR

VueDsfr n’embarque pas le JavaScript du DSFR : chaque composant réimplémente son comportement en Vue. La mesure d’audience du DSFR (solution Eulerian) est donc proposée à part, sous la forme d’un plugin **facultatif** : `@gouvminint/vue-dsfr/analytics`.

Ce plugin :

- charge à la demande, et seulement dans le navigateur, le `core` et le module `analytics` du DSFR (environ 127 Ko de JavaScript minifié, puis le script Eulerian), uniquement dans les applications qui l’installent ;
- envoie une page vue au chargement, puis à chaque navigation de Vue Router, ce qu’une SPA ne fait pas d’elle-même ;
- permet de décrire chaque page dans la définition des routes ;
- donne accès à l’API de mesure (recherche, tunnel, utilisateur, consentement…) avec le composable `useDsfrAnalytics`.

Les applications qui n’importent pas `@gouvminint/vue-dsfr/analytics` ne chargent aucun JavaScript du DSFR.

## Prérequis

- Un compte Eulerian et un **domaine de collecte**. Il est indiqué dans l’interface Eulerian lors de l’installation du tag, sous la forme `xxxx.eulerian.io` ou d’un sous-domaine de votre site. C’est la seule information du tag dont le plugin a besoin : il n’est pas nécessaire de copier l’extrait de code fourni par Eulerian, le module du DSFR contient déjà ce code.
- Vue Router, déjà requis par VueDsfr.

## Installation

```ts
// main.ts
import { createDsfrAnalytics } from '@gouvminint/vue-dsfr/analytics'
import { createApp } from 'vue'

import App from './App.vue'
import router from './router'

createApp(App)
  .use(router)
  .use(createDsfrAnalytics({
    router,
    domain: 'xxxx.eulerian.io',
    site: {
      environment: 'production',
      entity: 'Ministère de l’Intérieur',
    },
  }))
  .mount('#app')
```

Le chargement est asynchrone : le premier affichage de l’application n’attend pas le JavaScript du DSFR.

::: tip Plusieurs environnements
Pour ne mesurer que la production, ne fournissez le domaine que dans cet environnement, par exemple avec une variable d’environnement, et n’installez pas le plugin sans elle.

```ts
const domain = import.meta.env.VITE_DSFR_ANALYTICS_DOMAIN
if (domain) {
  app.use(createDsfrAnalytics({ router, domain }))
}
```
:::

::: warning `window.dsfr`
Le plugin complète la configuration `window.dsfr` existante, au moment de son installation. Si votre application définit `window.dsfr` (par exemple pour activer `verbose`), faites-le **avant** `app.use(createDsfrAnalytics(…))`, sans remplacer l’objet ensuite.
:::

### Options

| Option | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `router` | `Router` | obligatoire | Routeur de l’application |
| `domain` | `string` | obligatoire | Domaine de collecte Eulerian |
| `site` | `DsfrAnalyticsSite` | | Informations sur le site (environnement, entité, langue, région…) |
| `user` | `DsfrAnalyticsUser` | | Informations initiales sur l’utilisateur |
| `isActionEnabled` | `boolean \| 'reduce'` | `false` | Suivi des clics, voir [Suivi des clics](#suivi-des-clics) |
| `pagePath` | `'path' \| 'fullPath'` | `'path'` | Chemin transmis pour chaque page, voir [Chemin de la page](#chemin-de-la-page) |
| `getPage` | `(to, page) => page` | | Personnalisation de la page avant chaque collecte |

## Décrire les pages

Le titre d’une page vient de `meta.title`, et ses autres données de `meta.analytics` :

```ts
const routes = [
  {
    path: '/',
    component: AccueilPage,
    meta: { title: 'Accueil', analytics: { template: 'accueil' } },
  },
  {
    path: '/demarches',
    component: DemarchesPage,
    meta: { title: 'Démarches', analytics: { template: 'liste', group: 'demarches' } },
  },
]
```

Ces métadonnées sont typées : importer `@gouvminint/vue-dsfr/analytics` complète le type `RouteMeta` de Vue Router avec `title?: string` et `analytics?: DsfrAnalyticsPageMeta` (`name`, `template`, `subtemplate`, `segment`, `group`, `theme`, `subtheme`, `related`, `author`, `id`).

Sans `meta.title`, le plugin utilise `document.title`. Au moment de la navigation, ce titre peut encore être celui de la page précédente : préférez `meta.title`.

Le DSFR normalise ces valeurs (en minuscules, par exemple) et en complète certaines par défaut : sans gabarit ni groupe, une page est classée dans `autres`.

### Pages dynamiques

Les métadonnées de route sont statiques. Pour une valeur qui dépend de la route (paramètre, libellé métier), utilisez `getPage`. Il reçoit la route de destination et la page déjà construite, et renvoie la page à transmettre :

```ts
app.use(createDsfrAnalytics({
  router,
  domain: 'xxxx.eulerian.io',
  getPage: (to, page) => to.name === 'demarche'
    ? { ...page, title: `Démarche ${to.params.id}` }
    : page,
}))
```

### Chemin de la page

Une page vue est envoyée au chargement, puis après chaque navigation réussie **dont le chemin change**. Les navigations annulées ou bloquées par un garde ne sont pas comptées.

| Navigation | `pagePath: 'path'` (défaut) | `pagePath: 'fullPath'` |
| --- | --- | --- |
| `/accueil` vers `/demarches` | page vue | page vue |
| `/demarches/12` vers `/demarches/34` | page vue | page vue |
| `/recherche?q=a` vers `/recherche?q=b` | rien | page vue |
| `/guide` vers `/guide#installation` | rien | page vue |

Avec la valeur par défaut, une recherche ou un filtre qui ne modifie que la requête n’est pas compté comme une nouvelle page : mesurez-le plutôt comme une recherche, avec `useDsfrAnalytics`.

## Suivi des clics

Comme dans le DSFR, le suivi des clics est **désactivé par défaut** : seules les pages vues sont envoyées. Avec `isActionEnabled: true`, le module du DSFR suit les clics sur les éléments génériques rendus par VueDsfr (boutons, liens, cartes, tuiles, tags…). Avec `isActionEnabled: 'reduce'`, il ne suit que les éléments qui portent l’attribut `data-fr-analytics-action`.

- Un clic sur un lien interne (une carte qui mène à une autre page, par exemple) n’est pas envoyé immédiatement : le DSFR le rattache à la page vue suivante.

### Identifier les éléments suivis

Le DSFR ajoute l’`id` d’un élément suivi au nom de l’action envoyée à Eulerian, et les rapports regroupent les clics par nom d’action :

```text
sans id : (click)_envoyer_la_demande
avec id : (click)_envoyer_la_demande_[btn-envoyer-demande]
```

Sans `id`, le DSFR nomme l’action d’après le libellé et le contexte de l’élément (titres, pied de page…). Ce nom est stable, mais deux éléments au même libellé dans un même contexte sont confondus. Posez un `id` sur les éléments dont vous voulez analyser les clics. Cet `id` doit être :

- **unique dans la page**, comme tout `id` HTML. Un `id` en double rend le HTML invalide et casse les références d’accessibilité (`aria-controls`, `label for`…) ;
- **stable** : le même élément doit garder le même `id` d’une version à l’autre de l’application, et quel que soit le parcours du visiteur. Sinon, ses statistiques sont éclatées entre plusieurs noms d’action ;
- **parlant**, puisqu’il apparaît dans les rapports.

::: warning N’utilisez pas `useId()` ni `useRandomId()` pour ces `id`
Les `id` générés par `useId()` (`v-16`, `v-50`…) dépendent de l’ordre de création des composants : dans une SPA, le même bouton change d’`id` selon les pages visitées avant lui, et à chaque évolution de l’arbre de composants. Ceux de `useRandomId()` changent à chaque affichage. Dans les deux cas, chaque clic produirait un nom d’action différent. C’est pour cette raison que VueDsfr ne génère pas d’`id` automatique sur les éléments suivis.
:::

Les composants suivis (`DsfrButton`, `DsfrCard`, `DsfrTile`, `DsfrTag`…) transmettent l’attribut `id` à leur élément principal :

```vue
<DsfrButton id="btn-envoyer-demande" label="Envoyer la demande" />
```

Dans une liste, construisez l’`id` à partir d’un identifiant métier stable, jamais à partir de l’index :

```vue
<DsfrCard
  v-for="demarche in demarches"
  :id="`carte-demarche-${demarche.code}`"
  :key="demarche.code"
  :title="demarche.titre"
  :link="demarche.lien"
/>
```

Tant qu’un élément suivi n’a pas d’`id`, le DSFR affiche dans la console l’avertissement `Analytics API requires an id to be set on tracked element`. Le clic est tout de même envoyé. Quand `site.environment` vaut `production`, le plugin active l’option `production` du DSFR, qui masque ses messages de console : l’avertissement n’est donc visible qu’en développement, où il aide à repérer les éléments à identifier. Pour garder les messages en production, définissez `window.dsfr = { production: false }` avant d’installer le plugin.

## API de mesure

```ts
import { useDsfrAnalytics } from '@gouvminint/vue-dsfr/analytics'

const analytics = useDsfrAnalytics()

async function search (terms: string) {
  const results = await fetchResults(terms)
  analytics.setSearch({ terms, results: results.length })
  analytics.collect()
}
```

| Méthode | Rôle |
| --- | --- |
| `ready` | Promesse résolue à `true` quand la mesure est prête, à `false` si elle est indisponible |
| `setPage(page)` | Complète les données de la page courante, sans les envoyer |
| `setUser(user)` | Complète les informations sur l’utilisateur, sans les envoyer |
| `connectUser(uid, email, isNew?)` | Déclare l’utilisateur connecté (l’adresse électronique doit être chiffrée) |
| `setSearch(search)` | Renseigne une recherche, sans l’envoyer |
| `setFunnel(funnel)` | Renseigne l’étape d’un tunnel (démarche en plusieurs étapes), sans l’envoyer |
| `enable()` / `disable()` | Active ou désactive la mesure, selon le choix du visiteur |
| `collect()` | Envoie la page courante avec les données renseignées |

Toutes les méthodes attendent que le module soit prêt. Si la mesure est indisponible (script Eulerian bloqué par une extension, domaine incorrect, refus du visiteur), elles ne font rien et ne lèvent pas d’erreur.

### Envoyer une recherche ou l’étape d’un tunnel

Les méthodes `set…` et `connectUser` préparent les données, mais n’envoient rien. Les données partent avec la collecte suivante : celle que déclenche `collect()`, ou à défaut la prochaine page vue.

Appelez donc `collect()` quand l’événement a lieu sans changement de page :

```ts
analytics.setFunnel({ name: 'demande', step: 'identite', current: 1, total: 3 })
analytics.collect()
```

- **La recherche et le tunnel sont envoyés une seule fois**, puis vidés : il n’est pas nécessaire de les effacer en quittant la page. Les informations sur l’utilisateur sont conservées et jointes à toutes les collectes suivantes.
- **À l’arrivée sur une page**, la page vue part quelques images après la navigation. Si vous appelez `collect()` avant cet envoi (dans `onMounted`, par exemple), vos données rejoignent la page vue : la page n’est comptée qu’une fois.
- **Après cet envoi**, `collect()` envoie une nouvelle page vue pour le même chemin. Appelez-la une fois par événement à mesurer (une recherche validée, une étape franchie), et non à chaque frappe au clavier.
- **La promesse renvoyée par `collect()`** est résolue après la transmission des données à Eulerian. Dans un onglet masqué, l’envoi attend que l’onglet soit affiché : ne bloquez pas une action du visiteur sur cette promesse.

`useDsfrAnalytics` lève une erreur si le plugin n’est pas installé. Côté serveur, le plugin ne charge rien et fournit une API inactive.

## Consentement et vie privée

Le plugin ne fait que transmettre la configuration au module du DSFR : le choix entre exemption de consentement et recueil du consentement, ainsi que le bandeau éventuel, restent de la responsabilité de l’application. Consultez la documentation du DSFR et les règles de votre compte Eulerian.

`enable()` et `disable()` s’appuient sur le mécanisme du DSFR, qui mémorise le choix dans le navigateur :

- après `disable()`, plus rien n’est envoyé, ni page vue ni clic, sans attendre le rechargement. Les collectes encore en attente sont abandonnées ;
- `enable()`, appelé avant tout rechargement, rétablit les envois à partir de la page vue suivante. Ce qui a été demandé avant la réactivation n’est jamais envoyé, même si l’onglet était masqué. Appelez `collect()` pour envoyer aussi la page courante ;
- si l’application a été chargée après un refus, le script Eulerian n’a pas été chargé : la réactivation prend effet au chargement suivant.

Utilisez ces méthodes plutôt que `window.dsfr.analytics.opt`, qui n’interrompt pas les envois en cours de visite et ne les rétablit pas après `disable()`. En mode `verbose`, le DSFR continue d’afficher ses messages `analytics` dans la console après un refus, alors que rien n’est transmis à Eulerian.

## Vérifier que la mesure fonctionne

1. Affichez les envois dans la console : `analytics collector` pour une page vue, `analytics action` pour un clic. En développement, définissez `window.dsfr = { verbose: true }` avant d’installer le plugin. En production, l’option `production` masque ces messages : ajoutez `?verbose=true` à l’adresse de la page, que le DSFR lit à son chargement et qui passe avant `production`, ou définissez `window.dsfr = { verbose: true, production: false }`.
2. Dans l’onglet Réseau du navigateur, vérifiez que le script Eulerian est chargé depuis votre domaine de collecte. Un script d’environ 2 Ko, composé de fonctions vides, signifie que votre compte Eulerian n’est pas encore actif pour la collecte.
3. Retrouvez enfin vos pages vues et vos clics dans l’interface Eulerian.

::: tip Aucun envoi dans la console ?
Le DSFR affiche beaucoup de messages en mode `verbose` : filtrez la console sur `analytics`. Si rien n’apparaît, ni au chargement ni au clic, le module analytics n’est sans doute jamais devenu prêt. Dans ce cas, le plugin reste volontairement silencieux. Collez cette ligne dans la console pour en trouver la cause :

```js
({ ready: dsfr.analytics?.isReady, eulerian: performance.getEntriesByType('resource').filter(r => r.name.includes('eulerian')).map(r => r.name), optOut: localStorage.getItem('_EA_') })
```

| Résultat | Cause | Solution |
| --- | --- | --- |
| `ready: false`, `eulerian: []` | le script Eulerian est bloqué par une extension (uBlock Origin, AdGuard…) ou par le navigateur (Brave, protection renforcée de Firefox) | désactiver le blocage pour le site, puis recharger |
| `ready: false`, `optOut: '1'` | la mesure a été refusée dans ce navigateur (`disable()`) | `localStorage.removeItem('_EA_')`, puis recharger |
| `ready: true` | la mesure fonctionne | vérifier que le niveau « Infos » de la console est affiché |

Les bloqueurs concernent aussi une partie de vos visiteurs : leurs visites ne sont pas mesurées, sans erreur pour eux.
:::

## Limites

- Les ouvertures et fermetures de composants (accordéons, modales, onglets, navigation, menu latéral) ne sont pas encore mesurées.
- Le `core` du DSFR gère normalement lui-même les éléments `.fr-collapse`. Pour éviter qu’il réécrive les accordéons, la navigation et le menu latéral de VueDsfr, le plugin désactive cette prise en charge avant de le démarrer.
- Si votre application charge déjà le JavaScript du DSFR, le plugin ne le recharge pas et ne modifie pas son fonctionnement. Cette situation n’est pas recommandée avec VueDsfr.
