import type { DsfrAnalyticsOptions, DsfrAnalyticsPageMeta } from './index'
import type { RouteMeta, RouteRecordRaw } from 'vue-router'

import { describe, expectTypeOf, it } from 'vitest'

describe('typage des métadonnées de route', () => {
  it('étend RouteMeta avec title et analytics', () => {
    expectTypeOf<RouteMeta['title']>().toEqualTypeOf<string | undefined>()
    expectTypeOf<RouteMeta['analytics']>().toEqualTypeOf<DsfrAnalyticsPageMeta | undefined>()
  })

  it('accepte une route correctement décrite', () => {
    const route: RouteRecordRaw = {
      path: '/',
      component: {},
      meta: { title: 'Accueil', analytics: { template: 'accueil', group: 'accueil' } },
    }
    expectTypeOf(route).toExtend<RouteRecordRaw>()
  })

  it('refuse une valeur analytics de type incorrect', () => {
    const routes: RouteRecordRaw[] = [
      // @ts-expect-error analytics doit être un objet DsfrAnalyticsPageMeta
      { path: '/a', component: {}, meta: { analytics: 'accueil' } },
      // @ts-expect-error template doit être une chaîne
      { path: '/b', component: {}, meta: { analytics: { template: 42 } } },
      // @ts-expect-error title doit être une chaîne
      { path: '/c', component: {}, meta: { title: 42 } },
    ]
    expectTypeOf(routes).toBeArray()
  })
})

describe('typage des options du plugin', () => {
  it('rend router et domain obligatoires', () => {
    expectTypeOf<DsfrAnalyticsOptions>().toHaveProperty('router')
    expectTypeOf<DsfrAnalyticsOptions['domain']>().toEqualTypeOf<string>()
    expectTypeOf<DsfrAnalyticsOptions['pagePath']>().toEqualTypeOf<'path' | 'fullPath' | undefined>()
  })
})
