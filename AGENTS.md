# Guide des Agents IA

Guide central agnostique pour tous les agents IA contribuant au projet VueDsfr.

## Lecture obligatoire

Avant toute action, lire dans cet ordre :

1. `AGENTS.md`
2. `.agents/README.md`
3. `.agents/instructions.md`
4. la ou les skills pertinentes dans `.agents/skills/*/SKILL.md`
5. les fichiers `tasks.md` ou conventions référencés par ces skills

## Gouvernance

Pour les principes généraux et la hiérarchie des documents, voir `.agents/README.md`.

## Découverte des skills

Les agents doivent sélectionner les **skills** appropriées en fonction du contexte. Chaque skill vit dans `.agents/skills/<nom>/SKILL.md`, avec un frontmatter (`name`, `description`) qui la rend découvrable. Claude Code, Codex et GitHub Copilot exposent aussi chaque skill comme une commande (`/nom` ou `$nom`).

### Skills du projet

| Domaine | Skill | Docs associées |
|--------|-------|---|
| Implémentation & Refactoring | `code-implementation` | `.agents/instructions.md` + `.agents/tasks.md` |
| Tests | `test-writing` | `.agents/instructions.md` + `.agents/tasks.md` |
| Documentation | `documentation` | `.agents/instructions.md` + `.agents/tasks.md` |
| Commits & PR | `commit-conventions` | `.agents/commit-message.md` |
| Créer un commit depuis l’index | `commit-staged` | `.agents/commit-message.md` |
| Créer une branche depuis une issue | `create-branch` | `commit-conventions` |
| Créer une issue (argument, sinon discussion, sinon index) | `create-issue` | — |
| Créer une PR vers `develop` | `create-pr` | `commit-conventions` |
| Rappel des instructions IA | `guide` | — |

### Skills OpenSpec (générées)

| Usage | Skill |
|-------|-------|
| Choisir la bonne skill à partir d’une demande libre | `openspec` |
| Explorer une idée avant tout change | `openspec-explore` |
| Créer un change complet | `openspec-propose` |
| Implémenter les tâches d’un change | `openspec-apply-change` |
| Réviser les artefacts d’un change | `openspec-update-change` |
| Fusionner les specs d’un change sans l’archiver | `openspec-sync-specs` |
| Archiver un change | `openspec-archive-change` |

Ne pas modifier ces skills à la main : voir `.agents/README.md`.

### OpenSpec

- **Quand l’utiliser** : voir la section « Quand utiliser OpenSpec » de `docs/guide/guide-contributeur.md`, seule référence sur le niveau d’obligation.
- **Règles de rédaction** : `openspec/config.yaml` (langue, typographie, issue obligatoire, nom de change suffixé par le numéro d’issue). Les skills OpenSpec le lisent d’elles-mêmes.
- **CLI** : si `openspec` est introuvable, relancer la même commande avec `pnpm exec openspec`.

### Principes de chargement

1. **Contexte détecté** → lire la skill correspondante selon sa description.
2. **Multiples contextes** → lire l’union des skills (ex. refactoring + tests → 2 skills).
3. **Priorité absolue** : `commit-conventions` prime pour tout commit/PR.
4. **Fallback** : si une skill n’est pas proposée par l’agent, lire directement `.agents/skills/<nom>/SKILL.md`.

## Règles opérationnelles

- Préserver les changements utilisateur existants. Ne pas réinitialiser le worktree sans demande explicite.
- Avant de modifier un composant, inspecter un composant voisin comparable dans `src/components/`.
- Ne pas modifier les artefacts générés (`dist/`, `lib/`, `types/`, `meta-dts/`, `storybook-static/`) sauf demande explicite de build ou de release.
- Utiliser `pnpm`, pas `npm` ni `yarn`.
- Vérifier avec la commande la plus ciblée possible, puis élargir si nécessaire : `pnpm test:unit`, `pnpm lint`, `pnpm check-exports`, `pnpm build`.

## Compléments propres à un agent

Certains agents ont des compléments documentés dans :
- `CLAUDE.md` — Claude Code (imports des règles permanentes ; skills via les liens `.claude/skills/*`)
- `.github/copilot-instructions.md` — GitHub Copilot

**Format obligatoire** pour toute extension spécifique :

```markdown
## Agent-only (NomAgent)
- Raison : ...
- Impact : ...
- Fallback : ...
```

## Contexte icônes Iconify SSR/SSG

Lors d’un test Nuxt SSG avec VueDsfr, `VIcon` + prop `ssr` n’a pas rendu le SVG Iconify dans le HTML généré. Le composant a rendu un placeholder côté serveur, puis l’icône après hydratation. `VIcon` sans `ssr` a rendu vide côté SSG.

La solution robuste testée est d’utiliser `@iconify/vue/offline` avec les données d’icônes locales générées par `vue-dsfr-icons`, puis de passer directement l’objet `IconifyIcon` au composant `Icon`.

Piste bibliothèque :
- fournir un composant type `VIconOffline` / `VIconStatic` ;
- recevoir les collections via injection/plugin, sans importer un fichier applicatif ;
- exposer un helper du type `createVueDsfrIconPlugin(collections)` ;
- documenter l’usage Nuxt avec un plugin applicatif.

Exemple API envisagée :

```ts
app.use(createVueDsfrIconPlugin(collections))
```

```vue
<VIconOffline name="ri:flag-line" />
```

Important : la bibliothèque ne doit pas importer `~/icon-collections`, car ce fichier appartient à l’application.
