# Spec Delta

## ADDED Requirements

### Requirement: Contrôle d’archivage du change avant fusion
La CI MUST faire échouer un contrôle dédié tant qu’une PR ajoute ou modifie un change OpenSpec encore actif dans `openspec/changes/` (hors `archive/`). Ce contrôle SHALL ignorer les changes actifs que la PR ne touche pas, et son message MUST indiquer d’archiver le change en dernier commit avant fusion.

#### Scenario: PR en revue avec son change actif
- **GIVEN** une PR qui ajoute le change actif `openspec/changes/dsfr-stepper-links-1450/`
- **WHEN** la CI s’exécute
- **THEN** le contrôle d’archivage échoue et indique d’archiver `dsfr-stepper-links-1450` en dernier commit avant fusion (`/openspec-archive-change`)

#### Scenario: Change archivé
- **GIVEN** une PR dont le dernier commit archive son change dans `openspec/changes/archive/`
- **WHEN** la CI s’exécute
- **THEN** le contrôle d’archivage passe

#### Scenario: PR sans change
- **WHEN** une PR ne touche à aucun change OpenSpec
- **THEN** le contrôle d’archivage passe

#### Scenario: Change actif oublié sur develop
- **GIVEN** un change resté actif sur `develop`, que la PR ne modifie pas
- **WHEN** la CI s’exécute sur cette PR
- **THEN** le contrôle d’archivage passe pour cette PR

#### Scenario: Contrôle obligatoire
- **GIVEN** le contrôle d’archivage marqué obligatoire dans la protection de la branche `develop`
- **WHEN** une PR contient encore un change actif
- **THEN** GitHub refuse sa fusion
