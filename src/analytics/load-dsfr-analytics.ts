import type {
  DsfrAnalyticsFunnel,
  DsfrAnalyticsOptions,
  DsfrAnalyticsPage,
  DsfrAnalyticsSearch,
  DsfrAnalyticsUser,
} from './DsfrAnalytics.types'

import { blockSendingWhileDisabled } from './block-sending'

/**
 * Partie du module analytics du DSFR utilisée par VueDsfr (`window.dsfr.analytics` une fois chargé).
 */
export interface DsfrAnalyticsModule {
  readonly readiness: Promise<void>
  readonly page: Partial<DsfrAnalyticsPage> & {
    /** `true` entre l’appel à `collect()` et la lecture des données par le DSFR, environ 4 images plus tard */
    readonly isCollecting: boolean
    /** Remet les données de page à leurs valeurs initiales (les champs persistent sinon d’une collecte à l’autre) */
    reset: () => void
  }
  readonly user: DsfrAnalyticsUser & {
    connect: (uid: string, email: string, isNew?: boolean) => void
  }
  readonly search: DsfrAnalyticsSearch & { reset: () => void }
  readonly funnel: DsfrAnalyticsFunnel & { reset: () => void }
  readonly opt: {
    /** Valeur mémorisée dans le navigateur en cas de refus, `null` sinon */
    readonly isDisabled: string | null
    enable: () => void
    disable: () => void
  }
  collect: () => void
}

/**
 * Configuration lue par le module analytics du DSFR.
 */
export interface DsfrAnalyticsConfig {
  domain: string
  collection: 'manual'
  site?: DsfrAnalyticsOptions['site']
  user?: DsfrAnalyticsOptions['user']
  isActionEnabled?: DsfrAnalyticsOptions['isActionEnabled']
}

interface DsfrRegistration {
  InstanceClass: unknown
}

/**
 * `window.dsfr` : objet de configuration avant le chargement du `core`, API du DSFR après.
 */
export interface DsfrGlobal {
  mode?: string
  /** Masque les messages de console du DSFR */
  production?: boolean
  verbose?: boolean
  analytics?: DsfrAnalyticsConfig | DsfrAnalyticsModule
  core?: {
    Collapse: unknown
  }
  internals?: {
    state: {
      getModule: (name: 'register') => {
        collection: DsfrRegistration[]
        remove: (registration: DsfrRegistration) => void
      }
    }
  }
  start?: () => void
}

interface DsfrWindow extends Window {
  dsfr?: DsfrGlobal
}

/**
 * Accès typé à `window.dsfr`, que le DSFR remplace par son API au chargement du `core`.
 */
export function getDsfrGlobal (): DsfrGlobal | undefined {
  return (window as DsfrWindow).dsfr
}

function setDsfrGlobal (value: DsfrGlobal) {
  (window as DsfrWindow).dsfr = value
}

/**
 * Construit la configuration transmise au module analytics du DSFR.
 *
 * La collecte est toujours manuelle : c’est le plugin qui la déclenche à chaque navigation.
 * `isActionEnabled` n’est transmis que s’il est renseigné, pour conserver le défaut du DSFR (désactivé).
 */
export function buildAnalyticsConfig (options: DsfrAnalyticsOptions): DsfrAnalyticsConfig {
  const config: DsfrAnalyticsConfig = {
    domain: options.domain,
    collection: 'manual',
  }
  if (options.site) {
    config.site = { ...options.site }
  }
  if (options.user) {
    config.user = { ...options.user }
  }
  if (options.isActionEnabled !== undefined) {
    config.isActionEnabled = options.isActionEnabled
  }
  return config
}

/**
 * Retire l’enregistrement de `Collapse` du `core` du DSFR, avant son démarrage.
 *
 * Les composants VueDsfr gèrent eux-mêmes leurs `.fr-collapse` (accordéon, navigation, menu latéral…) :
 * sans ce retrait, le `core` y créerait ses propres instances, qui réécrivent le même DOM.
 */
export function removeCollapseRegistration (dsfr: DsfrGlobal) {
  const Collapse = dsfr.core?.Collapse
  const register = dsfr.internals?.state.getModule('register')
  if (!Collapse || !register) {
    return
  }
  // Copie : `remove` modifie la collection pendant le parcours
  for (const registration of [...register.collection]) {
    if (registration.InstanceClass === Collapse) {
      register.remove(registration)
    }
  }
}

/**
 * Active l’option `production` du DSFR pour un site en production, qui masque ses messages de console
 * (dont l’avertissement sur les éléments suivis sans `id`, utile seulement en développement).
 * Un choix explicite de l’application dans `window.dsfr` est conservé.
 */
