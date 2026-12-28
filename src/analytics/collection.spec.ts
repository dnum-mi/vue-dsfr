import type { DsfrAnalyticsApi } from './DsfrAnalytics.types'

import { createApp } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

import { createDsfrAnalytics } from './create-dsfr-analytics'
import { dsfrAnalyticsKey } from './injection-key'

// Le vrai `core` et le vrai module analytics du DSFR sont chargés par le plugin. Seuls le script Eulerian
// (jamais téléchargé par jsdom) et `window.EA_push` sont simulés.

type Layer = Record<string, unknown>

const Empty = { render: () => null }
const sent: [type: string, layer: Layer][] = []

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: Empty, meta: { title: 'Accueil', analytics: { template: 'accueil' } } },
    { path: '/recherche', component: Empty, meta: { title: 'Recherche' } },
    { path: '/demarche', component: Empty, meta: { title: 'Démarche' } },
  ],
})
let api: DsfrAnalyticsApi

function eulerianPush (type: string, layer: unknown[]) {
  const data: Layer = {}
  for (let i = 0; i < layer.length; i += 2) {
    data[String(layer[i])] = layer[i + 1]
  }
  sent.push([type, data])
}

function pageViews () {
  return sent.filter(([type]) => type === 'collector').map(([, layer]) => layer)
}

/** Laisse au DSFR le temps de vider sa file (environ 4 images) */
async function settle () {
  await new Promise(resolve => setTimeout(resolve, 200))
}

beforeAll(async () => {
  localStorage.clear()
  Object.assign(window, { EA_push: eulerianPush })
  // Le DSFR insère le script Eulerian avant le premier script du document
  document.head.append(document.createElement('script'))
  await router.push('/')

  const app = createApp(Empty).use(router).use(createDsfrAnalytics({ router, domain: 'ea.unit.test' }))
  api = app._context.provides[dsfrAnalyticsKey as symbol]
  const script = await vi.waitFor(() => {
    const element = document.querySelector('script[src*="ea.unit.test"]')
    expect(element).not.toBeNull()
    return element!
  }, 1500)
  script.dispatchEvent(new Event('load'))
  await expect(api.ready).resolves.toBe(true)
})

beforeEach(async () => {
  await api.enable()
  await router.push('/')
  await settle()
  sent.length = 0
})

describe('collecte avec le vrai module analytics du DSFR', () => {
  it('envoie une recherche sur la page courante, avec les données de la page', async () => {
    api.setSearch({ terms: 'Carte grise', results: 12 })
    await api.collect()

    expect(pageViews()).toEqual([expect.objectContaining({ path: '/', page_title: 'accueil', page_template: 'accueil', isearchresults: 12 })])
  })

  it('n’envoie rien tant que collect() n’est pas appelé', async () => {
    await api.setSearch({ results: 12 })
    await settle()

    expect(sent).toEqual([])
    await api.collect()
  })

  it('envoie chaque étape d’un tunnel, même sans attendre la précédente', async () => {
    api.setFunnel({ name: 'demande', step: 'identite', current: 1 })
    api.collect()
    api.setFunnel({ name: 'demande', step: 'adresse', current: 2 })
    await api.collect()

    expect(pageViews().map(layer => layer.funnel_step_name)).toEqual(['identite', 'adresse'])
  })

  it('n’envoie la recherche et le tunnel qu’une fois, mais conserve l’utilisateur', async () => {
    api.setUser({ profile: 'agent' })
    api.setSearch({ results: 12 })
    api.setFunnel({ name: 'demande', current: 1, total: 2 })
    await router.push('/recherche')
    await settle()
    await router.push('/demarche')
    await settle()

    const [search, next] = pageViews()
    expect(search).toMatchObject({ path: '/recherche', profile: 'agent', isearchresults: 12, funnel_name: 'demande' })
    expect(next).toMatchObject({ path: '/demarche', profile: 'agent' })
    expect(Object.keys(next).filter(key => /^(?:isearch|funnel)/.test(key))).toEqual([])
  })

  it('conserve une recherche renseignée juste après l’envoi de la précédente', async () => {
    api.setSearch({ results: 1 })
    await api.collect()
    api.setSearch({ terms: 'permis' })
    await api.collect()

    expect(pageViews()[0]).toMatchObject({ isearchresults: 1 })
    expect(pageViews()[1]).toMatchObject({ isearchdata: expect.any(String) })
    expect(pageViews()[1]).not.toHaveProperty('isearchresults')
  })

  it('joint à la page vue en attente les données renseignées à l’arrivée sur la page', async () => {
    await router.push('/recherche')
    api.setSearch({ results: 3 })
    await api.collect()

    expect(pageViews()).toEqual([expect.objectContaining({ path: '/recherche', isearchresults: 3 })])
  })

  it('envoie toutes les pages vues de navigations rapprochées, sans mélanger leurs données', async () => {
    await router.push('/recherche')
    api.setSearch({ results: 3 })
    await router.push('/demarche')
    api.setFunnel({ name: 'demande' })
    await settle()

    const [search, funnel] = pageViews()
    expect(pageViews()).toHaveLength(2)
    expect(search).toMatchObject({ path: '/recherche', isearchresults: 3 })
    expect(search).not.toHaveProperty('funnel_name')
    expect(funnel).toMatchObject({ path: '/demarche', funnel_name: 'demande' })
    expect(funnel).not.toHaveProperty('isearchresults')
  })

  it('ne perd pas la page vue en attente quand setPage modifie le chemin', async () => {
    await router.push('/recherche')
    await api.setPage({ path: '/recherche/resultats' })
    await settle()

    expect(pageViews().map(({ path }) => path)).toEqual(['/recherche/resultats'])
  })

  it('accepte toujours setPage({ path }) suivi de collect(), sans double envoi', async () => {
    api.setPage({ path: '/recherche/resultats' })
    await api.collect()
    await settle()

    expect(pageViews().map(({ path }) => path)).toEqual(['/recherche/resultats'])
  })

  it('n’envoie plus rien après disable(), même une collecte en attente, puis reprend après enable()', async () => {
    api.setSearch({ results: 12 })
    api.collect()
    await api.disable()
    await settle()
    await router.push('/recherche')
    await settle()
    expect(sent).toEqual([])

    await api.enable()
    await api.collect()

    expect(pageViews()).toHaveLength(1)
    expect(pageViews()[0]).toMatchObject({ path: '/recherche' })
    expect(pageViews()[0]).not.toHaveProperty('isearchresults')
  })
})
