# contribution-workflow Specification

## Purpose

Décrit le parcours d’une contribution au dépôt VueDsfr (issue, branche, change OpenSpec, pull request, archivage), les règles qui s’y appliquent et les contrôles qui les vérifient, pour les contributeurs humains comme pour les agents IA.

## Requirements

### Requirement: Outillage OpenSpec disponible après le clone
Le dépôt SHALL fournir les commandes OpenSpec pour Claude Code, Codex et GitHub Copilot, ainsi qu’une version épinglée du CLI, sans configuration propre au poste en dehors du pré-requis documenté.

#### Scenario: Nouveau contributeur équipé d’un agent pris en charge
- **GIVEN** un contributeur qui a cloné le dépôt, lancé `pnpm install` et installé le CLI comme le décrit le guide contributeur
- **WHEN** il ouvre le projet dans Claude Code, Codex ou GitHub Copilot
- **THEN** les commandes OpenSpec du projet (proposer, explorer, appliquer, archiver un change) sont disponibles dans son agent

#### Scenario: Version du CLI
- **WHEN** un contributeur ou la CI exécute `pnpm exec openspec --version`
- **THEN** la version affichée est celle épinglée dans `package.json`

### Requirement: Repli des agents sur le CLI local
Lorsque la commande `openspec` est introuvable dans le `PATH`, un agent MUST utiliser `pnpm exec openspec` au lieu d’abandonner le workflow.

#### Scenario: CLI global absent
- **GIVEN** un poste où seul le CLI installé par `pnpm install` est présent
- **WHEN** un agent lance une commande OpenSpec et obtient « command not found »
- **THEN** l’agent relance la même commande avec `pnpm exec openspec` et poursuit le workflow

### Requirement: Skills OpenSpec générées non modifiées à la main
Les skills OpenSpec (`.agents/skills/openspec*`, `.agents/skills/.openspec-target` et liens `.claude/skills/openspec*`) MUST être produites uniquement par `pnpm exec openspec update`. La documentation des agents SHALL les présenter comme générées, et le préfixe `openspec` MUST leur être réservé.

#### Scenario: Mise à jour d’OpenSpec
- **WHEN** un mainteneur fait évoluer la version épinglée d’OpenSpec
- **THEN** il régénère les skills avec `pnpm exec openspec update` et commite le résultat dans une PR de type `chore`, sans modification manuelle des fichiers générés

#### Scenario: Nouvelle skill du projet
- **WHEN** un contributeur ajoute une skill écrite pour le projet
- **THEN** son nom ne commence pas par `openspec`

### Requirement: Source unique des skills et commandes du projet
Chaque skill ou commande du projet MUST exister une seule fois, dans `.agents/skills/<nom>/SKILL.md`, avec un frontmatter `name` et `description`. Un lien relatif `.claude/skills/<nom>` SHALL la rendre visible dans Claude Code. Elle MUST NOT être dupliquée dans un adaptateur propre à un agent.

#### Scenario: Commande disponible dans les trois agents
- **GIVEN** la skill `.agents/skills/create-issue/SKILL.md` et le lien `.claude/skills/create-issue`
- **WHEN** un contributeur ouvre le projet dans Claude Code, Codex ou GitHub Copilot
- **THEN** la commande `create-issue` est proposée par son agent (`/create-issue` dans Claude Code et Copilot, `$create-issue` dans Codex), une seule fois

#### Scenario: Ajout d’une skill
- **WHEN** un contributeur ajoute une skill au projet
- **THEN** il crée uniquement `.agents/skills/<nom>/SKILL.md` et le lien `.claude/skills/<nom>`, sans fichier dans `.codex/`, `.github/prompts/` ni `.claude/commands/`

#### Scenario: Clone sous Windows sans liens symboliques
- **GIVEN** un clone sous Windows avec `core.symlinks=false`
- **WHEN** le contributeur cherche pourquoi Claude Code ne voit pas les skills
- **THEN** le guide contributeur lui indique comment activer les liens symboliques ou utiliser WSL

### Requirement: Change rattaché à une issue GitHub
Un change OpenSpec MUST être rattaché à une issue GitHub existante. Lorsqu’aucune issue n’est mentionnée, l’agent SHALL demander son numéro ou proposer de la créer avant de créer le change.

#### Scenario: Exploration sans issue
- **GIVEN** une session d’exploration où aucune issue n’a été mentionnée
- **WHEN** le contributeur demande de créer un change
- **THEN** l’agent lui demande le numéro d’une issue existante ou lui propose de la créer avec `/create-issue`, et ne crée pas le change tant qu’il n’a pas ce numéro

#### Scenario: Issue fournie
- **WHEN** le contributeur fournit le numéro d’une issue existante
- **THEN** l’agent crée le change et mentionne l’issue dans `proposal.md`

### Requirement: Nom du change suffixé par le numéro d’issue
Le nom d’un change MUST être en kebab-case et se terminer par le numéro de l’issue associée, comme le nom de la branche.

#### Scenario: Nommage d’un change
- **GIVEN** l’issue #1450 « Ajoute des liens au stepper »
- **WHEN** l’agent crée le change correspondant
- **THEN** son nom se termine par `-1450`, par exemple `dsfr-stepper-links-1450`

### Requirement: Changes rédigés en français
Les artefacts d’un change MUST être rédigés en français, avec la typographie française du projet. Les titres structurels d’OpenSpec et les mots-clés `SHALL`/`MUST` restent en anglais, car le validateur les analyse.

#### Scenario: Rédaction d’un artefact
- **WHEN** un agent rédige une proposition, une spec, un design ou une liste de tâches
- **THEN** le texte est en français avec apostrophes `’`, espaces insécables et guillemets « », et `openspec validate --strict` le valide

