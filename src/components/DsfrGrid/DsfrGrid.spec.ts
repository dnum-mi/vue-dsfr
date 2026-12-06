import { render } from '@testing-library/vue'

import DsfrGrid from './DsfrGrid.vue'
import DsfrGridItem from './DsfrGridItem.vue'

type GridProps = InstanceType<typeof DsfrGrid>['$props']
type GridItemProps = InstanceType<typeof DsfrGridItem>['$props']

function renderGrid (props: GridProps & Record<string, unknown> = {}) {
  const { container } = render(DsfrGrid, {
    props,
    slots: { default: '<div class="fr-col">Colonne</div>' },
  })
  return container.firstElementChild as HTMLElement
}

function renderGridItem (props: GridItemProps & Record<string, unknown> = {}) {
  const { container } = render(DsfrGridItem, {
    props,
    slots: { default: '<p>Contenu</p>' },
  })
  return container.firstElementChild as HTMLElement
}

function getOffsetClasses (element: HTMLElement) {
  return [...element.classList].filter(className => className.startsWith('fr-col-offset'))
}

describe('DsfrGrid', () => {
  it('rend un div fr-grid-row avec ses colonnes comme enfants directs', () => {
    const root = renderGrid()

    expect(root.tagName).toBe('DIV')
    expect(root.className).toBe('fr-grid-row')
    expect(root.firstElementChild).toHaveTextContent('Colonne')
  })

  it('ajoute les gouttières', () => {
    expect(renderGrid({ gutters: true })).toHaveClass('fr-grid-row', 'fr-grid-row--gutters')
  })

  it('n’ajoute pas les gouttières par défaut', () => {
    expect(renderGrid()).not.toHaveClass('fr-grid-row--gutters')
  })

  it.each(['left', 'center', 'right'] as const)('justifie les colonnes (%s)', (justify) => {
    expect(renderGrid({ justify })).toHaveClass(`fr-grid-row--${justify}`)
  })

  it.each(['top', 'middle', 'bottom'] as const)('aligne verticalement les colonnes (%s)', (align) => {
    expect(renderGrid({ align })).toHaveClass(`fr-grid-row--${align}`)
  })

  it('transmet les attributs à l’élément racine sans remplacer ses classes', () => {
    const root = renderGrid({ gutters: true, class: 'ma-ligne', id: 'resultats' })

    expect(root).toHaveClass('fr-grid-row', 'fr-grid-row--gutters', 'ma-ligne')
    expect(root).toHaveAttribute('id', 'resultats')
  })

  it('rend une liste ul > li avec tag', () => {
    const { container } = render({
      components: { DsfrGrid, DsfrGridItem },
      template: `
        <DsfrGrid tag="ul">
          <DsfrGridItem tag="li">Un</DsfrGridItem>
          <DsfrGridItem tag="li">Deux</DsfrGridItem>
        </DsfrGrid>
      `,
    })
    const root = container.firstElementChild as HTMLElement

    expect(root.tagName).toBe('UL')
    expect(root).toHaveClass('fr-grid-row')
    expect([...root.children].map(child => child.tagName)).toEqual(['LI', 'LI'])
  })
})

describe('DsfrGridItem', () => {
  it('rend une colonne automatique sans prop', () => {
    const root = renderGridItem()

    expect(root.tagName).toBe('DIV')
    expect(root.className).toBe('fr-col')
    expect(root.querySelector('p')).toHaveTextContent('Contenu')
  })

  it('rend une colonne automatique avec span="auto"', () => {
    expect(renderGridItem({ span: 'auto' }).className).toBe('fr-col')
  })

  it('garde fr-col quand seul un point de rupture est renseigné', () => {
    const root = renderGridItem({ md: 6 })

    expect(root).toHaveClass('fr-col', 'fr-col-md-6')
  })

  it('produit une classe de largeur par point de rupture', () => {
    const root = renderGridItem({ span: 12, sm: 6, md: 4, lg: 3, xl: 2 })

    expect(root).toHaveClass('fr-col-12', 'fr-col-sm-6', 'fr-col-md-4', 'fr-col-lg-3', 'fr-col-xl-2')
    expect(root).not.toHaveClass('fr-col')
  })

  it.each(['sm', 'md', 'lg', 'xl'] as const)('rend une colonne automatique à partir de %s', (breakpoint) => {
    const root = renderGridItem({ span: 12, [breakpoint]: 'auto' })

    expect(root).toHaveClass('fr-col-12', `fr-col-${breakpoint}`)
  })

  it('produit une classe de décalage par point de rupture', () => {
    const root = renderGridItem({ offset: 1, offsetSm: 2, offsetMd: 3, offsetLg: 4, offsetXl: 5 })

    expect(getOffsetClasses(root)).toEqual([
      'fr-col-offset-1',
      'fr-col-offset-sm-2',
      'fr-col-offset-md-3',
      'fr-col-offset-lg-4',
      'fr-col-offset-xl-5',
    ])
  })

  it('combine largeur et décalage', () => {
    const root = renderGridItem({ md: 6, offsetMd: 3 })

    expect(root).toHaveClass('fr-col-md-6', 'fr-col-offset-md-3')
  })

  it('place les décalages à droite avec offsetRight, sans la forme à gauche', () => {
    const root = renderGridItem({ offset: 1, offsetLg: 2, offsetRight: true })

    expect(getOffsetClasses(root)).toEqual(['fr-col-offset-1--right', 'fr-col-offset-lg-2--right'])
  })

  it('n’ajoute aucune classe de décalage avec offsetRight seul', () => {
    expect(getOffsetClasses(renderGridItem({ offsetRight: true }))).toEqual([])
  })

  it.each(['top', 'middle', 'bottom'] as const)('aligne verticalement la colonne (%s)', (align) => {
    expect(renderGridItem({ align })).toHaveClass(`fr-col--${align}`)
  })

  it('rend l’élément indiqué par tag', () => {
    const root = renderGridItem({ tag: 'li', span: 6 })

    expect(root.tagName).toBe('LI')
    expect(root).toHaveClass('fr-col-6')
  })

  it('transmet les attributs à l’élément racine sans remplacer ses classes', () => {
    const root = renderGridItem({ md: 4, class: 'ma-colonne', 'data-testid': 'colonne' })

    expect(root).toHaveClass('fr-col', 'fr-col-md-4', 'ma-colonne')
    expect(root).toHaveAttribute('data-testid', 'colonne')
  })
})
