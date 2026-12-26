# Tasks

## 1. Spike : cohabitation du JS du DSFR avec VueDsfr

- [x] 1.1 Charger localement `core` et `analytics` du DSFR dans `demo-app` (code de spike non versionné), démarrer le moteur, puis comparer avec et sans DsfrAccordion, DsfrNavigation et DsfrSideMenu (ouverture, fermeture, animation, `aria-expanded`). Vérification : résultat consigné dans D7 de `design.md`, avec l’option retenue (1, 2 ou 3).
- [ ] 1.2 Déterminer comment et quand démarrer le moteur (`dsfr.start()` en mode `vue`) sans gêner le premier rendu. Avec `verbose` et `isActionEnabled` activés, dérouler les points 1 à 5 de la liste de vérification de D10. Vérification : modalité consignée dans D2 de `design.md`.
- [x] 1.3 Si l’option 3 de D7 s’applique, arrêter l’implémentation et revoir `design.md` avec le mainteneur. Vérification : décision notée dans `design.md` avant de passer au groupe 2.

## 2. Entrée de build `analytics`

- [x] 2.1 Ajouter l’entrée `src/analytics/index.ts` à `vite.config.ts`, déclarer `@gouvfr/dsfr/dist/…` comme externe, et ajouter le sous-chemin `./analytics` (code et types) au champ `exports` de `package.json`. Vérification : `pnpm build` produit l’entrée `analytics` et `pnpm check-exports` réussit.
- [x] 2.2 Vérifier que l’entrée principale ne contient pas le JS du DSFR. Vérification : aucune occurrence de `@gouvfr/dsfr/dist/core` ni de `analytics.module` dans `dist/vue-dsfr.js`, contrôle ajouté à `ci/check-exports.mjs` ou à un test de build.

## 3. Types publics et installation du plugin

- [x] 3.1 Écrire les types `DsfrAnalyticsOptions` et `DsfrAnalyticsPageMeta`, les types de l’API exposée, et l’extension de `RouteMeta` (`title?: string`, `analytics?: DsfrAnalyticsPageMeta`). Vérification : un fichier de test de types montre qu’une route correctement décrite passe la vérification et qu’une valeur `analytics` incorrecte échoue.
- [x] 3.2 Implémenter `createDsfrAnalytics` : garde SSR, fusion de la configuration dans `window.dsfr` avec `collection: 'manual'`, chargement asynchrone de `core` (sauf s’il est déjà présent) puis de `analytics`, démarrage selon le spike. Vérification : tests Vitest (imports dynamiques simulés) pour « Configuration existante conservée », « Core déjà présent », « Montage non bloqué », « Rendu côté serveur » et « Script Eulerian bloqué ».
- [x] 3.3 Appliquer la neutralisation du conflit `Collapse` retenue en 1.1, si nécessaire. Vérification : test de non-régression sur DsfrAccordion avec le plugin actif (« Accordéon avec le plugin actif »).
- [x] 3.4 Transmettre `isActionEnabled` au module sans changer son défaut. Vérification : tests Vitest montrant que l’option absente donne `false` et que `true` est bien transmis.
- [x] 3.5 Activer l’option `production` du DSFR quand `site.environment` vaut `production`, sans écraser une valeur déjà définie dans `window.dsfr`. Vérification : tests Vitest pour « Site en production », « Site hors production » et « Choix explicite de l’application ».

## 4. Pages vues liées au routeur

- [x] 4.1 Construire la page à partir de `meta.title` (repli sur `document.title`), de `meta.analytics` et de `getPage`. Vérification : tests Vitest pour « Route décrite », « Route sans titre » et « Titre dynamique ».
- [x] 4.2 Déclencher la collecte initiale après `router.isReady()` et la disponibilité du module, puis à chaque `afterEach` réussi dont le chemin retenu change, selon `pagePath`. Vérification : tests Vitest avec un vrai routeur en mémoire pour « Arrivée directe sur une page », « Changement de page », « Changement de paramètre de route », « Navigation bloquée par un garde » et les quatre scénarios de « Chemin de la page ».

