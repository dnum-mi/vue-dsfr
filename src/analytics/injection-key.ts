import type { DsfrAnalyticsApi } from './DsfrAnalytics.types'
import type { InjectionKey } from 'vue'

/**
 * Clé d’injection de l’API de mesure fournie par `createDsfrAnalytics` et lue par `useDsfrAnalytics`.
 */
export const dsfrAnalyticsKey: InjectionKey<DsfrAnalyticsApi> = Symbol('vue-dsfr-analytics')
