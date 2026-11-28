# Proposal

Issue : [#1436](https://github.com/dnum-mi/vue-dsfr/issues/1436)

## Why

OpenSpec vient d’être initialisé dans le dépôt, mais rien de ce qui le fait fonctionner n’est versionné : les skills ne sont pas installées en portée projet, le CLI ne fait pas partie des dépendances et `openspec/config.yaml` est vide. Un contributeur qui clone le dépôt ne dispose ni du CLI ni des commandes OpenSpec dans son agent, et aucune documentation ne lui en parle. Pour que tous les futurs contributeurs l’adoptent, l’outillage doit arriver avec le clone et la règle d’usage doit être écrite.

## What Changes

- **Outillage versionné** : `@fission-ai/openspec` est épinglé en `devDependency` ; les skills OpenSpec sont installées en portée projet pour Claude Code, Codex et GitHub Copilot, puis commitées. OpenSpec les place dans `.agents/skills/openspec*`, que Codex et Copilot lisent directement, et ajoute pour Claude Code des liens dans `.claude/skills/`.
- **Unification des skills et des commandes** : les trois agents transforment désormais chaque skill en commande slash. Les skills et les commandes du projet sont donc réunies dans `.agents/skills/<nom>/SKILL.md`, seule source, avec un frontmatter (`name`, `description`) et un lien par skill dans `.claude/skills/`. Les adaptateurs devenus inutiles sont supprimés : `.codex/skills/*`, `.codex/commands/*`, `.claude/commands/*`, `.github/prompts/*` et `agent-instructions/*`, dont le contenu passe dans les skills.
- **Pré-requis humain** : le guide contributeur documente l’installation globale du CLI, à la même version que celle épinglée.
- **Configuration `openspec/config.yaml`** :
  - changes rédigés en français, avec la typographie française (titres structurels et mots-clés `SHALL`/`MUST` conservés en anglais, comme l’exige le validateur) ;
  - aucun change sans issue GitHub : l’agent demande l’ID de l’issue ou propose de la créer ;
  - nom du change suffixé par le numéro d’issue ;
  - repli des agents sur `pnpm exec openspec` si `openspec` est introuvable.
- **Règle d’usage**, écrite à un seul endroit (`docs/guide/guide-contributeur.md`) :
  - un change OpenSpec est obligatoire pour les `feat` et les breaking changes, et facultatif pour les `fix`, `docs` et `chore` mais conseillé et bienvenu ;
  - le guide annonce l’extension prévue aux `fix` non triviaux ;
  - le change est archivé dans la PR, au dernier commit, une fois la revue terminée.
- **Documentation contributeurs et agents** : section « Workflow OpenSpec » dans le guide, renvois depuis `README.md`, `AGENTS.md` et `.agents/instructions.md`, gouvernance de `.agents/README.md` réécrite autour d’une règle unique (une skill = un dossier dans `.agents/skills/` et un lien dans `.claude/skills/`, les skills `openspec*` étant générées). `CLAUDE.md` n’importe plus les skills, puisque Claude Code les découvre par les liens, mais garde les règles permanentes (`instructions.md`, `commit-message.md`).
- **Modèle de PR** : nouveau bloc « OpenSpec » (chemin du change, change archivé).
- **CI** : validation des changes et des specs dans `run-tests.yml` ; nouveau contrôle, non bloquant dans un premier temps, qui avertit quand une PR `feat` ou breaking n’a pas de change suffixé par son numéro d’issue.
- **Commandes du projet (désormais des skills)** :
  - `create-branch` suggère `/openspec-propose` pour une `feat` ;
  - `create-pr` vérifie la présence du change, ajoute son chemin au corps de la PR et rappelle de l’archiver après la revue ;
  - `create-issue` devient contextuelle : elle ne se limite plus aux fichiers indexés et détermine elle-même sa source, dans cet ordre : description passée en argument, sinon discussion en cours, sinon fichiers indexés ; si elle ne trouve aucune source, elle demande une description à l’utilisateur. Elle indique toujours la source qu’elle a utilisée.

### Hors périmètre

- Le passage au niveau d’obligation suivant (`fix` non triviaux) et le mécanisme qui permettra de distinguer un fix trivial, par exemple un label `sans-openspec`.
- Le passage du contrôle CI en mode bloquant.
- La rédaction de specs pour les composants existants.

## Capabilities

### New Capabilities

- `contribution-workflow` : le parcours d’une contribution au dépôt (issue, branche, change OpenSpec, pull request, archivage), les règles qui s’y appliquent et les contrôles automatisés qui les vérifient.

### Modified Capabilities

Aucune (aucune spec n’existe encore dans le dépôt).

## Impact

- **Dépendances** : ajout de `@fission-ai/openspec` en `devDependency` (`package.json`, `pnpm-lock.yaml`). Autorisation du script de build de `@gouvfr/dsfr` dans `pnpm-workspace.yaml` (`allowBuilds`) : sans elle, pnpm 11 échoue avec `ERR_PNPM_IGNORED_BUILDS`, ce qui fait aussi échouer `pnpm exec openspec`.
- **Fichiers générés commités** : skills OpenSpec dans `.agents/skills/openspec*` (avec `.agents/skills/.openspec-target`) et liens dans `.claude/skills/openspec*`.
- **Configuration** : `openspec/config.yaml`. Dérogation ESLint ciblée (`eslint.config.js`) pour autoriser les espaces insécables de la typographie française dans `openspec/config.yaml` et dans le nouveau workflow.
- **Skills du projet** : cinq nouvelles skills (`commit-staged`, `create-branch`, `create-issue`, `create-pr`, `guide`) issues des commandes ; liens dans `.claude/skills/`.
- **Suppressions** : `.codex/` (skills et commandes), `.claude/commands/`, `.github/prompts/`, `agent-instructions/`.
- **Documentation** : `docs/guide/guide-contributeur.md`, `README.md`, `AGENTS.md`, `.agents/README.md`, `.agents/instructions.md`, `CLAUDE.md`, `.github/copilot-instructions.md`.
- **GitHub** : `.github/pull_request_template.md`, `.github/workflows/run-tests.yml`, nouveau workflow de contrôle OpenSpec.
- **Usage** : les commandes slash gardent leur nom (`/create-issue`, `/create-pr`…) dans Claude Code et Copilot. Dans Codex, elles s’invoquent comme des skills (`$create-issue`).
- **Aucun impact** sur le code de la bibliothèque (`src/`) ni sur son API publique.
