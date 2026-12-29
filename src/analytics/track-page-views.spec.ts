import type { DsfrAnalyticsOptions, DsfrAnalyticsPage } from './DsfrAnalytics.types'
import type { DsfrAnalyticsModule } from './load-dsfr-analytics'
import type { Router } from 'vue-router'

import { createMemoryHistory, createRouter } from 'vue-router'

import { createCollectionQueue } from './collection-queue'
import { buildPage, trackPageViews } from './track-page-views'

const Empty = { render: () => null }

function createTestRouter () {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Empty, meta: { title: 'Accueil' } },
      { path: '/accueil', component: Empty, meta: { title: 'Accueil' } },
      { path: '/demarches', component: Empty, meta: { title: 'Démarches', analytics: { template: 'liste', group: 'demarches' } } },
      { path: '/demarches/:id', component: Empty, meta: { title: 'Démarche', analytics: { template: 'fiche', group: 'demarches' } } },
      { path: '/recherche', component: Empty, meta: { title: 'Recherche' } },
      { path: '/guide', component: Empty, meta: { title: 'Guide' } },
      { path: '/admin', component: Empty, meta: { title: 'Administration' } },
      { path: '/sans-titre', component: Empty },
    ],
  })
  router.beforeEach(to => to.path !== '/admin')
  return router
}

/**
 * Module analytics simulé : enregistre une copie de la page à chaque collecte.
 */
function createFakeAnalytics () {
  const collected: Partial<DsfrAnalyticsPage>[] = []
  const page = {
    reset () {
      for (const key of Object.keys(page)) {
        if (key !== 'reset') {
          Reflect.deleteProperty(page, key)
        }
      }
    },
  } as DsfrAnalyticsModule['page']
  const analytics = {
    page,
    search: { reset: () => {} },
    funnel: { reset: () => {} },
    collect: () => {
      const { reset: _reset, ...data } = page
      collected.push(data)
    },
  } as DsfrAnalyticsModule
  return { analytics, collected }
}

async function setup (options: Partial<DsfrAnalyticsOptions> = {}, initialPath = '/accueil') {
  const router = createTestRouter()
  const { analytics, collected } = createFakeAnalytics()
  await router.push(initialPath)
  trackPageViews({ router, ...options }, createCollectionQueue(Promise.resolve(analytics)))
  await flush()
  return { router, collected }
}

async function flush () {
  await new Promise(resolve => setTimeout(resolve, 0))
}

async function navigate (router: Router, path: string) {
  await router.push(path)
  await flush()
}

describe('buildPage', () => {
  it('reprend meta.title et meta.analytics (« Route décrite »)', async () => {
    const router = createTestRouter()
    await router.push('/demarches')

    expect(buildPage(router.currentRoute.value, {})).toEqual({
      path: '/demarches',
      title: 'Démarches',
      template: 'liste',
      group: 'demarches',
    })
  })

  it('se rabat sur document.title sans meta.title (« Route sans titre »)', async () => {
    const router = createTestRouter()
    await router.push('/sans-titre')
    document.title = 'Titre du document'

    expect(buildPage(router.currentRoute.value, {})).toEqual({ path: '/sans-titre', title: 'Titre du document' })
  })

  it('laisse le dernier mot à getPage (« Titre dynamique »)', async () => {
    const router = createTestRouter()
    await router.push('/demarches/34')
    const getPage: DsfrAnalyticsOptions['getPage'] = (to, page) => ({ ...page, title: `Démarche ${to.params.id}` })

    expect(buildPage(router.currentRoute.value, { getPage })).toEqual({
      path: '/demarches/34',
      title: 'Démarche 34',
      template: 'fiche',
      group: 'demarches',
    })
  })
})

