import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

// Mesure d’audience de demo-app avec le vrai plugin et les vrais modules du DSFR.
// `window.EA_push` est remplacé par un espion avant le chargement : le module analytics du DSFR
// ne le crée que s’il n’existe pas. Le script Eulerian est un faux script vide servi par le test.

type EaCall = [type: string, layer: Record<string, unknown>]

declare global {
  interface Window {
    __eaCalls: EaCall[]
  }
}

async function setupSpy (page: Page) {
  await page.route('**://ea.e2e.test/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }))
  await page.addInitScript(() => {
    window.__eaCalls = []
    Object.assign(window, {
      EA_push: (type: string, layer: unknown[]) => {
        const data: Record<string, unknown> = {}
        for (let i = 0; i < layer.length; i += 2) {
          data[String(layer[i])] = layer[i + 1]
        }
        window.__eaCalls.push([type, data])
      },
    })
  })
}

async function calls (page: Page, type: string) {
  return (await page.evaluate(() => window.__eaCalls)).filter(([callType]) => callType === type).map(([, layer]) => layer)
}

async function routerPush (page: Page, path: string) {
  await page.evaluate(async (to) => {
    const app = (document.querySelector('#app') as HTMLElement & { __vue_app__: { config: { globalProperties: { $router: { push: (to: string) => Promise<unknown> } } } } }).__vue_app__
    await app.config.globalProperties.$router.push(to)
  }, path)
}

/**
 * Appelle l’API fournie par le plugin (celle que renvoie `useDsfrAnalytics`), sans attendre la fin de chaque appel.
 */
async function callApi (page: Page, ...steps: [method: string, ...args: unknown[]][]) {
  await page.evaluate((apiSteps) => {
    const { provides } = (document.querySelector('#app') as HTMLElement & { __vue_app__: { _context: { provides: Record<symbol, unknown> } } }).__vue_app__._context
    const key = Object.getOwnPropertySymbols(provides).find(({ description }) => description === 'vue-dsfr-analytics')!
    const api = provides[key] as Record<string, (...args: unknown[]) => Promise<void>>
    for (const [method, ...args] of apiSteps) {
      void api[method](...args)
    }
  }, steps)
}

/** Laisse au DSFR le temps de vider sa file (environ 4 images), pour vérifier une absence d’envoi */
async function settle (page: Page) {
  await page.waitForTimeout(500)
}

test.beforeEach(async ({ page }) => {
  await setupSpy(page)
})

test('envoie une page vue au chargement, avec les données de route.meta', async ({ page }) => {
  await page.goto('/')

  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)
  const [home] = await calls(page, 'collector')
  expect(home).toMatchObject({ path: '/', page_title: 'accueil', page_template: 'accueil', pagegroup: 'accueil' })
})

test('envoie une page vue par changement de page, et aucune pour un changement de requête seul', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)

  await page.locator('a[href="/tags"]').first().click()
  await expect.poll(async () => (await calls(page, 'collector')).map(({ path }) => path)).toEqual(['/', '/tags'])

  await routerPush(page, '/tags?q=a')
  await routerPush(page, '/tags?q=b')
  await page.waitForTimeout(500)
  expect((await calls(page, 'collector')).map(({ path }) => path)).toEqual(['/', '/tags'])
})

test('applique getPage pour les pages dynamiques', async ({ page }) => {
  await page.goto('/side-menu/rubrique-1')

  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)
  const [sideMenu] = await calls(page, 'collector')
  expect(sideMenu).toMatchObject({ path: '/side-menu/rubrique-1', pagegroup: 'menu-lateral' })
  expect(String(sideMenu.page_title)).toContain('rubrique-1')
})

test('envoie une action pour un clic sur un bouton', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)

  await page.locator('main button.fr-btn').first().click()

  await expect.poll(async () => (await calls(page, 'action')).map(({ actionname }) => actionname))
    .toContainEqual(expect.stringMatching(/^\(click\)_/))
})

test('envoie une action pour un clic sur un lien externe', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)
  const link = page.locator('footer a.fr-footer__content-link[target="_blank"]').first()
  await link.evaluate(element => element.addEventListener('click', event => event.preventDefault(), { once: true }))

  await link.click()

  await expect.poll(async () => (await calls(page, 'action')).map(({ actionname }) => actionname))
    .toContainEqual(expect.stringMatching(/^\(external\)_/))
})

test('rattache le clic sur une carte à la page vue suivante', async ({ page }) => {
  await page.goto('/cartes-tuiles')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)

  await page.locator('main .fr-card a.fr-card__link').first().click()

  await expect.poll(async () => (await calls(page, 'collector')).map(({ actionname }) => actionname))
    .toContainEqual(expect.stringMatching(/^\(internal\)_/))
})

test('envoie une recherche sur la page courante avec collect()', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)

  await callApi(page, ['setSearch', { terms: 'carte grise', results: 12 }], ['collect'])

  await expect.poll(() => calls(page, 'collector')).toHaveLength(2)
  const [home, search] = await calls(page, 'collector')
  expect(home).not.toHaveProperty('isearchresults')
  expect(search).toMatchObject({ path: '/', page_title: 'accueil', page_template: 'accueil', isearchresults: 12 })
})

test('envoie le tunnel et l’utilisateur sur la page courante avec collect()', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)

  await callApi(
    page,
    ['setUser', { profile: 'agent' }],
    ['setFunnel', { name: 'demande', step: 'identite', current: 1, total: 2 }],
    ['collect'],
    ['setFunnel', { name: 'demande', step: 'adresse', current: 2, total: 2 }],
    ['collect'],
  )

  await expect.poll(async () => (await calls(page, 'collector')).map(layer => layer.funnel_step_name))
    .toEqual([undefined, 'identite', 'adresse'])
  expect((await calls(page, 'collector')).map(({ profile }) => profile)).toEqual([undefined, 'agent', 'agent'])
})

