import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, within } from 'storybook/test'
import { computed } from 'vue'

import DsfrContainer from './DsfrContainer.vue'

const meta = {
  component: DsfrContainer,
  title: 'Composants/DsfrContainer',
  tags: ['mise en page'],
  argTypes: {
    from: {
      control: 'select',
      options: [undefined, 'sm', 'md', 'lg', 'xl'],
      description: 'Point de rupture à partir duquel le conteneur s’applique (`fr-container-<from>`). Sans valeur, il s’applique à toutes les tailles d’écran.',
    },
    fluid: {
      control: 'boolean',
      description: 'Variante fluide, sans marges latérales ni largeur maximale (`--fluid`)',
    },
    tag: {
      control: 'select',
      options: ['div', 'main', 'section', 'article'],
      description: 'Élément HTML à rendre (`div` par défaut)',
    },
  },
} satisfies Meta<typeof DsfrContainer>

export default meta
type Story = StoryObj<typeof meta>

export const Conteneur: Story = {
  name: 'Conteneur avec contrôles',
  args: {
    from: undefined,
    fluid: false,
    tag: 'div',
  },
  render: (args) => ({
    components: { DsfrContainer },
    setup () {
      // Storybook met à jour l’objet réactif `args` sans remonter le composant :
      // le texte est calculé pour décrire ce que produisent les contrôles.
      const containerClass = computed(() => args.from ? `fr-container-${args.from}` : 'fr-container')
      const classes = computed(() => args.fluid ? `${containerClass.value} ${containerClass.value}--fluid` : containerClass.value)
      const description = computed(() => {
        if (args.fluid) {
          return 'Conteneur fluide : ni marges latérales ni largeur maximale.'
        }
        if (args.from) {
          return `À partir du point de rupture ${args.from}\u00A0: marges latérales et largeur maximale, contenu centré. En dessous\u00A0: contenu bord à bord.`
        }
        return 'Marges latérales à toutes les tailles d’écran, largeur maximale et contenu centré à partir de md.'
      })
      return { args, classes, description }
    },
    template: `
      <DsfrContainer v-bind="args" class="fr-background-alt--blue-france">
        <p data-testid="contenu" class="fr-p-2w fr-mb-0 fr-background-default--grey">
          <code>{{ classes }}</code><br>
          {{ description }}
        </p>
      </DsfrContainer>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const paragraph = canvas.getByTestId('contenu')
    expect(paragraph.parentElement).toHaveClass('fr-container')
    expect(paragraph).toHaveTextContent('Marges latérales à toutes les tailles d’écran')
  },
}

export const ConteneurFluide: Story = {
  name: 'Conteneur fluide à partir de md',
  args: {
    from: 'md',
    fluid: true,
    tag: 'section',
  },
  render: Conteneur.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const paragraph = canvas.getByTestId('contenu')
    expect(paragraph.parentElement).toHaveClass('fr-container-md', 'fr-container-md--fluid')
    expect(paragraph.parentElement?.tagName).toBe('SECTION')
    expect(paragraph).toHaveTextContent('fr-container-md fr-container-md--fluid')
    expect(paragraph).toHaveTextContent('ni marges latérales ni largeur maximale')
  },
}
