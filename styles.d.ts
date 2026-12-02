// Déclaration de l’export `@gouvminint/vue-dsfr/styles`, qui pointe vers une feuille de style.
// Sans elle, TypeScript (6 et suivants, ou avec `noUncheckedSideEffectImports`) refuse
// `import '@gouvminint/vue-dsfr/styles'` : la déclaration `*.css` de `vite/client`
// ne couvre pas ce sous-chemin, qui ne se termine pas par `.css`.
export {}
