import type { RouteLocationNormalized, Router } from 'vue-router'

/**
 * Environnement du site, tel qu’attendu par le module analytics du DSFR.
 */
export type DsfrAnalyticsEnvironment = 'development' | 'stage' | 'production'

/**
 * Informations sur le site, transmises à chaque collecte.
 */
export interface DsfrAnalyticsSite {
  /** Environnement du site (`development` par défaut dans le DSFR) */
  environment?: DsfrAnalyticsEnvironment
  /** Entité responsable du site (ministère, direction…) */
  entity?: string
  /** Langue du site, au format ISO 639-1 (par exemple `fr`) */
  language?: string
  /** Public cible du site */
  target?: string
  /** Type de site */
  type?: string
  /** Région, au format ISO 3166-2 (par exemple `FR-IDF`) */
  region?: string
  /** Département, au format ISO 3166-2 (par exemple `FR-75`) */
  department?: string
  /** Version du site */
  version?: string
}

/**
 * Statut de l’utilisateur : `connected` n’est accepté qu’après `connectUser`.
 */
export type DsfrAnalyticsUserStatus = 'connected' | 'anonymous' | 'guest'

/**
 * Informations sur l’utilisateur.
 */
export interface DsfrAnalyticsUser {
  status?: DsfrAnalyticsUserStatus
  /** Type d’utilisateur (orthographe imposée par le DSFR) */
  type?: 'individual' | 'professionnal'
  /** Profil de l’utilisateur */
  profile?: string
  /** Langue de l’utilisateur, au format ISO 639-1 */
  language?: string
}

/**
 * Données statiques d’une page, déclarées dans `route.meta.analytics`.
 *
 * Le chemin et le titre n’en font pas partie : le chemin vient de la route,
 * le titre de `route.meta.title`. Les valeurs dynamiques passent par l’option `getPage`.
 */
export interface DsfrAnalyticsPageMeta {
  /** Nom de la page, s’il doit différer du titre */
  name?: string
  /** Gabarit de la page (`autres` par défaut dans le DSFR) */
  template?: string
  /** Sous-gabarit de la page */
  subtemplate?: string
  /** Segment du site auquel appartient la page */
  segment?: string
  /** Groupe de pages */
  group?: string
  /** Thème de la page */
  theme?: string
  /** Sous-thème de la page */
  subtheme?: string
  /** Identifiant d’un contenu lié */
  related?: string
  /** Auteur du contenu */
  author?: string
  /** Identifiant de la page */
  id?: string
}

/**
 * Page transmise au module analytics lors d’une collecte.
 */
export interface DsfrAnalyticsPage extends DsfrAnalyticsPageMeta {
  /** Chemin de la page, selon l’option `pagePath` */
  path: string
  /** Titre de la page */
  title: string
  /** Profondeur de la page dans l’arborescence */
  depth?: number
  /** Numéro de la page courante, pour un contenu paginé */
  current?: number
  /** Nombre total de pages, pour un contenu paginé */
  total?: number
}

/**
 * Méthode de recherche, telle qu’attendue par le module analytics du DSFR.
 */
export type DsfrAnalyticsSearchMethod = 'standard' | 'autocomplete'

/**
 * Informations sur une recherche effectuée par l’utilisateur.
 */
export interface DsfrAnalyticsSearch {
  /** Termes recherchés */
  terms?: string
  /** Nombre de résultats */
  results?: number
  /** Moteur de recherche utilisé */
  engine?: string
  /** Catégorie de la recherche */
  category?: string
  /** Thème de la recherche */
  theme?: string
  /** Type de recherche */
  type?: string
  /** Méthode de recherche */
  method?: DsfrAnalyticsSearchMethod
}

/**
 * Informations sur un tunnel (démarche en plusieurs étapes).
 */
export interface DsfrAnalyticsFunnel {
  id?: string
  type?: string
  name?: string
  /** Nom de l’étape courante */
  step?: string
  /** Numéro de l’étape courante */
  current?: number
  /** Nombre total d’étapes */
  total?: number
  /** Objectif du tunnel */
  objective?: string
  /** Erreur rencontrée dans le tunnel */
  error?: string
}

