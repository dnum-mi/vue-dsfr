import type { DsfrAnalyticsConfig, DsfrGlobal } from './load-dsfr-analytics'

import { renderToString } from '@vue/server-renderer'
import { createApp, createSSRApp, defineComponent, h } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

// Doublures des modules JS du DSFR (enregistrées avec vi.doMock pour être rechargées à chaque test), qui reproduisent le comportement observé pendant le spike :
// le `core` lit `window.dsfr` à son chargement puis le remplace par son API ;
// le module analytics lit sa configuration dans `internals.configuration.analytics` (ou dans `analytics`
// si le `core` était déjà présent) puis expose `window.dsfr.analytics`.
const env = {
  coreLoads: 0,
  analyticsLoads: 0,
  coreGate: undefined as Promise<void> | undefined,
  readinessFails: false,
  receivedConfig: undefined as unknown,
  registrationsAtStart: [] as string[],
}

interface TestWindow extends Window {
  dsfr?: DsfrGlobal & { internals?: DsfrGlobal['internals'] & { configuration?: { analytics?: DsfrAnalyticsConfig } } }
}
const testWindow = () => window as TestWindow

async function fakeCoreModule () {
  if (env.coreGate) {
    await env.coreGate
  }
  env.coreLoads++
  const configuration = (window as TestWindow).dsfr ?? {}
  class Collapse {}
  class Ratio {}
  const collection = [{ InstanceClass: Collapse }, { InstanceClass: Ratio }]
  const register = {
    collection,
    remove: (registration: { InstanceClass: unknown }) => {
      collection.splice(collection.indexOf(registration), 1)
    },
  }
  ;(window as TestWindow).dsfr = {
    mode: configuration.mode,
    verbose: configuration.verbose,
    core: { Collapse },
    internals: { configuration, state: { getModule: () => register } },
    start: () => {
      env.registrationsAtStart = collection.map(({ InstanceClass }) => (InstanceClass as { name: string }).name)
    },
  } as TestWindow['dsfr']
  return {}
}

function fakeAnalyticsModule () {
  env.analyticsLoads++
  const dsfr = (window as TestWindow).dsfr
  if (dsfr) {
    env.receivedConfig = dsfr.internals?.configuration?.analytics ?? dsfr.analytics
    const readiness = env.readinessFails ? Promise.reject(new Error('eulerian script loading error')) : Promise.resolve()
    readiness.catch(() => {})
    dsfr.analytics = {
      readiness,
      page: { reset: () => {} },
      user: { connect: () => {} },
      search: {},
      funnel: {},
      opt: { enable: () => {}, disable: () => {} },
      collect: () => {},
    }
  }
  return {}
}

const options = { router: {} as never, domain: 'test.eulerian.io', site: { environment: 'stage' as const } }

async function loadModule () {
  return import('./load-dsfr-analytics')
}

