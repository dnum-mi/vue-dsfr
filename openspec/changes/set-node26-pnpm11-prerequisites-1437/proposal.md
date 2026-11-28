# Proposal

Issue : [#1437](https://github.com/dnum-mi/vue-dsfr/issues/1437)

## Why

Les versions de Node.js et de pnpm ne sont pas les mêmes partout dans le dépôt : Node 24 dans la CI et dans `volta.node`, « Node 22 minimum » et pnpm 10.2.1 dans le guide contributeur, `node:16.13.1` dans un Dockerfile abandonné. Node.js 26 est la version LTS active depuis la 26.13.0 (octobre 2026), et pnpm 11 est déjà utilisé par le projet et par la CI. Il faut une seule version de référence pour les contributeurs, écrite et appliquée partout.

## What Changes

- **Node.js 26 devient la version de référence des contributeurs** : `volta.node` passe à `26.13.1`, les quatre workflows GitHub Actions passent à `node-version: 26`.
- **pnpm 11.21.0 devient le pré-requis documenté** : le guide contributeur s’aligne sur `packageManager` (`pnpm@11.21.0`), déjà utilisé par la CI.
- **Versions supportées pour les utilisateurs de la bibliothèque** : `engines.node` passe de `^24.15.0 || >=26.0.0` à `^24.22.1 || >=26.13.0`. Les applications qui utilisent VueDsfr peuvent rester sur Node 24, à condition d’être au moins en 24.22.1.
- **Guide contributeur** : pré-requis (Node 26, pnpm 11.21.0), installation Ubuntu (`setup_26.x`), section Volta, installation explicite de Corepack (plus fourni avec Node.js depuis la version 25), section « Résolution des problèmes courants ».
- **Suppression de `.docker/`** : le Dockerfile utilise `node:16.13.1`, copie des fichiers qui n’existent plus (`package-lock.json`, `rollup.config.js`, `vite.config.js`, `build-css.mjs`) et n’est référencé nulle part.

### Hors périmètre

- La version de Vite isolée dans `.storybook-build/`, qui n’impose aucune version de Node et reste liée au contournement Storybook documenté dans `.agents/instructions.md`.
- La mise à jour des dépendances du projet au-delà de ce qu’exige Node 26.

## Capabilities

### New Capabilities

- `development-environment` : les versions d’outils de référence pour développer VueDsfr (Node.js, pnpm), leur alignement entre la configuration du projet, la CI et la documentation, et les versions de Node.js supportées pour les utilisateurs de la bibliothèque.

### Modified Capabilities

Aucune.

## Impact

- **`package.json`** : `volta.node`, `engines.node`.
- **CI** : `.github/workflows/run-tests.yml`, `publish-release.yml`, `publish-release-next.yml`, `publish-release-beta.yml`.
- **Documentation** : `docs/guide/guide-contributeur.md`.
- **Suppression** : `.docker/Dockerfile`, `.docker/docker-compose.dev.yml`.
- **Utilisateurs de la bibliothèque** : `engines.node` exclut désormais Node 24 avant 24.22.1, Node 25 et Node 26 avant 26.13.0. Un gestionnaire de paquets en mode strict sur `engines` refusera l’installation dans ces environnements. Le changement n’est pas traité comme incompatible : il part dans une version mineure, et les notes de version le signalent explicitement (voir `design.md`).
- **Aucun impact** sur le code de la bibliothèque (`src/`) ni sur son API.
