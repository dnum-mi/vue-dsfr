import type { DsfrAnalyticsApi } from './DsfrAnalytics.types'
import type { DsfrAnalyticsModule } from './load-dsfr-analytics'

/**
 * Crée l’API de mesure exposée par `useDsfrAnalytics`.
 *
 * @param loaded module analytics une fois chargé, même s’il n’est pas prêt : suffit pour le consentement,
 * qui doit rester modifiable quand le visiteur a refusé la mesure (Eulerian n’est alors jamais chargé).
 * @param ready module analytics une fois prêt, ou `undefined` si la mesure est indisponible :
 * les autres méthodes l’attendent, puis ne font rien si la mesure est indisponible.
 */
export function createAnalyticsApi (
  loaded: Promise<DsfrAnalyticsModule | undefined>,
  ready: Promise<DsfrAnalyticsModule | undefined>,
): DsfrAnalyticsApi {
  const whenReady = async (action: (analytics: DsfrAnalyticsModule) => void) => {
    const analytics = await ready
    if (analytics) {
      action(analytics)
    }
  }
  const whenLoaded = async (action: (analytics: DsfrAnalyticsModule) => void) => {
    const analytics = await loaded
    if (analytics) {
      action(analytics)
    }
  }

  return {
    ready: ready.then(analytics => analytics !== undefined),
    setPage: page => whenReady(analytics => Object.assign(analytics.page, page)),
    setUser: user => whenReady(analytics => Object.assign(analytics.user, user)),
    connectUser: (uid, email, isNew) => whenReady(analytics => analytics.user.connect(uid, email, isNew)),
    setSearch: search => whenReady(analytics => Object.assign(analytics.search, search)),
    setFunnel: funnel => whenReady(analytics => Object.assign(analytics.funnel, funnel)),
    enable: () => whenLoaded(analytics => analytics.opt.enable()),
    disable: () => whenLoaded(analytics => analytics.opt.disable()),
    collect: () => whenReady(analytics => analytics.collect()),
  }
}

/**
 * API inactive, utilisée côté serveur : toutes les méthodes se terminent sans rien faire.
 */
export function createUnavailableAnalyticsApi (): DsfrAnalyticsApi {
  return createAnalyticsApi(Promise.resolve(undefined), Promise.resolve(undefined))
}
