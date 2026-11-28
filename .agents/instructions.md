# Instructions de codage IA pour VueDsfr

## Vue d’ensemble du projet

VueDsfr est une bibliothèque de composants Vue 3 qui porte le Système de Design Français (DSFR) vers Vue.js. Elle fournit ~50 composants accessibles et prêts pour la production suivant les normes de design du gouvernement français.

## Pour les tâches demandées

Voir le fichier [`tasks.md`](tasks.md) pour les instructions spécifiques aux tâches.
Avant toute modification, identifier la skill pertinente dans `skills/` et lire son `SKILL.md` ainsi que son `tasks.md`.

## Architecture et structure des fichiers

### Organisation des composants

- **Emplacement** : `src/components/Dsfr*/`
- **Fichiers par composant** :
  - `DsfrComponent.vue` - Composant principal
  - `DsfrComponent.types.ts` - Interfaces TypeScript
  - `DsfrComponent.spec.ts` - Tests unitaires (Vitest)
  - `DsfrComponent.stories.ts` - Stories Storybook
  - `DsfrComponent.md` - Documentation du composant
  - `docs-demo/` - Composants de démonstration pour la docs

### Répertoires clés

- `src/components/` - Tous les composants DSFR (exportés via `index.ts`)
- `src/composables/` - Composables Vue partagés (useScheme, useTabs, useCollapsable)
- `src/utils/` - Fonctions utilitaires
- `meta/` - Outils de build (auto-import, résolveur de composants)
- `demo-app/` - Application de développement/démonstration
- `docs/` - Documentation VitePress
- `tests/unit/` - Utilitaires et configuration des tests
- `dist/`, `lib/`, `types/`, `meta-dts/`, `storybook-static/` - Artefacts générés à ne pas modifier manuellement sauf demande explicite de build ou de release

## Workflow de développement

### Commandes de build et exécution

```bash
pnpm install              # Installer les dépendances (utiliser pnpm, pas npm/yarn)
pnpm dev                  # Démarrer le serveur de développement Storybook (:6006)
pnpm demo                 # Démarrer l'app de démonstration (:5173)
pnpm docs:dev            # Démarrer la documentation VitePress (:4173)
pnpm build               # Builder la bibliothèque vers dist/
pnpm test                # Exécuter les tests unitaires Vitest
pnpm coverage            # Exécuter les tests avec couverture
pnpm lint                # Exécuter ESLint
pnpm format              # Corriger automatiquement ESLint
```

### Contournement temporaire Storybook