### Requirement: Niveau d’obligation d’OpenSpec
Une contribution de type `feat` ou contenant un breaking change MUST être accompagnée d’un change OpenSpec. Pour les types `fix`, `docs` et `chore`, le change SHALL rester facultatif, mais le guide le conseille. Ce niveau MUST être défini à un seul endroit, le guide contributeur, et les autres documents y renvoient.

#### Scenario: Nouvelle fonctionnalité
- **WHEN** un contributeur prépare une PR de type `feat`
- **THEN** la PR contient un change OpenSpec dont le nom se termine par le numéro de l’issue liée

#### Scenario: Correctif
- **WHEN** un contributeur prépare une PR de type `fix`
- **THEN** il peut ouvrir la PR sans change OpenSpec

#### Scenario: Consultation de la règle
- **WHEN** un contributeur lit le README, `AGENTS.md` ou le modèle de PR
- **THEN** il y trouve un renvoi vers la section du guide contributeur qui définit le niveau d’obligation, et non une copie de la règle

### Requirement: Archivage du change dans la PR
Le change d’une PR MUST être archivé dans cette même PR, au dernier commit, une fois la revue terminée, afin que `develop` ne contienne jamais un change terminé non archivé.

#### Scenario: Fin de revue
- **GIVEN** une PR `feat` dont la revue est terminée
- **WHEN** le contributeur finalise la PR
- **THEN** le dernier commit archive le change et met à jour les specs principales de `openspec/specs/`

### Requirement: Validation OpenSpec en CI
La CI SHALL valider les changes et les specs du dépôt en mode strict, et vérifier que toutes les tâches des changes archivés sont cochées, sur chaque pull request.

#### Scenario: Artefact invalide
- **WHEN** une PR contient une spec ou un change invalide en mode strict
- **THEN** le job de tests de la CI échoue en indiquant les erreurs de validation

#### Scenario: Change archivé incomplet
- **WHEN** une PR contient un change archivé dont une tâche n’est pas cochée
- **THEN** le job de tests de la CI échoue

### Requirement: Contrôle de présence du change
La CI SHALL signaler par un avertissement non bloquant une PR de type `feat` ou contenant un breaking change qui ne contient aucun change, actif ou archivé, suffixé par le numéro de son issue.

#### Scenario: PR feat sans change
- **GIVEN** une PR intitulée `feat(DsfrStepper): ✨ …` liée à l’issue #1450
- **WHEN** elle ne contient aucun change dont le nom se termine par `-1450`
- **THEN** la CI émet un avertissement avec un lien vers le guide contributeur, sans faire échouer la PR

#### Scenario: PR fix sans change
- **WHEN** une PR de type `fix` ne contient aucun change
- **THEN** le contrôle n’émet aucun avertissement

### Requirement: Bloc OpenSpec dans le modèle de PR
Le modèle de PR SHALL contenir un bloc « OpenSpec » qui demande le chemin du change et confirme son archivage, en renvoyant au guide contributeur pour le niveau d’obligation.

#### Scenario: Ouverture d’une PR
- **WHEN** un contributeur ouvre une PR sur GitHub
- **THEN** la description pré-remplie contient le bloc « OpenSpec » avec ses deux cases à cocher

### Requirement: Création d’issue depuis plusieurs sources
La skill `create-issue` SHALL rédiger l’issue à partir de la première source disponible dans cet ordre : description passée en argument, discussion en cours, fichiers indexés. À défaut, elle MUST demander une description, et elle MUST toujours annoncer la source utilisée avant de créer l’issue.

#### Scenario: Depuis une session d’exploration
- **GIVEN** une session d’exploration sans argument et sans fichier indexé
- **WHEN** le contributeur lance `/create-issue`
- **THEN** la commande rédige l’issue à partir de la discussion et annonce « Issue rédigée à partir de : discussion en cours » avant de la créer

#### Scenario: Depuis les fichiers indexés
- **GIVEN** des fichiers indexés, sans argument ni discussion pertinente
- **WHEN** le contributeur lance `/create-issue`
- **THEN** la commande rédige l’issue à partir du diff indexé et annonce cette source

#### Scenario: Aucune source
- **WHEN** aucune source n’est disponible
- **THEN** la commande demande une description et ne crée aucune issue tant qu’elle ne l’a pas obtenue

### Requirement: Suggestion d’un change à la création de branche
La skill `create-branch` SHALL proposer de lancer `/openspec-propose` lorsque la branche créée est de type `feat`, sans créer le change automatiquement.

#### Scenario: Branche feat
- **WHEN** `create-branch` crée une branche `feat/…-1450`
- **THEN** elle propose de lancer `/openspec-propose` pour un change suffixé par `-1450`, et n’écrit aucun fichier

### Requirement: Vérification du change à la création de PR
La skill `create-pr` MUST, pour une PR `feat` ou breaking, vérifier qu’un change suffixé par le numéro d’issue existe, indiquer s’il est actif ou archivé, et mentionner son chemin dans le corps de la PR. Comme l’archivage n’a lieu qu’après la revue, elle SHALL rappeler de l’archiver en dernier commit, sans l’archiver elle-même.

#### Scenario: Change actif à l’ouverture de la PR
- **GIVEN** une branche `feat/…-1450` contenant le change actif `dsfr-stepper-links-1450`
- **WHEN** le contributeur lance `/create-pr`
- **THEN** la skill indique le chemin du change dans le corps de la PR et rappelle de l’archiver en dernier commit, une fois la revue terminée, sans l’archiver elle-même

#### Scenario: Change absent
- **WHEN** le contributeur lance `/create-pr` sur une branche `feat` sans change
- **THEN** la commande l’avertit en renvoyant au guide contributeur avant de créer la PR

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
