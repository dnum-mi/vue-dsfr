# Design

## Context

Le code de ce change existe déjà sur la branche `build/upgrade-dsfr-1.15-1351` (PR #1420 vers `next`), en 20 commits écrits avant et pendant l’adoption d’OpenSpec. Le design consigne donc des décisions déjà prises, pour qu’elles soient relues avec la PR, et ne laisse qu’un manque à combler : la documentation des CGU pour les contributeurs.

Contraintes :

- le script `preinstall` de `@gouvfr/dsfr` 1.15 lit un fichier `.dsfr.yml`, ou la variable `DSFR_ACCEPT_LICENSE`, et fait échouer l’installation sinon ;
- pnpm ≥ 10 bloque les scripts d’installation des dépendances : le dépôt autorise déjà `@gouvfr/dsfr` dans `allowBuilds` (`pnpm-workspace.yaml`) ;
- `.dsfr.yml` est ignoré par git.

## Goals / Non-Goals

**Goals :**

- Rattacher à l’issue #1351 un change qui décrit toute la PR, pour lever l’avertissement de `check-openspec-change`.
- Garder une trace des comportements ajoutés par la version 10.x.

**Non-Goals :**

- Créer un change par fonctionnalité (`DsfrBadgeGroup`, `titleTag`, `indeterminate`…).
- Réécrire le code de la branche : seules la documentation contributeur et les éventuels écarts à la spec trouvés pendant la vérification sont à traiter.
- Simplifier l’acceptation des CGU pour les utilisateurs : l’issue la renvoie à plus tard.

## Decisions

### D1 — Un seul change, a posteriori

Les fonctionnalités de la branche sont décrites comme exigences de leurs capacités (`components/badge`, `components/stepper`, `components/checkbox`) dans ce change.

- Alternative écartée : cinq changes rétroactifs, un par issue. Le travail est fait et relu dans une seule PR ; des changes séparés n’apporteraient que du formalisme, sans relecture de plus.

### D2 — `@gouvfr/dsfr` épinglé en version exacte

`1.15.2` au lieu de `~1.15.2`. Chaque version du DSFR peut changer la version de ses CGU, ce qui fait échouer l’installation chez l’utilisateur : une montée de version doit donc passer par une version de VueDsfr, avec une note de version.

- Alternative écartée : une plage `~1.15`. Un correctif du DSFR pourrait bloquer les installations sans aucune nouvelle version de VueDsfr.

### D3 — VueDsfr ne contourne pas les CGU

`@gouvfr/dsfr` reste une dépendance, et l’utilisateur accepte les CGU lui-même (voir l’issue). La documentation détaille la procédure au lieu de la contourner.

- Alternative écartée : le passer en `peerDependency`. L’utilisateur l’installe déjà lui-même (`npm install @gouvfr/dsfr @gouvminint/vue-dsfr`), mais ce changement de contrat sort du périmètre de cette PR.

### D4 — `DSFR_ACCEPT_LICENSE` au niveau de l’étape d’installation

La variable est posée sur l’étape `pnpm install` de chaque workflow, et dans `[build.environment]` pour Netlify, plutôt qu’au niveau du job ou dans un `.npmrc` suivi. Elle reste ainsi limitée à l’installation, et un `.npmrc` suivi la transmettrait aux contributeurs, qui n’auraient alors pas à accepter les CGU eux-mêmes.

### D5 — Changement du type par défaut de `DsfrBadge`

Le défaut passe à `standard` pour suivre le DSFR 1.15, et le changement est documenté dans la migration 10.x.

- Alternative écartée : garder `info` par compatibilité. Le rendu par défaut s’écarterait du DSFR, et la version majeure permet ce changement.

### D6 — Balises dynamiques

`DsfrBadge` (`tagName`) et `DsfrStepper` (`titleTag`) rendent leur élément avec `<component :is>`, avec des types restreints aux balises autorisées. `DsfrBadgeGroup` lie `tag-name="span"` après `v-bind="badge"`, pour que la valeur fixée l’emporte, et son type retire `tagName` des props acceptées.

## Risks / Trade-offs

- [Une installation qui échoue passe pour un bug de VueDsfr] → Avertissements en tête du guide « Pour commencer » et de la migration 10.x, avec le message d’erreur attendu.
- [Le DSFR change ses CGU lors d’une prochaine version] → Version exacte (D2) ; la documentation explique comment relancer l’assistant.
- [Un contributeur ne peut plus installer le dépôt] → Nouvelle exigence et tâche de documentation dans le guide contributeur.
- [La sélection et l’état indéterminé divergent dans une application] → L’état reste visuel et à la charge de l’appelant ; c’est documenté et illustré par une démo hiérarchique.

## Migration Plan

1. Fusion de #1420 dans `next` : semantic-release publie une préversion `10.0.0-next.N`.
2. Retours des utilisateurs sur l’installation.
3. Fusion de `next` dans `develop`, puis dans `main`, pour la 10.0.0.

Retour arrière : les utilisateurs restent sur la 9.x, qui dépend de `@gouvfr/dsfr` `~1.14.4` et n’exige pas l’acceptation des CGU.