- `pnpm run build-storybook` ne lance pas le binaire Storybook de la racine directement.
- Le build Storybook passe par le sous-répertoire `.storybook-build/`, qui embarque une version isolée de `vite@7`.
- Ce contournement est **temporaire**.
- Raison principale : avec `vite@8`/Rolldown, le build Storybook échoue sur `[UNSUPPORTED_FEATURE] Bundling CSS is no longer supported` (rolldown/rolldown#4271). Storybook 10.5.7 n'a pas encore corrigé ce bug avec rolldown.
- Raison secondaire de l'isolation via **npm** (pas pnpm) : pnpm 11 introduit `pnpm-workspace.yaml` pour `allowBuilds` ; sa présence met pnpm en mode workspace, ce qui empêche la création d'un `node_modules` isolé dans les sous-répertoires via `pnpm --dir`. npm ignore ce fichier et installe correctement de façon isolée.
- Tant que ces bugs ne sont pas corrigés, il ne faut pas "simplifier" ce montage ni supprimer `.storybook-build/`.
- Dès que Storybook corrigera le problème rolldown, il faudra **revenir sur ce contournement** :
  - supprimer `.storybook-build/`
  - remettre `build-storybook` sur un appel Storybook standard depuis la racine (`storybook build`)
  - vérifier que le build fonctionne de nouveau avec la stack principale du projet

### Pattern de création de composant

1. Créer le répertoire `src/components/DsfrNewComponent/`
2. Ajouter les fichiers : `DsfrNewComponent.vue`, `.types.ts`, `.spec.ts`, `.stories.ts`, `.md`
3. Exporter depuis `src/components/index.ts` (types et composant)
4. Ajouter à `src/index.ts` s'il s'agit d'une nouvelle exportation racine
5. Exécuter `pnpm check-exports` pour vérifier les exportations

Avant de créer ou modifier un composant, inspecter un composant voisin comparable pour reprendre les conventions locales de props, stories, tests, exports et documentation.

### Patterns TypeScript

- **Interface props** : `DsfrComponentProps` dans `.types.ts`
- **Ref composant** : Utiliser `InstanceType<typeof Component>['$props']` pour les types complexes
- **Clés d'injection** : Définir dans `injection-key.ts` pour la communication entre composants
- **Types composables** : Exporter l'implémentation et les interfaces de types de retour

### Patterns de test

- **Fichier de test** : `*.spec.ts` colocalisé avec le composant
- **Configuration** : `tests/unit/vitest-setup.ts` configure Vue Test Utils + jsdom
- **Mocking** : Utiliser `vi.mock()` pour les dépendances externes
- **Test de composant** : Monter avec `mount(Component, { props })`

### Intégration du style et DSFR

- **Imports CSS** : Les composants importent depuis les modules CSS `@gouvfr/dsfr`
- **Support du thème** : Utiliser le composable `useScheme` pour les modes clair/sombre
- **Accessibilité** : Tous les composants suivent les standards d'accessibilité DSFR
- **Icônes** : Utiliser le composant `VIcon` avec @iconify/vue

### Workflow GitHub : Issues et Pull Requests

- **Issues obligatoires** : Toute PR doit être liée à une issue GitHub
- **Création d'issue** :
  - Utiliser `gh issue create` avec titre et description en français
  - **Ne pas exécuter la commande** - la fournir à l'utilisateur pour qu'il l'exécute
  - Format du titre de commit ou de PR associé : `type: 🔧 description courte` ou `type(scope): 🔧 description courte`
- **Nommage des branches** :
  - Suffixe obligatoire avec numéro d'issue : `{type}/{description-kebab-case}-{numéro-issue}`
  - Exemple : `fix/semantic-release-refactor-config-1172`
- **Pull Requests** :
  - Titre reprenant le message de commit principal
  - Corps commençant par Fixes avec référence à l'issue
  - Description détaillée du problème et de la solution
  - Branche cible : `develop` (sauf exceptions)

### Workflow OpenSpec

- **Quand l’utiliser** : voir la section « Quand utiliser OpenSpec » de `docs/guide/guide-contributeur.md`, seule référence sur le niveau d’obligation.
- **Déroulé** : issue → branche → change `openspec/changes/<nom>-<numéro-issue>/` → implémentation (`openspec-apply-change`) → PR → archivage du change en dernier commit de la PR, après la revue.
- **Règles de rédaction des changes** : `openspec/config.yaml`.

### Qualité du code et commits

- **Commits** : Suivre les commits conventionnels (voir [`commit-message.md`](commit-message.md))
- **Linting** : @antfu/eslint-config avec règles spécifiques à Vue
- **Pre-commit** : Husky exécute lint-staged sur `*.{vue,ts}`
- **CI** : GitHub Actions exécute les tests, le linting et la vérification de build

### Points d'intégration clés

- **Installation plugin** : `app.use(VueDsfr)` enregistre tous les composants mais cette utilisation est obsolète
- **Auto-import** : Utiliser `meta/component-resolver.js` avec `unplugin-vue-components`
- **Collections d'icônes** : Le binaire `vue-dsfr-icons` génère des collections d'icônes personnalisées
- **Initialisation DSFR** : Importer `src/init-dsfr.ts` pour configurer `window.dsfr`

### Patterns courants

- **Communication composants** : Utiliser `provide`/`inject` avec des clés d'injection
- **Gestion événements** : Émettre des événements personnalisés en kebab-case
- **Nommage slots** : Utiliser des noms de slots descriptifs (ex: `header`, `content`, `footer`)
- **Classes CSS** : Suivre les conventions BEM-like DSFR
- **Gestion erreurs** : Lever des erreurs descriptives pour les combinaisons de props invalides

### Documentation

- **Docs composants** : Écrire en français (standard DSFR), inclure des exemples d'usage
- **Stories** : Utiliser le format Storybook CSF3 avec `args`/`argTypes`
- **VitePress** : Site de documentation dans `docs/` avec références de composants

## 🛠️ Conventions Techniques

### Vue.js & Composition API

- **TOUJOURS** utiliser `<script setup lang="ts">`
- Préférer les `ref()` et `computed()` aux options API
- **Props & Emits** : Utiliser TOUJOURS la définition par types TypeScript
- **Props booléennes** : Ne pas utiliser `withDefaults` si la valeur par défaut est `false`
- Exposer les références nécessaires avec `defineExpose()`

#### ✅ Props & Emits - Bonnes pratiques

```vue
<!-- ✅ Correct - Types TypeScript -->
<script setup lang="ts">
// Props simples
const props = defineProps<{
  show?: boolean // false par défaut, pas besoin de withDefaults
  title?: string // undefined par défaut
  count?: number // undefined par défaut
}>()

// Emits avec types
const emit = defineEmits<{
  'update:modelValue': [value: string]
  close: []
  submit: [data: FormData]
}>()
</script>
```

```vue
<script setup lang="ts">
// Props avec defaults personnalisés
const props = withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}>(), {
  size: 'md', // --------  Valeur par défaut custom
  // disabled: false    // Pas besoin, false par défaut
})
</script>

<!-- ❌ Éviter - Syntaxe objet -->
<script setup>
const props = defineProps({
  show: { type: Boolean, default: false }, // Verbeux
  title: { type: String },
})
const emit = defineEmits(['update:show', 'close']) // Pas de typage
</script>
```

### Structure des composables

```typescript
export function useFeatureName () {
  const data = ref()
  const isLoading = ref(false)
  const error = ref()

  async function fetchData () {
    // logique
  }

  return {
    data: readonly(data),
    isLoading: readonly(isLoading),
    error: readonly(error),
    fetchData,
  }
}
```

### Linting et formatage

- Respecter TOUTES les règles ESLint configurées
- Pas de `console.*`
- Préférer les imports nommés aux imports par défaut
- Ordre alphabétique des imports

### TypeScript

- Types explicites pour toutes les props/interfaces
- Éviter `any`, utiliser `unknown` si nécessaire
- Utiliser les types génériques pour la réutilisabilité
- Interfaces plutôt que types pour les objets

## 🎯 Objectif

Ces instructions guident les agents IA (par exemple Copilot, Claude, Codex) pour générer un code cohérent avec les conventions du projet.
Le projet utilise **Vue 3 (Composition API)**, **TypeScript strict**, et **ESM** comme module system.

---

## 📝 Langue et Communication

Il s'agit d'un projet dédié aux sites officiels français. **Tout le contenu généré pour le projet doit être en français**.

Les instructions destinées aux agents IA peuvent être rédigées en anglais lorsqu'elles décrivent un workflow ou une commande. Cette exception ne s'applique pas aux contenus que l'agent produit ensuite pour le dépôt, GitHub ou les utilisateurs.

**Seules exceptions (en anglais)** :

- **Instructions IA et workflows internes** : fichiers de consignes et skills destinés aux agents
- **Noms de branches** : en anglais au format `type/description-kebab-case-numéro-issue` (ex: `feat/add-new-feature-1337`)
- **Noms de variables et fonctions** : camelCase/PascalCase (conventions dev internationales)
- **Noms de fichiers** : kebab-case en anglais (ex: `button-group.vue`)
- **Noms de classes CSS** : conventions DSFR (ex: `fr-btn`, `fr-header`)

**Toujours en français** :

- ✅ Messages de commit
- ✅ Commentaires dans le code
- ✅ Strings/labels/messages d'erreur visibles aux utilisateurs
- ✅ Documentation VitePress et JSDoc
- ✅ Documentation projet hors instructions IA
- ✅ Titres et descriptions d'issues GitHub
- ✅ Titres et descriptions de Pull Requests
- ✅ Discussions GitHub

---

## 🇫🇷 Typographie Française (règle globale)

**Ces règles s'appliquent partout** : code, commentaires, strings, documentation, commits.

### Ponctuation double

Appliquer une **espace insécable** avant les ponctuations doubles `:`, `;`, `!`, `?`

- ✅ `error : le champ est obligatoire` (espace insécable avant `:`)
- ❌ `error: le champ est obligatoire` (pas d'espace)

### Apostrophes

Utiliser la **curly apostrophe française** `’` (U+2019) dans les textes rédigés, jamais l'apostrophe ASCII `'`.

- ✅ `l’utilisateur`
- ❌ `l'utilisateur`
- Les identifiants, chaînes techniques, commandes, exemples de code et noms de fichiers peuvent conserver l'apostrophe ASCII si c'est nécessaire.

### Points de suspension

Utiliser `…` (U+2026) au lieu de `...`

- ✅ `"Chargement…"`
- ❌ `"Chargement..."`

### Espace fine insécable

Avant `!`, `;`, `?` (espaces fines insécables U+202F) **dans les textes affichés**

- Tipiquement appliqué dans les messages d'erreur, labels, et documentation
- Dans le code source (commentaires), l'espace insécable normale suffit

### Guillemets

Utiliser les **guillemets français** « » (U+00AB U+00BB) avec espaces :

- ✅ `« Validez avant de continuer »`
- ❌ `"Direct sans espace"`

---

## 🧱 Règles générales

- Toujours utiliser **TypeScript** (pas de JavaScript pur).
- Activer les **types stricts** : `strict: true` dans `tsconfig.json`.
- Ne jamais utiliser `any`, `as unknown`, ou les assertions de type non justifiées.
- Préférer les **types explicites** aux inférences implicites si cela améliore la lisibilité.
- Toujours suivre les conventions ESLint du projet : **flat config basée sur `@antfu/eslint-config`**.
- Les imports doivent être **ESM** (`import` / `export`) — pas de `require`.
- Toujours penser en **code modulaire**, éviter les fonctions globales.
- Les noms de variables et fonctions doivent être clairs, descriptifs et en anglais.

---

## 🖼️ Frontend (Vue 3)

- Toujours utiliser la **Composition API** (`<script setup>`).
- Préférer les **composables** pour factoriser la logique (dans `src/composables/`).
- Respecter les conventions de nommage :
  - Composants : `PascalCase`
  - Props / emits : `camelCase`
- Tous les composants doivent être typés (`defineProps`, `defineEmits` avec interfaces TypeScript).
- Utiliser `ref` et `computed` de manière déclarative et concise.
- Éviter d'ajouter un store global sans besoin explicite ; le projet n'utilise pas Pinia aujourd'hui.
- Les tests unitaires doivent être écrits avec **Vitest**.

---

## 🧪 Tests

- Utiliser **Vitest** pour les tests unitaires et d'intégration.
- Ne jamais mocker inutilement — préférer les doubles simples.
- Couvrir la logique critique, surtout les `utils` et `services`.

## 🧭 Documentation & commentaires

- Ajouter un JSDoc clair sur les fonctions publiques ou les utilitaires partagés.
- Expliquer le _pourquoi_ plus que le _comment_ dans les commentaires.
- Préférer les docblocks structurés à des commentaires inline dispersés.

## 🧠 Style et lisibilité

- Préférer la clarté au "clever code".
- Éviter les raccourcis ou la micro-optimisation prématurée.
- Toujours nommer les fonctions selon leur intention (`getUserProfile` plutôt que `fetchData`).

## Montée de version de dépendances

- Toujours vérifier les notes de version pour les breaking changes.
- Tester localement avant de committer les mises à jour.
- Utiliser `npx taze -I` pour les mises à jour
- Vérifier que les tests passent après la mise à jour.
- Mettre à jour les types si nécessaire après une mise à jour majeure.
- Vérifier la cohérence de la version de pnpm utilisée dans les workflows CI par rapport à la version du `package.json`.
