# Proposal

Issue : [#1440](https://github.com/dnum-mi/vue-dsfr/issues/1440)

## Why

Le workflow demande d’archiver le change OpenSpec en dernier commit de la PR, une fois la revue terminée, mais rien ne le vérifie. La PR #1439 a ainsi été fusionnée avec son change encore actif, et il a fallu une PR de rattrapage (#1441).

## What Changes

- Nouveau job `check-openspec-archived` dans `.github/workflows/check-openspec-change.yml` : il échoue tant que la PR ajoute ou modifie un change encore actif dans `openspec/changes/` (hors `archive/`), avec un message qui demande d’archiver en dernier commit avant fusion.
- Le job ne regarde que les changes touchés par la PR, pour qu’un change resté actif sur `develop` ne fasse pas échouer les PR sans rapport.
- Le guide contributeur (« Workflow OpenSpec ») explique que ce contrôle est rouge pendant la revue, et comment le rendre obligatoire dans la protection de la branche `develop`.

### Hors périmètre

- La modification de la protection de branche elle-même, qui relève des paramètres du dépôt.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `contribution-workflow` : ajout d’une exigence de contrôle d’archivage du change avant fusion.

## Impact

- **CI** : `.github/workflows/check-openspec-change.yml`.
- **Documentation** : `docs/guide/guide-contributeur.md`.
- **Spec** : `openspec/specs/contribution-workflow/spec.md` (à l’archivage).
- **Contributeurs** : une PR avec un change actif affiche un contrôle en échec pendant toute la revue, jusqu’au commit d’archivage.