describe('trackPageViews', () => {
  it('collecte une seule fois la page initiale (« Arrivée directe sur une page »)', async () => {
    const { collected } = await setup({}, '/demarches')

    expect(collected).toEqual([{ path: '/demarches', title: 'Démarches', template: 'liste', group: 'demarches' }])
  })

  it('collecte une seule fois la page initiale quand le plugin est installé avant la navigation initiale', async () => {
    const router = createTestRouter()
    const { analytics, collected } = createFakeAnalytics()

    trackPageViews({ router }, createCollectionQueue(Promise.resolve(analytics)))
    await navigate(router, '/demarches')

    expect(collected.map(({ path }) => path)).toEqual(['/demarches'])
  })

  it('collecte à chaque changement de page (« Changement de page »)', async () => {
    const { router, collected } = await setup()

    await navigate(router, '/demarches')

    expect(collected.map(({ path }) => path)).toEqual(['/accueil', '/demarches'])
  })

  it('ne garde pas les données de la page précédente', async () => {
    const { router, collected } = await setup({}, '/demarches')

    await navigate(router, '/recherche')

    expect(collected.at(-1)).toEqual({ path: '/recherche', title: 'Recherche' })
  })

  it('collecte quand seul un paramètre de route change (« Changement de paramètre de route »)', async () => {
    const { router, collected } = await setup({}, '/demarches/12')

    await navigate(router, '/demarches/34')

    expect(collected.map(({ path }) => path)).toEqual(['/demarches/12', '/demarches/34'])
  })

  it('ne collecte pas une navigation bloquée par un garde (« Navigation bloquée par un garde »)', async () => {
    const { router, collected } = await setup()

    await navigate(router, '/admin')

    expect(collected.map(({ path }) => path)).toEqual(['/accueil'])
  })

  it('ne collecte pas un changement de requête seul par défaut (« Requête modifiée avec la valeur par défaut »)', async () => {
    const { router, collected } = await setup({}, '/recherche?q=a')

    await navigate(router, '/recherche?q=b')

    expect(collected.map(({ path }) => path)).toEqual(['/recherche'])
  })

  it('collecte un changement de requête avec fullPath (« Requête modifiée avec fullPath »)', async () => {
    const { router, collected } = await setup({ pagePath: 'fullPath' }, '/recherche?q=a')

    await navigate(router, '/recherche?q=b')

    expect(collected.map(({ path }) => path)).toEqual(['/recherche?q=a', '/recherche?q=b'])
  })

  it('ne collecte pas un changement d’ancre seul par défaut (« Ancre modifiée avec la valeur par défaut »)', async () => {
    const { router, collected } = await setup({}, '/guide')

    await navigate(router, '/guide#installation')

    expect(collected.map(({ path }) => path)).toEqual(['/guide'])
  })

  it('collecte un changement d’ancre avec fullPath (« Ancre modifiée avec fullPath »)', async () => {
    const { router, collected } = await setup({ pagePath: 'fullPath' }, '/guide')

    await navigate(router, '/guide#installation')

    expect(collected.map(({ path }) => path)).toEqual(['/guide', '/guide#installation'])
  })

  it('n’envoie rien si la mesure est indisponible (« Script Eulerian bloqué »)', async () => {
    const router = createTestRouter()
    await router.push('/accueil')
    const { analytics, collected } = createFakeAnalytics()

    trackPageViews({ router }, createCollectionQueue(Promise.resolve(undefined)))
    await navigate(router, '/demarches')

    expect(analytics).toBeDefined()
    expect(collected).toEqual([])
  })

  it('collecte dans l’ordre les navigations faites avant que le module soit prêt', async () => {
    const router = createTestRouter()
    await router.push('/accueil')
    const { analytics, collected } = createFakeAnalytics()
    let markReady: (value: DsfrAnalyticsModule) => void = () => {}
    const ready = new Promise<DsfrAnalyticsModule>((resolve) => {
      markReady = resolve
    })

    trackPageViews({ router }, createCollectionQueue(ready))
    await navigate(router, '/demarches')
    await navigate(router, '/recherche')
    expect(collected).toEqual([])

    markReady(analytics)
    await flush()

    expect(collected.map(({ path }) => path)).toEqual(['/accueil', '/demarches', '/recherche'])
  })
})
