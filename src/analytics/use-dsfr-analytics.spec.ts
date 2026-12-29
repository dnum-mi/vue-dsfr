import type { DsfrAnalyticsApi } from './DsfrAnalytics.types'
import type { DsfrAnalyticsModule } from './load-dsfr-analytics'

import { renderToString } from '@vue/server-renderer'
import { mount } from '@vue/test-utils'
import { createSSRApp, defineComponent, h } from 'vue'

import { createAnalyticsApi } from './analytics-api'
import { createDsfrAnalytics } from './create-dsfr-analytics'
import { dsfrAnalyticsKey } from './injection-key'
import { useDsfrAnalytics } from './use-dsfr-analytics'

function createFakeAnalytics () {
  return {
    readiness: Promise.resolve(),
    page: { isCollecting: false, reset: vi.fn() },
    user: { connect: vi.fn() },
    search: { reset: vi.fn() },
    funnel: { reset: vi.fn() },
    opt: { isDisabled: null, enable: vi.fn(), disable: vi.fn() },
    collect: vi.fn(),
  } satisfies DsfrAnalyticsModule
}

function deferred<T> () {
  let resolve: (value: T) => void = () => {}
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

describe('createAnalyticsApi', () => {
  it('applique une recherche dès que le module est prêt (« Appel avant que le module soit prêt »)', async () => {
    const analytics = createFakeAnalytics()
    const ready = deferred<DsfrAnalyticsModule | undefined>()
    const api = createAnalyticsApi(Promise.resolve(analytics), ready.promise)

    const pending = api.setSearch({ terms: 'carte grise', results: 12 })
    expect(analytics.search).not.toHaveProperty('terms')

    ready.resolve(analytics)
    await pending

    expect(analytics.search).toMatchObject({ terms: 'carte grise', results: 12 })
    await expect(api.ready).resolves.toBe(true)
  })

  it('transmet page, utilisateur, tunnel et collecte manuelle au module', async () => {
    const analytics = createFakeAnalytics()
    const api = createAnalyticsApi(Promise.resolve(analytics), Promise.resolve(analytics))

    await api.setPage({ template: 'fiche' })
    await api.setUser({ status: 'guest' })
    await api.connectUser('id-123', 'email-chiffre', true)
    await api.setFunnel({ name: 'demande', step: 'identite', current: 1, total: 3 })
    await api.collect()

    expect(analytics.page).toMatchObject({ template: 'fiche' })
    expect(analytics.user).toMatchObject({ status: 'guest' })
    expect(analytics.user.connect).toHaveBeenCalledWith('id-123', 'email-chiffre', true)
    expect(analytics.funnel).toMatchObject({ name: 'demande', step: 'identite', current: 1, total: 3 })
    expect(analytics.collect).toHaveBeenCalledTimes(1)
  })

  it('ignore les appels sans erreur quand la mesure est indisponible', async () => {
    const analytics = createFakeAnalytics()
    const api = createAnalyticsApi(Promise.resolve(analytics), Promise.resolve(undefined))

    await expect(api.setSearch({ terms: 'carte grise' })).resolves.toBeUndefined()
    await expect(api.collect()).resolves.toBeUndefined()

    expect(analytics.search).not.toHaveProperty('terms')
    expect(analytics.collect).not.toHaveBeenCalled()
    await expect(api.ready).resolves.toBe(false)
  })

  it('permet de modifier le consentement même si la mesure n’est pas prête (visiteur ayant refusé la mesure)', async () => {
    const analytics = createFakeAnalytics()
    const api = createAnalyticsApi(Promise.resolve(analytics), Promise.resolve(undefined))

    await api.enable()
    await api.disable()

    expect(analytics.opt.enable).toHaveBeenCalledTimes(1)
    expect(analytics.opt.disable).toHaveBeenCalledTimes(1)
  })
})

describe('useDsfrAnalytics', () => {
  const Consumer = defineComponent({
    setup () {
      const analytics = useDsfrAnalytics()
      return () => h('p', typeof analytics.setSearch)
    },
  })

  it('renvoie l’API fournie par le plugin', () => {
    const api = createAnalyticsApi(Promise.resolve(undefined), Promise.resolve(undefined))
    let received: DsfrAnalyticsApi | undefined
    mount(defineComponent({
      setup () {
        received = useDsfrAnalytics()
        return () => null
      },
    }), { global: { provide: { [dsfrAnalyticsKey as symbol]: api } } })

    expect(received).toBe(api)
  })

  it('lève une erreur explicite en français sans le plugin (« Plugin non installé »)', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    expect(() => mount(Consumer)).toThrow(/plugin de mesure d’audience n’est pas installé.*createDsfrAnalytics/)
  })

  it('fonctionne côté serveur sans erreur (« Rendu côté serveur »)', async () => {
    vi.stubGlobal('window', undefined)
    const app = createSSRApp(Consumer).use(createDsfrAnalytics({ router: {} as never, domain: 'test.eulerian.io' }))

    const html = await renderToString(app)

    vi.unstubAllGlobals()
    expect(html).toContain('function')
  })
})
