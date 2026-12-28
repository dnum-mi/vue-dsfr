import type { RunAnalyticsOperation } from './collection-queue'
import type { DsfrAnalyticsApi } from './DsfrAnalytics.types'
import type { DsfrAnalyticsModule } from './load-dsfr-analytics'

import { blockSending, getRefusal } from './block-sending'
import { collectCurrentPage, createCollectionQueue, resumeSending, updatePage } from './collection-queue'

/**
 * Crée l’API de mesure exposée par `useDsfrAnalytics`.
 *
 * @param loaded module analytics une fois chargé, même s’il n’est pas prêt : suffit pour le consentement,
 * qui doit rester modifiable quand le visiteur a refusé la mesure (Eulerian n’est alors jamais chargé).
 * @param ready module analytics une fois prêt, ou `undefined` si la mesure est indisponible :
 * les autres méthodes l’attendent, puis ne font rien si la mesure est indisponible.
 * @param run file des opérations, à partager avec le suivi des pages vues pour conserver l’ordre des appels.
 */
export function createAnalyticsApi (
  loaded: Promise<DsfrAnalyticsModule | undefined>,
  ready: Promise<DsfrAnalyticsModule | undefined>,
  run: RunAnalyticsOperation = createCollectionQueue(ready),
): DsfrAnalyticsApi {
  const whenLoaded = async (action: (analytics: DsfrAnalyticsModule) => void) => {
    const analytics = await loaded
    if (analytics) {
      action(analytics)
    }
  }
  const enable = async () => {
    let refusal: symbol | undefined
    const enabled = whenLoaded((analytics) => {
      analytics.opt.enable()
      refusal = getRefusal(analytics)
    })
    // Place réservée dans la file dès l’appel : ce qui a été demandé avant est abandonné, la suite est envoyée,
    // même si l’application n’attend pas la fin de `enable()`
    run(async (analytics) => {
      await enabled
      if (refusal) {
        await resumeSending(analytics, refusal)
      }
    }).catch(() => {}) // Une erreur d’activation est déjà transmise à l’appelant par `enabled`
    await enabled
  }

  return {
    ready: ready.then(analytics => analytics !== undefined),
    setPage: page => run(analytics => updatePage(analytics, page)),
    setUser: user => run((analytics) => {
      Object.assign(analytics.user, user)
    }),
    connectUser: (uid, email, isNew) => run(analytics => analytics.user.connect(uid, email, isNew)),
    setSearch: search => run((analytics) => {
      Object.assign(analytics.search, search)
    }),
    setFunnel: funnel => run((analytics) => {
      Object.assign(analytics.funnel, funnel)
    }),
    enable,
    // Hors de la file : le refus s’applique aussi à une collecte déjà en attente
    disable: () => whenLoaded((analytics) => {
      analytics.opt.disable()
      blockSending(analytics)
    }),
    collect: () => run(collectCurrentPage),
  }
}

/**
 * API inactive, utilisée côté serveur : toutes les méthodes se terminent sans rien faire.
 */
export function createUnavailableAnalyticsApi (): DsfrAnalyticsApi {
  return createAnalyticsApi(Promise.resolve(undefined), Promise.resolve(undefined))
}
