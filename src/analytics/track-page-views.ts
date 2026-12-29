import type { RunAnalyticsOperation } from './collection-queue'
import type { DsfrAnalyticsOptions, DsfrAnalyticsPage, DsfrAnalyticsPagePath } from './DsfrAnalytics.types'
import type { RouteLocationNormalized } from 'vue-router'

import { collectPage } from './collection-queue'

/**
 * Renvoie le chemin de page retenu pour une route, selon l’option `pagePath`.
 */
export function getPagePath (route: RouteLocationNormalized, pagePath: DsfrAnalyticsPagePath = 'path'): string {
  return pagePath === 'fullPath' ? route.fullPath : route.path
}

/**
 * Construit la page transmise au module analytics pour une route.
 *
 * Ordre de priorité, du plus faible au plus fort : `document.title`, puis `route.meta.title`
 * et `route.meta.analytics`, puis l’option `getPage`, qui reçoit la page construite et a le dernier mot.
 */
export function buildPage (
  route: RouteLocationNormalized,
  options: Pick<DsfrAnalyticsOptions, 'pagePath' | 'getPage'>,
): DsfrAnalyticsPage {
  const page: DsfrAnalyticsPage = {
    ...route.meta.analytics,
    path: getPagePath(route, options.pagePath),
    title: route.meta.title ?? document.title,
  }
  return options.getPage ? options.getPage(route, page) : page
}

/**
 * Envoie une page vue au chargement initial, puis après chaque navigation réussie dont le chemin
 * retenu (option `pagePath`) change.
 *
 * Les pages sont construites au moment de la navigation, puis collectées dans l’ordre dès que
 * le module analytics est prêt. Si la mesure est indisponible, rien n’est envoyé.
 */
export function trackPageViews (
  options: Pick<DsfrAnalyticsOptions, 'router' | 'pagePath' | 'getPage'>,
  run: RunAnalyticsOperation,
) {
  const { router } = options
  let lastPath: string | undefined

  const track = (route: RouteLocationNormalized) => {
    const path = getPagePath(route, options.pagePath)
    if (path === lastPath) {
      return
    }
    lastPath = path
    const page = buildPage(route, options)
    void run(analytics => collectPage(analytics, page))
  }

  router.afterEach((to, _from, failure) => {
    if (!failure) {
      track(to)
    }
  })
  // La navigation initiale peut être terminée avant l’installation du plugin : la route courante
  // est alors suivie ici (si `afterEach` l’a déjà suivie, le chemin identique est ignoré).
  void router.isReady().then(() => track(router.currentRoute.value), () => {})
}
