# Tasks

## 1. DsfrContainer

- [x] 1.1 Créer `src/components/DsfrContainer/DsfrContainer.types.ts` avec `DsfrContainerProps` (`from`, `fluid`, `tag`) et le type des points de rupture (`'sm' | 'md' | 'lg' | 'xl'`), et vérifier qu’il compile avec `pnpm type-gen`
- [x] 1.2 Créer `DsfrContainer.vue` (`<component :is="tag">`, classes calculées dans un `computed`, slot par défaut, voir design D6 et D7), et vérifier que `pnpm lint` ne signale rien sur le dossier
- [x] 1.3 Écrire `DsfrContainer.spec.ts` couvrant les exigences « Conteneur de mise en page », « Conteneur à partir d’un point de rupture », « Conteneur fluide » (avec et sans `from`), `tag` et les attributs transmis, et vérifier que `pnpm vitest run src/components/DsfrContainer` passe
- [x] 1.4 Écrire `DsfrContainer.stories.ts` (CSF3, contrôles pour `from`, `fluid` et `tag`), et vérifier que les stories s’affichent dans `pnpm dev`
- [x] 1.5 Écrire `DsfrContainer.md` et sa démo dans `docs-demo/` (structure, tableau des props, lien vers la grille), et vérifier le rendu de la page avec `pnpm docs:dev`
- [x] 1.6 Exporter le composant et ses types depuis `src/components/index.ts`, ajouter l’entrée `DsfrContainer` à la barre latérale de `.vitepress/config.ts` et à `docs/composants.md`, et vérifier que `pnpm check-exports` passe

## 2. DsfrGrid et DsfrGridItem

- [x] 2.1 Créer `src/components/DsfrGrid/DsfrGrid.types.ts` avec `DsfrGridColumnCount`, `DsfrGridSpan`, `DsfrGridAlign`, `DsfrGridProps` et `DsfrGridItemProps` (voir design D5), et vérifier qu’il compile avec `pnpm type-gen`
- [x] 2.2 Créer `DsfrGrid.vue` (`gutters`, `justify`, `align`, `tag`), et vérifier que `pnpm lint` ne signale rien sur le fichier
- [x] 2.3 Créer `DsfrGridItem.vue` : largeurs par palier avec `fr-col` quand `span` est absent ou vaut `'auto'` (design D3), décalages avec `offsetRight` qui produit la seule forme `--right` (design D4), `align` et `tag`, et vérifier que `pnpm lint` ne signale rien sur le fichier
- [x] 2.4 Écrire `DsfrGrid.spec.ts` avec un `describe('DsfrGrid')` et un `describe('DsfrGridItem')` couvrant chaque scénario de `specs/grid-layout/spec.md` relatif à la ligne et aux colonnes, dont `ul` > `li` et la fusion de `class`, et vérifier que `pnpm vitest run src/components/DsfrGrid` passe
- [x] 2.5 Vérifier que `<DsfrGridItem :span="13" />` est rejeté par `vue-tsc` (fichier temporaire, non commité, contrôlé avec `pnpm type-gen`), puis supprimer ce fichier
- [x] 2.6 Écrire `DsfrGrid.stories.ts` avec `component: DsfrGrid` et des `argTypes` combinés pour la ligne et les colonnes, appliqués aux items dans le `render` (design D8), et vérifier dans `pnpm dev` que les contrôles `span`, `md`, `offset` et `gutters` changent le rendu
- [x] 2.7 Écrire `DsfrGrid.md` (une page, un tableau de props par composant) et ses démos dans `docs-demo/` : colonnes égales, largeurs par palier, décalage à droite, grille en liste `ul` > `li` dans un `DsfrContainer`, avec la limite de `'auto'` après une largeur fixe (design, Risks), et vérifier le rendu avec `pnpm docs:dev`
- [x] 2.8 Exporter les deux composants et leurs types depuis `src/components/index.ts`, ajouter l’entrée `DsfrGrid` à la barre latérale de `.vitepress/config.ts` et à `docs/composants.md`, et vérifier que `pnpm check-exports` passe

## 3. Vérifications d’ensemble

- [x] 3.1 Vérifier que `pnpm lint` et `pnpm test` passent sur tout le dépôt
- [x] 3.2 Vérifier que `pnpm build` produit les trois composants dans `dist/` et leurs déclarations dans `types/`
- [x] 3.3 Vérifier que `pnpm docs:build` réussit et que les pages `/composants/DsfrContainer` et `/composants/DsfrGrid` figurent dans `llms.txt`
- [x] 3.4 Vérifier que `pnpm build-storybook` réussit

## Workflow follow-up

- Ouvrir la PR vers `develop` avec `/create-pr`, liée à l’issue #1461.
- Après la revue, archiver le change en dernier commit de la PR (`openspec archive dsfr-grid-components-1461`).
