# Design

## Context

Voir `proposal.md`, section « Why », pour la motivation.

État actuel utile à la conception :

- La bibliothèque est construite par Vite en mode `lib`, avec une seule entrée (`src/index.ts`) au format ES. `vue`, `vue-router` et `@iconify/vue` sont externalisés, mais pas `@gouvfr/dsfr`.
- `@gouvfr/dsfr` (`~1.14.4`) est une dépendance. Son `package.json` n’a pas de champ `exports`, ce qui autorise l’import de `dist/core/core.module.min.js` et de `dist/analytics/analytics.module.min.js`. Ces fichiers sont des scripts à effet de bord : ils n’exportent rien et remplissent `window.dsfr`.
- `src/init-dsfr.ts` affecte `window.dsfr = { verbose: false, mode: 'vue' }`. Dans la 1.14.4, le mode `vue` ne fait qu’une chose : il empêche le démarrage automatique du moteur. Le drapeau `preventManipulation` qu’il active n’est lu par aucun module.
- Le module `analytics` lit sa configuration dans `window.dsfr.analytics` au chargement. Il s’appuie sur `api.core` et `api.internals`, et protège chaque intégration propre à un composant par un test (`if (api.accordion)`, `if (api.modal)`…). Les intégrations génériques (`.fr-btn`, `.fr-link`, `.fr-card`, `.fr-tile`, `.fr-tag`…) passent par `api.internals.register(selecteur, Classe)`.
- Au démarrage, `core` enregistre lui-même `Collapse` sur `.fr-collapse`, ainsi que `InjectSvg`, `Ratio` et `AssessFile`. VueDsfr utilise `.fr-collapse` dans DsfrAccordion, la navigation et le menu latéral.

## Goals / Non-Goals

**Goals :**

- Aucun octet ajouté à `dist/vue-dsfr.js` pour les applications qui n’activent pas le plugin.
- Une seule copie du JS du DSFR chez le consommateur, à la version qu’il a installée.
- Une page vue exacte par navigation réussie, y compris la première.
- Une API publique typée, alors que le DSFR ne fournit pas de types.

**Non-Goals :**

- Réimplémenter le marqueur Eulerian ou le modèle de données du module `analytics`.
- Gérer le consentement à la place de l’application ou du module DSFR (bandeau, stockage du choix).
- Prendre en charge une autre solution de mesure (Matomo…).
- Suivre les ouvertures et fermetures de composants (palier 2).

## Decisions

### D1. Entrée séparée et `@gouvfr/dsfr` laissé au consommateur

Ajouter une seconde entrée de build (`src/analytics/index.ts`, publiée sous `./analytics`). Les imports `@gouvfr/dsfr/dist/…` sont déclarés externes dans la configuration Rollup.

- **Pourquoi** : le bundler de l’application résout ces fichiers depuis sa propre copie de `@gouvfr/dsfr`, en fait un chunk chargé à la demande et garde le JS aligné sur le CSS déjà utilisé.
- **Alternatives écartées** :
  - inclure le JS du DSFR dans un chunk de `dist/` : risque de doublon et de décalage de version avec le CSS ;
  - balise `<script>` vers un CDN : dépendance réseau tierce, CSP à adapter, version non maîtrisée.

### D2. Séquence d’initialisation

```text
install(app)
  |
  +-- pas de window ? --> retour (SSR)
  |
  +-- window.dsfr = { ...window.dsfr, analytics: { ...config, collection: 'manual' } }
  |
  +-- window.dsfr.core déjà présent ? --> on ne réimporte pas core
  |
  +-- await import(core) ; await import(analytics)
  |
  +-- démarrage du moteur (dsfr.start(), modalité fixée par le spike)
  |
  +-- await window.dsfr.analytics.readiness
  |
  +-- await router.isReady() --> collecte de la page courante
  |
  +-- router.afterEach(to, from, failure) --> collecte si pas d’échec
```

