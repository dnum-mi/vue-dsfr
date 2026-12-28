#!/usr/bin/env node
// Vérifie, après le build, que le JS du DSFR n’est jamais embarqué dans les fichiers de `dist/` :
// - l’entrée principale ne doit ni l’inclure ni le charger (mesure d’audience facultative) ;
// - l’entrée `analytics` doit l’importer depuis `@gouvfr/dsfr`, résolu par le bundler de l’application, sans le recopier.
import { readFile } from 'node:fs/promises'
/* eslint no-console: 'off' */
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'

const distFile = name => fileURLToPath(new URL(`../dist/${name}`, import.meta.url))

// Bannière présente en tête de chaque fichier JS du DSFR, et identifiants propres à ses modules
// (`funnel_step_name` : donnée envoyée par le module analytics)
const inlinedDsfrMarkers = ['/*! DSFR v', 'funnel_step_name', 'api.internals.register']

const checks = [
  {
    file: 'vue-dsfr.js',
    forbidden: ['@gouvfr/dsfr/dist/', 'analytics.module', 'EA_push', ...inlinedDsfrMarkers],
    reason: 'l’entrée principale ne doit pas contenir ni charger le JS du DSFR',
  },
  {
    file: 'analytics.js',
    forbidden: inlinedDsfrMarkers,
    reason: 'l’entrée analytics doit importer le JS du DSFR depuis @gouvfr/dsfr, sans le recopier',
  },
]

let hasError = false
for (const { file, forbidden, reason } of checks) {
  const content = await readFile(distFile(file), 'utf8')
  const found = forbidden.filter(marker => content.includes(marker))
  if (found.length) {
    hasError = true
    console.error(`❌ dist/${file} : ${reason}. Trouvé : ${found.join(', ')}`)
  } else {
    console.log(`✅ dist/${file} : aucun JS du DSFR embarqué`)
  }
}

process.exit(hasError ? 1 : 0)
