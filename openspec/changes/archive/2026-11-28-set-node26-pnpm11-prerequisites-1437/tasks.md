# Tasks

## 1. Configuration du projet

- [x] 1.1 Passer `volta.node` à `26.13.1` dans `package.json`, puis vérifier que `node --version` affiche `v26.13.1` dans le dépôt (Volta installe la version au premier appel)
- [x] 1.2 Remplacer `engines.node` par `^24.22.1 || >=26.13.0` dans `package.json`, et vérifier que `pnpm install --frozen-lockfile` passe sans avertissement d’`engines` sous Node 26.13.1
- [x] 1.3 Sous Node 26.13.1, lancer `pnpm test` et `pnpm build`, et vérifier que les deux passent

## 2. CI

- [x] 2.1 Passer `node-version` de 24 à 26 dans `run-tests.yml`, `publish-release.yml`, `publish-release-next.yml` et `publish-release-beta.yml`, puis vérifier avec `git grep -n "node-version" .github/workflows` qu’il ne reste que des 26
- [x] 2.2 Vérifier que la version de pnpm des workflows (`version: 11.21.0`) est identique à `packageManager`

## 3. Guide contributeur

- [x] 3.1 Dans `docs/guide/guide-contributeur.md`, mettre à jour les pré-requis (Node.js 26, pnpm 11.21.0), le script d’installation Ubuntu (`setup_26.x`), le résultat attendu avec Volta (`26.x.x`) et la procédure Corepack
- [x] 3.2 Mettre à jour le bloc « Vérifier les versions » de la section « Résolution des problèmes courants » (`node --version  # 26.x`, `pnpm --version  # 11.21.0`), puis vérifier le rendu avec `pnpm docs:build`
- [x] 3.3 Ajouter l’installation explicite de Corepack (`npm install -g corepack`) avant `corepack enable`, car Node.js ne le fournit plus depuis la version 25, avec la consigne pour Volta et l’alternative `npm install -g pnpm@11.21.0`, retirer `corepack use` (qui modifie `package.json`), puis vérifier sur un Node.js 26 sans Corepack que la procédure fonctionne

## 4. Nettoyage

- [x] 4.1 Supprimer `.docker/` (`Dockerfile`, `docker-compose.dev.yml`), puis vérifier avec `git grep -n -i docker` qu’aucun fichier suivi n’y fait référence, hors `CHANGELOG.md`
- [x] 4.2 Vérifier avec `git grep` qu’aucun fichier suivi ne présente Node.js 16, 22 ou 24, ou pnpm 10, comme pré-requis de développement, hors `CHANGELOG.md`, lockfile et plage `engines.node`

## 5. Vérification d’ensemble

- [x] 5.1 Lancer `pnpm lint` et `pnpm exec openspec validate --all --strict`, et vérifier que les deux passent
- [x] 5.2 Préparer le commit de `engines.node` en type `feat` (version mineure, voir `design.md` D3) et les autres en `ci`, `build` ou `docs`, puis vérifier avec `/commit-staged` que les messages respectent les conventions du projet

## Workflow follow-up

- Une fois la PR ouverte, vérifier que la CI passe sous Node 26.
- Après publication, vérifier que les notes de version mentionnent la plage `^24.22.1 || >=26.13.0`.
- Archiver ce change au dernier commit de la PR, une fois la revue terminée (`/openspec-archive-change`).
