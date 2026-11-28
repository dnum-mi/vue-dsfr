@.agents/README.md
@.agents/instructions.md
@.agents/tasks.md
@.agents/commit-message.md

## Règles communes

Les règles ci-dessus s’appliquent en permanence. Les skills du projet et celles d’OpenSpec ne sont pas importées ici : Claude Code les découvre dans `.claude/skills/` et ne les charge qu’en cas de besoin.

## Agent-only (Claude)

- Raison : Claude Code ne lit pas `.agents/skills/` ; il lit `.claude/skills/`, où chaque entrée est un lien relatif vers `.agents/skills/<nom>`.
- Impact : toutes les skills du projet (`code-implementation`, `commit-conventions`, `create-pr`…) et d’OpenSpec (`openspec-propose`…) sont disponibles comme commandes slash (`/create-pr`, `/openspec-propose`…).
- Fallback : si `.claude/skills/` est vide ou cassé (clone Windows sans liens symboliques), lire directement `.agents/skills/<nom>/SKILL.md` et consulter `AGENTS.md`.