- La configuration est **fusionnée** dans `window.dsfr` et ne le remplace jamais, pour rester compatible avec `init-dsfr.ts`, quel que soit l’ordre d’import.
- Le chargement est **mutualisé** au niveau du module : des installations successives (application démontée puis recréée dans le même document) ou simultanées obtiennent le même module analytics. Si `window.dsfr.analytics` est déjà le module (application qui charge le JS du DSFR, ou installation précédente), il est réutilisé sans être remplacé par un objet de configuration : les imports dynamiques étant en cache, le DSFR ne serait pas réexécuté et la mesure resterait inactive. Le DSFR ne lit sa configuration qu’au chargement : celle de la première installation est conservée. Un chargement qui échoue n’est pas mémorisé, pour qu’une installation suivante puisse réessayer. Ce point a été relevé par la revue automatique de la PR.
- L’installation ne bloque pas le montage de l’application : le chargement est asynchrone. Les appels faits avant la fin du chargement attendent la promesse de disponibilité.

**Modalité de démarrage, validée par le spike (tâche 1.2) :**

1. Fusionner la configuration dans `window.dsfr`, avec `mode: 'vue'`, **avant** d’importer `core`. Le `core` lit `window.dsfr` une seule fois, à son chargement, et c’est cette copie (`dsfr.internals.configuration.analytics`) que lit le module `analytics`.
2. Importer `core`, puis `analytics`. En mode `vue`, le moteur ne démarre pas tout seul.
3. Retirer l’enregistrement de `Collapse` (voir D7), puis appeler `dsfr.start()`. Comme les imports sont asynchrones, le démarrage a lieu après le montage de l’application, et l’observateur de mutations du `core` prend en charge les éléments rendus plus tard. Le premier rendu n’attend donc pas le JS du DSFR.
4. Attendre `dsfr.analytics.readiness`. La promesse est résolue au chargement du script Eulerian. Elle est **rejetée** si ce script ne se charge pas (domaine incorrect, bloqueur de publicité, refus de la mesure via `_EA_disabled`). Le plugin traite ce rejet sans lever d’erreur : la mesure reste simplement inactive, et les appels faits via `useDsfrAnalytics` sont ignorés.

Constats du spike, faits avec un faux script Eulerian servi par Playwright et un espion sur `window.EA_push` :

- Le module est prêt quelques millisecondes après le chargement du script, sans erreur.
- En simulant le plugin par un `router.afterEach` qui renseigne `page.path` et `page.title` avant `collect()` : une collecte au chargement, une par changement de page, aucune pour un changement de requête seul.
- Avec `isActionEnabled`, un clic sur un bouton `.fr-btn` ou sur un lien externe envoie une `action`. Un clic sur un lien interne (carte, `RouterLink`) n’envoie pas d’`action` immédiate : le DSFR rattache cette action à la collecte de la page d’arrivée. Il est donc indispensable que la collecte suive la navigation, ce que garantit `afterEach`.
- Le module crée ses instances de suivi (`ButtonActionee`, `LinkActionee`, `CardActionee`, `TileActionee`, `TagActionee`, `FooterActionee`…) sur les éléments rendus par VueDsfr, sans aucun module de composant du DSFR.
- Le DSFR normalise les données de page (`page_title` en minuscules, par exemple) et ajoute ses propres valeurs par défaut (`page_template` et `pagegroup` à `autres`, `site_environment` à `dev`, `page_components`…). La documentation devra indiquer quelles valeurs renseigner via `meta.analytics` et les options du site.
- `Ratio` crée une instance sur `.fr-responsive-img` mais n’écrit aucun style dans un navigateur qui gère `aspect-ratio`. Il est conservé.

### D3. Collecte en mode `manual`, pilotée par le routeur

Le plugin impose `collection: 'manual'` et appelle `collect()` après chaque navigation réussie.

- **Pourquoi** : les modes `load`, `full` et `hash` du DSFR raisonnent en chargements de document ou en ancres. Ils comptent mal, ou en double, les navigations d’une SPA.
- Les navigations annulées ou redirigées (`failure` non nul) ne déclenchent aucune collecte.

### D4. Description de la page