export function getProductionSetting (existing: DsfrGlobal | undefined, options: DsfrAnalyticsOptions): Pick<DsfrGlobal, 'production'> {
  if (existing?.production !== undefined) {
    return { production: existing.production }
  }
  return options.site?.environment === 'production' ? { production: true } : {}
}

function isAnalyticsModule (value: DsfrGlobal['analytics']): value is DsfrAnalyticsModule {
  return value !== undefined && 'readiness' in value
}

/**
 * Chargement en cours ou terminé, partagé par toutes les installations du plugin dans le document.
 */
let loading: Promise<DsfrAnalyticsModule | undefined> | undefined

/**
 * Charge à la demande le `core` et le module analytics du DSFR, puis démarre le moteur.
 *
 * - Si le module analytics est déjà présent (application qui charge le JS du DSFR, ou application
 *   démontée puis recréée dans le même document) : il est réutilisé tel quel. Le DSFR ne lit sa
 *   configuration qu’au chargement : celle de la première installation est conservée.
 * - Si le `core` n’est pas présent : la configuration est fusionnée dans `window.dsfr` (en mode `vue`,
 *   pour empêcher le démarrage automatique) avant l’import du `core`, qui la lit à son chargement.
 *   `Collapse` est retiré avant le démarrage.
 * - Si le `core` est déjà présent sans le module analytics : il n’est pas rechargé,
 *   la configuration est passée via `window.dsfr.analytics` et le moteur n’est pas modifié.
 *
 * Le chargement est mutualisé : des installations successives ou simultanées obtiennent le même module.
 * Un chargement qui échoue n’est pas mémorisé, pour qu’une installation suivante puisse réessayer.
 *
 * @returns le module analytics une fois chargé (pas forcément prêt), ou `undefined` si le chargement
 * échoue. Ne lève jamais d’erreur.
 */
export function loadDsfrAnalyticsModule (options: DsfrAnalyticsOptions): Promise<DsfrAnalyticsModule | undefined> {
  if (!loading) {
    const current = importDsfrAnalyticsModule(options)
    loading = current
    current.then((analytics) => {
      if (!analytics && loading === current) {
        loading = undefined
      }
    })
  }
  return loading
}

async function importDsfrAnalyticsModule (options: DsfrAnalyticsOptions): Promise<DsfrAnalyticsModule | undefined> {
  try {
    const existing = getDsfrGlobal()
    const loadedAnalytics = existing?.analytics
    if (isAnalyticsModule(loadedAnalytics)) {
      return loadedAnalytics
    }

    const config = buildAnalyticsConfig(options)
    const hasCore = existing?.core !== undefined

    if (hasCore) {
      existing.analytics = config
    } else {
      setDsfrGlobal({ ...existing, ...getProductionSetting(existing, options), mode: 'vue', analytics: config })
      await import('@gouvfr/dsfr/dist/core/core.module.min.js')
    }
    await import('@gouvfr/dsfr/dist/analytics/analytics.module.min.js')

    const dsfr = getDsfrGlobal()
    if (!dsfr) {
      return undefined
    }
    if (!hasCore) {
      removeCollapseRegistration(dsfr)
      dsfr.start?.()
    }

    const analytics = dsfr.analytics
    return isAnalyticsModule(analytics) ? analytics : undefined
  } catch {
    // Mesure indisponible : l’application doit continuer à fonctionner normalement
    return undefined
  }
}

/**
 * Attend que le module analytics soit prêt, c’est-à-dire que le script Eulerian soit chargé.
 *
 * @returns le module prêt, ou `undefined` si la mesure est indisponible (script Eulerian bloqué,
 * domaine incorrect, refus du visiteur…). Ne lève jamais d’erreur.
 */
export async function waitUntilReady (analytics: DsfrAnalyticsModule | undefined): Promise<DsfrAnalyticsModule | undefined> {
  if (!analytics) {
    return undefined
  }
  try {
    await analytics.readiness
    // Refus exprimé pendant le chargement du script Eulerian
    if (analytics.opt.isDisabled) {
      blockSendingWhileDisabled(analytics)
    }
    return analytics
  } catch {
    return undefined
  }
}

/**
 * Charge le module analytics du DSFR et attend qu’il soit prêt.
 *
 * @returns le module prêt, ou `undefined` si la mesure est indisponible. Ne lève jamais d’erreur.
 */
export async function loadDsfrAnalytics (options: DsfrAnalyticsOptions): Promise<DsfrAnalyticsModule | undefined> {
  return waitUntilReady(await loadDsfrAnalyticsModule(options))
}
