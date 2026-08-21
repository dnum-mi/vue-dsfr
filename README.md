# VueDsfr

**VueDsfr** est un portage en [Vue 3](https://v3.vuejs.org) du
[Système de Design Français](https://www.systeme-de-design.gouv.fr/) (ou DSFR) sous forme de bibliothèque
de composants. Il peut s'utiliser facilement en tant que plugin.

## Comment l’utiliser

> ⚠️ Depuis le DSFR 1.15, l'installation nécessite de valider les CGU du DSFR (script de pré-installation).
> Voir le [guide d'installation détaillé](https://vue-ds.fr/guide/pour-commencer) en cas d'échec de
> `npm install`/`pnpm install`.

La façon la plus simple de commencer un projet est d’utiliser le package `create-vue-dsfr`, qui permet de créer un projet NPM avec le nécessaire et suffisant (ou plus, selon votre choix) pour développer un projet utilisant VueDsfr, que ce soit pour Vite (Vue3) ou pour Nuxt (Nuxt3), avec TypeScript et ESLint.

Avec npm :

```shell
npm init vue-dsfr
```

Avec pnpm :

```shell
pnpm create vue-dsfr
```

Avec yarn :

```shell
yarn create vue-dsfr
```

Et suivez les indications de l’assistant.

## Comment contribuer

### TL;DR

Les commits doivent suivre la spécification des **[Commits Conventionnels](https://www.conventionalcommits.org/fr/v1.0.0/)**

Une PR doit être faite avec une branche **à jour avec la branche `develop` en `rebase` (et sans `merge`) avant demande de fusion**,
et **la fusion doit être demandée dans `develop`.**

Le projet utilise [OpenSpec](https://github.com/Fission-AI/OpenSpec) pour décrire les évolutions avant de les implémenter : les cas où un change OpenSpec est demandé sont décrits dans [Quand utiliser OpenSpec](https://vue-ds.fr/guide/guide-contributeur#quand-utiliser-openspec).

### Détails

Cf [le site officiel](https://vue-ds.fr/guide/guide-contributeur)

## Projets utilisant VueDsfr

- [VAO](https://vao.social.gouv.fr) : Vacances Adaptées Organisées
- [Console](https://github.com/cloud-pi-native/console) : Console de management de la plateforme Cloud Pi Native
- [Basegun](https://basegun.interieur.gouv.fr/) : identification et sécurisation d’armes à feu létales, armes d’alarme et armes factices
- [IGNF](https://ignf.github.io/cartes.gouv.fr-entree-carto/) : Vitre cartographique de [cartes.gouv.fr](https://cartes.gouv.fr)
- [Compl’Alim](https://compl-alim.beta.gouv.fr/accueil/) : Vers une circulation de compléments alimentaires sûrs et conformes
- [Aides simplifiées](https://aides.beta.numerique.gouv.fr/)
- [Mission transition écologique](https://mission-transition-ecologique.beta.gouv.fr/) : Transition écologique des entreprises
- [POOLPE](https://poolpe.ofb.gouv.fr/fr) : Le **PO**rtail d’**O**bservation des **L**iens **P**ressions-**E**cosystèmes
- [Cynodex](https://www.cynodex.interieur.gouv.fr) : (programme de certification)
- et bien d’autres (Bibliothèque numérique, ...)

## Plus d'informations

Veuillez consulter [le site officiel](https://vue-ds.fr/) pour plus d'informations.
