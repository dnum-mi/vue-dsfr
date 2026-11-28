# Adaptateur Copilot

Extensions spécifiques à Copilot pour le projet VueDsfr.

## Règles communes

Consulter [`AGENTS.md`](../AGENTS.md) pour le guide central agnostique.

## Skills

GitHub Copilot lit les skills directement dans `.agents/skills/` et les expose comme commandes slash :

- skills du projet : `/code-implementation`, `/test-writing`, `/documentation`, `/commit-conventions`, `/commit-staged`, `/create-branch`, `/create-issue`, `/create-pr`, `/guide` ;
- skills OpenSpec : `/openspec`, `/openspec-explore`, `/openspec-propose`, `/openspec-apply-change`, `/openspec-update-change`, `/openspec-sync-specs`, `/openspec-archive-change`.

## Agent-only (Copilot)

- Raison : GitHub Copilot complète les skills par des fichiers d’instructions (`copilot-instructions.md`, `copilot-tasks.instructions.md`, `.copilot-commit-message-instructions.md`).
- Impact : ces fichiers renvoient vers `AGENTS.md` et `.agents/*`, sans dupliquer les skills ni les règles.
- Fallback : consulter `.agents/*` et `AGENTS.md`.
