import { render } from '@testing-library/vue'

import DsfrContainer from './DsfrContainer.vue'

function renderContainer (props: InstanceType<typeof DsfrContainer>['$props'] = {}, attrs: Record<string, string> = {}) {
  const { container } = render(DsfrContainer, {
    props: { ...props, ...attrs },
    slots: { default: '<p>Contenu</p>' },
  })
  return container.firstElementChild as HTMLElement
}

describe('DsfrContainer', () => {
  it('rend un div fr-container avec le contenu du slot', () => {
    const root = renderContainer()

    expect(root.tagName).toBe('DIV')
    expect(root.className).toBe('fr-container')
    expect(root.querySelector('p')).toHaveTextContent('Contenu')
  })

  it('applique le conteneur à partir d’un point de rupture', () => {
    const root = renderContainer({ from: 'md' })

    expect(root).toHaveClass('fr-container-md')
    expect(root).not.toHaveClass('fr-container')
  })

  it('ajoute la variante fluide', () => {
    const root = renderContainer({ fluid: true })

    expect(root).toHaveClass('fr-container', 'fr-container--fluid')
  })

  it('ajoute la variante fluide au conteneur d’un point de rupture', () => {
    const root = renderContainer({ from: 'lg', fluid: true })

    expect(root).toHaveClass('fr-container-lg', 'fr-container-lg--fluid')
    expect(root).not.toHaveClass('fr-container--fluid')
  })

  it('rend l’élément indiqué par tag', () => {
    const root = renderContainer({ tag: 'section' })

    expect(root.tagName).toBe('SECTION')
    expect(root).toHaveClass('fr-container')
  })

  it('transmet les attributs à l’élément racine sans remplacer ses classes', () => {
    const root = renderContainer({}, { class: 'mon-conteneur', id: 'principal' })

    expect(root).toHaveClass('fr-container', 'mon-conteneur')
    expect(root).toHaveAttribute('id', 'principal')
  })
})
