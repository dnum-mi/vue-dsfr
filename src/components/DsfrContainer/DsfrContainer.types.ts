/**
 * Points de rupture du DSFR à partir desquels un conteneur peut s’appliquer
 */
export type DsfrContainerBreakpoint = 'sm' | 'md' | 'lg' | 'xl'

export interface DsfrContainerProps {
  /**
   * Point de rupture à partir duquel le conteneur s’applique (`fr-container-<from>`).
   * En dessous, le contenu occupe toute la largeur, sans marges latérales.
   * Sans valeur, le conteneur s’applique à toutes les tailles d’écran (`fr-container`).
   */
  from?: DsfrContainerBreakpoint
  /**
   * Variante fluide : ni marges latérales ni largeur maximale (`--fluid`)
   */
  fluid?: boolean
  /**
   * Élément HTML à rendre (`div` par défaut)
   */
  tag?: string
}
