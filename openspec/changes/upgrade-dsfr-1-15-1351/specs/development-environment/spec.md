# Spec Delta

## ADDED Requirements

### Requirement: Installation non interactive du DSFR en CI
Chaque workflow GitHub Actions qui installe les dépendances et le build Netlify de la documentation MUST définir `DSFR_ACCEPT_LICENSE=1`, pour que le script `preinstall` de `@gouvfr/dsfr` ne bloque pas l’installation. Cette variable MUST rester limitée à l’environnement de build du dépôt et MUST NOT être publiée avec le paquet.

#### Scenario: Workflow de tests
- **WHEN** le workflow de tests lance `pnpm install --frozen-lockfile`
- **THEN** l’installation de `@gouvfr/dsfr` 1.15 réussit sans interaction

#### Scenario: Build de la documentation sur Netlify
- **WHEN** Netlify construit le site de documentation
- **THEN** l’installation des dépendances réussit sans interaction

### Requirement: CGU du DSFR documentées pour les contributeurs
Le guide contributeur MUST indiquer, dans les instructions d’installation, que chaque contributeur accepte lui-même les CGU du DSFR avant `pnpm install`, et comment le faire. Le fichier `.dsfr.yml` MUST rester ignoré par git, pour que l’acceptation ne soit jamais partagée par le dépôt.

#### Scenario: Premier clone du dépôt
- **GIVEN** un contributeur qui n’a jamais accepté les CGU du DSFR
- **WHEN** il suit les instructions d’installation du guide contributeur
- **THEN** il accepte les CGU, puis `pnpm install` réussit
