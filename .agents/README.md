# Gouvernance des consignes IA

Ce document définit comment maintenir des consignes uniformes pour tous les agents IA (Claude Code, Codex, GitHub Copilot, etc.).

## Objectif

- garantir un socle unique de règles pour tous les agents
- autoriser des extensions limitées pour les capacités spécifiques d’un agent
- éviter la duplication de consignes
- rendre les workflows importants découvrables par les LLMs via des skills courtes et ciblées

## Principe : une skill, un seul endroit

Claude Code, Codex et GitHub Copilot transforment chaque skill en commande (`/nom` dans Claude Code et Copilot, `$nom` dans Codex). Il n’y a donc plus de distinction entre « skill » et « commande custom » : tout est une skill.

```text
.agents/skills/<nom>/SKILL.md                      source unique (frontmatter name + description)
.claude/skills/<nom> -> ../../.agents/skills/<nom>   lien relatif, pour Claude Code
```

- Codex et Copilot lisent `.agents/skills/` directement.
- Claude Code lit `.claude/skills/`, qui ne contient que des liens relatifs vers `.agents/skills/`.
- Aucun autre fichier propre à un agent ne doit dupliquer une skill : pas de wrapper dans `.codex/`, pas de prompt file dans `.github/prompts/`, pas de commande dans `.claude/commands/`.

## Hiérarchie des documents

### Niveau 1 : Socle commun (agnostique)

1. **`instructions.md`** : règles de codage communes
2. **`tasks.md`** : attentes communes par type de tâche
3. **`commit-message.md`** : conventions de commit communes
4. **`skills/`** : skills du projet et skills OpenSpec
5. **`../openspec/config.yaml`** : règles de rédaction des changes OpenSpec (langue, typographie, issue obligatoire, nommage)

### Niveau 2 : Compléments propres à un agent

- **`CLAUDE.md`** : compléments Claude (imports des règles permanentes)
- **`.github/copilot-instructions.md`**, **`.github/copilot-tasks.instructions.md`**, **`.github/.copilot-commit-message-instructions.md`** : compléments Copilot
- **`.claude/skills/*`** : liens vers `.agents/skills/*`, rien d’autre

## Dossier `skills/`

Le dossier contient deux familles de skills.

### Skills du projet (écrites à la main)

| Skill | Rôle |
| --- | --- |
| `code-implementation` | implémentation et refactoring |
| `test-writing` | tests |
| `documentation` | documentation |
| `commit-conventions` | commits et PR (priorité absolue) |
| `commit-staged` | crée un commit depuis les fichiers indexés |
| `create-branch` | crée une branche depuis une issue |
| `create-issue` | crée une issue (argument, sinon discussion, sinon fichiers indexés) |
| `create-pr` | crée une PR vers `develop` |
| `guide` | rappelle les fichiers d’instructions à lire |

Chaque skill du projet dispose de :

- **SKILL.md** : frontmatter (`name` identique au nom du dossier, `description` qui dit quand l’utiliser), puis les consignes ;
- **tasks.md** (facultatif) : tâches courantes pour cette skill.

### Skills OpenSpec (générées)

Les skills `openspec` et `openspec-*`, le fichier `.openspec-target` et les liens `.claude/skills/openspec*` sont **générés** par OpenSpec.

- Ne pas les modifier à la main.
- Les régénérer avec `pnpm exec openspec update`, après avoir changé la version épinglée dans `package.json`, et commiter le résultat dans une PR de type `chore`.
- Le préfixe `openspec` leur est réservé : aucune skill du projet ne doit l’utiliser.

Quand utiliser OpenSpec : voir la section « Quand utiliser OpenSpec » de [`docs/guide/guide-contributeur.md`](../docs/guide/guide-contributeur.md#quand-utiliser-openspec), seule référence sur ce point.

**Chargement** : chaque agent doit lire entièrement le `SKILL.md` sélectionné, puis les fichiers qu’il référence (`tasks.md`, `instructions.md`, `commit-message.md`, etc.).

Voir [`../AGENTS.md`](../AGENTS.md) pour le guide de sélection des skills.

## Configuration OpenCode

- `.opencode/` est réservé aux réglages OpenCode personnels (providers, plugins locaux) et reste ignoré par git : ne jamais le committer.
- Pour proposer une configuration OpenCode partagée (skills, instructions, permissions, MCP…), ajouter un `opencode.json` à la racine du dépôt (suivi), sur le modèle du starter-kit dnum-mi (`lsp`, `skills.urls`, `permission`, …).
- Les clés API ne se configurent jamais ici : uniquement des placeholders `{env:…}`.

## Règles de maintenance

- Les règles communes vivent uniquement dans `.agents/*` (incluant `.agents/skills/`).
- Les compléments propres à un agent ne doivent pas recopier les règles communes.
- Une nouvelle skill ou commande s’ajoute dans `.agents/skills/<nom>/SKILL.md`, avec un frontmatter, puis un lien relatif `.claude/skills/<nom>` → `../../.agents/skills/<nom>` (`ln -s ../../.agents/skills/<nom> .claude/skills/<nom>`).
- Une règle spécifique à un agent doit être marquée `Agent-only (NomAgent)`.

## Ajouter une nouvelle consigne

1. Déterminer la portée de la consigne.
   - **Commune** : concerne tous les agents → modifier `.agents/*` (incluant `.agents/skills/`)
   - **Spécifique** : concerne un seul agent → modifier uniquement le fichier de compléments de cet agent
2. Documenter la raison, l’impact et le fallback si spécifique.

Format obligatoire pour une consigne spécifique :

```md
## Agent-only (NomAgent)
- Raison : ...
- Impact : ...
- Fallback : ...
```

## Mainteneurs et collaborateurs

- **Mainteneurs** : `.agents/*` (incluant `.agents/skills/`) font autorité
- **Collaborateurs** : consulter `AGENTS.md` pour utiliser les skills au moment approprié
- **Pour corriger un bug IA** : modifier le fichier concerné dans `.agents/*`, jamais un lien de `.claude/skills/` ni une skill `openspec*`