Ordre de priorité, du plus faible au plus fort :

```text
document.title  <  route.meta.title + route.meta.analytics  <  getPage(to, page)
```

- `meta` reste **statique**. Tous les cas dynamiques (paramètres de route, libellés métier) passent par la fonction facultative `getPage(to, page)` des options, qui reçoit la page déjà construite et renvoie la page finale.
- `path` vient par défaut de `to.path` (sans requête ni ancre). L’option `pagePath` du plugin (`'path'` par défaut, ou `'fullPath'`) permet d’inclure la requête et l’ancre. `getPage` peut toujours remplacer `path` dans les cas particuliers.
- Une navigation ne déclenche une collecte que si la valeur retenue pour `path` change. Avec la valeur par défaut, une navigation qui ne modifie que la requête ou l’ancre ne compte pas comme une nouvelle page. Avec `'fullPath'`, elle compte.
- **Alternative écartée** : accepter des fonctions dans `meta`. On aurait deux mécanismes pour le même besoin, et `RouteMeta.title` ne serait plus une simple `string`, ce qui entrerait en conflit avec les applications qui l’utilisent déjà.

### D5. Types

- Les types de l’API utilisée (page, site, utilisateur, recherche, tunnel, consentement, `collect`) sont écrits à la main dans l’entrée `analytics`. Ils se limitent à ce que le plugin expose, sans couvrir tout le module DSFR.
- L’extension de `RouteMeta` (`title?: string`, `analytics?: DsfrAnalyticsPageMeta`) vit dans les types de l’entrée `analytics`. Seules les applications qui importent ce sous-chemin la voient.

### D6. Composable `useDsfrAnalytics()`

Il renvoie l’instance fournie par le plugin (`provide`/`inject`, avec une clé dans `injection-key.ts`) : une promesse de disponibilité et des méthodes typées qui la prennent en compte. Hors du plugin, une erreur explicite est levée, en français.

### D7. Conflit avec `Collapse` du `core`

La décision est **suspendue au spike**, première tâche du change. Le spike charge `core` et `analytics` dans `demo-app` et vérifie DsfrAccordion, DsfrNavigation et DsfrSideMenu (ouverture, fermeture, animation, attributs ARIA). Selon le résultat :

1. aucun effet visible : on documente et on garde un test de non-régression ;
2. conflit : on neutralise l’enregistrement de `Collapse` avant le démarrage, si l’API interne le permet, ou on retarde ou restreint le démarrage du moteur ;
3. conflit impossible à neutraliser proprement : on revient à cette conception avant d’implémenter.

**Résultat du spike (tâche 1.1) : option 2 retenue.**

Le spike (script Playwright non versionné, sur `demo-app`, DSFR 1.14.4, fenêtre de 1 280 px) compare trois situations : sans JS du DSFR, avec `core` et `analytics`, et avec `core` et `analytics` après retrait de l’enregistrement de `Collapse`. Les parcours testés sont un accordéon seul, un groupe de trois accordéons (ouvrir le deuxième ferme le premier, sans clic sur celui-ci), les menus de la navigation principale et les sous-rubriques du menu latéral.

- Au démarrage, le `core` crée des instances `Collapse` et `CollapseButton` sur **tous** les `.fr-collapse` de la page (sélecteur de langue, navigation, méga-menu, fil d’Ariane, accordéons, transcription, menu latéral) et leur ajoute l’attribut `data-fr-js-collapse`.
- Avec ces instances, `aria-expanded`, la classe `fr-collapse--expanded` et la hauteur finale restent identiques à chaque étape, y compris dans les séquences de groupe pilotées par Vue. En revanche, la variable CSS `--collapse`, qui sert à l’animation, est réécrite par le `core` avec une valeur différente (écart de 4 px pour la navigation et le menu latéral). Deux moteurs écrivent donc dans le même DOM.
- Après retrait de l’enregistrement de `Collapse` avant `dsfr.start()`, le résultat est strictement identique à la situation sans JS du DSFR, aucune instance n’est créée sur ces pages et aucune erreur n’apparaît.

