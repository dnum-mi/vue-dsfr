# Design

## Context

- VitePress est lancé depuis la racine du dépôt (`srcDir` implicite `.`). Les pages viennent de trois endroits, et `rewrites` leur donne leur URL publique :

  ```text
  docs/:splat*                    -> :splat*
  src/components/:comp/:comp.md   -> composants/:comp.md
  src/components/DsfrButton/DsfrButtonGroup.md       -> composants/DsfrButtonGroup.md
  src/components/DsfrSegmented/DsfrSegmentedSet.md   -> composants/DsfrSegmentedSet.md
  src/composables/:comp           -> composables/:comp
  ```

- Il n’y a pas de `srcExclude`. Un build produit aussi `AGENTS.html`, `CLAUDE.html`, `CHANGELOG.html`, `LICENSE.html`, `README.html` et `openspec/**`. Les dossiers cachés (`.agents/`, `.github/`) ne sont pas publiés. Aucune page de la documentation ne pointe vers ces fichiers.
- Les pages composants incluent leurs démos et leurs sources avec `<<< docs-demo/XxxDemo.vue [titre]` et `<<< Xxx.vue`, à l’intérieur de blocs `::: code-group`, à côté de balises `<Story>`.
- Le site est déployé sur Netlify (`netlify.toml`, `public/_redirects`), à l’adresse `https://vue-ds.fr`.
- Nous avons vérifié `vitepress-plugin-llms` 1.15.0 en lisant son code et en testant sa résolution des réécritures avec la même version de `path-to-regexp` (6.x). Les constats sont les suivants :
  - **Inclusions** : il résout `<<<` (chemin relatif au `.md`, titre `[…]` accepté) et `<!--@include:-->`.
  - **Réécritures** : il lit `userConfig.rewrites` sous forme d’objet ou de fonction.
  - **Index** : il construit `llms.txt` à partir de `themeConfig.sidebar`, y compris une sidebar en objet, et ajoute une section pour les pages non listées.
  - **Exclusions** : `ignoreFiles` est comparé au **chemin source** relatif à `srcDir`, pas à l’URL réécrite.
  - **Réglages par défaut** : `stripHTML: true`, `injectLLMHint: true` (indication ajoutée à la page d’accueil), `excludeIndexPage: true`, et une balise `<link rel="alternate" type="text/markdown">` ajoutée à chaque page.
  - **Défaut 1** : `'docs/:splat*': ':splat*'` donne `guideicones.md` pour `docs/guide/icones.md`. VitePress compile `'/' + to` avec `validate: false`, ce que le plugin ne fait pas. Signalé en amont : [okineadev/vitepress-plugin-llms#157](https://github.com/okineadev/vitepress-plugin-llms/issues/157).
  - **Défaut 2**, découvert pendant l’implémentation : quand plusieurs lignes `<<<` se suivent sans ligne vide, elles forment un seul paragraphe, et le plugin le remplace par la **dernière** inclusion seulement. Les autres lignes sont perdues, y compris un `:::` de fermeture collé à la ligne. Au premier build, 81 inclusions étaient perdues dans 73 fichiers, presque toutes des `<<< Xxx.vue`. Aucune démo n’était concernée. Signalé en amont : [okineadev/vitepress-plugin-llms#158](https://github.com/okineadev/vitepress-plugin-llms/issues/158).

## Goals / Non-Goals

**Goals:**

- Obtenir les fichiers LLM sans écrire de générateur maison, avec un réglage minimal.
- Partager une seule résolution des URL entre VitePress et le plugin.

**Non-Goals:**

- Corriger le plugin dans ce change. On contourne le défaut ici et on le signale en amont.
- Ajouter une vérification en CI du contenu des fichiers LLM. Une vérification manuelle au build suffit pour cette première version.

## Decisions

### D1. `vitepress-plugin-llms` plutôt qu’un fichier statique ou un script maison

- **Pourquoi** : il résout les `<<<`, ce qui inclut les démos sans travail supplémentaire. Il réutilise aussi la `sidebar` comme index.
- **Alternatives écartées** :
  - **`public/llms.txt` écrit à la main** : il dériverait à chaque nouveau composant, et ne produirait pas de contenu complet.
  - **Script maison dans `buildEnd`** : il faudrait réimplémenter la résolution des inclusions et des réécritures. On ne l’envisage que si le plugin ne convient plus.

### D2. `rewrites` devient une fonction

On remplace l’objet par une fonction pure `(page: string) => string | undefined`, qui reproduit exactement les règles actuelles :

```text
docs/<x>                        -> <x>
src/components/<dossier>/<F>.md -> composants/<F>.md
src/composables/<x>             -> composables/<x>
sinon                           -> undefined (pas de réécriture)
```

- **Pourquoi** : VitePress et le plugin appellent tous les deux la fonction sans passer par `path-to-regexp`, donc ils ne peuvent plus diverger. La fonction reste lisible et se teste isolément.
- **Alternative écartée** : garder l’objet et réécrire la règle `docs/` sous la forme `docs/:splat+` → `/:splat+`. Pour le plugin, cela produirait un `/` initial, mais cela dépendrait du comportement précis de deux versions de `path-to-regexp`, et c’est fragile.
- **Point d’attention** : malgré son écriture, la règle `src/components/:comp/:comp.md` n’impose pas que le fichier porte le nom de son dossier. Avec `path-to-regexp` 6, le second `:comp` remplace le premier, si bien que tout fichier `.md` d’un dossier de composant est publié sous `composants/` (par exemple `DsfrAccordion/DsfrAccordionsGroup.md`). La fonction reproduit ce comportement réel, ce qui rend inutiles les deux exceptions `DsfrButtonGroup` et `DsfrSegmentedSet`. Une première version qui imposait le nom du dossier a cassé 37 liens au build.

### D3. `srcExclude` pour les fichiers internes, `ignoreFiles` pour les pages techniques

- **`srcExclude`** : `AGENTS.md`, `CLAUDE.md`, `LICENSE.md`, `README.md`, `openspec/**`. Ces pages ne doivent pas exister sur le site : les exclure dès la source les retire à la fois du site et des fichiers LLM.
- **`CHANGELOG.md` reste publié**, à `/CHANGELOG`, et figure dans les fichiers LLM. Contrairement aux autres, il s’adresse aux utilisateurs de la bibliothèque, et il est utile à un assistant IA pour savoir dans quelle version une fonctionnalité est apparue. Il ne pèse que 6 kB. Comme il n’est pas dans la barre latérale, `llms.txt` le range dans la section « Other ».
- **Titre du changelog** : `@semantic-release/changelog` insère chaque nouvelle version en tête du fichier, sans titre, et la page apparaissait comme « Untitled ». On configure son option `changelogTitle` à `# Notes de version` : à chaque release, le plugin retire ce titre s’il est en tête, puis le replace au-dessus des nouvelles notes. Le titre est aussi ajouté dès maintenant à `CHANGELOG.md`.
- **`ignoreFiles`** du plugin : `docs/_frame.md`. Cette page doit rester publiée pour whyframe, mais elle n’a pas sa place dans les fichiers LLM. Les motifs portent sur le chemin source, pas sur l’URL.
- **Alternative écartée** : tout passer par `ignoreFiles`. Les pages internes resteraient alors publiées sur le site.

### D4. Réglages du plugin

| Réglage | Valeur | Raison |
| --- | --- | --- |
| `domain` | `https://vue-ds.fr` | liens absolus, utilisables hors du site |
| `title` / `description` | en français | contenu produit pour le projet |
| `stripHTML` | `true` (par défaut) | retire `<Story>`, `<VIcon>`, `<script setup>` |
| `injectLLMHint` | `true` (par défaut) | indication sur la page d’accueil, sans effet visible |
| autres | valeurs par défaut | |

Le plugin est ajouté à `vite.plugins`, après `whyframe` et `hmrFix`, et il est actif en `docs:dev` comme en `docs:build`.

### D5. Contenu des fichiers LLM : démos et types, sans l’implémentation

Mesure au premier build : `llms-full.txt` pesait 630 kB (environ 149 000 jetons), alors même que le défaut 2 faisait perdre la plupart des `.vue`. Inclure toutes les sources aurait encore alourdi le fichier, avec un contenu peu utile pour écrire du code avec VueDsfr.

Décision :

- **Démos et types inclus** : ce sont eux qui montrent comment utiliser un composant.
- **Implémentation exclue** : dans les `.md` de `src/components/`, chaque `<<< Xxx.vue` ou `<<< ./Xxx.vue` est entouré de `<llm-exclude>`. Le plugin retire ces balises de la page HTML, qui continue d’afficher l’onglet, et retire leur contenu des fichiers LLM.
- **Une ligne vide autour de chaque `<<<`**, dans tous les `.md` qui en contiennent (`src/` et `docs/`) : chaque inclusion devient un paragraphe à part, ce qui contourne le défaut 2. La modification a été faite par un script ponctuel, et le rendu HTML ne change pas.
- Les inclusions de `demo-app/` (recettes), des composables (`useXxx.ts`) et de `injection-key.ts` restent incluses.

Résultat : 613 kB, environ 144 000 jetons.

**Alternatives écartées** :

- **Tout inclure** : fichier nettement plus lourd, pour un contenu (l’implémentation) dont un assistant n’a pas besoin pour utiliser les composants.
- **Retirer toute la section « Code source »** : on perdait les types, qui sont utiles.
- **Garder l’état du premier build** : son contenu dépendait du défaut 2 et aurait changé à sa correction.

### D6. Titres et sommaire

- **Titres manquants** : `DsfrCallout`, `DsfrCheckbox` et `DsfrCheckboxSet` n’avaient pas de titre `#`, et apparaissaient comme « Untitled » dans `llms.txt`. On leur ajoute un titre au format des autres pages, ce qui ajoute aussi un titre visible sur le site.
- **Sommaire en français** : un `customLLMsTxtTemplate` reprend le gabarit par défaut du plugin, avec « Sommaire » à la place de « Table of Contents ». L’intertitre « Other » des pages hors barre latérale est écrit en dur dans le plugin et ne peut pas être modifié.

## Risks / Trade-offs

- **[Des liens externes vers `/README`, `/LICENSE`… seront cassés]** → Aucune page du site ne pointe vers eux, et leur contenu reste consultable sur GitHub. `/CHANGELOG` reste publié.
- **[La fonction `rewrites` peut diverger des règles actuelles]** → On compare la liste des pages HTML produites avant et après le changement : seules les pages exclues doivent disparaître.
- **[Le plugin peut évoluer ou être abandonné]** → La dépendance ne concerne que le site. La retirer supprime les fichiers LLM sans affecter la documentation HTML.
- **[`<<<` sur un fichier absent produit un avertissement, pas une erreur]** → On relit les avertissements `[remark-include]` du build pendant la vérification.

## Migration Plan

Il n’y a pas de migration pour les utilisateurs de la bibliothèque. Au déploiement, Netlify publie les nouveaux fichiers et retire les pages exclues. Pour revenir en arrière, on annule le commit.

## Open Questions

- Faut-il ajouter plus tard une vérification en CI (présence de `llms.txt`, absence de `openspec/` dans la sortie) ? On en décidera selon la stabilité du plugin.
