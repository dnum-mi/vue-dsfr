# Tasks

## 1. Outillage OpenSpec versionné

- [x] 1.1 Ajouter `@fission-ai/openspec` en `devDependency` à une version exacte (au moins 2.1.0) avec `pnpm add -D -E`, et vérifier que `pnpm exec openspec --version` affiche la version épinglée
- [x] 1.2 Installer les skills en portée projet avec `pnpm exec openspec init --scope project --tools claude,codex,github-copilot --no-copilot-cloud`, et vérifier que les skills `openspec*` sont dans `.agents/skills/`, que `.claude/skills/openspec*` sont des liens relatifs vers elles, et que les quatre skills existantes du projet n’ont pas changé
- [x] 1.3 Vérifier que `pnpm exec openspec update --dry-run` ne signale aucun écart, et que `.gitignore` n’exclut aucun des fichiers générés (`git status` les liste)

## 2. Configuration `openspec/config.yaml`

- [x] 2.1 Renseigner `context` en français : langue des artefacts (français, typographie du projet, titres structurels et `SHALL`/`MUST` en anglais), issue obligatoire (demander le numéro ou proposer `/create-issue`), nom de change suffixé par le numéro d’issue, repli `pnpm exec openspec` si `openspec` est introuvable ; vérifier que `openspec instructions proposal --change adopt-openspec-for-contributors-1436 --json` renvoie ce contexte
- [x] 2.2 Ajouter une règle `rules.proposal` imposant la ligne « Issue : #<numéro> » en tête de proposition, et vérifier qu’elle apparaît dans la sortie de `openspec instructions proposal`
- [x] 2.3 Vérifier que `pnpm exec openspec validate adopt-openspec-for-contributors-1436 --strict` passe toujours avec la nouvelle configuration

## 3. Unification des skills et des commandes

- [x] 3.1 Vérifier que les quatre skills `.agents/skills/{code-implementation,test-writing,documentation,commit-conventions}/SKILL.md` ont un frontmatter valide (`name` identique au dossier, `description` non vide), cohérent avec celui des wrappers `.codex/skills/*`
- [x] 3.2 Déplacer `agent-instructions/{commit-staged,create-branch,create-issue,create-pr}.md` vers `.agents/skills/<cmd>/SKILL.md` avec `git mv`, puis ajouter un frontmatter dont la `description` reprend celle des prompts `.github/prompts/*` ; vérifier avec `git log --follow` que l’historique est conservé
- [x] 3.3 Créer la skill `.agents/skills/guide/SKILL.md` à partir de `.claude/commands/guide.md`, avec un frontmatter, en remplaçant la mention des adaptateurs par la nouvelle règle de gouvernance
- [x] 3.4 Créer les liens relatifs `.claude/skills/<nom>` → `../../.agents/skills/<nom>` pour les neuf skills du projet, et vérifier avec `ls -l .claude/skills` que les seize entrées (neuf du projet, sept d’OpenSpec) pointent vers `.agents/skills/`
- [x] 3.5 Supprimer `.codex/`, `.claude/commands/`, `.github/prompts/` et `agent-instructions/`, puis vérifier avec `grep -rn` qu’aucun fichier suivi par git ne référence plus ces chemins, hors historique (`CHANGELOG.md`) et artefacts de ce change
- [x] 3.6 Réduire les imports de `CLAUDE.md` aux règles permanentes (`.agents/README.md`, `instructions.md`, `tasks.md`, `commit-message.md`) et retirer ceux des skills, en gardant le format adaptateur `Agent-only (Claude)`

## 4. Guide contributeur (source unique de la règle)

- [x] 4.1 Ajouter dans `docs/guide/guide-contributeur.md` une section « Quand utiliser OpenSpec » : obligatoire pour `feat` et breaking change, facultatif mais conseillé pour `fix`, `docs` et `chore`, annonce de l’extension prévue aux `fix` non triviaux ; vérifier qu’aucun autre fichier du dépôt ne recopie ce niveau d’obligation (`grep`)
- [x] 4.2 Ajouter une section « Workflow OpenSpec » (issue → branche → change suffixé → apply → PR → archivage au dernier commit après la revue), avec l’exemple de ce change, et la règle de langue (contenu en français, titres structurels et `SHALL`/`MUST` en anglais)
- [x] 4.3 Compléter « Pré-requis » avec l’installation globale du CLI à la version épinglée, la consigne `pnpm exec openspec update` pour les mises à jour, et le cas Windows (activer `core.symlinks` avant de cloner, ou utiliser WSL) ; vérifier que la commande documentée s’exécute telle qu’écrite
- [x] 4.4 Remplacer le tableau « Commandes et prompts d’assistance » par un tableau des skills (projet et OpenSpec) avec la syntaxe de chaque agent (`/nom`, `$nom`) et le nouveau comportement de `create-issue`, mettre à jour le TL;DR, puis vérifier le rendu avec `pnpm docs:dev`
- [x] 4.5 Mettre à jour le TL;DR de `README.md` avec un renvoi vers la section « Quand utiliser OpenSpec », sans recopier la règle