Mise en œuvre : avant `dsfr.start()`, le plugin parcourt `dsfr.internals.state.getModule('register').collection` et retire, avec `remove()`, les enregistrements dont `InstanceClass` est `dsfr.core.Collapse`.

Le `core` enregistre aussi `InjectSvg` (`[data-fr-inject-svg]`), `Ratio` (`.fr-ratio*`, `.fr-responsive-img*`, `.fr-responsive-vid*`), `AssessFile` et `AssessDetail` (`[data-fr-assess-file]`). Aucun n’a créé d’instance sur les pages testées. `Ratio` peut agir sur les images responsives de VueDsfr (cartes, contenus médias) : son effet est à vérifier en tâche 1.2, avant de décider s’il faut aussi le retirer. Vérifié en tâche 1.2 : aucun effet, il est conservé (voir D2).

### D8. Validation réelle sur l’application de démonstration

Un compte Eulerian de test existe pour l’application de démonstration publiée sur <https://demo.vue-ds.fr>. `demo-app` sert donc à la fois de terrain pour le spike et de site de validation de bout en bout : on vérifie la réception des pages vues et des clics dans l’interface Eulerian, et pas seulement les appels réseau.

- Le domaine Eulerian est fourni par une variable d’environnement de build (par exemple `VITE_DSFR_ANALYTICS_DOMAIN`) et n’est pas écrit en dur.
- Si la variable est absente, `demo-app` n’installe pas le plugin : le développement local et les forks n’envoient aucune donnée au compte de test.
- <https://demo.vue-ds.fr> est déployé par Netlify à chaque fusion dans `main`, et chaque PR dispose d’un aperçu Netlify (« Deploy Preview », `deploy-preview-<numéro>--demo-vue-dsfr.netlify.app`).
- La variable est déclarée dans Netlify pour la production **et** pour les « Deploy Previews ». La validation se fait donc directement sur l’aperçu de la PR, mis à jour à chaque push, avant la revue et la fusion dans `develop`. Pour voir les envois dans la console d’un aperçu construit en production, on ajoute `?verbose=true` à l’adresse.
- Contrepartie acceptée : les aperçus de toutes les PR du dépôt envoient des données au compte Eulerian de test. Le domaine de collecte n’est pas un secret, puisqu’il figure dans les pages publiées.
- Si le compte Eulerian filtre par domaine, les adresses des aperçus (`*.netlify.app`) doivent y être autorisées.
- **Alternative écartée** : une branche `demo` dédiée, avec son propre déploiement Netlify. Elle imposait deux PR par fonctionnalité et une branche à ne jamais fusionner dans `develop`, pour un résultat équivalent à l’aperçu.
- `demo-app` sert d’exemple de référence : routes décrites par `meta.title` et `meta.analytics`, et au moins un cas dynamique via `getPage`.

### D9. Suivi des clics : le défaut du DSFR est conservé

Dans le module `analytics`, l’option `isActionEnabled` vaut `false` quand elle n’est pas renseignée. Aucun clic n’est alors envoyé, seules les pages vues le sont. Le plugin transmet cette option telle quelle, sans changer ce défaut.

- **Pourquoi** : rester aligné sur le DSFR et ne pas envoyer plus de données que ce que l’application a choisi.
- `demo-app` active `isActionEnabled` pour démontrer et valider le suivi des clics.
- **Alternative écartée** : activer les clics par défaut dans le plugin. Ce serait un écart silencieux avec le DSFR, qui augmente le volume de données envoyé.

### D10. Outils et procédure de vérification

Tous les envois du module passent par `window.EA_push(type, données)` : `'collector'` pour une page vue, `'action'` et `'actionparam'` pour un clic. La vérification se fait sur quatre niveaux.

