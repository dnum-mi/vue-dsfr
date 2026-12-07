# Guide du contributeur

## Comment contribuer

::: info NOTE

Ceci est le **guide du contributeur** pour contribuer au projet de cette bibliothèque.
Si vous cherchez à **utiliser** cette bibliothèque, veuillez vous référer au
[Guide d'utilisation](./pour-commencer.md).

:::

### TL;DR

- Tous les textes doivent être en français (commits, discussions GitHub, commentaires...) ;
- chaque commit doit expliquer son contexte et/ou sa raison d’être en premier
- chaque commit doit respecter les **[Commits Conventionnels](https://www.conventionalcommits.org/fr/v1.0.0/)** ;
- une PR doit être faite avec une branche **à jour avec la branche `develop` en `rebase` (et sans `merge`) avant demande de fusion** ;
- et **la fusion doit être demandée dans `develop`** ;
- le nom de la branche doit être suffixé par le numéro de l’issue GitHub correspondante.
- une nouvelle fonctionnalité (`feat`) ou un changement incompatible doit être accompagné d’un change OpenSpec (voir [Quand utiliser OpenSpec](#quand-utiliser-openspec)).

Un commit qui répond à l’ajout d’une fonctionnalité doit contenir (à la fin, généralement) le mot-clé `closes` suivi de l’issue GitHub correspondante.

Exemple entier :

sur la branche **`feat/radio-button-set-rich-1170`**, ajouter un commit comme suit :

```text
feat(DsfrRadioButtonSet): ✨ ajoute la propriété rich pour les boutons radio enrichis

- Permet d'utiliser des boutons radio "riches" avec du contenu enrichi dans `DsfrRadioButtonSet`
- Améliore les possibilités de mise en forme des options de boutons radio
- Répond au besoin d'avoir des boutons radio avec du contenu plus riche que du simple texte

- Ajout de la propriété optionnelle `rich?: boolean` dans `DsfrRadioButtonSetProps`
- Transmission de la prop `rich` au composant `DsfrRadioButton` enfant

closes #1170
```

Un commit qui répond à l’ajout d’une fonctionnalité doit contenir (à la fin, généralement) le mot-clé `closes` suivi de l’issue GitHub correspondante.

Exemple :

sur la branche **`fix/radio-button-prop-types-1080`**, ajouter un commit :

```text
fix(DsfrRadioButton): 🐛 corrige le type des props

- `DsfrRadioButtonProps`
- Améliore les possibilités de mise en forme des options de boutons radio
- Répond au besoin d'avoir des boutons radio avec du contenu plus riche que du simple texte

- Ajout de la propriété optionnelle `rich?: boolean` dans `DsfrRadioButtonSetProps`
- Transmission de la prop `rich` au composant `DsfrRadioButton` enfant

fixes #1080
```

### Quand utiliser OpenSpec

Le projet utilise [OpenSpec](https://github.com/Fission-AI/OpenSpec) pour décrire une évolution avant de l’implémenter : pourquoi on la fait (proposition), ce que le système doit faire (specs), comment on s’y prend (design) et la liste des tâches.

Cette section est la **seule référence** sur le niveau d’obligation. Les autres documents du dépôt y renvoient.

| Type de contribution | Change OpenSpec |
| --- | --- |
| `feat` (nouvelle fonctionnalité) | **obligatoire** |
| Changement incompatible (`feat!`, `fix!`, `BREAKING CHANGE`) | **obligatoire** |
| `fix`, `docs`, `chore` et autres | facultatif, mais conseillé et bienvenu |

::: tip À venir

D’ici quelques mois, un change OpenSpec sera aussi demandé pour les `fix` non triviaux.

:::

En attendant que tout le monde ait pris l’habitude, la CI se contente d’**avertir** lorsqu’une PR `feat` ou incompatible ne contient pas de change.

### Workflow OpenSpec

```text
issue #1450 --> branche feat/dsfr-stepper-links-1450
            --> change openspec/changes/dsfr-stepper-links-1450/
                (proposal.md, design.md, specs/, tasks.md)
            --> implémentation (tâches cochées au fur et à mesure)
            --> PR vers develop
            --> revue
            --> dernier commit : archivage du change
            --> fusion
```

1. **Une issue d’abord.** Aucun change ne se crée sans issue GitHub. Si vous explorez une idée sans issue, l’agent vous demandera son numéro ou vous proposera de la créer avec `/create-issue`.
2. **Une branche** au format habituel, avec `/create-branch <numéro>`. Pour une `feat`, la skill vous propose de lancer `/openspec-propose`.
3. **Un change** dont le nom se termine par le numéro de l’issue, comme la branche (ex. `dsfr-stepper-links-1450`). Pour réfléchir avant de vous lancer, utilisez `/openspec-explore`. Pour créer directement la proposition, le design, les specs et les tâches, utilisez `/openspec-propose`.
4. **L’implémentation** avec `/openspec-apply-change` : l’agent suit `tasks.md` et coche chaque tâche terminée.
5. **La PR** avec `/create-pr`, qui vérifie la présence du change et ajoute son chemin dans la description.
6. **L’archivage**, une fois la revue terminée, en **dernier commit de la PR**, avec `/openspec-archive-change`. Les specs du change sont alors fusionnées dans `openspec/specs/`, et `develop` ne contient jamais de change terminé non archivé.

::: warning Contrôle d’archivage

Le contrôle `check-openspec-archived` échoue tant que la PR ajoute ou modifie un change encore actif dans `openspec/changes/`. Il est donc **rouge pendant toute la revue, et c’est attendu** : il repasse au vert avec le commit d’archivage. Il ne regarde que les changes touchés par la PR.

Pour qu’il bloque réellement la fusion, un mainteneur doit le marquer comme vérification obligatoire : *Settings* → *Branches* (ou *Rules*) → règle de la branche `develop` → *Require status checks to pass before merging* → ajouter `check-openspec-archived`.

:::

Les artefacts sont rédigés **en français**, avec la typographie française du projet. Seuls les titres structurels d’OpenSpec (`## Why`, `### Requirement:`, `#### Scenario:`…) et les mots-clés `SHALL`/`MUST` restent en anglais, car le validateur les analyse. Ces règles sont dans `openspec/config.yaml`, que lisent toutes les skills OpenSpec.

Exemple réel : le change [`adopt-openspec-for-contributors-1436`](https://github.com/dnum-mi/vue-dsfr/tree/develop/openspec/changes/archive), lié à l’issue [#1436](https://github.com/dnum-mi/vue-dsfr/issues/1436), qui a mis en place ce workflow.

### Skills d’assistance (IA)

Le dépôt fournit des skills pour Claude Code, Codex et GitHub Copilot. Ces trois agents transforment chaque skill en commande. Chaque skill n’existe qu’à un seul endroit, `.agents/skills/<nom>/SKILL.md`, et `.claude/skills/<nom>` n’est qu’un lien vers ce dossier pour Claude Code.

| Action | Claude Code et Copilot | Codex | Rôle |
| --- | --- | --- | --- |
| Créer une issue | `/create-issue` | `$create-issue` | Rédige puis crée une issue GitHub en français. Elle part d’une description passée en argument, sinon de la discussion en cours, sinon des fichiers indexés ; à défaut, elle vous demande une description. Elle indique toujours la source utilisée. |
| Créer une branche depuis une issue | `/create-branch <numéro>` | `$create-branch <numéro>` | Lit l’issue et crée une branche locale au format `type/description-numéro`. Pour une `feat`, propose de lancer `/openspec-propose`. |
| Créer un commit depuis les fichiers indexés | `/commit-staged` | `$commit-staged` | Analyse le diff indexé et crée un commit conforme aux conventions du projet. |
| Créer une pull request | `/create-pr` | `$create-pr` | Crée la PR vers `develop`, ajoute le lien d’issue et le chemin du change OpenSpec, et met à jour les projets GitHub. |
| Explorer une idée | `/openspec-explore` | `$openspec-explore` | Réfléchit avec vous avant tout change, sans rien implémenter. |
| Proposer un change | `/openspec-propose` | `$openspec-propose` | Crée le change et tous ses artefacts. |
| Implémenter un change | `/openspec-apply-change` | `$openspec-apply-change` | Réalise les tâches de `tasks.md`. |
| Réviser un change | `/openspec-update-change` | `$openspec-update-change` | Met à jour les artefacts d’un change en les gardant cohérents. |
| Archiver un change | `/openspec-archive-change` | `$openspec-archive-change` | Archive le change et fusionne ses specs. |
| Router une demande OpenSpec | `/openspec` | `$openspec` | Choisit la bonne skill OpenSpec à partir d’une demande libre. |

Les skills `code-implementation`, `test-writing`, `documentation`, `commit-conventions` et `guide` regroupent les consignes du projet. Les agents les chargent d’eux-mêmes selon la tâche.

Les skills `openspec*` sont **générées** par OpenSpec : ne les modifiez pas à la main (voir [Pré-requis OpenSpec](#openspec)).

### Langue et communication

Il s’agit d’un projet franco-français dédié aux sites officiels français. Ce dépôt ne sera donc lu que par des français.

Ainsi, **tout le contenu de ce projet doit être rédigé en français**, y compris :

- Messages de commits
- Commentaires dans le code
- Documentation
- Échanges sur GitHub (issues, pull requests, discussions)
- Noms de fichiers lorsque c'est pertinent

**Seules exceptions autorisées et même recommandées :**

- **Noms de branches** : en anglais pour qu'ils soient plus courts et standardisés, avec le numéro d'issue en suffixe (ex: `feat/button-component-180`, `fix/accessibility-issue-on-dsfr-tab-123`)
- **Noms de variables et fonctions** : en anglais selon les conventions de développement (ex: `handleClick`, `isVisible`, `userConfig`)

Cette approche permet de maintenir la cohérence du projet tout en respectant les bonnes pratiques de développement internationales.

### Cloner le projet

```shell
git clone https://github.com/dnum-mi/vue-dsfr
```

### Pré-requis

- pnpm : version 11.21.0
- Node.js : version 26 (26.13.1 recommandée, celle de `volta.node`)
- OpenSpec : version 2.2.0 (voir [OpenSpec](#openspec))

#### Installation des pré-requis (testé sous Ubuntu 24.04)

##### Installation de Node.js

###### Ubuntu

Suivez la procédure suivante en lançant les commandes détaillées ci-dessous :

1. Mise à jour des dépôts :

    ```shell
    wget -qO- https://deb.nodesource.com/setup_26.x | sudo -E bash -
    ```

2. Installer `Node.js` :

    ```shell
    sudo apt install -y nodejs
    ```

##### Windows

Suivre les indications du [site officiel](https://nodejs.org/fr/download)

##### macOS

Suivre les indications du [site officiel](https://nodejs.org/fr/download)

##### Installation par `volta`

Optionnel et fortement recommandé, installer `volta` pour gérer les version de Node.js :

1. Avec la commande curl :

    ```shell
    curl https://get.volta.sh | bash
    ```

2. Fermer et rouvrir un terminal, ou bien taper la commande suivante dans tous les terminaux déjà ouverts :

    ```shell
    source ~/.bashrc
    ```

3. Vérifier la version de Volta installée :

    ```shell
    volta --version
    ```

4. La bonne version de node sera utilisée automatiquement (indiquée dans la propriété `volta.node` du `package.json`)

    Dans le dossier `vue-dsfr`, si vous lancez la commande suivante :

    ```shell
    node --version
    ```

    Vous devriez voir 26.x.x

##### Installation de pnpm

Une fois Node.js installé, installez pnpm avec Corepack (méthode recommandée). Depuis Node.js 25, Corepack n’est plus fourni avec Node.js : il faut l’installer avant de l’activer.

```shell
# Installer Corepack (il n’est plus fourni avec Node.js depuis la version 25)
npm install -g corepack

# Activer Corepack
corepack enable

# Vérifier la version : Corepack lit `packageManager` dans package.json
pnpm --version  # 11.21.0

# Ou, sans Corepack, installer pnpm globalement à la même version
npm install -g pnpm@11.21.0
```

Avec Volta, lancez `npm install -g corepack` depuis le dossier `vue-dsfr` : Volta associe alors Corepack, et donc pnpm, à la version de Node.js du projet. Installé depuis un autre dossier, Corepack s’exécuterait avec la version de Node.js par défaut de Volta.

#### OpenSpec

Le CLI OpenSpec est épinglé en `devDependency` (version `2.2.0`) : `pnpm install` l’installe pour la CI et pour `pnpm exec openspec`. Les skills des agents appellent cependant `openspec` directement, il faut donc aussi l’installer globalement, **à la même version** :

```shell
pnpm add -g @fission-ai/openspec@2.2.0

# Vérifier la version
openspec --version
```

Si la commande `openspec` est introuvable, les agents se rabattent sur `pnpm exec openspec`.

Pour mettre OpenSpec à jour (mainteneurs) : modifier la version dans `package.json`, lancer `pnpm install`, puis régénérer les skills avec `pnpm exec openspec update`. Le résultat se commite dans une PR de type `chore`. Utilisez toujours `pnpm exec`, pour que les skills soient générées par la version épinglée et non par une version globale différente.

#### Windows et liens symboliques

`.claude/skills/` ne contient que des liens symboliques vers `.agents/skills/`. Avec la configuration par défaut de Git pour Windows (`core.symlinks=false`), ces liens deviennent de simples fichiers texte, et Claude Code ne voit plus aucune skill. Codex et Copilot ne sont pas concernés, car ils lisent `.agents/skills/` directement.

Deux solutions :

- activer le mode développeur de Windows, puis cloner avec les liens symboliques activés :

    ```shell
    git clone -c core.symlinks=true https://github.com/dnum-mi/vue-dsfr
    ```

- ou travailler depuis WSL.

### Commandes de développement

Une fois le projet cloné et les dépendances installées :

```shell
# Installation des dépendances
pnpm install

# Démarrer Storybook (développement composants)
pnpm dev

# Démarrer l'app de démonstration
pnpm demo

# Démarrer la documentation
pnpm docs:dev

# Lancer les tests
pnpm test

# Lancer le linting
pnpm lint

# Builder le projet
pnpm build
```

### Comment contribuer au projet

- Cloner le projet et créer des [pull-request](https://docs.github.com/en/github/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)
- Indiquer les bugs dans des [issues](https://github.com/dnum-mi/vue-dsfr/issues)
- Faire des demandes dans [discussions](https://github.com/dnum-mi/vue-dsfr/discussions)
- Rejoindre le [server Discord](https://discord.gg/cCS5MGWZ)

### À propos des pull-requests

Les commits doivent suivre la spécification des **[Commits Conventionnels](https://www.conventionalcommits.org/fr/v1.0.0/)** afin que
l’outil de release automatique détecte les nouvelles fonctionnalités, les corrections d’anomalies, et les modifications des documentations.

Les branches doivent être le plus possible **à jour avec la branche `develop` en `rebase` (et sans `merge`) avant demande de fusion**,
et **la fusion doit être demandée dans `develop`.**

### Structure du projet

```t
vue-dsfr/
├── src/
│   ├── components/        # Composants DSFR (DsfrButton/, DsfrCard/, etc.)
│   ├── composables/       # Composables Vue (useScheme, useTabs, etc.)
│   ├── utils/             # Fonctions utilitaires
│   └── index.ts           # Point d'entrée principal
├── demo-app/              # Application de démonstration
├── docs/                  # Documentation VitePress
├── tests/unit             # Tests unitaires et utilitaires
├── meta/                  # Outils de build et résolveurs
├── meta-dts/              # Déclarations TypeScript des fichiers du dossier `meta`
└── types/                 # Déclarations TypeScript
```

### Standards de développement

#### TypeScript

- **Utiliser `<script setup lang="ts">`** pour tous les composants
- **Props typées** : `defineProps<PropsInterface>()` obligatoire
- **Pas de `any`** : utiliser `unknown` si nécessaire
- **Types explicites** pour les interfaces publiques

#### Vue.js

- **Composition API** uniquement (`<script setup lang="ts">`)
- **Ref et computed** pour la réactivité
- **Composables** pour la logique partagée dans `src/composables/`
- **Nommage** : composants en PascalCase, props en camelCase

#### Préfixe des composants

Le préfixe d’un composant indique s’il fait partie du DSFR :

- **`Dsfr`** : le composant implémente un composant ou un fondamental documenté par le [DSFR](https://www.systeme-de-design.gouv.fr/), y compris en bêta ou seulement sous forme de maquettes. Exemple : `DsfrMultiselect` implémente la « Liste déroulante riche », en bêta et sans code dans le DSFR.
- **`Edsfr`** (« Extra DSFR ») : le composant est un complément de VueDsfr, que le DSFR ne documente pas. Exemple : `EdsfrAutocomplete`, champ texte avec suggestions.

Un composant complémentaire ne doit jamais pouvoir passer pour un composant officiel du DSFR. Il reprend les styles et les règles d’accessibilité du DSFR, mais :

- sa page de documentation commence par un avertissement indiquant qu’il ne fait pas partie du DSFR, et figure dans la section « Composants complémentaires (hors DSFR) » ;
- ses stories sont classées dans la catégorie « Composants complémentaires » de Storybook.

Le résolveur d’auto-import (`meta/component-resolver.js`) résout les deux préfixes.

#### Tests

- **Vitest** pour les tests unitaires (`*.spec.ts`)
- **Colocalisation** : tests, documentation (`.md`) est stories (`.stories.ts`) à côté des composants
- **Couverture** obligatoire pour les nouvelles fonctionnalités

#### Documentation

- **Storybook** : stories obligatoires pour les nouveaux composants (`*.stories.ts`)
- **Fichier .md** : documentation en français pour chaque composant
- **Démos** : exemples d'usage dans `docs-demo/` pour la documentation VitePress

### Résolution des problèmes courants

#### Problèmes de build

```shell
# Nettoyer et réinstaller
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Vérifier les versions
node --version  # 26.x
pnpm --version  # 11.21.0
```

#### Tests qui échouent

```shell
# Lancer les tests en mode watch
pnpm test --watch
```

#### Problèmes de linting

```shell
# Fix automatique
pnpm format

# Vérifier le format et les règles de lint
pnpm lint
```
