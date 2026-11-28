# Design

## Context

La motivation se trouve dans `proposal.md` (section « Why ») et les exigences dans `specs/contribution-workflow/spec.md`.

État actuel qui contraint l’approche :

- Le dépôt ne versionne ni le CLI OpenSpec ni ses skills : chacun doit les installer de son côté, sans version de référence. Le dépôt ne contient que `openspec/config.yaml` (modèle vide) et deux `.gitkeep`.
- La gouvernance IA du dépôt (`.agents/README.md`) fait de `.agents/*` et de `agent-instructions/*` la seule source de vérité. Les adaptateurs propres à chaque agent (`.claude/commands/*`, `.codex/commands/*`, `.codex/skills/*`, `.github/prompts/*`) restent minimaux et sont écrits à la main. Les quatre skills de `.agents/skills/` ont déjà un frontmatter (`name`, `description`) : les wrappers `.codex/skills/*` n’existent que parce que Codex lisait autrefois `.codex/skills/`.
- Claude Code, Codex et GitHub Copilot transforment désormais chaque skill en commande slash. Codex lit les skills dans `.agents/skills/`, du répertoire courant jusqu’à la racine du dépôt, et exige un frontmatter `name` et `description`. Sa documentation ne mentionne plus `.codex/skills`, et deux skills portant le même nom y apparaissent en double. Copilot lit aussi `.agents/skills/`. Claude Code lit `.claude/skills/`.
- En portée projet, OpenSpec 2.x installe toujours ses skills dans `.agents/skills/` (non configurable). Il y ajoute un fichier `.openspec-target` qui liste les outils, et crée pour Claude Code des liens symboliques `.claude/skills/<nom>` → `../../.agents/skills/<nom>`. Sous Windows, il copie les fichiers au lieu de créer des liens.
- Le workflow actuel est centré sur l’issue : `issue → branche (-NNNN) → commits → PR (closes #NNNN)`. Le workflow `check-pr-linked-issue.yml` bloque déjà les PR sans issue.
- Le validateur OpenSpec analyse des titres structurels en anglais (`## Why`, `## What Changes`, `## ADDED Requirements`, `### Requirement:`, `#### Scenario:`) et exige `SHALL` ou `MUST` dans chaque exigence. L’option `--language` d’`openspec init` conserve d’ailleurs ces éléments en anglais.
- Les identifiants de change doivent respecter `^[a-z0-9]+(?:-[a-z0-9]+)*$`. Un numéro d’issue en suffixe est donc accepté. À l’archivage, OpenSpec préfixe le dossier par la date (`AAAA-MM-JJ-<nom>`).

## Goals / Non-Goals

**Goals:**

- Un contributeur a accès au workflow OpenSpec dès le clone, avec la même version que la CI.
- Chaque règle (niveau d’obligation, nommage, langue) est écrite à un seul endroit, et le passage au niveau d’obligation suivant se fait en modifiant le moins de fichiers possible.
- Les commandes existantes intègrent OpenSpec sans dupliquer sa logique.
- Chaque skill ou commande du projet n’existe qu’à un seul endroit, lisible tel quel par les trois agents.

**Non-Goals:**

- Remplacer les commandes du projet par celles d’OpenSpec, ou l’inverse.
- Modifier le contenu des règles de codage (`instructions.md`, `tasks.md`, `commit-message.md`) au-delà des renvois.
- Écrire des specs pour les composants existants.
- Rendre le contrôle CI bloquant dès maintenant.

## Decisions

### D1. Skills commitées et CLI épinglé en `devDependency`

`openspec init --scope project --tools claude,codex,github-copilot` installe les skills dans `.agents/skills/openspec*`, avec des liens dans `.claude/skills/`, et `@fission-ai/openspec` est ajouté en `devDependency` à la version exacte (2.2.0).

- *Alternative écartée* : CLI seul en `devDependency`, chaque contributeur lançant `openspec init` chez lui. Rien ne fonctionne tant que le contributeur n’a pas fait cette étape, et les skills dérivent d’un poste à l’autre.
- *Outils retenus* : les trois agents déjà gérés par la gouvernance du projet. L’option `--copilot-cloud` n’est pas activée (`--no-copilot-cloud`), car l’agent cloud de GitHub Copilot n’est pas utilisé sur ce dépôt. On pourra l’ajouter plus tard avec `openspec init --copilot-cloud`, suivi d’un `openspec update`.

### D2. Skills générées : une famille à part dans `.agents/skills/`

Les skills `openspec*` (ainsi que `.agents/skills/.openspec-target` et les liens `.claude/skills/openspec*`) sont générées. `.agents/README.md` les signale comme telles : on ne les modifie pas à la main, on les régénère avec `pnpm exec openspec update` dans une PR `chore`. Le préfixe `openspec` suffit à les distinguer des skills écrites pour le projet, et aucune skill du projet ne doit l’utiliser.

- *Alternative écartée* : réécrire les skills OpenSpec sous forme d’adaptateurs minimaux qui renverraient vers `.agents/*`. Chaque `openspec update` écraserait ce travail, et les skills cesseraient de suivre l’outil.

