---
name: guide
description: 'Rappelle les fichiers d’instructions IA à lire avant toute contribution au projet VueDsfr.'
---

# Guide des instructions IA

Références à utiliser pour toutes les contributions :

- `AGENTS.md` (porte d’entrée commune)
- `.agents/README.md` (gouvernance multi-agent)
- `.agents/instructions.md` (règles de codage)
- `.agents/tasks.md` (consignes par type de tâche)
- `.agents/commit-message.md` (format des commits)
- `openspec/config.yaml` (règles de rédaction des changes OpenSpec)

Chaque skill ou commande du projet n’existe qu’une fois, dans `.agents/skills/<nom>/SKILL.md`, avec un lien `.claude/skills/<nom>` pour Claude Code. Les fichiers propres à un agent ne contiennent que des compléments `Agent-only`.
