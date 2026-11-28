# Proposal

Issue : [#1444](https://github.com/dnum-mi/vue-dsfr/issues/1444)

## Why

Les assistants IA écrivent de plus en plus de code VueDsfr, mais le site de documentation (<https://vue-ds.fr>) ne leur offre aucun point d’entrée lisible par une machine. Ils doivent donc deviner l’API des composants ou extraire du HTML les props et les exemples. Le format `llms.txt` répond à ce besoin, et `vitepress-plugin-llms` le génère au build en incluant le code des démos, qui est la partie la plus utile pour écrire du code.

En vérifiant le plugin, on a trouvé deux défauts de la configuration actuelle, qui rendraient l’index faux s’ils n’étaient pas corrigés en même temps :

- **Des fichiers internes sont publiés.** Faute de `srcExclude`, `AGENTS.md`, `CLAUDE.md`, `LICENSE.md`, `README.md` et tout `openspec/` sont publiés comme pages du site. `CHANGELOG.md` est aussi publié, mais il s’adresse aux utilisateurs et le reste.
- **Le plugin interprète mal une règle de réécriture.** Il résout `'docs/:splat*': ':splat*'` autrement que VitePress : `docs/guide/icones.md` donnerait `guideicones.md` au lieu de `guide/icones.md`.

## What Changes

- **Génération de `llms.txt`, `llms-full.txt` et d’un `.md` par page** à la racine du site publié, avec `vitepress-plugin-llms`, ajouté en devDependency :
  - L’index reprend l’ordre de la `sidebar` existante.
  - Les liens sont absolus, vers `https://vue-ds.fr`.
  - Le titre et la description sont en français.
  - Les pages composants incluent le code des démos et des types importé par `<<<`, mais pas l’implémentation `.vue` des composants (voir `design.md`, D5).
- **Exclusion des fichiers internes au dépôt** avec un `srcExclude` dans `.vitepress/config.ts`. Ils ne sont plus publiés comme pages, et ne se retrouvent donc ni dans `llms.txt` ni dans `llms-full.txt`.
- **Remplacement de l’objet `rewrites` par une fonction équivalente**, que VitePress et le plugin interprètent de la même manière. Les URL des pages existantes ne changent pas.
- **Signalement en amont** des deux défauts du plugin : résolution des `rewrites`, et inclusions `<<<` consécutives perdues (voir `design.md`).

### Hors périmètre

- La réécriture du contenu des pages pour les adapter aux LLM. Les balises `<llm-exclude>` ne servent qu’à exclure l’implémentation `.vue` des composants (voir `design.md`, D5).
- La documentation du Storybook (`storybook.vue-ds.fr`).

## Capabilities

### New Capabilities

- `documentation-site` : le contenu publié par le site de documentation VitePress, c’est-à-dire les pages publiées, les fichiers du dépôt exclus de la publication, la stabilité des URL et les fichiers destinés aux LLM (`llms.txt`, `llms-full.txt`, versions Markdown des pages).

### Modified Capabilities

Aucune.

## Impact

- **`.vitepress/config.ts`** : ajout du plugin dans `vite.plugins`, `srcExclude`, passage de `rewrites` à une fonction.
- **`package.json`** et **`pnpm-lock.yaml`** : nouvelle devDependency `vitepress-plugin-llms`, et option `changelogTitle` de `@semantic-release/changelog`, pour que `CHANGELOG.md` garde un titre à chaque release.
- **Pages de documentation** : lignes vides autour des `<<<` et balises `<llm-exclude>` autour des `<<< Xxx.vue` dans 87 fichiers `.md` de `src/` et de `docs/`, sans changement du rendu HTML. Titre ajouté à `DsfrCallout.md`, `DsfrCheckbox.md` et `DsfrCheckboxSet.md`.
- **Documentation** : `docs/guide/pour-commencer.md` indique aux utilisateurs l’adresse des fichiers LLM.
- **Site publié** : nouveaux fichiers `llms.txt`, `llms-full.txt` et `*.md` à côté des pages HTML. Chaque page reçoit une balise `<link rel="alternate" type="text/markdown">`, et la page d’accueil reçoit une indication à destination des LLM.
- **Pages supprimées du site** : `/AGENTS`, `/CLAUDE`, `/LICENSE`, `/README` et `/openspec/**`. `/CHANGELOG` reste publié. Aucune page de la documentation ne pointe vers elles, mais d’éventuels liens externes seront cassés.
- **Aucun impact** sur la bibliothèque (`src/`), son API ou son build.
