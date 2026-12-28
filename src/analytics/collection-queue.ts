import type { DsfrAnalyticsPage } from './DsfrAnalytics.types'
import type { DsfrAnalyticsModule } from './load-dsfr-analytics'

/**
 * Exécute une opération sur le module analytics, après les opérations déjà demandées.
 * Si la mesure est indisponible, l’opération est ignorée.
 */
export type RunAnalyticsOperation = (operation: (analytics: DsfrAnalyticsModule) => void | Promise<void>) => Promise<void>

/** Intervalle de vérification de l’envoi, de l’ordre d’une image */
const SENT_CHECK_INTERVAL = 16

/**
 * Modules dont une collecte a été demandée depuis la dernière remise à zéro de la recherche et du tunnel.
 * L’état est associé au module, et non à l’installation du plugin, car le module est partagé par le document.
 */
const collectedModules = new WeakSet<DsfrAnalyticsModule>()

/**
 * Vide la recherche et le tunnel s’ils ont déjà été envoyés.
 *
 * Le DSFR ne lit les données qu’environ 4 images après `collect()` : les vider dès l’appel les ferait
 * disparaître de la collecte. Elles sont donc vidées avant l’opération qui suit l’envoi.
 */
function clearSentData (analytics: DsfrAnalyticsModule) {
  if (collectedModules.has(analytics) && !analytics.page.isCollecting) {
    collectedModules.delete(analytics)
    analytics.search.reset()
    analytics.funnel.reset()
  }
}

/**
 * Attend que le DSFR ait lu les données de la collecte en attente, s’il y en a une.
 *
 * `setTimeout` plutôt que `requestAnimationFrame` : dans un onglet masqué, le DSFR envoie la collecte
 * en attente au moment du masquage, et les images ne sont plus produites ensuite.
 */
async function waitUntilSent (analytics: DsfrAnalyticsModule) {
  while (analytics.page.isCollecting) {
    await new Promise(resolve => setTimeout(resolve, SENT_CHECK_INTERVAL))
  }
}

function startCollection (analytics: DsfrAnalyticsModule) {
  analytics.collect()
  collectedModules.add(analytics)
}

/**
 * Crée la file des opérations sur le module analytics, commune aux pages vues et à `useDsfrAnalytics`.
 *
 * L’ordre des appels est conservé : une recherche renseignée à l’arrivée sur une page ne peut pas
 * rejoindre la collecte de la page précédente.
 */
export function createCollectionQueue (ready: Promise<DsfrAnalyticsModule | undefined>): RunAnalyticsOperation {
  let queue: Promise<void> = Promise.resolve()

  return (operation) => {
    const result = queue.then(async () => {
      const analytics = await ready
      if (analytics) {
        clearSentData(analytics)
        await operation(analytics)
      }
    })
    // Une opération en échec ne doit pas bloquer les suivantes
    queue = result.catch(() => {})
    return result
  }
}

/**
 * Applique une page au module analytics puis déclenche la collecte.
 *
 * Une collecte en attente est d’abord envoyée : elle serait sinon remplacée par celle-ci. Les données de page
 * sont ensuite remises à zéro : le DSFR les conserve d’une collecte à l’autre (le gabarit de la page
 * précédente resterait, par exemple).
 *
 * L’envoi n’est pas attendu : une recherche renseignée juste après la navigation rejoint cette page vue.
 */
export async function collectPage (analytics: DsfrAnalyticsModule, page: DsfrAnalyticsPage) {
  await waitUntilSent(analytics)
  clearSentData(analytics)
  analytics.page.reset()
  Object.assign(analytics.page, page)
  startCollection(analytics)
}

/**
 * Complète la page courante, sans perdre une collecte en attente.
 */
export function updatePage (analytics: DsfrAnalyticsModule, page: Partial<DsfrAnalyticsPage>) {
  const wasCollecting = analytics.page.isCollecting
  Object.assign(analytics.page, page)
  // Modifier le chemin annule la collecte en attente dans le DSFR
  if (wasCollecting && !analytics.page.isCollecting) {
    startCollection(analytics)
  }
}

/**
 * Collecte la page courante avec les données renseignées, et attend l’envoi.
 *
 * Si une collecte est déjà en attente, les données la rejoignent : la page n’est pas envoyée deux fois.
 */
export async function collectCurrentPage (analytics: DsfrAnalyticsModule) {
  if (!analytics.page.isCollecting) {
    // Le DSFR refuse de collecter deux fois la même page, sauf si son chemin est redéfini
    const { path } = analytics.page
    analytics.page.path = path
    startCollection(analytics)
  }
  await waitUntilSent(analytics)
  clearSentData(analytics)
}