| Niveau | Ce qu’on vérifie | Compte Eulerian |
| --- | --- | --- |
| 1. Tests unitaires (Vitest) | Construction de la page, moment et nombre de collectes | non |
| 2. Test de bout en bout (Playwright, sur le build de `demo-app`) | `EA_push` remplacé par un espion : nombre et contenu des appels pendant un parcours réel | non |
| 3. Navigateur (console et onglet Réseau) | Appels journalisés et requêtes réellement envoyées au domaine de collecte | non |
| 4. Interface Eulerian | Données reçues et visibles dans les rapports | oui |

Aides au débogage :

- `window.dsfr.verbose = true` affiche chaque envoi dans la console (`analytics collector {…}`). `demo-app` l’active via une variable d’environnement facultative (par exemple `VITE_DSFR_ANALYTICS_VERBOSE`).
- `dsfr.analytics.isDebugging = true` active le débogueur du marqueur Eulerian (`window._oEa.debug(1)`). Il s’enregistre dans le `localStorage` (clé `etuix-dbg`), prend effet au rechargement suivant et journalise alors des lignes `Eulerian debug` (`q collector`, `q action` et l’URL de chaque requête envoyée).

Liste de vérification des niveaux 3 et 4, à suivre en tâches 1.2 et 8.2 :

1. Au chargement de `/` : un seul `analytics collector` dans la console, avec le bon chemin et le bon titre. Dans l’onglet Réseau, le script Eulerian est chargé, puis une requête part vers le domaine de collecte.
2. Navigation vers une autre page : un nouveau `collector` avec le nouveau chemin, et une nouvelle requête de collecte.
3. Changement de requête seul (par exemple `?q=a` puis `?q=b`) : aucun nouveau `collector`.
4. Clic sur un bouton, un lien et une carte : un envoi `action` pour chacun.
5. Avec `isDebugging` activé : noter ce que le débogueur Eulerian affiche et le comparer aux envois de la console.
6. Dans l’interface Eulerian : retrouver les pages vues et les clics du parcours, et noter le délai d’apparition des données ainsi que l’existence d’une vue en temps réel.

Constats de la tâche 1.2 avec le vrai domaine de collecte (`o753f24o.eulerian.io`), depuis `localhost` :

- Le script Eulerian se charge et le module devient prêt, mais le script servi est **inactif** : 2 353 octets de fonctions vides (`EA_collector`, `EA_button`… qui renvoient `1`), identiques avec un référent `localhost` ou `https://demo.vue-ds.fr`. Aucune requête de collecte ne part, et `window._oEa` (le débogueur) est absent. Le compte Eulerian, encore « en attente de validation » de l’installation du tag, n’est pas actif côté collecte. Les points 1 (requête de collecte) et 5 (débogueur) restent donc à vérifier quand Eulerian servira le vrai script. Un script de plusieurs dizaines de Ko au lieu de 2 Ko en sera le signe.
- La console affiche `Analytics API requires an id to be set on tracked element` pour chaque élément suivi sans attribut `id` (bouton de recherche de l’en-tête, lien d’évitement, barre de recherche, cartes, tuiles…). Les envois partent quand même (l’action de la carte est bien rattachée à la page suivante), mais l’`id` sert au DSFR à identifier l’élément dans les actions. La documentation doit le signaler, et l’ajout d’un `id` par défaut aux composants concernés est à envisager dans un change ultérieur.

Constats de la tâche 8.2 sur l’aperçu de la PR #1484 (<https://deploy-preview-1484--demo-vue-dsfr.netlify.app/?verbose=true>), le 26 décembre 2026 :

- Points 1 à 4 **conformes** dans le navigateur du mainteneur : une collecte au chargement avec les données de `meta`, une par changement de page, aucune pour un changement de requête seul, une `action` pour un bouton et pour un lien externe, l’action d’une carte rattachée à la page d’arrivée, et le titre dynamique produit par `getPage`.
- Avec uBlock Origin actif, **rien** n’est envoyé, ni au chargement ni au clic : le script Eulerian est bloqué, le module ne devient jamais prêt et le plugin reste silencieux, comme prévu. La documentation donne une commande de diagnostic pour ce cas.
- Le compte Eulerian sert toujours le script inactif de 2 353 octets : les points 5 (débogueur) et 6 (rapports Eulerian) restent à vérifier après son activation.

