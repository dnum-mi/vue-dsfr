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
