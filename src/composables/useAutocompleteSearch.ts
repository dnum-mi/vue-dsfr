import type { ComputedRef, MaybeRefOrGetter } from 'vue'

import { computed, onScopeDispose, ref, shallowRef, toValue, watch } from 'vue'

/**
 * Fonction de recherche des suggestions.
 *
 * Elle reçoit le texte saisi et un `AbortSignal`, annulé quand une recherche plus récente démarre :
 * le transmettre à `fetch` évite de terminer des requêtes devenues inutiles.
 * Elle peut renvoyer directement un tableau, pour filtrer des suggestions locales.
 */
export type AutocompleteSearchFunction<T> = (query: string, signal: AbortSignal) => T[] | Promise<T[]>

export interface UseAutocompleteSearchOptions {
  /** Délai sans saisie avant de lancer la recherche, en millisecondes (300 par défaut) */
  debounce?: number
  /** Nombre minimal de caractères pour lancer une recherche (2 par défaut) */
  minLength?: number
}

export interface UseAutocompleteSearchReturn<T> {
  /** Suggestions de la recherche la plus récente */
  options: ComputedRef<T[]>
  /** Vrai pendant le délai de saisie et pendant la recherche la plus récente */
  loading: ComputedRef<boolean>
  /** Erreur de la recherche la plus récente, ou `null` */
  error: ComputedRef<unknown>
}

function isAbortError (error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
}

/**
 * Charge les suggestions d’un champ d’autocomplétion (`EdsfrAutocomplete`) à partir du texte saisi.
 *
 * - attend `debounce` ms sans saisie avant d’appeler `search` ;
 * - n’appelle pas `search` pour un texte de moins de `minLength` caractères ;
 * - annule la recherche précédente (`AbortSignal`) et ignore sa réponse, même si `search`
 *   ne tient pas compte du signal : une réponse arrivée en retard ne remplace jamais
 *   les suggestions d’une recherche plus récente.
 *
 * @param query - Texte saisi (`ref`, `ref` calculée ou fonction)
 * @param search - Fonction de recherche des suggestions
 * @param options - Délai de saisie et longueur minimale
 * @param options.debounce - Délai sans saisie avant de lancer la recherche, en millisecondes (300 par défaut)
 * @param options.minLength - Nombre minimal de caractères pour lancer une recherche (2 par défaut)
 */
export function useAutocompleteSearch<T> (
  query: MaybeRefOrGetter<string>,
  search: AutocompleteSearchFunction<T>,
  { debounce = 300, minLength = 2 }: UseAutocompleteSearchOptions = {},
): UseAutocompleteSearchReturn<T> {
  const options = shallowRef<T[]>([])
  const loading = ref(false)
  const error = shallowRef<unknown>(null)

  let timer: ReturnType<typeof setTimeout> | undefined
  let controller: AbortController | undefined
  // Numéro de la recherche la plus récente : une réponse dont le numéro diffère est obsolète
  let latestSearchId = 0

  function cancelPendingSearch () {
    clearTimeout(timer)
    timer = undefined
    controller?.abort()
    controller = undefined
    latestSearchId++
  }

  async function runSearch (text: string) {
    const searchId = latestSearchId
    controller = new AbortController()
    try {
      const results = await search(text, controller.signal)
      if (searchId === latestSearchId) {
        options.value = results
      }
    } catch (searchError) {
      if (searchId === latestSearchId && !isAbortError(searchError)) {
        options.value = []
        error.value = searchError
      }
    } finally {
      if (searchId === latestSearchId) {
        loading.value = false
      }
    }
  }

  watch(() => toValue(query), (text) => {
    cancelPendingSearch()

    if (text.length < minLength) {
      options.value = []
      loading.value = false
      error.value = null
      return
    }

    // Le chargement commence dès la saisie : pendant le délai, il ne faut pas
    // annoncer « Aucune suggestion » alors que la recherche n’a pas encore eu lieu.
    loading.value = true
    error.value = null
    timer = setTimeout(runSearch, debounce, text)
  }, { immediate: true })

  onScopeDispose(() => {
    cancelPendingSearch()
    loading.value = false
  })

  return {
    options: computed(() => options.value),
    loading: computed(() => loading.value),
    error: computed(() => error.value),
  }
}
