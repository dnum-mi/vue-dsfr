# Design

## Context

La motivation se trouve dans `proposal.md` et les exigences dans `specs/development-environment/spec.md`. État relevé dans le dépôt :

| Emplacement | Node.js | pnpm |
| --- | --- | --- |
| `package.json` `packageManager` | — | `pnpm@11.21.0` |
| `package.json` `volta.node` | `24.19.0` | — |
| `package.json` `engines.node` | `^24.15.0 \|\| >=26.0.0` | — |
| `run-tests.yml`, `publish-release.yml`, `publish-release-next.yml`, `publish-release-beta.yml` | `node-version: 24` | `version: 11.21.0` |
| `docs/guide/guide-contributeur.md` (pré-requis, Ubuntu, Volta, Corepack, dépannage) | 22 | 10.2.1 |
| `.docker/Dockerfile` | `node:16.13.1` | npm |

- Node.js 26 est LTS (« Lithium ») depuis la 26.13.0 du 28 octobre 2026. La dernière version disponible est la 26.13.1 (10 novembre 2026).
- `@types/node` est déjà en version 26 dans le lockfile.
- Les dépendances qui déclarent un `engines` (`@gouvfr/dsfr`, `@fission-ai/openspec`…) acceptent Node 26.
- `.docker/` n’est référencé par aucun script, workflow ou document, et copie des fichiers absents du dépôt : il ne peut plus construire d’image.
- La configuration semantic-release (`package.json`, `release`) publie une version pour `feat` (mineure), `fix`, `perf` et `docs` (correctif). Les types `build`, `ci` et `chore` ne déclenchent aucune publication.

## Goals / Non-Goals

**Goals:**

- Une seule version de Node.js et de pnpm de référence pour les contributeurs, identique dans Volta, la CI et le guide.
- Une plage `engines.node` explicite pour les utilisateurs, signalée dans les notes de version.

**Non-Goals:**

- Imposer Node.js 26 aux applications qui utilisent VueDsfr.
- Revoir le contournement Storybook de `.storybook-build/`.

## Decisions

### D1. Node.js 26 pour les contributeurs, Node 24 encore accepté pour les utilisateurs

`volta.node` et la CI passent à Node 26. `engines.node` garde une branche Node 24, resserrée à `^24.22.1`, et remplace `>=26.0.0` par `>=26.13.0`.

- La branche `>=26.13.0` démarre à la première version LTS de Node 26 et reste ouverte vers le haut.
- *Alternative écartée* : `^26.13.0`, qui refuserait toute version postérieure à Node 26. Node.js change son système de versionnement après la 26, et une borne sur la version majeure 26 obligerait à rouvrir la plage à chaque nouvelle version.
- *Alternative écartée* : `>=26.0.0` pour les utilisateurs. Cela forcerait les applications à passer à Node 26 et constituerait un changement incompatible.

### D2. Version Volta précise, CI en version majeure

`volta.node` vaut `26.13.1` : une version précise garantit que tous les contributeurs Volta ont exactement le même Node. Les workflows gardent la forme actuelle `node-version: 26`, qui suit automatiquement les correctifs de la branche 26, comme aujourd’hui avec 24.

- *Alternative écartée* : épingler la version précise dans la CI aussi. Il faudrait la mettre à jour à chaque correctif de sécurité, pour un gain faible.

### D3. Mise en production en version mineure, notes de version explicites

Resserrer `engines.node` peut faire échouer une installation stricte sous Node 24.15 à 24.22.0 ou sous Node 25. Le changement n’est pourtant pas traité comme incompatible : ces versions ne sont plus maintenues ou ont des correctifs disponibles dans la même branche.

Le commit qui modifie `engines.node` est de type `feat` : semantic-release publie alors une version mineure, et la section « Nouvelles fonctionnalités » des notes de version mentionne la plage supportée. Les autres modifications (CI, Volta, guide, suppression de `.docker/`) vont dans des commits `ci`, `build` ou `docs`, qui ne publient rien de plus.

- *Alternative écartée* : `build` ou `chore` pour `engines.node`. Aucune version ne serait publiée, et la restriction partirait sans aucune mention avec la prochaine publication.
- *Alternative écartée* : changement incompatible (`!`, version 10.0.0). Écarté à la demande du mainteneur, la restriction étant jugée mineure.

### D4. Suppression de `.docker/`

Le Dockerfile ne peut plus construire d’image et n’est utilisé nulle part. Le réparer reviendrait à concevoir un nouvel environnement Docker, ce qu’aucun besoin ne justifie. On supprime le dossier. Un besoin futur partira de zéro, sur pnpm et Node 26.

### D5. Mise à jour du guide contributeur en place

Les cinq passages concernés du guide sont corrigés là où ils sont, sans restructurer le guide :

- la liste des pré-requis ;
- le script Nodesource (`setup_26.x`) ;
- le résultat attendu avec Volta (`26.x.x`) ;
- l’installation de pnpm par Corepack : installation explicite de Corepack (`npm install -g corepack`), qui n’est plus fourni avec Node.js depuis la version 25, puis `corepack enable`. L’ancienne étape `corepack use pnpm@…` est retirée, car elle réécrit `packageManager` (ajout d’un hash) dans `package.json`, alors que Corepack lit déjà cette version ;
- le bloc « Vérifier les versions » de la section de dépannage.

## Risks / Trade-offs

- [Une application sous Node 24 antérieur à 24.22.1 ou sous Node 25 voit son installation refusée en mode strict, sans changement de version majeure] → Les notes de version indiquent la plage supportée. La migration consiste à passer à un correctif de la même branche (24.22.1 ou plus).
- [Un contributeur sans Volta reste sur Node 24] → Le projet fonctionne encore avec Node 24.22.1 ou plus (`engines`). Le guide présente Node 26 comme la version de référence.
- [`node-version: 26` suit les correctifs automatiquement et peut introduire une régression en CI] → C’est le comportement actuel avec 24. La version exacte utilisée apparaît dans les journaux de la CI.

## Migration Plan

1. Mettre à jour `package.json` (`volta.node`, `engines.node`), puis vérifier `pnpm install --frozen-lockfile`, `pnpm test` et `pnpm build` sous Node 26.13.1.
2. Passer les quatre workflows à `node-version: 26`.
3. Mettre à jour le guide contributeur.
4. Supprimer `.docker/`.
5. Vérifier qu’il ne reste aucune mention obsolète, puis ouvrir la PR. La CI doit passer sous Node 26.

Retour arrière : annuler la PR remet Node 24 dans la CI et dans Volta. Si la version mineure est déjà publiée, une nouvelle version peut rétablir l’ancienne plage `engines.node`.
