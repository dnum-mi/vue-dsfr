import type { DsfrGridAlign, DsfrGridColumnCount, DsfrGridProps, DsfrGridSpan } from './DsfrGrid.types'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, within } from 'storybook/test'
import { computed } from 'vue'

import DsfrContainer from '../DsfrContainer/DsfrContainer.vue'

import DsfrGrid from './DsfrGrid.vue'
import DsfrGridItem from './DsfrGridItem.vue'

/**
 * Arguments combinés : props de la ligne (`DsfrGrid`) et props appliquées à chaque colonne (`DsfrGridItem`).
 * Storybook ne génère des contrôles que pour le composant principal, alors que l’essentiel de l’API
 * est porté par les colonnes.
 */
type DsfrGridStoryArgs = DsfrGridProps & {
  itemCount: number
  span?: DsfrGridSpan
  sm?: DsfrGridSpan
  md?: DsfrGridSpan
  lg?: DsfrGridSpan
  xl?: DsfrGridSpan
  offset?: DsfrGridColumnCount
  offsetMd?: DsfrGridColumnCount
  offsetLg?: DsfrGridColumnCount
  offsetRight?: boolean
  itemAlign?: DsfrGridAlign
}

const spanOptions = [undefined, 'auto', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const offsetOptions = [undefined, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

const meta: Meta<DsfrGridStoryArgs> = {
  component: DsfrGrid,
  subcomponents: { DsfrGridItem },
  title: 'Composants/DsfrGrid',
  tags: ['mise en page'],
  argTypes: {
    gutters: {
      control: 'boolean',
      description: '`DsfrGrid` : ajoute des gouttières entre les colonnes (`fr-grid-row--gutters`)',
      table: { category: 'DsfrGrid' },
    },
    justify: {
      control: 'select',
      options: [undefined, 'left', 'center', 'right'],
      description: '`DsfrGrid` : justification horizontale des colonnes (`fr-grid-row--<justify>`)',
      table: { category: 'DsfrGrid' },
    },
    align: {
      control: 'select',
      options: [undefined, 'top', 'middle', 'bottom'],
      description: '`DsfrGrid` : alignement vertical des colonnes (`fr-grid-row--<align>`)',
      table: { category: 'DsfrGrid' },
    },
    tag: {
      control: 'select',
      options: ['div', 'ul'],
      description: '`DsfrGrid` : élément HTML à rendre (`div` par défaut). Avec `ul`, les colonnes sont rendues en `li`.',
      table: { category: 'DsfrGrid' },
    },
    itemCount: {
      control: { type: 'range', min: 1, max: 12 },
      description: 'Nombre de `DsfrGridItem` affichés dans la story',
      table: { category: 'Story' },
    },
    span: {
      control: 'select',
      options: spanOptions,
      description: '`DsfrGridItem` : largeur sur mobile (`fr-col-<span>`). Sans valeur ou avec `auto` : `fr-col`.',
      table: { category: 'DsfrGridItem' },
    },
    sm: {
      control: 'select',
      options: spanOptions,
      description: '`DsfrGridItem` : largeur à partir de `sm` (`fr-col-sm-<sm>`)',
      table: { category: 'DsfrGridItem' },
    },
    md: {
      control: 'select',
      options: spanOptions,
      description: '`DsfrGridItem` : largeur à partir de `md` (`fr-col-md-<md>`)',
      table: { category: 'DsfrGridItem' },
    },
    lg: {
      control: 'select',
      options: spanOptions,
      description: '`DsfrGridItem` : largeur à partir de `lg` (`fr-col-lg-<lg>`)',
      table: { category: 'DsfrGridItem' },
    },
    xl: {
      control: 'select',
      options: spanOptions,
      description: '`DsfrGridItem` : largeur à partir de `xl` (`fr-col-xl-<xl>`)',
      table: { category: 'DsfrGridItem' },
    },
    offset: {
      control: 'select',
      options: offsetOptions,
      description: '`DsfrGridItem` : décalage sur mobile (`fr-col-offset-<offset>`)',
      table: { category: 'DsfrGridItem' },
    },
    offsetMd: {
      control: 'select',
      options: offsetOptions,
      description: '`DsfrGridItem` : décalage à partir de `md` (`fr-col-offset-md-<offsetMd>`). `offsetSm` et `offsetXl` fonctionnent de la même façon.',
      table: { category: 'DsfrGridItem' },
    },
    offsetLg: {
      control: 'select',
      options: offsetOptions,
      description: '`DsfrGridItem` : décalage à partir de `lg` (`fr-col-offset-lg-<offsetLg>`)',
      table: { category: 'DsfrGridItem' },
    },
    offsetRight: {
      control: 'boolean',
      description: '`DsfrGridItem` : place tous les décalages à droite (suffixe `--right`)',
      table: { category: 'DsfrGridItem' },
    },
    itemAlign: {
      control: 'select',
      options: [undefined, 'top', 'middle', 'bottom'],
      description: '`DsfrGridItem` : alignement vertical propre à la colonne (prop `align`, `fr-col--<align>`)',
      table: { category: 'DsfrGridItem' },
    },
  },
}

export default meta
type Story = StoryObj<DsfrGridStoryArgs>

const render: Story['render'] = (args) => ({
  components: { DsfrContainer, DsfrGrid, DsfrGridItem },
  setup () {
    // Storybook met à jour l’objet réactif `args` sans remonter le composant :
    // les valeurs dérivées doivent être des `computed` pour suivre les contrôles.
    const gridArgs = computed(() => ({
      gutters: args.gutters,
      justify: args.justify,
      align: args.align,
      tag: args.tag,
    }))
    const itemArgs = computed(() => ({
      span: args.span,
      sm: args.sm,
      md: args.md,
      lg: args.lg,
      xl: args.xl,
      offset: args.offset,
      offsetMd: args.offsetMd,
      offsetLg: args.offsetLg,
      offsetRight: args.offsetRight,
      align: args.itemAlign,
    }))
    const itemTag = computed(() => args.tag === 'ul' ? 'li' : 'div')
    return { args, gridArgs, itemArgs, itemTag }
  },
  template: `
    <DsfrContainer>
      <DsfrGrid v-bind="gridArgs" class="fr-background-alt--blue-france" style="min-height: 8rem; list-style: none;">
        <DsfrGridItem
          v-for="index in args.itemCount"
          :key="index"
          v-bind="itemArgs"
          :tag="itemTag"
        >
          <p class="fr-p-2w fr-mb-0 fr-background-default--grey">
            Colonne {{ index }}
          </p>
        </DsfrGridItem>
      </DsfrGrid>
    </DsfrContainer>
  `,
})

export const GrilleAvecControles: Story = {
  name: 'Grille avec contrôles',
  args: {
    gutters: true,
    tag: 'div',
    itemCount: 3,
    span: 12,
    md: 4,
  },
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const column = canvas.getByText('Colonne 1').parentElement as HTMLElement
    expect(column).toHaveClass('fr-col-12', 'fr-col-md-4')
    expect(column.parentElement).toHaveClass('fr-grid-row', 'fr-grid-row--gutters')
  },
}

export const ColonnesAutomatiques: Story = {
  name: 'Colonnes automatiques',
  args: {
    gutters: true,
    itemCount: 4,
  },
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('Colonne 1').parentElement?.className).toBe('fr-col')
  },
}

export const DecalageADroite: Story = {
  name: 'Décalage à droite',
  args: {
    itemCount: 1,
    span: 12,
    md: 6,
    offsetMd: 3,
    offsetRight: true,
    justify: 'right',
  },
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const column = canvas.getByText('Colonne 1').parentElement as HTMLElement
    expect(column).toHaveClass('fr-col-md-6', 'fr-col-offset-md-3--right')
    expect(column).not.toHaveClass('fr-col-offset-md-3')
  },
}

export const GrilleEnListe: Story = {
  name: 'Grille en liste (ul > li)',
  args: {
    gutters: true,
    tag: 'ul',
    itemCount: 4,
    span: 6,
    md: 3,
  },
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const column = canvas.getByText('Colonne 1').parentElement as HTMLElement
    expect(column.tagName).toBe('LI')
    expect(column.parentElement?.tagName).toBe('UL')
  },
}
