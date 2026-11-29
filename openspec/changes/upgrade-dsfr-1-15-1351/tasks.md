# Tasks

Le code des groupes 1 à 4 existe déjà sur la branche : chaque tâche consiste à vérifier qu’il respecte la spec, et à corriger l’écart s’il y en a un. Seul le groupe 2 contient du travail nouveau (tâche 2.3).

## 1. Dépendance au DSFR et documentation utilisateur

- [ ] 1.1 Vérifier que `package.json` déclare `@gouvfr/dsfr` en `1.15.2`, sans plage, et que `pnpm install --frozen-lockfile` résout cette version (`pnpm why @gouvfr/dsfr`)
- [ ] 1.2 Vérifier que le paquet publié ne contient ni `.dsfr.yml` ni contournement du `preinstall` (`pnpm pack --dry-run` : aucun `.dsfr.yml`, aucun script d’installation ajouté)
- [ ] 1.3 Vérifier dans `docs/guide/pour-commencer.md` les étapes CGU (npm, pnpm, yarn, bun), l’autorisation pnpm ≥ 10, `DSFR_ACCEPT_LICENSE` et la mise à jour des CGU ; `pnpm docs:build` sans lien mort
- [ ] 1.4 Vérifier que la section 10.x de `docs/guide/migrations.md` précède la 9.x et couvre l’installation, la CI/CD et le type par défaut de `DsfrBadge`

## 2. Environnement de développement

- [ ] 2.1 Vérifier que `run-tests.yml`, `publish-release.yml`, `publish-release-next.yml` et `publish-release-beta.yml` posent `DSFR_ACCEPT_LICENSE: '1'` sur l’étape `pnpm install`, et que le job d’installation de la PR #1420 passe
- [ ] 2.2 Vérifier que `netlify.toml` définit `DSFR_ACCEPT_LICENSE = "1"` et que l’aperçu Netlify de la PR #1420 se construit
- [ ] 2.3 Ajouter au guide contributeur (instructions d’installation, avant `pnpm install`) l’acceptation des CGU du DSFR (`pnpm create @gouvfr/dsfr`) et rappeler que `.dsfr.yml` reste ignoré par git ; vérifier que `.dsfr.yml` figure dans `.gitignore` et que `pnpm docs:build` passe

## 3. Badges et indicateur d’étapes

- [ ] 3.1 Vérifier que `DsfrBadge.spec.ts` couvre le type `standard` par défaut, le type `info` explicite et `tagName` (`p` par défaut, `span`) ; `pnpm test` sur ce fichier
- [ ] 3.2 Vérifier que `DsfrBadgeGroup.spec.ts` couvre le markup `ul.fr-badges-group > li > span.fr-badge`, l’ordre des badges, le `span` forcé et la transmission de `class` et `style` ; `pnpm test` sur ce fichier
- [ ] 3.3 Vérifier l’export de `DsfrBadgeGroup` et de ses types (`pnpm check-exports`) et sa page de documentation dans `pnpm docs:build`
- [ ] 3.4 Vérifier que `DsfrStepper.spec.ts` couvre le libellé « Étape N sur M », le `h2` par défaut et chaque valeur de `titleTag` ; `pnpm test` sur ce fichier

## 4. Cases à cocher indéterminées

- [ ] 4.1 Vérifier que `DsfrCheckbox.spec.ts` couvre `indeterminate` à vrai et à faux, et une case à la fois cochée et indéterminée sans modification de `modelValue` ; `pnpm test` sur ce fichier
- [ ] 4.2 Vérifier que `DsfrCheckboxSet.spec.ts` couvre la transmission de `indeterminate` à la seule option concernée ; `pnpm test` sur ce fichier

## 5. Intégration

- [ ] 5.1 Lancer `pnpm lint`, `pnpm test`, `pnpm build` et `pnpm exec openspec validate upgrade-dsfr-1-15-1351 --strict`, et vérifier que tout passe
- [ ] 5.2 Vérifier que `check-openspec-change` ne signale plus d’avertissement sur la PR #1420

## Workflow follow-up

- Archiver le change en dernier commit de la PR #1420, après la revue (`/openspec-archive-change`).