### D3. Pré-requis global pour les humains, repli `pnpm exec` pour les agents

Les skills générées appellent `openspec` directement. Or `node_modules/.bin` n’est pas dans le `PATH`, donc la `devDependency` ne suffit pas à les faire fonctionner.

- Le guide contributeur demande d’installer le CLI globalement, à la version épinglée.
- `config.yaml` (`context`) indique aux agents d’utiliser `pnpm exec openspec` si `openspec` est introuvable.
- *Alternative écartée* : des scripts `package.json`, utiles aux humains mais ignorés par les skills.

### D4. `openspec/config.yaml` porte les règles destinées aux agents

Le champ `context` regroupe :

- la langue : français et typographie du projet, titres structurels et `SHALL`/`MUST` en anglais ;
- l’obligation d’une issue, avec la marche à suivre quand elle manque ;
- le suffixe du nom de change ;
- le repli `pnpm exec`.

Le champ `rules` (par artefact) impose la mention de l’issue dans `proposal.md`. Ce fichier est lu par toutes les skills OpenSpec. C’est donc le bon endroit pour les consignes de rédaction, sans les recopier dans `.agents/*`, qui y renvoie.

Le **niveau d’obligation n’y figure pas**. Il relève du processus de contribution, pas de la rédaction d’un artefact, et il ne vit que dans le guide contributeur.

### D5. Une seule source pour le niveau d’obligation

Le guide contributeur reçoit une section « Quand utiliser OpenSpec ». `README.md`, `AGENTS.md`, `.agents/instructions.md`, le modèle de PR et les commandes `create-branch` et `create-pr` y renvoient. La section annonce dès maintenant l’extension prévue aux `fix` non triviaux.

Passer au niveau suivant demandera de modifier cette section et la condition du contrôle CI (D7), rien de plus.

### D6. Archivage au dernier commit de la PR

Le change est archivé une fois la revue terminée, juste avant la fusion, puisque la branche est de toute façon rebasée sur `develop` à ce moment-là.

- *Alternative écartée* : archivage par le mainteneur après la fusion. Cela ajoute un commit sur `develop`, avec un risque d’oubli, et laisse sur `develop` des changes terminés non archivés.

### D7. CI en deux niveaux

- **Validation** : `pnpm exec openspec validate --all --strict --no-interactive` et `pnpm exec openspec validate --archived` sont ajoutés à `run-tests.yml`, après l’installation des dépendances. Ils sont bloquants, car ils ne portent que sur la qualité des artefacts présents.
- **Présence du change** : un nouveau workflow, sur le modèle de `check-pr-linked-issue.yml` (`actions/github-script`), lit le titre de la PR. Si c’est une `feat` ou qu’il contient `!`, il extrait le numéro d’issue du suffixe de la branche et cherche un dossier `openspec/changes/*-<n>` ou `openspec/changes/archive/*-<n>`. S’il n’en trouve pas, il appelle `core.warning`. La condition sur le type et la sévérité sont regroupées en tête du script, pour faciliter le passage au niveau 3/4 et le mode bloquant.
- *Alternative écartée* : un contrôle bloquant immédiat. Il risquerait de bloquer des contributeurs avant que la doc soit connue.

### D8. Une `create-issue` contextuelle plutôt que deux commandes

Il reste une seule commande `create-issue`, qui choisit sa source dans cet ordre : argument, discussion en cours, fichiers indexés, puis demande à l’utilisateur. Elle annonce toujours la source utilisée. Les règles de sécurité de la version actuelle sont conservées (titre et corps passés par fichier, jamais interpolés dans le shell).

- *Alternative écartée* : renommer la commande actuelle en `create-issue-from-staged` et en créer une nouvelle. Cela fait quatre adaptateurs de plus et deux commandes proches entre lesquelles il faudrait choisir. Quand l’index est rempli, la version contextuelle fait déjà ce que faisait l’ancienne, limitée aux fichiers indexés.

### D9. Intégration dans `create-branch` et `create-pr`

Les changements portent sur les skills `create-branch` et `create-pr` issues de la migration (D10).

- `create-branch` : pour une `feat`, propose `/openspec-propose <nom>-<n>` sans rien créer.
- `create-pr` : pour une `feat` ou un breaking change, vérifie la présence du change, indique s’il est actif ou archivé, rappelle qu’il s’archive en dernier commit après la revue (sans l’archiver elle-même, puisque la PR est ouverte avant la revue), et ajoute une ligne `Change OpenSpec : <chemin>` au corps de la PR, avant `closes #<n>`.

### D10. Une seule source par skill ou commande : `.agents/skills/<nom>/SKILL.md`

Puisque les trois agents transforment les skills en commandes slash, une skill du projet tient en un dossier :

```text
.agents/skills/<nom>/SKILL.md        source unique, frontmatter name + description
.claude/skills/<nom> -> ../../.agents/skills/<nom>   lien pour Claude Code
```

