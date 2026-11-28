# Tasks

## 1. Contrôle CI

- [x] 1.1 Ajouter le job `check-openspec-archived` à `.github/workflows/check-openspec-change.yml` (checkout avec `fetch-depth: 0`, changes actifs touchés par la PR via `git diff --name-only <base>...<head>`, échec avec un message qui demande l’archivage en dernier commit) ; vérifier en local, avec un script qui rejoue la logique, les cas « change actif ajouté », « change archivé », « aucun change » et « change actif sur develop non touché »
- [x] 1.2 Lancer `pnpm lint` et vérifier qu’il ne signale aucune erreur sur le workflow

## 2. Documentation

- [x] 2.1 Expliquer dans la section « Workflow OpenSpec » de `docs/guide/guide-contributeur.md` que le contrôle d’archivage est rouge pendant la revue, et comment le rendre obligatoire dans la protection de `develop` ; vérifier le rendu avec `pnpm docs:build`

## 3. Vérification sur la PR

- [x] 3.1 Sur la PR de ce change, vérifier que `check-openspec-archived` échoue tant que le change est actif, avec le message attendu

## Workflow follow-up

- Archiver ce change en dernier commit de la PR, après la revue, et vérifier que `check-openspec-archived` passe alors au vert.
- Après la fusion, marquer `check-openspec-archived` comme obligatoire dans la protection de la branche `develop`.
