import { describe, expect, it } from 'vitest'

import { vueDsfrComponentResolver } from './component-resolver.js'

describe('vueDsfrComponentResolver', () => {
  it.each(['DsfrButton', 'EdsfrAutocomplete', 'VIcon'])('résout %s vers le paquet', (name) => {
    expect(vueDsfrComponentResolver(name)).toEqual({ name, from: '@gouvminint/vue-dsfr' })
  })

  it('ne résout pas un composant étranger à la bibliothèque', () => {
    expect(vueDsfrComponentResolver('MonComposant')).toBeUndefined()
  })
})