- Les quatre skills existantes ont déjà leur frontmatter : on vérifie seulement qu’il reste cohérent avec les wrappers `.codex/skills/*`, puis on supprime ceux-ci.
- Les commandes `commit-staged`, `create-branch`, `create-issue` et `create-pr` deviennent des skills : le contenu de `agent-instructions/<cmd>.md` passe dans `.agents/skills/<cmd>/SKILL.md`, avec un frontmatter dont la `description` reprend celle des prompts Copilot. La commande `guide`, qui n’existait que pour Claude Code et Codex, suit le même chemin.
- Sont supprimés : `.codex/` en entier, `.claude/commands/`, `.github/prompts/` et `agent-instructions/`.
- Les liens `.claude/skills/<nom>` sont relatifs, comme ceux créés par OpenSpec, pour fonctionner quel que soit l’emplacement du clone.
- Les fichiers d’instructions de Copilot (`.github/copilot-instructions.md`, `copilot-tasks.instructions.md`, `.copilot-commit-message-instructions.md`) ne sont pas des commandes : ils restent.
- *Alternative écartée* : garder les commandes dans `agent-instructions/*` et faire des skills de simples renvois vers ces fichiers. On garderait deux fichiers par commande, sans aucun bénéfice.
- *Alternative écartée* : copier les skills dans `.claude/skills/` au lieu de créer des liens. On aurait deux sources à garder synchronisées.

### D11. `CLAUDE.md` ne garde que les règles permanentes

`CLAUDE.md` importe aujourd’hui avec `@` les huit fichiers des skills, qui sont donc chargés dans chaque session. Une fois les liens en place, Claude Code découvre les skills et ne les charge qu’en cas de besoin. `CLAUDE.md` conserve les imports des règles qui s’appliquent toujours (`.agents/README.md`, `instructions.md`, `tasks.md`, `commit-message.md`) et retire ceux des skills.

## Risks / Trade-offs

- [Écart entre la version du CLI global et la version épinglée] → Le guide indique la version exacte et demande de lancer les mises à jour avec `pnpm exec openspec update`. La CI utilise toujours la version épinglée.
- [Fichiers générés modifiés à la main par erreur] → Le guide et `.agents/README.md` les signalent explicitement. Un `openspec update --dry-run` permet de repérer un écart.
- [Les agents ignorent le repli `pnpm exec`] → La consigne est aussi répétée dans `AGENTS.md`. Le pré-requis global reste le chemin nominal.
- [Le contrôle CI se trompe de type de PR] → Il ne fait qu’avertir pour l’instant. Il s’appuie sur le titre, déjà normé par les conventions de commit, et sur le suffixe de branche, déjà imposé.
- [`create-issue` choisit la mauvaise source] → Elle annonce sa source et montre le brouillon avant de créer l’issue.
- [Liens symboliques sous Windows : avec `core.symlinks=false`, réglage par défaut de Git pour Windows, les liens `.claude/skills/*` deviennent de simples fichiers texte et Claude Code ne voit aucune skill] → Le guide documente deux solutions : activer `core.symlinks` (mode développeur de Windows) avant de cloner, ou utiliser Claude Code depuis WSL. Codex et Copilot ne sont pas concernés, puisqu’ils lisent `.agents/skills/` directement.
- [Habitudes des contributeurs : `/create-issue` et les autres commandes passent de fichiers de commande à des skills] → Les noms ne changent pas, donc les commandes slash restent les mêmes dans Claude Code et Copilot. Le tableau du guide indique la syntaxe propre à Codex (`$create-issue`).
- [Une skill du projet prend par erreur le préfixe `openspec`] → La règle est écrite dans `.agents/README.md`, et `openspec update` signalerait le conflit.
- [Ré-archivage si la PR change après l’archivage] → L’archivage n’a lieu qu’une fois la revue terminée. Si la PR change encore, on annule le commit d’archivage, on modifie le change et on archive de nouveau.

## Migration Plan

1. Ajouter la `devDependency` et installer les skills en portée projet. Vérifier qu’`openspec update --dry-run` ne signale aucun écart.
2. Remplir `config.yaml`, puis vérifier sur ce change que `openspec validate --strict` passe toujours.
3. Migrer les skills et les commandes vers `.agents/skills/`, créer les liens, supprimer les adaptateurs, puis vérifier que les trois agents listent les skills.
4. Rédiger la documentation, le modèle de PR, et intégrer OpenSpec dans les skills `create-*`.
5. Ajouter la CI. Ce change sert de premier cas réel : sa PR est une `docs`, donc le contrôle de présence ne doit pas avertir, alors que la validation doit passer.
6. Archiver ce change au dernier commit de la PR, comme l’exige D6.

Retour arrière : la PR est autonome. L’annuler retire l’outillage, la doc et la CI, et restaure les adaptateurs, sans toucher à `src/`.

Ce change applique la règle avant même qu’elle soit écrite (issue, suffixe, rédaction en français, archivage dans la PR). Le guide pourra le citer en exemple.
