import type { DsfrGlobal } from './load-dsfr-analytics'

import { fireEvent, render } from '@testing-library/vue'
import { defineComponent, ref } from 'vue'

import DsfrAccordion from '../components/DsfrAccordion/DsfrAccordion.vue'
import DsfrAccordionsGroup from '../components/DsfrAccordion/DsfrAccordionsGroup.vue'
import VIcon from '../components/VIcon/VIcon.vue'

import { loadDsfrAnalytics } from './load-dsfr-analytics'

// Non-régression « Accordéon avec le plugin actif » : le vrai `core` du DSFR est chargé et démarré
// par le plugin. Seul le module analytics est remplacé, pour ne pas charger le script Eulerian.
// Le test témoin, qui montre que le `core` prend en charge les accordéons sans le retrait de
// `Collapse`, est dans `collapse-coexistence-control.spec.ts` (fichier séparé : un `core` démarré
// continue d’observer le document).
vi.mock('@gouvfr/dsfr/dist/analytics/analytics.module.min.js', () => {
  const dsfr = (window as Window & { dsfr?: DsfrGlobal }).dsfr
  if (dsfr) {
    dsfr.analytics = {
      readiness: Promise.resolve(),
      page: { isCollecting: false, reset: () => {} },
      user: { connect: () => {} },
      search: { reset: () => {} },
      funnel: { reset: () => {} },
      opt: { isDisabled: null, enable: () => {}, disable: () => {} },
      collect: () => {},
    }
  }
  return {}
})

const AccordionsDemo = defineComponent({
  components: { DsfrAccordion, DsfrAccordionsGroup },
  setup: () => ({ active: ref(-1) }),
  template: `
    <DsfrAccordionsGroup v-model="active">
      <DsfrAccordion id="accordion-a" title="Accordéon A">Contenu A</DsfrAccordion>
      <DsfrAccordion id="accordion-b" title="Accordéon B">Contenu B</DsfrAccordion>
    </DsfrAccordionsGroup>
  `,
})

function state (id: string) {
  const collapse = document.getElementById(id)
  const button = document.querySelector(`[aria-controls="${id}"]`)
  return {
    expanded: button?.getAttribute('aria-expanded'),
    expandedClass: collapse?.classList.contains('fr-collapse--expanded'),
    handledByDsfrCore: collapse?.hasAttribute('data-fr-js-collapse'),
  }
}

describe('cohabitation avec le core du DSFR', () => {
  it('laisse Vue seul gérer l’accordéon quand le plugin est actif (« Accordéon avec le plugin actif »)', async () => {
    const analytics = await loadDsfrAnalytics({ router: {} as never, domain: 'test.eulerian.io' })
    expect(analytics).toBeDefined()
    const dsfr = (window as Window & { dsfr?: DsfrGlobal }).dsfr
    const registered = dsfr?.internals?.state.getModule('register').collection.map(({ InstanceClass }) => InstanceClass)
    expect(dsfr?.core?.Collapse).toBeDefined()
    expect(registered?.length).toBeGreaterThan(0)
    expect(registered).not.toContain(dsfr?.core?.Collapse)

    render(AccordionsDemo, { global: { components: { VIcon } } })
    // Laisse au core le temps de traiter les éléments ajoutés au DOM
    await new Promise(resolve => setTimeout(resolve, 200))

    expect(state('accordion-a')).toEqual({ expanded: 'false', expandedClass: false, handledByDsfrCore: false })

    await fireEvent.click(document.querySelector('[aria-controls="accordion-a"]')!)
    await new Promise(resolve => setTimeout(resolve, 200))
    expect(state('accordion-a')).toEqual({ expanded: 'true', expandedClass: true, handledByDsfrCore: false })

    // Ouvrir B ferme A : changement d’état piloté par Vue, sans clic sur A
    await fireEvent.click(document.querySelector('[aria-controls="accordion-b"]')!)
    await new Promise(resolve => setTimeout(resolve, 200))
    expect(state('accordion-a')).toEqual({ expanded: 'false', expandedClass: false, handledByDsfrCore: false })
    expect(state('accordion-b')).toEqual({ expanded: 'true', expandedClass: true, handledByDsfrCore: false })
  })
})
