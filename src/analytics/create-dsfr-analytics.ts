import type { DsfrAnalyticsOptions } from './DsfrAnalytics.types'
import type { Plugin } from 'vue'

import { createAnalyticsApi, createUnavailableAnalyticsApi } from './analytics-api'
import { createCollectionQueue } from './collection-queue'
import { dsfrAnalyticsKey } from './injection-key'
import { loadDsfrAnalyticsModule, waitUntilReady } from './load-dsfr-analytics'
import { trackPageViews } from './track-page-views'

/**
 * Crée le plugin de mesure d’audience basé sur le module analytics du DSFR (Eulerian).
 *
 * À l’installation, et seulement dans le navigateur, le plugin charge à la demande le `core`
 * et le module analytics du DSFR, sans bloquer le montage de l’application. Il envoie ensuite
 * une page vue au chargement initial, puis à chaque navigation dont le chemin change.
 * Il fournit l’API lue par `useDsfrAnalytics`.
 *
 * Le titre de chaque page vient de `route.meta.title` (ou de `document.title`), ses autres données
 * de `route.meta.analytics`, et l’option `getPage` permet de les personnaliser.
 *
 * Si le script Eulerian ne peut pas être chargé (bloqueur, domaine incorrect, refus du visiteur),
 * aucune erreur n’est levée et rien n’est envoyé.
 *
 * @example
 * ```ts
 * import { createDsfrAnalytics } from '@gouvminint/vue-dsfr/analytics'
 *
 * app.use(router)
 * app.use(createDsfrAnalytics({ router, domain: 'xxxx.eulerian.io' }))
 * ```
 */
export function createDsfrAnalytics (options: DsfrAnalyticsOptions): Plugin {
  return {
    install (app) {
      // Rendu côté serveur : aucun accès à `window`, aucun chargement, API inactive
      if (typeof window === 'undefined') {
        app.provide(dsfrAnalyticsKey, createUnavailableAnalyticsApi())
        return
      }
      const loaded = loadDsfrAnalyticsModule(options)
      const ready = loaded.then(waitUntilReady)
      const run = createCollectionQueue(ready)
      trackPageViews(options, run)
      app.provide(dsfrAnalyticsKey, createAnalyticsApi(loaded, ready, run))
    },
  }
}
