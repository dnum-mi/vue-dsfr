# Tasks

## 1. Référence avant changement

- [x] 1.1 Construire le site sur l’état actuel (`pnpm docs:build`) et enregistrer la liste triée des pages HTML de `.vitepress/dist/` dans un fichier temporaire hors du dépôt. Vérification : le fichier liste toutes les pages publiées (127 au moment de la référence), dont `guide/icones.html` et `composants/DsfrAlert.html`.

## 2. Réécritures et exclusions

- [x] 2.1 Remplacer l’objet `rewrites` de `.vitepress/config.ts` par une fonction équivalente (design D2), documentée par un JSDoc en français. Vérification : `pnpm docs:build` réussit, et la liste des pages HTML est identique à celle de la tâche 1.1.
- [x] 2.2 Ajouter un `srcExclude` pour `AGENTS.md`, `CLAUDE.md`, `LICENSE.md`, `README.md` et `openspec/**` (design D3). Vérification : après `pnpm docs:build`, la différence avec la liste de la tâche 1.1 se limite aux pages `AGENTS`, `CLAUDE`, `LICENSE`, `README` et `openspec/**`.

- [x] 2.3 Garder `CHANGELOG.md` publié, configurer `changelogTitle: '# Notes de version'` pour `@semantic-release/changelog` dans `package.json` et ajouter ce titre en tête de `CHANGELOG.md` (design D3). Vérification : après `pnpm docs:build`, `CHANGELOG.html` existe, `llms.txt` contient un lien vers `https://vue-ds.fr/CHANGELOG.md` et ce fichier existe dans le site construit, avec le titre « Notes de version ».

## 3. Génération des fichiers LLM

- [x] 3.1 Ajouter `vitepress-plugin-llms` en devDependency avec `pnpm add -D`. Vérification : `package.json` et `pnpm-lock.yaml` sont à jour, et `pnpm install --frozen-lockfile` réussit.
- [x] 3.2 Enregistrer le plugin dans `vite.plugins` avec `domain: 'https://vue-ds.fr'`, un `title` et une `description` en français, et `ignoreFiles: ['docs/_frame.md']` (design D3 et D4). Vérification : `pnpm docs:build` produit `llms.txt` et `llms-full.txt` à la racine de `.vitepress/dist/`, ainsi que `composants/DsfrAlert.md` et `guide/icones.md`, sans avertissement `[remark-include]`.
- [x] 3.3 Vérifier le contenu de `llms.txt` par rapport à la spec : sections et ordre de la barre latérale, liens absolus, aucun lien vers `/_frame`, `/openspec`, `/AGENTS` ou `/CLAUDE`. Vérification : chaque lien de `llms.txt`, une fois le domaine retiré, correspond à un fichier de `.vitepress/dist/`, contrôlé par un script ponctuel.
- [x] 3.4 Isoler chaque ligne `<<<` par des lignes vides dans les `.md` de `src/` et de `docs/`, et entourer de `<llm-exclude>` les `<<< Xxx.vue` des composants (design D5). Vérifier ensuite le contenu de `llms-full.txt` et de `composants/DsfrAlert.md` : le code de `DsfrAlertDemo.vue` et de `DsfrAlert.types.ts` est présent, celui de `DsfrAlert.vue` est absent, aucune directive `<<<` ni balise `<Story>` ne subsiste, et la page HTML affiche toujours l’onglet `DsfrAlert.vue`. Vérification : `grep -c '^<<<'` et `grep -c '<Story'` renvoient 0 sur ces fichiers.
- [x] 3.5 Relever la taille de `llms-full.txt` et le nombre de jetons affiché par le plugin. Vérification : la taille et la décision du design D5 sont indiquées dans la description de la PR.
- [x] 3.7 Ajouter un titre `#` à `DsfrCallout.md`, `DsfrCheckbox.md` et `DsfrCheckboxSet.md`, et configurer un gabarit `llms.txt` avec l’intertitre « Sommaire » (design D6). Vérification : `llms.txt` ne contient ni « Untitled » ni « Table of Contents ».
- [x] 3.6 Lancer `pnpm docs:dev` et ouvrir une page composant. Vérification : la page et sa démo s’affichent comme avant, sans erreur dans la console.

## 4. Documentation et suivi

- [x] 4.1 Mentionner `llms.txt` et `llms-full.txt` dans `docs/guide/pour-commencer.md`, avec les adresses `https://vue-ds.fr/llms.txt` et `https://vue-ds.fr/llms-full.txt`, pour les utilisateurs qui codent avec un assistant IA. Vérification : la mention apparaît dans la page construite et les liens pointent vers des fichiers produits par le build.
- [x] 4.2 Rédiger le signalement des deux défauts de `vitepress-plugin-llms` (résolution de `docs/:splat*`, et inclusions `<<<` consécutives perdues) (constat, reproduction minimale, cause probable). Vérification : le texte est remis au mainteneur, qui le publiera lui-même sur le dépôt du plugin, et son lien sera ajouté à la PR.
- [x] 4.3 Lancer `pnpm lint`. Vérification : aucune erreur sur `.vitepress/config.ts` ni sur la documentation modifiée.

## Workflow follow-up

- Archiver le change en dernier commit de la PR, après la revue.
