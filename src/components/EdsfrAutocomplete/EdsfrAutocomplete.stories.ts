import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { expect, userEvent, within } from 'storybook/test'
import { computed, ref } from 'vue'

import DsfrTag from '../DsfrTag/DsfrTag.vue'

import EdsfrAutocomplete from './EdsfrAutocomplete.vue'

interface Commune {
  nom: string
  code: string
  codesPostaux: string[]
}

const fruits = ['Abricot', 'Ananas', 'Banane', 'Cerise', 'Citron', 'Clémentine', 'Figue', 'Fraise', 'Framboise', 'Kiwi', 'Mangue', 'Melon', 'Orange', 'Pamplemousse', 'Pêche', 'Poire', 'Pomme', 'Prune', 'Raisin']

const communes: Commune[] = [
  { nom: 'Paars', code: '02581', codesPostaux: ['02220'] },
  { nom: 'Pantin', code: '93055', codesPostaux: ['93500'] },
  { nom: 'Paris', code: '75056', codesPostaux: ['75001'] },
  { nom: 'Pau', code: '64445', codesPostaux: ['64000'] },
  { nom: 'Pessac', code: '33318', codesPostaux: ['33600'] },
]

function includesText (label: string, query: string) {
  return label.toLocaleLowerCase().includes(query.toLocaleLowerCase())
}

const meta = {
  component: EdsfrAutocomplete,
  title: 'Composants complémentaires/EdsfrAutocomplete',
  argTypes: {
    label: {
      control: 'text',
      description: 'Libellé du champ',
    },
    labelVisible: {
      control: 'boolean',
      description: 'Affiche le libellé (sinon, il n’est lisible que par les technologies d’assistance)',
    },
    hint: {
      control: 'text',
      description: 'Texte d’aide sous le libellé',
    },
    errorMessage: {
      control: 'text',
      description: 'Message d’erreur, qui met le champ en erreur',
    },
    validMessage: {
      control: 'text',
      description: 'Message de succès, qui met le champ en succès',
    },
    loading: {
      control: 'boolean',
      description: 'Indique que les suggestions sont en cours de chargement (annoncé aux technologies d’assistance)',
    },
    minLength: {
      control: 'number',
      description: 'Nombre minimal de caractères à partir duquel les annonces sont faites',
    },
  },
} satisfies Meta<typeof EdsfrAutocomplete>

export default meta
type Story = StoryObj<typeof meta>

export const SuggestionsSimples: Story = {
  name: 'Suggestions sous forme de chaînes',
  args: {
    label: 'Fruit',
    labelVisible: true,
    hint: 'Choisissez un fruit dans la liste, ou saisissez-en un autre',
    minLength: 1,
  },
  render: args => ({
    components: { EdsfrAutocomplete },
    setup () {
      const text = ref('')
      const options = computed(() => text.value ? fruits.filter(fruit => includesText(fruit, text.value)) : [])
      return { args, text, options }
    },
    template: `
      <EdsfrAutocomplete
        v-model="text"
        v-bind="args"
        :options="options"
      />
      <p class="fr-mt-2w">Texte saisi&nbsp;: <strong data-testid="texte">{{ text }}</strong></p>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('combobox', { name: /Fruit/ })

    await userEvent.type(input, 'po')
    expect(input).toHaveAttribute('aria-expanded', 'true')

    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    const options = canvas.getAllByRole('option')
    expect(input).toHaveAttribute('aria-activedescendant', options[1].id)

    await userEvent.keyboard('{Enter}')
    expect(canvas.getByTestId('texte')).toHaveTextContent('Pomme')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  },
}

export const SuggestionsObjets: Story = {
  name: 'Suggestions sous forme d’objets',
  args: {
    label: 'Commune',
    labelVisible: true,
    hint: 'Par exemple : Pau',
    minLength: 2,
  },
  render: args => ({
    components: { DsfrTag, EdsfrAutocomplete },
    setup () {
      const text = ref('')
      const commune = ref<Commune | null>(null)
      const options = computed(() => text.value.length >= 2 ? communes.filter(c => includesText(c.nom, text.value)) : [])
      // Libellé court et recherchable, le code postal est affiché par le slot `option`
      const communeLabel = (c: Commune) => c.nom
      return { args, text, commune, options, communeLabel }
    },
    template: `
      <p v-if="commune" data-testid="commune">
        <DsfrTag :label="commune.nom" :link="'?code=' + commune.code" />
        Code INSEE&nbsp;: {{ commune.code }}
      </p>
      <EdsfrAutocomplete
        v-model="text"
        v-model:selection="commune"
        v-bind="args"
        :options="options"
        :option-label="communeLabel"
      >
        <template #option="{ option }">
          <strong>{{ option.nom }}</strong> {{ option.codesPostaux[0] }}
        </template>
      </EdsfrAutocomplete>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('combobox', { name: /Commune/ })

    await userEvent.type(input, 'pau')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(input).toHaveValue('Pau')
    expect(canvas.getByTestId('commune')).toHaveTextContent('64445')

    // Modifier le texte annule la sélection : la commune affichée disparaît,
    // et la liste propose de nouveau des suggestions pour le texte modifié
    await userEvent.keyboard('{Backspace}')
    expect(canvas.queryByTestId('commune')).toBeNull()
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(canvas.getAllByRole('option').length).toBeGreaterThan(1)
  },
}
