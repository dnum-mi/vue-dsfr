export type DsfrMultiSelectProps<T> = {
  modelValue: (string | number)[]
  options: T[]
  label: string
  labelVisible?: boolean
  labelClass?: string
  hint?: string
  legend?: string
  /** Description du groupe d’options, affichée sous la légende (nécessite une légende) */
  legendHint?: string
  /** Affiche la légende à l’écran (sinon, elle n’est lue que par les technologies d’assistance) */
  legendVisible?: boolean
  /** Affiche la description du groupe à l’écran (sinon, elle n’est lue que par les technologies d’assistance) */
  legendHintVisible?: boolean
  /** Classe(s) du conteneur `div.fr-select-group` */
  wrapperClass?: string
  errorMessage?: string
  successMessage?: string
  buttonLabel?: string
  id?: string
  selectAll?: boolean
  search?: boolean
  selectAllLabel?: [string, string]
  idKey?: keyof {
    [K in keyof T as T[K] extends string | number ? K : never]: T[K];
  }
  labelKey?: keyof {
    [K in keyof T as T[K] extends string | number ? K : never]: T[K];
  }
  filteringKeys?: (keyof T)[]
  maxOverflowHeight?: CSSStyleDeclaration['maxHeight']
}
