---
name: create-issue
description: 'Crée une issue GitHub en français à partir d’une description, de la discussion en cours ou des fichiers indexés.'
---

# Create Issue

Goal:
Create a GitHub issue using the GitHub CLI (`gh`), drafting it from the best available source of context.

Source selection (use the first one that applies, in this order):

1. **Argument**: a description passed to the command (e.g. `/create-issue add links to the stepper`).
2. **Current discussion**: the conversation so far, when it describes a need, a problem or a decision (typically an `openspec-explore` session). Use only what was actually discussed and decided.
3. **Staged files**: the Git index, when files are staged (`git diff --cached`).
4. **None of the above**: ask the user for a short description of the need, then use it as the argument. Do not create an issue until a description is provided.

Expected behavior:

1. Select the source as described above.
2. Announce the selected source before drafting, in French, using exactly one of:
   - `Issue rédigée à partir de : description fournie en argument`
   - `Issue rédigée à partir de : discussion en cours`
   - `Issue rédigée à partir de : fichiers indexés (<number> fichiers)`
3. Draft a clear issue title and body in French.
4. Show the draft (title and body) to the user, together with the selected source.
5. Create the issue with `gh issue create`.
6. Show a summary with the issue URL, the title, and the source used (for staged files, list the files).

Required title format:

```text
<short action-oriented issue title>
```

Valid title examples:

- Ajoute le lien du dépôt GitHub sur la page manifeste
- Améliore l’accessibilité du sélecteur de langue
- Documente les instructions communes des agents

Required body structure:

```text
## Contexte
- <élément de contexte 1>
- <élément de contexte 2>

## Changements proposés
- <changement proposé 1>
- <changement proposé 2>
- <changement proposé 3>

## Critères d’acceptation
- <critère 1>
- <critère 2>
- <critère 3>
```

Rules:

- Use only the selected source to infer the issue. Do not mix sources, except when the user explicitly asks for it.
- Do not invent unrelated requirements or implementation details.
- When the source is the staged files, do not add anything to or remove anything from the staging area.
- Write the generated issue title and body in French, following the project’s French typography (curly apostrophe `’`, non-breaking spaces before `:`, `;`, `!`, `?`, French quotes « »), except for technical identifiers, branch names, URLs, commands, and code symbols.
- Do not interpolate the generated title or body directly into a shell command.
- Write the generated body to a temporary file and pass it with `--body-file`.
- Pass the title through an argument-safe API. If only a shell is available, write the title to a temporary file and read that file as a single quoted argument instead of embedding the generated title directly in the command.
- Keep the issue title concise and specific.
- If `gh` is not installed, not authenticated, or the repository remote cannot be resolved by `gh`, do not create the issue and explain the blocking step.
- Do not commit, push, or modify project files as part of this workflow.

Implementation:

- Check for an argument first.
- Otherwise, review the current discussion for a need, problem or decision worth an issue.
- Otherwise, inspect staged files with `git diff --cached --name-status` and staged content with `git diff --cached`.
- Otherwise, ask the user for a description.
- Generate the final title and body.
- Write the generated title to `<title-file>` and the generated body to `<body-file>`.
- Create the issue without embedding generated Markdown in the shell command:

```text
gh issue create --title "$(cat <title-file>)" --body-file <body-file>
```

- Show the created issue URL and the source that informed it.

After the issue is created, if it describes a new feature or a breaking change, suggest the next steps: create the branch with `/create-branch <issue number>`, then the OpenSpec change (see the « Quand utiliser OpenSpec » section of `docs/guide/guide-contributeur.md`).