## 5. Documentation des agents

- [x] 5.1 Réécrire la gouvernance de `.agents/README.md` autour de la règle « une skill = `.agents/skills/<nom>/SKILL.md` avec frontmatter + lien `.claude/skills/<nom>` », avec la famille générée `openspec*` (pas de modification manuelle, préfixe réservé, `pnpm exec openspec update` dans une PR `chore`) ; vérifier que plus aucun adaptateur supprimé n’y est mentionné
- [x] 5.2 Mettre à jour `AGENTS.md` : tableau unique des skills (projet et OpenSpec), suppression des sections sur les adaptateurs Codex et de commandes, section OpenSpec (renvoi au guide pour l’obligation, `openspec/config.yaml` comme source des règles de rédaction, repli `pnpm exec openspec`)
- [x] 5.3 Ajouter dans `.agents/instructions.md` un renvoi vers le workflow OpenSpec et mettre à jour la liste des adaptateurs, puis mettre à jour `.github/copilot-instructions.md` (plus de prompt files, skills lues dans `.agents/skills/`)

## 6. Intégration d’OpenSpec dans les skills du projet

- [x] 6.1 Réécrire `.agents/skills/create-issue/SKILL.md` en version contextuelle (source dans l’ordre : argument, sinon discussion, sinon fichiers indexés, à défaut demande), avec annonce de la source utilisée et conservation des règles de sécurité (titre et corps passés par fichier) ; vérifier en lançant `/create-issue` à blanc, sans créer d’issue, depuis une discussion sans fichier indexé
- [x] 6.2 Compléter `.agents/skills/create-branch/SKILL.md` : pour une `feat`, proposer `/openspec-propose <nom>-<numéro>` sans créer de fichier ; vérifier que l’exemple correspond au scénario de la spec
- [x] 6.3 Compléter `.agents/skills/create-pr/SKILL.md` : pour une `feat` ou un breaking change, vérifier la présence du change suffixé, indiquer s’il est actif ou archivé, rappeler l’archivage en dernier commit après la revue sans l’effectuer, ajouter `Change OpenSpec : <chemin>` avant `closes #<numéro>` ; vérifier que les renvois de `.agents/skills/commit-conventions/tasks.md` vers `create-pr` pointent vers le nouveau chemin

## 7. Modèle de PR et CI

- [x] 7.1 Ajouter le bloc « OpenSpec » à `.github/pull_request_template.md` (chemin du change, change archivé, renvoi au guide pour le niveau d’obligation)
- [x] 7.2 Ajouter à `.github/workflows/run-tests.yml`, après l’installation des dépendances, les étapes `pnpm exec openspec validate --all --strict --no-interactive` et `pnpm exec openspec validate --archived`, et vérifier qu’elles passent en local
- [x] 7.3 Créer un workflow de contrôle de présence du change (sur le modèle de `check-pr-linked-issue.yml`) : titre `feat` ou avec `!`, numéro d’issue tiré du suffixe de branche, recherche dans `openspec/changes/*-<n>` et `openspec/changes/archive/*-<n>`, `core.warning` avec un lien vers le guide ; regrouper la liste des types concernés et la sévérité en tête du script
- [x] 7.4 Vérifier le contrôle sur la PR de ce change : la validation passe, et aucun avertissement de présence n’est émis puisque la PR est de type `docs`

## 8. Vérification d’ensemble

- [x] 8.1 Sur un clone propre, suivre le guide contributeur pas à pas (`pnpm install`, pré-requis CLI), puis vérifier que les skills du projet et d’OpenSpec apparaissent une seule fois comme commandes dans Claude Code, Codex et GitHub Copilot
- [x] 8.2 Lancer `pnpm lint` et `pnpm exec openspec validate --all --strict`, et vérifier que les deux passent

## Workflow follow-up

- Archiver ce change au dernier commit de la PR, une fois la revue terminée (`/openspec-archive-change`), puis vérifier que `openspec/specs/contribution-workflow/spec.md` a été créé.
- Plus tard, dans un change séparé : passer au niveau d’obligation 3/4 (`fix` non triviaux, label `sans-openspec`) et rendre le contrôle de présence bloquant.