## 5. Composable `useDsfrAnalytics`

- [x] 5.1 Ajouter la clé d’injection dans un `injection-key.ts` et implémenter `useDsfrAnalytics` (page, utilisateur, recherche, tunnel, consentement, collecte manuelle), en attendant que le module soit prêt. Vérification : tests Vitest pour « Appel avant que le module soit prêt » et « Plugin non installé » (message d’erreur en français), ainsi que pour les appels ignorés sans erreur quand la mesure est indisponible.
- [x] 5.2 Ajouter un JSDoc en français sur `createDsfrAnalytics`, `useDsfrAnalytics` et les types publics. Vérification : `pnpm lint` réussit et les JSDoc apparaissent dans les types générés.

## 6. Documentation

- [x] 6.1 Rédiger la page VitePress de la mesure d’audience : installation, options (`pagePath`, `getPage`…), description des pages via `route.meta`, API du composable, limites (palier 2 non couvert, titre de repli, application qui charge déjà le JS du DSFR, consentement à la charge de l’application, avertissement du DSFR pour les éléments suivis sans attribut `id`). L’ajouter à la barre latérale dans `.vitepress/config.ts`. Vérification : `pnpm docs:build` réussit et la page est accessible depuis la barre latérale.
- [x] 6.2 Documenter les `id` des éléments suivis (voir D11) : uniques dans la page, stables d’une version et d’un parcours à l’autre, posés explicitement sur les composants, sans `useId()` ni `useRandomId()`, avec des exemples (élément isolé, liste construite à partir d’un identifiant métier), et l’effet de l’option `production`. Vérification : `pnpm docs:build` réussit et la section est présente.

## 7. Application de démonstration

- [x] 7.1 Installer le plugin dans `demo-app` uniquement si `VITE_DSFR_ANALYTICS_DOMAIN` est définie, avec `isActionEnabled` activé et `verbose` piloté par `VITE_DSFR_ANALYTICS_VERBOSE`, décrire les routes avec `meta.title` et `meta.analytics`, et ajouter un cas dynamique via `getPage`. Vérification : `pnpm build:demo` réussit sans la variable (aucun appel vers Eulerian en local) et avec la variable définie dans un `.env.local`.
- [ ] 7.2 Écrire un test de bout en bout Playwright sur le build de `demo-app`, où `window.EA_push` est remplacé par un espion (aucun appel réseau vers Eulerian). Il couvre une collecte au chargement, une par changement de page, aucune pour un changement de requête seul, et un envoi `action` pour un clic sur un bouton, un lien et une carte. Vérification : le test passe en local et dans la CI.

## 8. Validation sur la branche `demo`

- [ ] 8.1 Avec le mainteneur : créer la branche distante `demo` depuis `develop`, activer son déploiement de branche sur Netlify, déclarer `VITE_DSFR_ANALYTICS_DOMAIN` pour la production et pour cette branche uniquement, et autoriser l’adresse du déploiement de branche dans le compte Eulerian si nécessaire. Vérification : la branche `demo` est publiée par Netlify et la variable n’est pas visible dans les « Deploy Previews ».
- [ ] 8.2 Ouvrir une PR de cette branche vers `demo`, la fusionner, puis dérouler toute la liste de vérification de D10 (points 1 à 6) sur le déploiement de la branche `demo`. Vérification : constats notés dans la PR vers `demo`, et D10 complété avec ce qu’on a appris du débogueur et des rapports Eulerian.
- [ ] 8.3 Ouvrir la PR de cette branche vers `develop` une fois la validation faite, sans fusionner `demo` dans `develop`. Vérification : PR ouverte vers `develop`, liée à #1483.

## Workflow follow-up

- Archiver le change en dernier commit de la PR vers `develop`, après la revue.
- Le suivi des ouvertures et fermetures de composants (palier 2) fera l’objet d’une nouvelle issue et d’un nouveau change.
