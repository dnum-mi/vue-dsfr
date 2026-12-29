import type { DsfrAnalyticsApi } from './DsfrAnalytics.types'

import { inject } from 'vue'

import { dsfrAnalyticsKey } from './injection-key'

/**
 * Donne accès à l’API de mesure d’audience fournie par `createDsfrAnalytics`.
 *
 * Les méthodes attendent que le module analytics du DSFR soit prêt. Si la mesure est indisponible
 * (script Eulerian bloqué, refus du visiteur…), elles ne font rien et ne lèvent pas d’erreur.
 *
 * @throws Error si le plugin `createDsfrAnalytics` n’est pas installé dans l’application.
 *
 * @example
 * ```ts
 * const analytics = useDsfrAnalytics()
 * analytics.setSearch({ terms: 'carte grise', results: 12 })
 * analytics.collect()
 * ```
 */
export function useDsfrAnalytics (): DsfrAnalyticsApi {
  const api = inject(dsfrAnalyticsKey, undefined)
  if (!api) {
    throw new Error('useDsfrAnalytics : le plugin de mesure d’audience n’est pas installé. Ajoutez app.use(createDsfrAnalytics({ router, domain })) à votre application.')
  }
  return api
}
