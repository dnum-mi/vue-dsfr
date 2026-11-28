# development-environment Specification

## Purpose

Définit les versions d’outils de référence pour développer VueDsfr (Node.js, pnpm), leur alignement entre la configuration du projet, la CI et la documentation, ainsi que les versions de Node.js supportées pour les applications qui utilisent la bibliothèque.

## Requirements

### Requirement: Node.js 26 comme version de référence des contributeurs
Le dépôt SHALL désigner Node.js 26 comme version de développement de référence. La version épinglée pour Volta (`volta.node`) MUST être une version 26 précise, et chaque workflow GitHub Actions qui installe Node.js MUST utiliser la version majeure 26.

#### Scenario: Contributeur équipé de Volta
- **GIVEN** un contributeur qui utilise Volta
- **WHEN** il lance `node --version` dans le dépôt
- **THEN** la version affichée est la version 26 épinglée dans `package.json`

#### Scenario: Workflow de CI
- **WHEN** un workflow GitHub Actions du dépôt installe Node.js
- **THEN** il demande la version majeure 26

### Requirement: pnpm 11 comme gestionnaire de paquets de référence
Le dépôt SHALL utiliser la version de pnpm déclarée dans `packageManager` (pnpm 11). La CI et la documentation MUST indiquer cette même version.

#### Scenario: Installation de pnpm par Corepack
- **WHEN** un contributeur suit le guide pour installer pnpm avec Corepack
- **THEN** la commande documentée installe la version déclarée dans `packageManager`

#### Scenario: Installation neuve de Node.js 26
- **GIVEN** une installation neuve de Node.js 26, qui ne fournit plus Corepack
- **WHEN** un contributeur suit le guide pour installer pnpm
- **THEN** le guide lui fait installer Corepack (`npm install -g corepack`) avant `corepack enable`, ou lui propose d’installer pnpm 11.21.0 directement

#### Scenario: Version de pnpm en CI
- **WHEN** un workflow GitHub Actions installe pnpm
- **THEN** il installe la version déclarée dans `packageManager`

### Requirement: Pré-requis documentés alignés sur la configuration
Le guide contributeur MUST indiquer les mêmes versions de Node.js et de pnpm que la configuration du projet, dans les pré-requis, les instructions d’installation et la résolution des problèmes. Aucun fichier suivi, hors historique (`CHANGELOG.md`) et lockfile, ne SHALL mentionner une autre version comme pré-requis.

#### Scenario: Lecture des pré-requis
- **WHEN** un contributeur lit les pré-requis du guide contributeur
- **THEN** il y trouve Node.js 26 et pnpm 11.21.0, et les commandes d’installation correspondantes (`setup_26.x`, `npm install -g corepack`, `corepack enable`)

#### Scenario: Recherche de versions obsolètes
- **WHEN** on cherche dans les fichiers suivis une mention de Node.js 16, 22 ou 24, ou de pnpm 10, présentée comme pré-requis de développement
- **THEN** on n’en trouve aucune, hors `CHANGELOG.md`, lockfile et plage `engines.node`

### Requirement: Versions de Node.js supportées pour les utilisateurs
Le champ `engines.node` du paquet publié MUST valoir `^24.22.1 || >=26.13.0`. Les applications qui utilisent VueDsfr peuvent ainsi rester sur Node.js 24 à partir de la 24.22.1, ou utiliser Node.js 26.13.0 et toute version ultérieure.

#### Scenario: Application sur Node.js 24 récent
- **GIVEN** une application sous Node.js 24.22.1 ou une version 24 ultérieure
- **WHEN** elle installe VueDsfr
- **THEN** la contrainte `engines` est satisfaite

#### Scenario: Application sur une version exclue
- **GIVEN** une application sous Node.js 24.21 ou Node.js 25
- **WHEN** elle installe VueDsfr avec un gestionnaire de paquets strict sur `engines`
- **THEN** l’installation signale l’incompatibilité de version

#### Scenario: Notes de version
- **WHEN** la version qui contient ce changement est publiée
- **THEN** ses notes de version indiquent les nouvelles versions de Node.js supportées