test('n’envoie la recherche et le tunnel qu’une seule fois', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)
  await callApi(page, ['setSearch', { terms: 'carte grise', results: 12 }], ['setFunnel', { name: 'demande', current: 1 }])

  await routerPush(page, '/tags')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(2)
  await routerPush(page, '/modal')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(3)

  const [, tags, modal] = await calls(page, 'collector')
  expect(tags).toMatchObject({ path: '/tags', isearchresults: 12, funnel_name: 'demande', funnel_step_number: 1 })
  expect(modal).toMatchObject({ path: '/modal' })
  expect(Object.keys(modal).filter(key => /^(?:isearch|funnel)/.test(key))).toEqual([])
})

test('regroupe avec la page vue en attente une recherche renseignée à l’arrivée sur la page', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)

  await page.evaluate(() => {
    const { __vue_app__: app } = document.querySelector('#app') as HTMLElement & { __vue_app__: { config: { globalProperties: { $router: { afterEach: (guard: () => void) => () => void } } }, _context: { provides: Record<symbol, unknown> } } }
    const key = Object.getOwnPropertySymbols(app._context.provides).find(({ description }) => description === 'vue-dsfr-analytics')!
    const api = app._context.provides[key] as { setSearch: (search: object) => void, collect: () => void }
    const stop = app.config.globalProperties.$router.afterEach(() => {
      stop()
      api.setSearch({ results: 3 })
      api.collect()
    })
  })
  await routerPush(page, '/tags')
  await settle(page)

  expect((await calls(page, 'collector')).map(({ path, isearchresults }) => [path, isearchresults])).toEqual([['/', undefined], ['/tags', 3]])
})

test('envoie toutes les pages vues de navigations très rapprochées', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)

  await page.evaluate(async () => {
    const { $router } = (document.querySelector('#app') as HTMLElement & { __vue_app__: { config: { globalProperties: { $router: { push: (to: string) => Promise<unknown> } } } } }).__vue_app__.config.globalProperties
    await $router.push('/tags')
    await $router.push('/modal')
  })

  await expect.poll(async () => (await calls(page, 'collector')).map(({ path }) => path)).toEqual(['/', '/tags', '/modal'])
})

test('n’envoie plus rien après disable(), puis reprend après enable()', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)
  await settle(page)
  const before = await page.evaluate(() => window.__eaCalls.length)

  // La collecte demandée juste avant le refus est encore dans la file du DSFR : elle ne doit pas partir
  await callApi(page, ['setSearch', { results: 1 }], ['collect'], ['disable'])
  await settle(page)
  await page.locator('main button.fr-btn').first().click()
  await settle(page)
  await routerPush(page, '/tags')
  await settle(page)
  expect(await page.evaluate(() => window.__eaCalls.length)).toBe(before)

  await callApi(page, ['enable'], ['collect'])
  await expect.poll(async () => (await calls(page, 'collector')).map(({ path }) => path)).toEqual(['/', '/tags'])
  expect((await calls(page, 'collector')).at(-1)).not.toHaveProperty('isearchresults')
})

test('n’envoie rien si le visiteur refuse la mesure pendant le chargement du script Eulerian', async ({ page }) => {
  let release: () => void = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**://ea.e2e.test/**', async (route) => {
    await released
    await route.fulfill({ contentType: 'application/javascript', body: '' })
  })
  const requested = page.waitForRequest('**://ea.e2e.test/**')
  await page.goto('/', { waitUntil: 'commit' })
  await requested

  await callApi(page, ['disable'])
  const loaded = page.waitForResponse('**://ea.e2e.test/**')
  release()
  await loaded
  await settle(page)

  expect(await page.evaluate(() => window.__eaCalls)).toEqual([])
})

test('abandonne les pages vues et les clics en attente lors d’un refus suivi d’une réactivation', async ({ page }) => {
  // Images suspendues à la demande, comme dans un onglet masqué
  await page.addInitScript(() => {
    const nativeRequest = window.requestAnimationFrame.bind(window)
    let paused: FrameRequestCallback[] | undefined
    window.requestAnimationFrame = callback => paused ? paused.push(callback) : nativeRequest(callback)
    Object.assign(window, {
      __pauseFrames: () => {
        paused = []
      },
      __resumeFrames: () => {
        const callbacks = paused ?? []
        paused = undefined
        callbacks.forEach(callback => nativeRequest(callback))
      },
    })
  })
  await page.goto('/')
  await expect.poll(() => calls(page, 'collector')).toHaveLength(1)
  await settle(page)
  const before = await page.evaluate(() => window.__eaCalls.length)

  await page.evaluate(() => (window as unknown as { __pauseFrames: () => void }).__pauseFrames())
  await settle(page)
  // Clic déclenché par script : Playwright attend des images pour cliquer
  await page.evaluate(() => document.querySelector<HTMLElement>('main button.fr-btn')!.click())
  await routerPush(page, '/tags')
  await routerPush(page, '/modal')
  await callApi(page, ['disable'])
  await routerPush(page, '/accordions')
  await callApi(page, ['enable'])
  await routerPush(page, '/callout')
  await page.evaluate(() => (window as unknown as { __resumeFrames: () => void }).__resumeFrames())

  await expect.poll(async () => (await calls(page, 'collector')).map(({ path }) => path)).toEqual(['/', '/callout'])
  await settle(page)
  expect(await page.evaluate(() => window.__eaCalls.length)).toBe(before + 1)
  expect((await calls(page, 'collector')).at(-1)).not.toHaveProperty('actionname')
})
