# Tasks

## 1. Props et rendu

- [x] 1.1 Ajouter `legendHint`, `legendVisible`, `legendHintVisible` et `wrapperClass` à `DsfrMultiSelectProps` dans `DsfrMultiselect.types.ts`, avec `legendVisible` et `legendHintVisible` à `true` dans `withDefaults` (design D3), et vérifier que `pnpm type-gen` ne signale aucune erreur
- [x] 1.2 Transmettre la légende par le slot `legend` de `DsfrFieldset` dans un `<span>` masquable, uniquement quand la prop ou le slot `legend` est renseigné (design D1), passer `legendHint` et `hintClass` à `DsfrFieldset` (D2), et ajouter `wrapperClass` au conteneur (D4) ; vérifier que `pnpm lint` ne signale rien sur le dossier
- [x] 1.3 Écrire dans `DsfrMultiselect.spec.ts` un test par scénario de `specs/rich-select/spec.md` (légende par prop et par slot, description avec et sans légende, masquages indépendants, `wrapperClass`, rendu par défaut), vérifier qu’ils échouent sur la version précédente pour les comportements nouveaux, et que `pnpm vitest run src/components/DsfrMultiselect` passe

## 2. Documentation et stories

- [x] 2.1 Documenter les quatre props et le slot `legend` dans `DsfrMultiselect.md`, et vérifier le rendu avec `pnpm docs:build`
- [x] 2.2 Ajouter les nouvelles props aux `argTypes` et à une story de `DsfrMultiSelect.stories.ts`, et vérifier que `pnpm vitest run --project=storybook src/components/DsfrMultiselect` passe

## 3. Vérifications d’ensemble

- [x] 3.1 Vérifier que `pnpm lint` et `pnpm test` passent sur tout le dépôt

## Workflow follow-up

- Ouvrir la PR vers `develop` avec `/create-pr`, liée à l’issue #1468.
- Après la revue, archiver le change en dernier commit de la PR.
