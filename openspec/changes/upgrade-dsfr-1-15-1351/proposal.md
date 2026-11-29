# Proposal

Issue : [#1351](https://github.com/dnum-mi/vue-dsfr/issues/1351)

## Why

Le DSFR 1.15 ajoute un script `preinstall` qui exige l’acceptation de ses CGU : l’installation de `@gouvfr/dsfr`, donc de VueDsfr, échoue sans elle. C’est un changement incompatible pour toute application qui utilise VueDsfr, d’où la version majeure 10.x. La montée de version est aussi l’occasion d’aligner plusieurs composants sur le markup du DSFR 1.15.

Ce change documente a posteriori le travail de la branche `build/upgrade-dsfr-1.15-1351`, commencé avant l’adoption d’OpenSpec. Il ne crée pas de change séparé pour chacune des fonctionnalités embarquées : elles sont décrites ici comme exigences des capacités concernées.

## What Changes

- **BREAKING** : `@gouvfr/dsfr` passe de `~1.14.4` à `1.15.2`, épinglé à une version exacte. L’installation de VueDsfr demande désormais l’acceptation des CGU du DSFR par l’utilisateur (fichier `.dsfr.yml`) et, avec pnpm ≥ 10, l’autorisation du script de `@gouvfr/dsfr`.
- **BREAKING** : `DsfrBadge` utilise par défaut le type `standard` (défaut du DSFR 1.15) au lieu de `info`.
- Documentation de l’installation (guide « Pour commencer ») et de la migration vers 10.x (guide des migrations) : CGU, pnpm ≥ 10, CI/CD.
- Les workflows GitHub Actions et le build Netlify définissent `DSFR_ACCEPT_LICENSE=1` pour installer les dépendances sans interaction.
- À faire : le guide contributeur indique comment accepter les CGU du DSFR avant `pnpm install` dans le dépôt.
- `DsfrBadge` : nouvelle prop `tagName` (`p` par défaut, ou `span`).
- Nouveau composant `DsfrBadgeGroup`, qui rend le markup DSFR `ul.fr-badges-group > li > span.fr-badge`.
- `DsfrStepper` : nouvelle prop `titleTag` pour choisir la balise du titre (`h2` par défaut).
- `DsfrCheckbox` et `DsfrCheckboxSet` : état indéterminé (prop `indeterminate`, aussi transmise par les options), dont le style est fourni par le DSFR 1.15.
- Hors spécification : corrections sans changement de comportement attendu (images de démo, bouton de recherche de `DsfrSearchBar` déclaré `type="submit"`, classes utilitaires obsolètes dans Storybook, typographie de la documentation).

## Capabilities

### New Capabilities

- `dsfr-dependency` : version de `@gouvfr/dsfr` distribuée avec VueDsfr et documentation, pour les utilisateurs, de l’acceptation des CGU du DSFR.
- `components/badge` : rendu de `DsfrBadge` et de `DsfrBadgeGroup`.
- `components/stepper` : rendu de `DsfrStepper`.
- `components/checkbox` : état indéterminé de `DsfrCheckbox` et de `DsfrCheckboxSet`.

### Modified Capabilities

- `development-environment` : la CI et le build de la documentation acceptent les CGU du DSFR de façon non interactive ; le guide contributeur documente leur acceptation en local.

## Impact

- Dépendances : `package.json` (`@gouvfr/dsfr` en `1.15.2`) et `pnpm-lock.yaml`.
- CI : `run-tests.yml`, `publish-release.yml`, `publish-release-next.yml`, `publish-release-beta.yml` ; `netlify.toml`.
- Composants : `DsfrBadge`, `DsfrBadgeGroup` (nouveau, exporté par `src/components/index.ts`), `DsfrStepper`, `DsfrCheckbox`, `DsfrCheckboxSet`.
- Documentation : `docs/guide/pour-commencer.md`, `docs/guide/migrations.md` (section 10.x), `docs/guide/guide-contributeur.md`, pages des composants concernés.
- Utilisateurs : version majeure (10.0.0), publiée d’abord sur le canal `next` via la PR #1420.
