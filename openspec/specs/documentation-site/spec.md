# documentation-site Specification

## Purpose

Définit ce que publie le site de documentation de VueDsfr : les pages issues de la documentation, les fichiers du dépôt exclus de la publication, la stabilité des URL et les fichiers destinés aux LLM (`llms.txt`, `llms-full.txt`, version Markdown de chaque page).

## Requirements

### Requirement: Index llms.txt à la racine du site
Le build du site de documentation SHALL produire un fichier `llms.txt` à la racine du site publié. Ce fichier MUST contenir le titre et une description du site en français, puis la liste des pages de la documentation, dans l’ordre de la barre latérale. Chaque page MUST y figurer avec un lien absolu vers sa version Markdown.

#### Scenario: Fichier publié à la racine
- **WHEN** le site est construit avec `pnpm docs:build`
- **THEN** le fichier `llms.txt` existe à la racine du répertoire de sortie et est servi à l’adresse `https://vue-ds.fr/llms.txt`

#### Scenario: Ordre de la barre latérale
- **GIVEN** une page listée dans la barre latérale, par exemple `DsfrAlert` dans « Tous les composants »
- **WHEN** on lit `llms.txt`
- **THEN** la page figure dans la section correspondante, à la même position relative que dans la barre latérale

### Requirement: Titre de chaque page dans llms.txt
Chaque page listée dans `llms.txt` MUST y apparaître avec le titre de la page, et non avec un libellé générique. Les intertitres propres au fichier, comme celui du sommaire, MUST être en français, sauf ceux que le générateur ne permet pas de configurer.

#### Scenario: Page sans libellé générique
- **WHEN** on cherche « Untitled » dans `llms.txt`
- **THEN** on ne trouve aucun résultat

### Requirement: Liens de llms.txt valides
Chaque lien de `llms.txt` MUST pointer vers une ressource effectivement publiée par le site, y compris pour les pages des sous-dossiers de la documentation et pour les pages des composants et des composables réécrites depuis `src/`.

#### Scenario: Page d’un sous-dossier de la documentation
- **GIVEN** la page source `docs/guide/icones.md`, publiée à l’URL `/guide/icones`
- **WHEN** on lit `llms.txt`
- **THEN** le lien de cette page pointe vers `https://vue-ds.fr/guide/icones.md`, et cette ressource existe dans le site publié

#### Scenario: Page d’un composant
- **GIVEN** la page source `src/components/DsfrAlert/DsfrAlert.md`, publiée à l’URL `/composants/DsfrAlert`
- **WHEN** on lit `llms.txt`
- **THEN** le lien de cette page pointe vers `https://vue-ds.fr/composants/DsfrAlert.md`, et cette ressource existe dans le site publié

### Requirement: Contenu complet dans llms-full.txt
Le build SHALL produire un fichier `llms-full.txt` à la racine du site publié, qui réunit le contenu Markdown des pages de la documentation. Le code des démos et des types inclus dans les pages au build MUST y apparaître en clair, à la place des directives d’inclusion. L’implémentation des composants (leur fichier `.vue`) MUST NOT y figurer.

#### Scenario: Code d’une démo inclus
- **GIVEN** une page de composant qui inclut sa démo avec `<<< docs-demo/DsfrAlertDemo.vue`
- **WHEN** on lit `llms-full.txt`
- **THEN** le contenu de `DsfrAlertDemo.vue` y figure dans un bloc de code, et la directive `<<<` n’y figure pas

#### Scenario: Types inclus, implémentation exclue
- **GIVEN** une page de composant dont la section « Code source du composant » inclut `<<< DsfrAlert.vue` puis `<<< DsfrAlert.types.ts`
- **WHEN** on lit `llms-full.txt`
- **THEN** le contenu de `DsfrAlert.types.ts` y figure dans un bloc de code, et le contenu de `DsfrAlert.vue` n’y figure pas

#### Scenario: Implémentation toujours affichée sur le site
- **WHEN** on ouvre la page HTML `/composants/DsfrAlert`
- **THEN** la section « Code source du composant » affiche toujours les onglets `DsfrAlert.vue` et `DsfrAlert.types.ts`

#### Scenario: Composants Vue de mise en page retirés
- **GIVEN** une page qui contient une balise `<Story>` de démonstration interactive
- **WHEN** on lit `llms-full.txt`
- **THEN** la balise `<Story>` n’y figure pas

### Requirement: Version Markdown de chaque page
Pour chaque page de la documentation listée dans `llms.txt`, le build SHALL publier une version Markdown à la même URL que la page HTML, suffixée par `.md`. Cette version MUST suivre les mêmes règles de contenu que `llms-full.txt`.

#### Scenario: Version Markdown d’une page composant
- **WHEN** on demande `https://vue-ds.fr/composants/DsfrAlert.md`
- **THEN** le site renvoie la documentation de `DsfrAlert` en Markdown, avec le code de la démo inclus

### Requirement: Fichiers internes au dépôt non publiés
Le site de documentation MUST NOT publier comme pages les fichiers Markdown internes au dépôt : `AGENTS.md`, `CLAUDE.md`, `LICENSE.md`, `README.md` à la racine et tout le contenu de `openspec/`. Ces fichiers MUST NOT apparaître non plus dans `llms.txt` ni dans `llms-full.txt`.

#### Scenario: Consignes des agents IA
- **WHEN** le site est construit
- **THEN** aucune page n’est produite pour `AGENTS.md`, `CLAUDE.md` ni pour un fichier de `openspec/`

#### Scenario: Fichiers LLM
- **WHEN** on cherche dans `llms.txt` et `llms-full.txt` un lien ou un contenu issu de `AGENTS.md`, `CLAUDE.md`, `LICENSE.md`, `README.md` ou `openspec/`
- **THEN** on ne trouve aucun résultat

### Requirement: Notes de version publiées
Le fichier `CHANGELOG.md` à la racine du dépôt SHALL être publié comme page du site, à l’URL `/CHANGELOG`, et MUST figurer dans `llms.txt` et `llms-full.txt`.

#### Scenario: Page des notes de version
- **WHEN** le site est construit
- **THEN** la page `/CHANGELOG` est produite, et `llms.txt` contient un lien vers `https://vue-ds.fr/CHANGELOG.md`, qui existe dans le site publié

### Requirement: Pages techniques absentes des fichiers LLM
Les pages qui ne servent qu’au fonctionnement du site, comme le cadre des démonstrations (`/_frame`), MUST NOT apparaître dans `llms.txt` ni dans `llms-full.txt`, même si elles restent publiées.

#### Scenario: Cadre des démonstrations
- **WHEN** on lit `llms.txt`
- **THEN** aucun lien ne pointe vers `/_frame`

### Requirement: URL des pages de documentation stables
Les pages de la documentation MUST rester publiées aux mêmes URL qu’avant l’ajout des fichiers LLM, pour les pages de `docs/` comme pour celles des composants et des composables.

#### Scenario: URL inchangées
- **GIVEN** la liste des pages HTML publiées avant le changement, hors fichiers internes exclus
- **WHEN** le site est construit après le changement
- **THEN** chacune de ces pages existe au même chemin dans le site publié
