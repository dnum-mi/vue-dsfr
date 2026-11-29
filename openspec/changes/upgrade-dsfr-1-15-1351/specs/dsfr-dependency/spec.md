# Spec Delta

## Purpose

Définit la version de `@gouvfr/dsfr` distribuée avec VueDsfr et ce que la documentation doit dire aux utilisateurs pour l’installer, notamment l’acceptation des CGU du DSFR.

## ADDED Requirements

### Requirement: Version exacte du DSFR
Le paquet publié MUST déclarer `@gouvfr/dsfr` en dépendance avec une version exacte, sans plage (`~`, `^`). Cette version SHALL être `1.15.2` pour la série 10.x. Une nouvelle version du DSFR peut référencer de nouvelles CGU : chaque montée de version MUST donc être explicite.

#### Scenario: Installation de VueDsfr
- **WHEN** une application installe `@gouvminint/vue-dsfr` 10.x
- **THEN** le gestionnaire de paquets résout `@gouvfr/dsfr` en version `1.15.2`

### Requirement: Aucune acceptation des CGU au nom de l’utilisateur
VueDsfr MUST NOT accepter les CGU du DSFR à la place de l’utilisateur : le paquet publié ne contourne pas le script `preinstall` de `@gouvfr/dsfr` et ne fournit pas de fichier `.dsfr.yml`. Sans CGU acceptées, l’installation SHALL échouer avec le message du DSFR.

#### Scenario: Projet sans CGU acceptées
- **GIVEN** un projet sans fichier `.dsfr.yml`
- **WHEN** l’utilisateur installe VueDsfr 10.x
- **THEN** l’installation échoue avec le message du DSFR qui l’invite à lancer son assistant

### Requirement: Installation documentée
Le guide « Pour commencer » MUST expliquer, avant les commandes d’installation, comment accepter les CGU du DSFR avec son assistant (`create @gouvfr/dsfr`) pour npm, pnpm, yarn et bun. Il MUST aussi décrire l’autorisation du script de `@gouvfr/dsfr` avec pnpm ≥ 10, la variable `DSFR_ACCEPT_LICENSE` pour la CI et la marche à suivre quand la version des CGU change.

#### Scenario: Nouvel utilisateur avec pnpm
- **WHEN** un utilisateur de pnpm 10 ou plus suit le guide pour ajouter VueDsfr à un projet existant
- **THEN** il accepte les CGU, autorise le script de `@gouvfr/dsfr` et termine l’installation sans autre information

#### Scenario: CGU mises à jour par le DSFR
- **WHEN** l’installation échoue parce que la version des CGU acceptée est obsolète
- **THEN** le guide indique de relancer l’assistant du DSFR, puis l’installation

### Requirement: Migration vers 10.x documentée
Le guide des migrations MUST contenir une section « Migration vers 10.x », placée avant la section 9.x. Elle MUST décrire l’échec possible de l’installation, les étapes pour le résoudre, la configuration CI/CD et chaque changement de comportement par défaut d’un composant.

#### Scenario: Utilisateur qui monte de version
- **WHEN** un utilisateur de VueDsfr 9.x consulte le guide des migrations
- **THEN** il trouve en premier la section 10.x, avec les étapes d’installation et le changement de type par défaut de `DsfrBadge`
