import type { DsfrGlobal } from './load-dsfr-analytics'

import { render } from '@testing-library/vue'
import { defineComponent, ref } from 'vue'

import DsfrAccordion from '../components/DsfrAccordion/DsfrAccordion.vue'
import DsfrAccordionsGroup from '../components/DsfrAccordion/DsfrAccordionsGroup.vue'
import VIcon from '../components/VIcon/VIcon.vue'

// Test témoin de `collapse-coexistence.spec.ts` : sans le retrait de `Collapse`, le vrai `core`
// du DSFR prend en charge les `.fr-collapse` de VueDsfr. Ce test garantit que le test de
// non-régression détecterait bien une régression.
const AccordionsDemo = defineComponent({
  components: { DsfrAccordion, DsfrAccordionsGroup },
  setup: () => ({ active: ref(-1) }),
  template: `
    <DsfrAccordionsGroup v-model="active">
      <DsfrAccordion id="accordion-a" title="Accordéon A">Contenu A</DsfrAccordion>
    </DsfrAccordionsGroup>
  `,
})

describe('cohabitation avec le core du DSFR (témoin)', () => {
  it('voit le core prendre en charge l’accordéon si Collapse n’est pas retiré', async () => {
    const dsfrWindow = window as Window & { dsfr?: DsfrGlobal }
    dsfrWindow.dsfr = { mode: 'vue' }
    await import('@gouvfr/dsfr/dist/core/core.module.min.js')
    dsfrWindow.dsfr.start?.()

    render(AccordionsDemo, { global: { components: { VIcon } } })

    await vi.waitFor(() => {
      expect(document.getElementById('accordion-a')).toHaveAttribute('data-fr-js-collapse')
    })
  })
})
