# Design

## Context

- `check-openspec-change.yml` contient un job `check-openspec-change` (avertissement si une PR `feat` ou incompatible n’a pas de change), qui fait un `actions/checkout` simple de la PR.
- Pour un événement `pull_request`, ce checkout récupère le commit de fusion entre la branche et `develop`, avec un historique limité à un commit.
- `develop` peut contenir un change actif par erreur : c’est le cas tant que #1441 n’est pas fusionnée.

## Goals / Non-Goals

**Goals:**

- Rendre visible, et bloquant si la protection de branche le demande, l’oubli de l’archivage.
- Ne pas pénaliser une PR pour un change qu’elle ne touche pas.

**Non-Goals:**

- Archiver automatiquement le change, ce qui retirerait la revue des specs fusionnées.
- Configurer la protection de branche.

## Decisions

### D1. Un job séparé

Le contrôle est un job distinct, `check-openspec-archived`, dans le même workflow. Il peut ainsi être marqué obligatoire seul, sans rendre bloquant l’avertissement de présence.

### D2. Ne regarder que les changes touchés par la PR

Le job récupère l’historique (`fetch-depth: 0`), liste les fichiers modifiés entre la base et la tête de la PR (`git diff --name-only <base>...<head>`), en déduit les dossiers `openspec/changes/<nom>/` (hors `archive/`), puis ne retient que ceux qui existent encore dans la tête de la PR.

- Un change archivé dans la PR disparaît de `openspec/changes/<nom>/` : il n’est pas retenu.
- Un change actif sur `develop` que la PR ne modifie pas n’apparaît pas dans le diff.
- *Alternative écartée* : vérifier tous les changes actifs de la branche. Un oubli sur `develop` bloquerait toutes les PR.

### D3. Échec pendant la revue, assumé

Le contrôle est rouge tant que le change n’est pas archivé, donc pendant toute la revue. Son message le dit (« à archiver en dernier commit avant fusion »), et le guide aussi.

- *Alternative écartée* : ne vérifier qu’au moment de la fusion. GitHub Actions ne propose pas d’événement fiable « juste avant fusion » sans file de fusion (merge queue), que le dépôt n’utilise pas.

## Risks / Trade-offs

- [Contrôle rouge pendant la revue, qui peut inquiéter un contributeur] → Message explicite et explication dans le guide.
- [Sans protection de branche, le contrôle n’empêche rien] → Le guide décrit le réglage. Le mainteneur l’active.
- [`fetch-depth: 0` rallonge un peu le checkout] → C’est négligeable pour ce dépôt.

## Migration Plan

1. Ajouter le job et vérifier son comportement sur la PR de ce change : rouge tant que le change est actif, vert après l’archivage.
2. Mettre à jour le guide.
3. Après la fusion, marquer `check-openspec-archived` comme obligatoire dans la protection de `develop`.
