import type { DsfrAnalyticsModule } from './load-dsfr-analytics'

type EulerianPush = (...args: unknown[]) => void

interface EulerianWindow extends Window {
  EA_push?: EulerianPush
}

const filters = new WeakSet<EulerianPush>()

/**
 * Refus en vigueur, par module analytics. Chaque refus a son propre jeton : une réactivation ne lève que
 * le refus qui la précède, pas un refus exprimé entre-temps.
 */
const refusals = new WeakMap<DsfrAnalyticsModule, symbol>()

/**
 * Pose sur `EA_push` un filtre qui abandonne les envois (pages vues et clics) tant que le refus est en vigueur.
 */
function filterSending (analytics: DsfrAnalyticsModule) {
  const eulerianWindow = window as EulerianWindow
  const push = eulerianWindow.EA_push
  if (typeof push !== 'function' || filters.has(push)) {
    return
  }
  const filteredPush: EulerianPush = (...args) => {
    if (!isSendingBlocked(analytics)) {
      push(...args)
    }
  }
  filters.add(filteredPush)
  eulerianWindow.EA_push = filteredPush
}

/**
 * Indique si le refus du visiteur est en vigueur. Il le reste après la réactivation, jusqu’à ce que
 * les données antérieures aient été abandonnées (voir `unblockSending`).
 */
export function isSendingBlocked (analytics: DsfrAnalyticsModule): boolean {
  return refusals.has(analytics)
}

/**
 * Bloque les envois à Eulerian.
 *
 * Le DSFR ne consulte le refus du visiteur qu’à son chargement : sans ce blocage, il continuerait d’envoyer
 * des données jusqu’au rechargement de la page. `EA_push` n’est modifié qu’en cas de refus.
 */
export function blockSending (analytics: DsfrAnalyticsModule) {
  refusals.set(analytics, Symbol('refus'))
  filterSending(analytics)
}

/**
 * Applique un refus exprimé avant que le module soit prêt : le script Eulerian a pu remplacer `EA_push`
 * en se chargeant, et le filtre avec lui.
 */
export function restoreBlocking (analytics: DsfrAnalyticsModule) {
  if (isSendingBlocked(analytics)) {
    filterSending(analytics)
  } else if (analytics.opt.isDisabled) {
    blockSending(analytics)
  }
}

/** Refus en vigueur, à transmettre à `unblockSending` */
export function getRefusal (analytics: DsfrAnalyticsModule): symbol | undefined {
  return refusals.get(analytics)
}

/**
 * Rétablit les envois, sauf si un autre refus a été exprimé depuis `refusal`.
 */
export function unblockSending (analytics: DsfrAnalyticsModule, refusal: symbol) {
  if (refusals.get(analytics) === refusal) {
    refusals.delete(analytics)
  }
}
