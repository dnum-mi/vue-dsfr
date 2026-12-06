/**
 * Nombre de colonnes de la grille du DSFR, de 1 à 12
 */
export type DsfrGridColumnCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

/**
 * Largeur d’une colonne : nombre de colonnes, ou `'auto'` pour partager l’espace restant de la ligne
 */
export type DsfrGridSpan = DsfrGridColumnCount | 'auto'

/**
 * Alignement vertical, pour toute la ligne ou pour une seule colonne
 */
export type DsfrGridAlign = 'top' | 'middle' | 'bottom'

/**
 * Justification horizontale des colonnes dans la ligne
 */
export type DsfrGridJustify = 'left' | 'center' | 'right'

export interface DsfrGridProps {
  /**
   * Ajoute des gouttières entre les colonnes (`fr-grid-row--gutters`)
   */
  gutters?: boolean
  /**
   * Justification horizontale des colonnes (`fr-grid-row--<justify>`)
   */
  justify?: DsfrGridJustify
  /**
   * Alignement vertical des colonnes (`fr-grid-row--<align>`)
   */
  align?: DsfrGridAlign
  /**
   * Élément HTML à rendre (`div` par défaut, `ul` pour une liste)
   */
  tag?: string
}

export interface DsfrGridItemProps {
  /**
   * Largeur sur mobile, sans point de rupture (`fr-col-<span>`).
   * Sans valeur, ou avec `'auto'`, la colonne partage l’espace restant de la ligne (`fr-col`).
   */
  span?: DsfrGridSpan
  /**
   * Largeur à partir du point de rupture `sm` (`fr-col-sm-<sm>`, ou `fr-col-sm` avec `'auto'`)
   */
  sm?: DsfrGridSpan
  /**
   * Largeur à partir du point de rupture `md` (`fr-col-md-<md>`, ou `fr-col-md` avec `'auto'`)
   */
  md?: DsfrGridSpan
  /**
   * Largeur à partir du point de rupture `lg` (`fr-col-lg-<lg>`, ou `fr-col-lg` avec `'auto'`)
   */
  lg?: DsfrGridSpan
  /**
   * Largeur à partir du point de rupture `xl` (`fr-col-xl-<xl>`, ou `fr-col-xl` avec `'auto'`)
   */
  xl?: DsfrGridSpan
  /**
   * Décalage sur mobile, sans point de rupture (`fr-col-offset-<offset>`)
   */
  offset?: DsfrGridColumnCount
  /**
   * Décalage à partir du point de rupture `sm` (`fr-col-offset-sm-<offsetSm>`)
   */
  offsetSm?: DsfrGridColumnCount
  /**
   * Décalage à partir du point de rupture `md` (`fr-col-offset-md-<offsetMd>`)
   */
  offsetMd?: DsfrGridColumnCount
  /**
   * Décalage à partir du point de rupture `lg` (`fr-col-offset-lg-<offsetLg>`)
   */
  offsetLg?: DsfrGridColumnCount
  /**
   * Décalage à partir du point de rupture `xl` (`fr-col-offset-xl-<offsetXl>`)
   */
  offsetXl?: DsfrGridColumnCount
  /**
   * Place tous les décalages à droite plutôt qu’à gauche (suffixe `--right`)
   */
  offsetRight?: boolean
  /**
   * Alignement vertical propre à la colonne (`fr-col--<align>`)
   */
  align?: DsfrGridAlign
  /**
   * Élément HTML à rendre (`div` par défaut, `li` dans une liste)
   */
  tag?: string
}