Constats des 27 et 28 décembre 2026, sur le même aperçu :

- **Correction** du constat « script inactif » : le script de 2 353 octets n’est servi qu’aux requêtes sans en-têtes `Referer` et `User-Agent` de navigateur, comme celles de `curl`. Le navigateur reçoit le vrai script (38 651 octets), `window._oEa` est présent et les requêtes de collecte partent vers `o753f24o.eulerian.io` (réponse HTTP 200). Le constat du 26 décembre venait de cette mesure faussée.
- Point 5 **conforme** : le débogueur journalise la collecte de la page d’accueil, l’action du clic sur « Cliquer pour voir une alerte », puis la collecte de la page « À propos », conformément aux envois de la console.
- Point 6 **considéré comme conforme** par le mainteneur : les requêtes de collecte sont acceptées par Eulerian, mais l’accès aux rapports de l’interface (Analytics > Tout mon trafic) n’a pas abouti pendant la prise en main du compte. Le délai d’apparition des données et l’existence d’une vue en temps réel restent à noter lors d’une prochaine utilisation.

### D11. Pas d’`id` automatique sur les éléments suivis

Le DSFR ajoute l’`id` d’un élément suivi au nom de l’action envoyée à Eulerian (`(click)_libelle_[id]`), et les rapports regroupent les actions par nom. Un `id` doit donc être **unique dans la page** et **stable** d’une version à l’autre de l’application comme d’un parcours à l’autre.

- **Décision** : VueDsfr ne génère pas d’`id` automatique sur les éléments suivis. Les composants concernés (`DsfrButton`, `DsfrCard`, `DsfrTile`, `DsfrTag`…) transmettent déjà l’attribut `id` à leur élément racine : l’application pose des `id` explicites là où elle veut analyser les clics. Sans `id`, le DSFR nomme l’action d’après le libellé et le contexte de l’élément, ce qui reste stable et lisible.
- Le plugin active l’option `production` du DSFR quand `site.environment` vaut `production` (sans écraser un choix explicite de l’application) : l’avertissement « Analytics API requires an id » reste visible en développement, où il aide à repérer les éléments à identifier, et disparaît en production.
- **Alternatives écartées** :
  - `id` générés avec `useId()` (ou `useRandomId()`) : ils dépendent de l’ordre de création des composants, donc du parcours dans la SPA et de l’arbre de composants. Le même élément produirait des noms d’action différents, et ses statistiques seraient éclatées ;
  - `id` dérivés du libellé : stables, mais deux éléments au même libellé auraient le même `id`, ce qui rend le HTML invalide et casse les références d’accessibilité (`aria-controls`, `label for`).

## Risks / Trade-offs

- [Conflit entre `Collapse` du `core` et les composants VueDsfr] → spike en première tâche, voir D7, et tests de non-régression sur les composants concernés.
- [Dépendance à l’API interne du DSFR (`api.internals`, `readiness`), qui peut changer] → `@gouvfr/dsfr` reste épinglé en `~1.14`, le périmètre utilisé est réduit et typé, et la vérification fait partie de chaque montée de version du DSFR.
- [Application qui charge déjà le JS du DSFR] → détection de `window.dsfr.core` et pas de double chargement. Cette situation est documentée comme non recommandée.
- [Poids : environ 127 Ko de JS minifié, plus le script Eulerian] → payé seulement par les applications qui activent le plugin, dans un chunk asynchrone.
- [Confidentialité et consentement] → le plugin ne fait que transmettre la configuration : le choix de l’exemption ou du consentement reste à l’application. La documentation renvoie aux règles du DSFR et d’Eulerian.
- [Titre de repli périmé : `document.title` peut encore être celui de la page précédente au moment de `afterEach`] → documenté, `meta.title` est recommandé.

## Migration Plan

Changement additif, sans migration. Pour revenir en arrière, il suffit de retirer `app.use(createDsfrAnalytics(…))` côté application. Côté bibliothèque, retirer l’entrée `./analytics` serait une rupture à annoncer.
