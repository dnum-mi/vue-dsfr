# Notes de version

## [9.5.1](https://github.com/dnum-mi/vue-dsfr/compare/v9.5.0...v9.5.1) (2026-12-30)

### 🐛 Corrections de bugs

* **meta:** 🐛 corrige vue-dsfr-icons quand chalk et commander sont absents ([44b25fe](https://github.com/dnum-mi/vue-dsfr/commit/44b25fe45d557e38c422a5f30bffcc697ea86af4)), closes [#1495](https://github.com/dnum-mi/vue-dsfr/issues/1495)

## [9.5.0](https://github.com/dnum-mi/vue-dsfr/compare/v9.4.1...v9.5.0) (2026-12-29)

### ✨ Nouvelles fonctionnalités

* **analytics:** ✨ ajoute un plugin facultatif de mesure d’audience ([83e6f4a](https://github.com/dnum-mi/vue-dsfr/commit/83e6f4a4ac43d6395a1cf65efe9a366a973a5778)), closes [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)
* **analytics:** ✨ masque les messages du DSFR en production ([4216356](https://github.com/dnum-mi/vue-dsfr/commit/42163561a19310fc493ea5033aadf88cc3f0db47)), closes [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)

### 🐛 Corrections de bugs

* **analytics:** 🐛 abandonne les collectes antérieures à la réactivation de la mesure ([7b94104](https://github.com/dnum-mi/vue-dsfr/commit/7b94104f12f31bf26df1a07e64a4dc338277ef37)), closes [#1491](https://github.com/dnum-mi/vue-dsfr/issues/1491)
* **analytics:** 🐛 corrige l’envoi des recherches, des tunnels et du refus ([ea9f04b](https://github.com/dnum-mi/vue-dsfr/commit/ea9f04b732366a087074410e9d9a3b703f885393)), closes [#1491](https://github.com/dnum-mi/vue-dsfr/issues/1491)
* **analytics:** 🐛 évite une page vue en trop quand enable() est appelé deux fois ([05c685a](https://github.com/dnum-mi/vue-dsfr/commit/05c685a256f7c0b111c3995f296aa41e411a8fd8)), closes [#1491](https://github.com/dnum-mi/vue-dsfr/issues/1491)
* **analytics:** 🐛 réutilise le module analytics déjà chargé ([2136f60](https://github.com/dnum-mi/vue-dsfr/commit/2136f60d9ee9ac22b2c9c0a96378f31b4e3bf1f2)), closes [#1484](https://github.com/dnum-mi/vue-dsfr/issues/1484) [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)
* **demo-app:** 🐛 déclare la valeur du curseur de l’exemple DsfrRange ([cf9c06d](https://github.com/dnum-mi/vue-dsfr/commit/cf9c06df6e603b03ec60576f4f0e9a769e58fa6b)), closes [#1485](https://github.com/dnum-mi/vue-dsfr/issues/1485)
* **DsfrTooltip:** 🐛 ignore le calcul de position après le démontage du composant ([987812a](https://github.com/dnum-mi/vue-dsfr/commit/987812ac581059ec7c00850bf3a2b9db96391ca1)), closes [#1487](https://github.com/dnum-mi/vue-dsfr/issues/1487)

### 📚 Documentation

* 📝 aide à diagnostiquer l’absence d’envoi de la mesure d’audience ([daa3ad2](https://github.com/dnum-mi/vue-dsfr/commit/daa3ad2bd49da0d86ef6920d9f4ddf0271d89a5b)), closes [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)
* 📝 documente la mesure d’audience avec le module analytics du DSFR ([b429db1](https://github.com/dnum-mi/vue-dsfr/commit/b429db1985161dcb1301c5bb4cf4dfb1e90b70b5)), closes [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)
* 📝 documente les id des éléments suivis par la mesure d’audience ([f314634](https://github.com/dnum-mi/vue-dsfr/commit/f314634b9bbe6f9770f6501ed6f4153cfc2b3721)), closes [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)
* 📝 explique comment afficher les envois de la mesure d’audience en production ([714fabc](https://github.com/dnum-mi/vue-dsfr/commit/714fabc97cb1cbedd32b16fa54689c2fd85b7331)), closes [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)
* **analytics:** 📝 consigne les vérifications Eulerian des points 5 et 6 ([71fc4fc](https://github.com/dnum-mi/vue-dsfr/commit/71fc4fc3b1ea4a92baf7e3c64eb03b122e740339)), closes [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)

### ✅ Tests

* **analytics:** ✅ utilise le localStorage de jsdom avec Node 26 ([1a79200](https://github.com/dnum-mi/vue-dsfr/commit/1a79200ba92a70386c48c8638245f754b018a797)), closes [#1491](https://github.com/dnum-mi/vue-dsfr/issues/1491)
* **e2e:** ✅ ajoute les tests de bout en bout de la mesure d’audience ([de0cf69](https://github.com/dnum-mi/vue-dsfr/commit/de0cf696eea0c8a9bb84c527586d88fee837e34e)), closes [#1483](https://github.com/dnum-mi/vue-dsfr/issues/1483)

## [9.4.1](https://github.com/dnum-mi/vue-dsfr/compare/v9.4.0...v9.4.1) (2026-12-10)

### 📚 Documentation

* 📝 remplace les passages humoristiques par des descriptions factuelles ([0377046](https://github.com/dnum-mi/vue-dsfr/commit/0377046f77d67c64f453d8100d0472350e8c18ff)), closes [#1480](https://github.com/dnum-mi/vue-dsfr/issues/1480)
* 📝 remplace loremflickr par placekittens pour les images d’exemple ([f2f7f1b](https://github.com/dnum-mi/vue-dsfr/commit/f2f7f1bd30227da636a25e37ef887fb25964561b)), closes [#1478](https://github.com/dnum-mi/vue-dsfr/issues/1478)

## [9.4.0](https://github.com/dnum-mi/vue-dsfr/compare/v9.3.0...v9.4.0) (2026-12-07)

### ✨ Nouvelles fonctionnalités

* ✨ ajoute le composant complémentaire EdsfrAutocomplete ([604efd1](https://github.com/dnum-mi/vue-dsfr/commit/604efd118358fc588f039abf775a00592a3cbbe5)), closes [#1464](https://github.com/dnum-mi/vue-dsfr/issues/1464)
* **DsfrMultiselect:** ✨ ajoute légende masquable, description et wrapperClass ([098cfee](https://github.com/dnum-mi/vue-dsfr/commit/098cfee7b88cf09c884d0e72b9db2d7c3a4c2f07)), closes [#1470](https://github.com/dnum-mi/vue-dsfr/issues/1470) [#1468](https://github.com/dnum-mi/vue-dsfr/issues/1468)

### 🐛 Corrections de bugs

* **DsfrMultiselect:** ♿ corrige plusieurs défauts d’a11y ([d344aa8](https://github.com/dnum-mi/vue-dsfr/commit/d344aa8e222cddd0777dc19540a93a6dad7fe9d1)), closes [#1467](https://github.com/dnum-mi/vue-dsfr/issues/1467)
* **DsfrMultiselect:** 🐛 ne transmet les attributs qu’au bouton ([8348f1c](https://github.com/dnum-mi/vue-dsfr/commit/8348f1c51a916ee10c0592fbdeedcce518607803)), closes [#1468](https://github.com/dnum-mi/vue-dsfr/issues/1468) [#1470](https://github.com/dnum-mi/vue-dsfr/issues/1470)
* **EdsfrAutocomplete:** 🐛 bloque la sélection en lecture seule et en IME ([cf04bb4](https://github.com/dnum-mi/vue-dsfr/commit/cf04bb4cb8d7f7b012a6898fddb57439a047c952)), closes [#1475](https://github.com/dnum-mi/vue-dsfr/issues/1475)

### 📚 Documentation

* **DsfrMultiselect:** 📝 signale que le composant DSFR est en bêta ([a1a88a5](https://github.com/dnum-mi/vue-dsfr/commit/a1a88a53fb5bf3fabb53f61b23b9bdd15bfcb41d)), closes [#1466](https://github.com/dnum-mi/vue-dsfr/issues/1466)

## [9.3.0](https://github.com/dnum-mi/vue-dsfr/compare/v9.2.4...v9.3.0) (2026-12-06)

### ✨ Nouvelles fonctionnalités

* ✨ ajoute les composants DsfrContainer, DsfrGrid et DsfrGridItem ([86c4900](https://github.com/dnum-mi/vue-dsfr/commit/86c4900b6f6420d3e935b66ad9eb3b2a088f04dc)), closes [#1461](https://github.com/dnum-mi/vue-dsfr/issues/1461)

## [9.2.4](https://github.com/dnum-mi/vue-dsfr/compare/v9.2.3...v9.2.4) (2026-12-02)

### 🐛 Corrections de bugs

* 🐛 déclare les types de l’export @gouvminint/vue-dsfr/styles ([6de10a1](https://github.com/dnum-mi/vue-dsfr/commit/6de10a148fc96378b0ad60d4104855dec52ac503)), closes [#1458](https://github.com/dnum-mi/vue-dsfr/issues/1458)

## [9.2.3](https://github.com/dnum-mi/vue-dsfr/compare/v9.2.2...v9.2.3) (2026-12-01)

### 🐛 Corrections de bugs

* **icons:** 🐛 corrige la génération sous Windows ([7ab06e1](https://github.com/dnum-mi/vue-dsfr/commit/7ab06e1a4a2c8d2640f0903ff261dec28736d41e)), closes [#1454](https://github.com/dnum-mi/vue-dsfr/issues/1454)
* **meta:** 🐛 supprime l’avertissement DEP0190 de vue-dsfr-icons sous Windows ([1252c63](https://github.com/dnum-mi/vue-dsfr/commit/1252c63eaaa10fabfcd7ba78c7c62e234fc47c39)), closes [#1455](https://github.com/dnum-mi/vue-dsfr/issues/1455) [#1455](https://github.com/dnum-mi/vue-dsfr/issues/1455) [#1454](https://github.com/dnum-mi/vue-dsfr/issues/1454)

## [9.2.2](https://github.com/dnum-mi/vue-dsfr/compare/v9.2.1...v9.2.2) (2026-12-01)

### 🐛 Corrections de bugs

* **meta:** 🐛 corrige le CLI vue-dsfr-icons sous Windows ([eae6b3d](https://github.com/dnum-mi/vue-dsfr/commit/eae6b3d1d7435c7cafdb835758149a1a656c9b89)), closes [#1451](https://github.com/dnum-mi/vue-dsfr/issues/1451)

## [9.2.1](https://github.com/dnum-mi/vue-dsfr/compare/v9.2.0...v9.2.1) (2026-11-29)

### 📚 Documentation

* **DsfrDataTable:** 📝 documente la migration vers la version 9 ([e530448](https://github.com/dnum-mi/vue-dsfr/commit/e530448873b8095176f148576d7c3836dce84153)), closes [#cell](https://github.com/dnum-mi/vue-dsfr/issues/cell) [#cell](https://github.com/dnum-mi/vue-dsfr/issues/cell) [#cell](https://github.com/dnum-mi/vue-dsfr/issues/cell) [#1448](https://github.com/dnum-mi/vue-dsfr/issues/1448)

## [9.2.0](https://github.com/dnum-mi/vue-dsfr/compare/v9.1.0...v9.2.0) (2026-11-28)

### ✨ Nouvelles fonctionnalités

* **docs:** ✨ publie les notes de version sur le site de documentation ([d2216a8](https://github.com/dnum-mi/vue-dsfr/commit/d2216a8553400ed17a8b8ed0bd74f8407e63c21f)), closes [#1444](https://github.com/dnum-mi/vue-dsfr/issues/1444)
* **docs:** ✨ publie llms.txt et llms-full.txt sur le site de documentation ([7160c0b](https://github.com/dnum-mi/vue-dsfr/commit/7160c0b096cde50b8772e43f98506d3edd02ba4e)), closes [#1444](https://github.com/dnum-mi/vue-dsfr/issues/1444)

## [9.1.0](https://github.com/dnum-mi/vue-dsfr/compare/v9.0.2...v9.1.0) (2026-11-28)

### ✨ Nouvelles fonctionnalités

* ✨ définit les versions de Node.js supportées (^24.22.1 || >=26.13.0) ([9a2b492](https://github.com/dnum-mi/vue-dsfr/commit/9a2b492b2bd94956324270e69d68d7e4d4b85f86)), closes [#1437](https://github.com/dnum-mi/vue-dsfr/issues/1437)

### 📚 Documentation

* 📝 aligne le guide contributeur sur Node.js 26 et pnpm 11.21.0 ([f88ad5b](https://github.com/dnum-mi/vue-dsfr/commit/f88ad5b01e758b36b36fc4fdf1f17bd3d09eb461)), closes [#1437](https://github.com/dnum-mi/vue-dsfr/issues/1437)
* 📝 documente le workflow OpenSpec pour les contributeurs ([bcf4c47](https://github.com/dnum-mi/vue-dsfr/commit/bcf4c477d72ef84b1360a53e46b285767c74995f)), closes [#1436](https://github.com/dnum-mi/vue-dsfr/issues/1436)
* 📝 explique le contrôle d’archivage OpenSpec dans le guide contributeur ([20bd8d3](https://github.com/dnum-mi/vue-dsfr/commit/20bd8d3ffe27cab09c48b0aa682b145b22dab9f8)), closes [#1440](https://github.com/dnum-mi/vue-dsfr/issues/1440)
* 📝 installe Corepack explicitement dans le guide contributeur ([aaf44bf](https://github.com/dnum-mi/vue-dsfr/commit/aaf44bfb053721f7defe25f2c04dee08802bd786)), closes [#1437](https://github.com/dnum-mi/vue-dsfr/issues/1437)

## [9.0.2](https://github.com/dnum-mi/vue-dsfr/compare/v9.0.1...v9.0.2) (2026-11-25)

### 🐛 Corrections de bugs

* **DsfrHeader:** 🐛 affiche « République Française » par défaut dans le bloc-marque ([fc491bb](https://github.com/dnum-mi/vue-dsfr/commit/fc491bbe539165df96aea0be64c22b587bc54057)), closes [#1431](https://github.com/dnum-mi/vue-dsfr/issues/1431)
* **DsfrInputGroup:** 🐛 ajoute aria-invalid et ignore un tableau d’erreurs vide ([b76d834](https://github.com/dnum-mi/vue-dsfr/commit/b76d83487316e7aa4f2e0c656826c30541ba0237)), closes [#1433](https://github.com/dnum-mi/vue-dsfr/issues/1433)
* **DsfrSelect:** 🐛 relie le message d’erreur au select avec un identifiant unique ([8b40126](https://github.com/dnum-mi/vue-dsfr/commit/8b401266fc7106b3faab9b15f0880aa3e5a45fcf)), closes [#1432](https://github.com/dnum-mi/vue-dsfr/issues/1432)
* **DsfrTile:** 🐛 n’ajoute l’attribut download que pour une tuile de téléchargement ([7b79589](https://github.com/dnum-mi/vue-dsfr/commit/7b795897c67bcf2c8bc499dfa26106b43d7dd26c)), closes [#1430](https://github.com/dnum-mi/vue-dsfr/issues/1430)

## [9.0.1](https://github.com/dnum-mi/vue-dsfr/compare/v9.0.0...v9.0.1) (2026-11-25)

### 🐛 Corrections de bugs

* **DsfrDataTable:** 🐛 rend le composant générique pour typer les lignes ([3cd59b0](https://github.com/dnum-mi/vue-dsfr/commit/3cd59b0f5c30580fb583ac61b17eaa0901ad3069)), closes [#1427](https://github.com/dnum-mi/vue-dsfr/issues/1427)

## [9.0.0](https://github.com/dnum-mi/vue-dsfr/compare/v8.21.0...v9.0.0) (2026-11-23)

### ⚠ BREAKING CHANGES

* **DsfrDataTable:** 🐛 identifie les lignes par rowKey plutôt que par leur position

### ✨ Nouvelles fonctionnalités

* **DsfrDataTable:** ✨ ajoute row et rowIndex aux props du slot cell ([41cc35e](https://github.com/dnum-mi/vue-dsfr/commit/41cc35ed754715275258d28f821eff6eff9948d3)), closes [#cell](https://github.com/dnum-mi/vue-dsfr/issues/cell) [#1422](https://github.com/dnum-mi/vue-dsfr/issues/1422)

### 🐛 Corrections de bugs

* **DsfrDataTable:** 🐛 aligne selectAll() sur getRowKey() pour la sélection globale ([bc41952](https://github.com/dnum-mi/vue-dsfr/commit/bc4195227db9fb39b410323f8930addbba606711)), closes [#1423](https://github.com/dnum-mi/vue-dsfr/issues/1423) [#1422](https://github.com/dnum-mi/vue-dsfr/issues/1422)
* **DsfrDataTable:** 🐛 corrige la perte de vérification de type sur les props ([836c7d3](https://github.com/dnum-mi/vue-dsfr/commit/836c7d380f177766e4290477dc2d0b5e03929c44)), closes [#1422](https://github.com/dnum-mi/vue-dsfr/issues/1422)
* **DsfrDataTable:** 🐛 identifie les lignes par rowKey plutôt que par leur position ([50e0f0f](https://github.com/dnum-mi/vue-dsfr/commit/50e0f0f270c06c62040d2382a0619caf9fc1920d)), closes [#1422](https://github.com/dnum-mi/vue-dsfr/issues/1422)
* **DsfrDataTable:** 🐛 la propriété cell du slot cell doit être chaine vide au lieu de l'objet row ([158e7fb](https://github.com/dnum-mi/vue-dsfr/commit/158e7fbc8f426e2ae127515750cb3bbfa381f8bf))
* **DsfrDataTable:** 🐛 rend les cellules focusables et copiables seulement sur demande ([bbf8b15](https://github.com/dnum-mi/vue-dsfr/commit/bbf8b15210cbf3ffb13cf10c4bc7dd0b9d099c59)), closes [#1422](https://github.com/dnum-mi/vue-dsfr/issues/1422)
* **DsfrDataTable:** 🐛 transmet la ligne source complète au slot cell ([6bd7ef3](https://github.com/dnum-mi/vue-dsfr/commit/6bd7ef3653dab344a897b14863da7454b417e3dd)), closes [#1423](https://github.com/dnum-mi/vue-dsfr/issues/1423) [#1425](https://github.com/dnum-mi/vue-dsfr/issues/1425)

### 📚 Documentation

* **DsfrDataTable:** 📚 modification de la story DsfrDataTable "Plus complexe" ([444b3c1](https://github.com/dnum-mi/vue-dsfr/commit/444b3c15c0d07dbafa84e45b261e853508fb02f3))

### ✅ Tests

* **DsfrDataTable:** 🚨 ajout test unitaire de cell lorsque la valeur est vide ou undefined ([5b0c7f4](https://github.com/dnum-mi/vue-dsfr/commit/5b0c7f43f3b06cce8d83d929039e79c2d0b3c42c))

## [8.21.0](https://github.com/dnum-mi/vue-dsfr/compare/v8.20.0...v8.21.0) (2026-10-21)

### ✨ Nouvelles fonctionnalités

* **DsfrPictogram:** ✨ ajoute un composant pour afficher un pictogramme seul ([9b4fe1d](https://github.com/dnum-mi/vue-dsfr/commit/9b4fe1d80b3dbd935e6aba447fff563af1d89de2)), closes [#1036](https://github.com/dnum-mi/vue-dsfr/issues/1036)

### 🐛 Corrections de bugs

* **ci:** 🐛 utilise RELEASE_TOKEN pour permettre le push du commit de release sur main ([53f02c9](https://github.com/dnum-mi/vue-dsfr/commit/53f02c9a6b7a2144618326c8fbe177f40b3fee44)), closes [#1409](https://github.com/dnum-mi/vue-dsfr/issues/1409)
* **DsfrDataTable:** 🐛 ajoute manualSort pour désactiver le tri local en mode serveur ([a48b356](https://github.com/dnum-mi/vue-dsfr/commit/a48b356b1fd925146d7ae6adf6b421a51011ec11)), closes [#1403](https://github.com/dnum-mi/vue-dsfr/issues/1403)
* **DsfrNewsLetter:** ♿ rattache le message d’erreur au champ et rend les identifiants uniques ([9d0a343](https://github.com/dnum-mi/vue-dsfr/commit/9d0a34370a7d6c1033b9f129bd1dbb70abaf084f)), closes [#1395](https://github.com/dnum-mi/vue-dsfr/issues/1395)
* **DsfrPictogram:** 🐛 applique svgAttrs et le titre aux pictogrammes inlinés en data URI ([859c7f3](https://github.com/dnum-mi/vue-dsfr/commit/859c7f37584e11ed2a91f8040892c4c00276224f)), closes [#1405](https://github.com/dnum-mi/vue-dsfr/issues/1405)
