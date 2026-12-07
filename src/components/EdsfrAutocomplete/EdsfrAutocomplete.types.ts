export interface EdsfrAutocompleteProps<T> {
  /** Suggestions à proposer, fournies par le parent (par exemple avec `useAutocompleteSearch`) */
  options?: T[]
  /**
   * Texte d’une suggestion, affiché dans la liste et inséré dans le champ à la sélection.
   * Par défaut : `String(option)`
   */
  optionLabel?: (option: T) => string
  /** Indique que les suggestions sont en cours de chargement */
  loading?: boolean
  /**
   * Nombre minimal de caractères à partir duquel les annonces (chargement, nombre de suggestions,
   * absence de suggestion) sont faites. À aligner sur l’option `minLength` de `useAutocompleteSearch`.
   * Par défaut : 1
   */
  minLength?: number
  /** Identifiant du champ */
  id?: string
  /** Libellé du champ */
  label?: string
  /** Affiche le libellé (sinon, il n’est lisible que par les technologies d’assistance) */
  labelVisible?: boolean
  /** Texte d’aide sous le libellé */
  hint?: string
  /** Message(s) d’erreur, qui mettent le champ en erreur */
  errorMessage?: string | string[]
  /** Message(s) de succès, qui mettent le champ en succès */
  validMessage?: string | string[]
  /** Classe(s) du conteneur `fr-input-group` */
  wrapperClass?: string
  /** Annonce pendant le chargement. Par défaut : « Chargement… » */
  loadingText?: string
  /** Annonce quand aucune suggestion ne correspond. Par défaut : « Aucune suggestion » */
  noResultText?: string
  /** Annonce du nombre de suggestions. Par défaut : « 1 suggestion », « N suggestions » */
  resultsText?: (count: number) => string
}
