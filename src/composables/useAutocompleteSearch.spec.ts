import { effectScope, nextTick, ref } from 'vue'

import { useAutocompleteSearch } from './useAutocompleteSearch'

import * as composables from './index'

interface Deferred<T> {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (reason: unknown) => void
}

function createDeferred<T> (): Deferred<T> {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/** Crée le composable dans une portée réactive, pour pouvoir la détruire */
function setup<T> (...args: Parameters<typeof useAutocompleteSearch<T>>) {
  const scope = effectScope()
  const result = scope.run(() => useAutocompleteSearch<T>(...args))!
  return { ...result, scope }
}

/** Laisse les promesses résolues propager leurs effets */
async function flushPromises () {
  await Promise.resolve()
  await nextTick()
}

describe('useAutocompleteSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('n’appelle la recherche qu’une fois, après le délai de saisie', async () => {
    const query = ref('')
    const search = vi.fn((text: string) => [text])
    const { options } = setup(query, search, { debounce: 300 })

    query.value = 'P'
    await nextTick()
    query.value = 'Pa'
    await nextTick()
    vi.advanceTimersByTime(100)
    query.value = 'Pau'
    await nextTick()
    vi.advanceTimersByTime(299)
    expect(search).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    await flushPromises()
    expect(search).toHaveBeenCalledTimes(1)
    expect(search).toHaveBeenCalledWith('Pau', expect.any(AbortSignal))
    expect(options.value).toEqual(['Pau'])
  })

  it('accepte une fonction comme texte saisi', async () => {
    const query = ref('Pau')
    const search = vi.fn((text: string) => [text])
    const { options } = setup(() => query.value.trim(), search, { debounce: 0 })

    vi.advanceTimersByTime(0)
    await flushPromises()
    expect(options.value).toEqual(['Pau'])
  })

  it('ne cherche pas sous la longueur minimale et vide les suggestions', async () => {
    const query = ref('')
    const search = vi.fn((text: string) => [text])
    const { options, loading } = setup(query, search, { debounce: 0, minLength: 2 })

    query.value = 'Pa'
    await nextTick()
    vi.advanceTimersByTime(0)
    await flushPromises()
    expect(options.value).toEqual(['Pa'])

    query.value = 'P'
    await nextTick()
    vi.advanceTimersByTime(1000)
    await flushPromises()
    expect(search).toHaveBeenCalledTimes(1)
    expect(options.value).toEqual([])
    expect(loading.value).toBe(false)
  })

  it('passe en chargement dès la saisie, pendant le délai', async () => {
    const query = ref('')
    const search = vi.fn(() => ['Pau'])
    const { loading } = setup(query, search, { debounce: 300 })

    query.value = 'Pa'
    await nextTick()
    expect(loading.value).toBe(true)
    expect(search).not.toHaveBeenCalled()

    vi.advanceTimersByTime(300)
    await flushPromises()
    expect(loading.value).toBe(false)
  })

  it('annule le signal de la recherche précédente', async () => {
    const query = ref('')
    const signals: AbortSignal[] = []
    const search = vi.fn((_text: string, signal: AbortSignal) => {
      signals.push(signal)
      return createDeferred<string[]>().promise
    })
    setup(query, search, { debounce: 0 })

    query.value = 'Pa'
    await nextTick()
    vi.advanceTimersByTime(0)
    query.value = 'Pau'
    await nextTick()
    vi.advanceTimersByTime(0)

    expect(signals).toHaveLength(2)
    expect(signals[0].aborted).toBe(true)
    expect(signals[1].aborted).toBe(false)
  })

  it('ignore une réponse obsolète arrivée après la plus récente, même sans tenir compte du signal', async () => {
    const query = ref('')
    const responses: Record<string, Deferred<string[]>> = {
      Pa: createDeferred(),
      Pau: createDeferred(),
    }
    // Fonction qui ignore volontairement le signal d’annulation
    const search = vi.fn((text: string) => responses[text].promise)
    const { options, loading } = setup(query, search, { debounce: 0 })

    query.value = 'Pa'
    await nextTick()
    vi.advanceTimersByTime(0)
    query.value = 'Pau'
    await nextTick()
    vi.advanceTimersByTime(0)

    responses.Pau.resolve(['Pau'])
    await flushPromises()
    responses.Pa.resolve(['Pantin', 'Paris'])
    await flushPromises()

    expect(options.value).toEqual(['Pau'])
    expect(loading.value).toBe(false)
  })

  it('reste en chargement tant que la recherche la plus récente n’est pas terminée', async () => {
    const query = ref('')
    const responses: Record<string, Deferred<string[]>> = {
      Pa: createDeferred(),
      Pau: createDeferred(),
    }
    const search = vi.fn((text: string) => responses[text].promise)
    const { loading } = setup(query, search, { debounce: 0 })

    query.value = 'Pa'
    await nextTick()
    vi.advanceTimersByTime(0)
    query.value = 'Pau'
    await nextTick()
    vi.advanceTimersByTime(0)

    responses.Pa.resolve(['Paris'])
    await flushPromises()
    expect(loading.value).toBe(true)

    responses.Pau.resolve(['Pau'])
    await flushPromises()
    expect(loading.value).toBe(false)
  })

  it('expose l’erreur de la recherche la plus récente et vide les suggestions', async () => {
    const query = ref('')
    const networkError = new TypeError('Failed to fetch')
    let shouldFail = false
    const search = vi.fn(async (text: string) => {
      if (shouldFail) {
        throw networkError
      }
      return [text]
    })
    const { options, loading, error } = setup(query, search, { debounce: 0 })

    query.value = 'Pa'
    await nextTick()
    vi.advanceTimersByTime(0)
    await flushPromises()
    expect(options.value).toEqual(['Pa'])

    shouldFail = true
    query.value = 'Pau'
    await nextTick()
    vi.advanceTimersByTime(0)
    await flushPromises()
    expect(error.value).toBe(networkError)
    expect(options.value).toEqual([])
    expect(loading.value).toBe(false)

    shouldFail = false
    query.value = 'Paul'
    await nextTick()
    expect(error.value).toBeNull()
  })

  it('ne traite pas une annulation comme une erreur', async () => {
    const query = ref('')
    const search = vi.fn((_text: string, signal: AbortSignal) => new Promise<string[]>((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    }))
    const { error } = setup(query, search, { debounce: 0 })

    query.value = 'Pa'
    await nextTick()
    vi.advanceTimersByTime(0)
    query.value = 'Pau'
    await nextTick()
    await flushPromises()

    expect(error.value).toBeNull()
  })

  it('accepte une recherche synchrone', async () => {
    const communes = ['Pau', 'Paris', 'Lyon']
    const query = ref('')
    const search = (text: string) => communes.filter(commune => commune.startsWith(text))
    const { options } = setup(query, search, { debounce: 0 })

    query.value = 'Pa'
    await nextTick()
    vi.advanceTimersByTime(0)
    await flushPromises()

    expect(options.value).toEqual(['Pau', 'Paris'])
  })

  it('n’appelle plus la recherche après la destruction de sa portée', async () => {
    const query = ref('')
    const search = vi.fn((text: string) => [text])
    const { scope, loading } = setup(query, search, { debounce: 300 })

    query.value = 'Pau'
    await nextTick()
    scope.stop()
    vi.advanceTimersByTime(1000)
    await flushPromises()

    expect(search).not.toHaveBeenCalled()
    expect(loading.value).toBe(false)
  })

  it('est exporté avec les autres composables', () => {
    expect(composables.useAutocompleteSearch).toBe(useAutocompleteSearch)
  })
})