/**
 * Valeur de la route utilisée comme chemin de page :
 * - `path` : sans requête ni ancre (valeur par défaut) ;
 * - `fullPath` : avec requête et ancre.
 */
export type DsfrAnalyticsPagePath = 'path' | 'fullPath'

/**
 * Options du plugin `createDsfrAnalytics`.
 */
export interface DsfrAnalyticsOptions {
  /** Routeur de l’application, utilisé pour envoyer une page vue à chaque navigation */
  router: Router
  /** Domaine de collecte fourni par l’interface Eulerian (par exemple `xxxx.eulerian.io`) */
  domain: string
  /** Informations sur le site */
  site?: DsfrAnalyticsSite
  /** Informations initiales sur l’utilisateur */
  user?: DsfrAnalyticsUser
  /**
   * Suivi des clics sur les éléments DSFR (boutons, liens, cartes, tuiles…).
   * Désactivé par défaut, comme dans le DSFR. `reduce` limite le suivi aux éléments
   * portant l’attribut `data-fr-analytics-action`.
   */
  isActionEnabled?: boolean | 'reduce'
  /** Valeur de la route utilisée comme chemin de page (`path` par défaut) */
  pagePath?: DsfrAnalyticsPagePath
  /**
   * Personnalise la page avant chaque collecte. Reçoit la route de destination et la page
   * construite à partir de `route.meta`, et renvoie la page à transmettre.
   */
  getPage?: (to: RouteLocationNormalized, page: DsfrAnalyticsPage) => DsfrAnalyticsPage
}

/**
 * API de mesure renvoyée par `useDsfrAnalytics`.
 *
 * Toutes les méthodes attendent que le module analytics soit prêt.
 * Si la mesure est indisponible (script Eulerian bloqué, refus du visiteur…),
 * elles ne font rien et ne lèvent pas d’erreur.
 */
export interface DsfrAnalyticsApi {
  /** Promesse résolue à `true` quand la mesure est prête, ou à `false` si elle est indisponible */
  readonly ready: Promise<boolean>
  /** Complète les informations de la page courante, envoyées avec la prochaine collecte */
  setPage: (page: Partial<DsfrAnalyticsPage>) => Promise<void>
  /** Complète les informations sur l’utilisateur, jointes à toutes les collectes suivantes */
  setUser: (user: DsfrAnalyticsUser) => Promise<void>
  /** Déclare l’utilisateur connecté (`email` doit être chiffré) */
  connectUser: (uid: string, email: string, isNew?: boolean) => Promise<void>
  /**
   * Renseigne une recherche, sans l’envoyer : elle part avec la prochaine collecte (`collect()` ou page vue
   * suivante), une seule fois.
   */
  setSearch: (search: DsfrAnalyticsSearch) => Promise<void>
  /**
   * Renseigne l’étape d’un tunnel, sans l’envoyer : elle part avec la prochaine collecte (`collect()` ou page vue
   * suivante), une seule fois.
   */
  setFunnel: (funnel: DsfrAnalyticsFunnel) => Promise<void>
  /** Active la mesure (consentement du visiteur). Ce qui a été demandé avant la réactivation n’est pas envoyé */
  enable: () => Promise<void>
  /** Désactive la mesure (refus du visiteur) : plus rien n’est envoyé, y compris la collecte en attente */
  disable: () => Promise<void>
  /**
   * Envoie la page courante avec les données renseignées. Si la page vue n’est pas encore partie,
   * les données la rejoignent ; sinon, une nouvelle page vue est envoyée pour le même chemin.
   *
   * La promesse est résolue après l’envoi. Dans un onglet masqué, l’envoi attend que l’onglet soit affiché.
   */
  collect: () => Promise<void>
}

declare module 'vue-router' {
  interface RouteMeta {
    /** Titre de la page, utilisé notamment par la mesure d’audience */
    title?: string
    /** Données de page pour la mesure d’audience (`@gouvminint/vue-dsfr/analytics`) */
    analytics?: DsfrAnalyticsPageMeta
  }
}