beforeEach(() => {
  vi.resetModules()
  vi.doMock('@gouvfr/dsfr/dist/core/core.module.min.js', fakeCoreModule)
  vi.doMock('@gouvfr/dsfr/dist/analytics/analytics.module.min.js', fakeAnalyticsModule)
  Object.assign(env, {
    coreLoads: 0,
    analyticsLoads: 0,
    coreGate: undefined,
    readinessFails: false,
    receivedConfig: undefined,
    registrationsAtStart: [],
  })
  delete testWindow().dsfr
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('loadDsfrAnalytics', () => {
  it('conserve la configuration existante de window.dsfr (« Configuration existante conservée »)', async () => {
    testWindow().dsfr = { verbose: false, mode: 'vue' }
    const { loadDsfrAnalytics } = await loadModule()

    const analytics = await loadDsfrAnalytics(options)

    expect(analytics).toBeDefined()
    const configuration = testWindow().dsfr?.internals?.configuration
    expect(configuration).toMatchObject({ verbose: false, mode: 'vue' })
    expect(env.receivedConfig).toEqual({ domain: 'test.eulerian.io', collection: 'manual', site: { environment: 'stage' } })
  })

  it('force le mode vue pour empêcher le démarrage automatique du core', async () => {
    testWindow().dsfr = { verbose: true }
    const { loadDsfrAnalytics } = await loadModule()

    await loadDsfrAnalytics(options)

    expect(testWindow().dsfr?.internals?.configuration).toMatchObject({ verbose: true, mode: 'vue' })
  })

  it('charge le core puis le module analytics, et retire Collapse avant le démarrage', async () => {
    const { loadDsfrAnalytics } = await loadModule()

    await loadDsfrAnalytics(options)

    expect(env.coreLoads).toBe(1)
    expect(env.analyticsLoads).toBe(1)
    expect(env.registrationsAtStart).toEqual(['Ratio'])
  })

  it('ne recharge pas un core déjà présent (« Core déjà présent »)', async () => {
    const start = vi.fn()
    testWindow().dsfr = { core: { Collapse: class {} }, start }
    const { loadDsfrAnalytics } = await loadModule()

    const analytics = await loadDsfrAnalytics(options)

    expect(analytics).toBeDefined()
    expect(env.coreLoads).toBe(0)
    expect(env.analyticsLoads).toBe(1)
    expect(env.receivedConfig).toMatchObject({ domain: 'test.eulerian.io', collection: 'manual' })
    expect(start).not.toHaveBeenCalled()
  })

  it('renvoie undefined sans erreur si le script Eulerian ne se charge pas (« Script Eulerian bloqué »)', async () => {
    env.readinessFails = true
    const { loadDsfrAnalytics } = await loadModule()

    await expect(loadDsfrAnalytics(options)).resolves.toBeUndefined()
  })
})

describe('option production du DSFR', () => {
  it('est activée pour un site en production (« Site en production »)', async () => {
    const { loadDsfrAnalytics } = await loadModule()

    await loadDsfrAnalytics({ ...options, site: { environment: 'production' } })

    expect(testWindow().dsfr?.internals?.configuration).toMatchObject({ production: true })
  })

  it('n’est pas activée hors production (« Site hors production »)', async () => {
    const { loadDsfrAnalytics } = await loadModule()

    await loadDsfrAnalytics(options)

    expect(testWindow().dsfr?.internals?.configuration).not.toHaveProperty('production')
  })

  it('n’est pas activée sans environnement renseigné (« Site hors production »)', async () => {
    const { loadDsfrAnalytics } = await loadModule()

    await loadDsfrAnalytics({ router: {} as never, domain: 'test.eulerian.io' })

    expect(testWindow().dsfr?.internals?.configuration).not.toHaveProperty('production')
  })

  it('conserve un choix explicite de l’application (« Choix explicite de l’application »)', async () => {
    testWindow().dsfr = { production: false }
    const { loadDsfrAnalytics } = await loadModule()

    await loadDsfrAnalytics({ ...options, site: { environment: 'production' } })

    expect(testWindow().dsfr?.internals?.configuration).toMatchObject({ production: false })
  })
})

describe('isActionEnabled', () => {
  it('n’est pas transmis quand l’option est absente, pour garder le défaut du DSFR (désactivé)', async () => {
    const { buildAnalyticsConfig } = await loadModule()

    const config = buildAnalyticsConfig(options)

    expect(config).not.toHaveProperty('isActionEnabled')
  })

  it('est transmis tel quel quand il est renseigné', async () => {
    const { loadDsfrAnalytics } = await loadModule()

    await loadDsfrAnalytics({ ...options, isActionEnabled: true })

    expect(env.receivedConfig).toMatchObject({ isActionEnabled: true })
  })
})

describe('createDsfrAnalytics', () => {
  const App = defineComponent({ render: () => h('p', 'Application montée') })

  it('ne bloque pas le montage de l’application (« Montage non bloqué »)', async () => {
    let openGate = () => {}
    env.coreGate = new Promise<void>((resolve) => {
      openGate = resolve
    })
    const { createDsfrAnalytics } = await import('./create-dsfr-analytics')
    const container = document.createElement('div')

    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: App }] })
    createApp(App).use(router).use(createDsfrAnalytics({ ...options, router })).mount(container)

    expect(container.textContent).toBe('Application montée')
    expect(env.coreLoads).toBe(0)
    openGate()
    await vi.waitFor(() => expect(env.analyticsLoads).toBe(1))
  })

  it('ne fait rien côté serveur (« Rendu côté serveur »)', async () => {
    const { createDsfrAnalytics } = await import('./create-dsfr-analytics')
    vi.stubGlobal('window', undefined)

    const html = await renderToString(createSSRApp(App).use(createDsfrAnalytics(options)))

    expect(html).toContain('Application montée')
    expect(env.coreLoads).toBe(0)
    expect(env.analyticsLoads).toBe(0)
  })
})
