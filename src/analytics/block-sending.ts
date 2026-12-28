import type { DsfrAnalyticsModule } from './load-dsfr-analytics'

type EulerianPush = (...args: unknown[]) => void

interface EulerianWindow extends Window {
  EA_push?: EulerianPush
}

const filters = new WeakSet<EulerianPush>()

/**
 * Bloque les envois à Eulerian (pages vues et clics) tant que la mesure est refusée.
 *
 * Le DSFR ne consulte le refus du visiteur qu’à son chargement : sans ce filtre, il continuerait d’envoyer
 * des données jusqu’au rechargement de la page. Le refus est relu à chaque envoi : les envois reprennent
 * dès que la mesure est réactivée.
 *
 * Le filtre n’est posé qu’en cas de refus, pour ne pas modifier `EA_push` dans les autres cas.
 */
export function blockSendingWhileDisabled (analytics: DsfrAnalyticsModule) {
  const eulerianWindow = window as EulerianWindow
  const push = eulerianWindow.EA_push
  if (typeof push !== 'function' || filters.has(push)) {
    return
  }
  const filteredPush: EulerianPush = (...args) => {
    if (!analytics.opt.isDisabled) {
      push(...args)
    }
  }
  filters.add(filteredPush)
  eulerianWindow.EA_push = filteredPush
}
