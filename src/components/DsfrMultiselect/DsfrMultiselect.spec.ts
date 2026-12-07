import { fireEvent, render } from '@testing-library/vue'

import DsfrMultiselect from './DsfrMultiselect.vue'

describe('DsfrMultiselect', () => {
  it('should render a multiselect', async () => {
    // Given
    const options = [
      'Dupont',
      'Martin',
      'Durand',
      'Petit',
      'Lefevre',
    ]
    const values = []

    // When
    const { getByRole, getAllByRole } = render(DsfrMultiselect, {
      props: {
        label: 'Test multiselect',
        modelValue: values,
        options,
      },
    })

    const button = getByRole('button')
    expect(button.textContent).toBe(' Sélectionner une option')
    await fireEvent.click(button)

    const checkboxes = getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(5)
  })

  it('should render a multiselect with selected options', async () => {
    // Given
    const options = [
      'Dupont',
      'Martin',
      'Durand',
      'Petit',
      'Lefevre',
    ]
    const values = ['Dupont', 'Martin']

    // When
    const { getByRole, getAllByRole } = render(DsfrMultiselect, {
      props: {
        label: 'Test multiselect avec options sélectionnées',
        modelValue: values,
        options,
      },
    })

    const button = getByRole('button')
    expect(button.textContent).toBe(' 2 options sélectionnées')
    await fireEvent.click(button)

    const checkboxes = getAllByRole('checkbox')
    await fireEvent.click(checkboxes[1])

    expect(button.textContent).toBe(' 1 option sélectionnée')
  })

  it('should test search', async () => {
    // Given
    const options = [
      'Dupont',
      'Martin',
      'Durand',
      'Petit',
      'Lefevre',
    ]
    const values = ['Dupont', 'Martin']

    // When
    const { getByRole, getAllByRole } = render(DsfrMultiselect, {
      props: {
        label: 'Test multiselect avec recherche',
        modelValue: values,
        options,
        search: true,
      },
    })

    const button = getByRole('button')
    await fireEvent.click(button)

    const checkboxes = getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(5)

    const search = getByRole('textbox')
    await fireEvent.update(search, 'petit')

    const checkboxesAfterSearch = getAllByRole('checkbox')
    expect(checkboxesAfterSearch).toHaveLength(1)
  })

  it('should use search to filter', async () => {
    // Given
    const options = [
      'Dupont',
      'Martin',
      'Durand',
      'Petit',
      'Lefevre',
    ]
    const values = ['Dupont', 'Martin']

    // When
    const { getByRole, getAllByRole } = render(DsfrMultiselect, {
      props: {
        label: 'Test multiselect avec recherche pour filtrer',
        modelValue: values,
        options,
        search: true,
      },
    })

    const button = getByRole('button')
    await fireEvent.click(button)

    const checkboxes = getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(5)

    const search = getByRole('textbox')
    await fireEvent.update(search, 'petit')

    const checkboxesAfterSearch = getAllByRole('checkbox')
    expect(checkboxesAfterSearch).toHaveLength(1)
  })

  it('should use selectAll', async () => {
    // Given
    const options = [
      'Dupont',
      'Martin',
      'Durand',
      'Petit',
      'Lefevre',
    ]
    const values = ['Dupont', 'Martin']

    // When
    const { getByRole } = render(DsfrMultiselect, {
      props: {
        label: 'Test multiselect avec sélection de tout',
        modelValue: values,
        options,
        selectAll: true,
      },
    })

    const button = getByRole('button')
    await fireEvent.click(button)

    expect(button.textContent).toBe(' 2 options sélectionnées')

    const buttonSelectAll = getByRole('button', { name: 'Tout sélectionner' })
    await fireEvent.click(buttonSelectAll)

    expect(button.textContent).toBe(' 5 options sélectionnées')
  })

  it('should render with object as option', async () => {
    // Given
    const options = [
      {
        nom: 'Dupont',
        prenom: 'Marie',
        age: 28,
      },
      {
        nom: 'Martin',
        prenom: 'Paul',
        age: 34,
      },
      {
        nom: 'Durand',
        prenom: 'Lucie',
        age: 22,
      },
      {
        nom: 'Petit',
        prenom: 'Julien',
        age: 45,
      },
      {
        nom: 'Lefevre',
        prenom: 'Elise',
        age: 30,
      },
    ]

    const values = ['Dupont', 'Martin']

    // When
    const { getByRole, getByText } = render(DsfrMultiselect, {
      props: {
        label: 'Test multiselect avec options sous forme d’objets',
        modelValue: values,
        options,
        idKey: 'nom',
        labelKey: 'prenom',
      },
    })

    const button = getByRole('button')
    await fireEvent.click(button)

    expect(button.textContent).toBe(' 2 options sélectionnées')

    const input = getByText(/Paul/)

    expect(input).toBeTruthy()
  })

  describe('accessibilité', () => {
    const options = ['Dupont', 'Martin', 'Durand', 'Petit', 'Lefevre']

    it('masque visuellement le libellé sans le retirer avec label-visible à false', () => {
      const { getByText } = render(DsfrMultiselect, {
        props: { label: 'Noms', labelVisible: false, modelValue: [], options },
      })

      const label = getByText('Noms').closest('label')
      expect(label).toHaveClass('fr-sr-only')
    })

    it('relie le message d’erreur au bouton avec un identifiant unique', () => {
      const { getAllByRole, getByText } = render({
        components: { DsfrMultiselect },
        setup: () => ({ options }),
        template: `
          <DsfrMultiselect id="premier" label="Premier" :model-value="[]" :options="options" error-message="Erreur un" />
          <DsfrMultiselect id="second" label="Second" :model-value="[]" :options="options" error-message="Erreur deux" />
        `,
      })

      const [firstButton, secondButton] = getAllByRole('button')
      const firstMessage = getByText('Erreur un')
      const secondMessage = getByText('Erreur deux')
      expect(firstMessage.id).not.toBe(secondMessage.id)
      expect(firstButton.getAttribute('aria-describedby')).toBe(firstMessage.id)
      expect(secondButton.getAttribute('aria-describedby')).toBe(secondMessage.id)
    })

    it('conserve un aria-describedby transmis en plus du message', () => {
      const { getByRole, getByText } = render(DsfrMultiselect, {
        props: { label: 'Noms', modelValue: [], options, successMessage: 'Valide', 'aria-describedby': 'aide-externe' },
      })

      const message = getByText('Valide')
      expect(getByRole('button').getAttribute('aria-describedby')).toBe(`aide-externe ${message.id}`)
    })

    it('suit un aria-describedby modifié ou retiré après le montage', async () => {
      const { getByRole, getByText, rerender } = render(DsfrMultiselect, {
        props: { label: 'Noms', modelValue: [], options, errorMessage: 'Erreur', 'aria-describedby': 'aide-1' },
      })
      const button = getByRole('button')
      const messageId = getByText('Erreur').id
      expect(button.getAttribute('aria-describedby')).toBe(`aide-1 ${messageId}`)

      await rerender({ 'aria-describedby': 'aide-2' })
      expect(button.getAttribute('aria-describedby')).toBe(`aide-2 ${messageId}`)

      await rerender({ 'aria-describedby': undefined })
      expect(button.getAttribute('aria-describedby')).toBe(messageId)
    })

    it('ne transmet les attributs, class compris, qu’au bouton', () => {
      const { getByRole, container } = render(DsfrMultiselect, {
        props: { label: 'Noms', modelValue: [], options, class: 'ma-classe', name: 'noms', disabled: true, 'data-testid': 'multiselect' },
      })

      const root = container.firstElementChild as HTMLElement
      const button = getByRole('button')
      expect(button).toHaveClass('fr-select', 'ma-classe')
      expect(button).toHaveAttribute('name', 'noms')
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('data-testid', 'multiselect')
      expect(root).toHaveClass('fr-select-group')
      expect(root).not.toHaveClass('ma-classe')
      for (const attribute of ['name', 'disabled', 'data-testid', 'aria-describedby']) {
        expect(root).not.toHaveAttribute(attribute)
      }
    })

    it('rend le focus au bouton après Échap depuis la liste', async () => {
      const { getByRole, getAllByRole } = render(DsfrMultiselect, {
        props: { label: 'Noms', modelValue: [], options },
      })

      const button = getByRole('button')
      await fireEvent.click(button)
      const [firstCheckbox] = getAllByRole('checkbox')
      firstCheckbox.focus()
      await fireEvent.keyDown(document, { key: 'Escape' })

      expect(document.activeElement).toBe(button)
    })

    it('annonce le nombre de résultats du filtrage, sans zone aria-live sur la liste ni sur le champ', async () => {
      const { getByRole, getByPlaceholderText, container } = render(DsfrMultiselect, {
        props: { label: 'Noms', modelValue: [], options, search: true },
      })

      await fireEvent.click(getByRole('button'))
      const searchInput = getByPlaceholderText('Rechercher')
      const status = getByRole('status')
      expect(status).toBeEmptyDOMElement()

      await fireEvent.update(searchInput, 'du')
      expect(status).toHaveTextContent('2 résultats')

      await fireEvent.update(searchInput, 'pet')
      expect(status).toHaveTextContent('1 résultat')

      await fireEvent.update(searchInput, 'zz')
      expect(status).toHaveTextContent('Pas de résultat')

      expect(searchInput).not.toHaveAttribute('aria-live')
      expect(container.querySelectorAll('[aria-live]')).toHaveLength(0)
    })
  })

  describe('légende, description du groupe et conteneur', () => {
    const options = ['Ain', 'Aisne', 'Allier']

    async function renderOpen (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
      const utils = render(DsfrMultiselect, {
        props: { label: 'Départements', modelValue: [], options, ...props },
        slots,
      })
      await fireEvent.click(utils.getByRole('button'))
      return { ...utils, legend: utils.container.querySelector('fieldset legend') }
    }

    it('rend la légende de la prop dans la <legend> du groupe', async () => {
      const { legend } = await renderOpen({ legend: 'Choix des départements' })

      expect(legend).toHaveTextContent('Choix des départements')
    })

    it('rend le slot legend dans la <legend>, et non avec les cases à cocher', async () => {
      const { legend, container } = await renderOpen({}, { legend: '<em>Légende personnalisée</em>' })

      expect(legend?.querySelector('em')).toHaveTextContent('Légende personnalisée')
      expect(container.querySelector('.fr-fieldset__element > em')).toBeNull()
    })

    it('affiche la description du groupe dans la <legend>, après la légende', async () => {
      const { legend } = await renderOpen({ legend: 'Choix', legendHint: 'Plusieurs choix possibles' })

      const hint = legend?.querySelector('.fr-hint-text')
      expect(hint).toHaveTextContent('Plusieurs choix possibles')
      expect(legend?.firstElementChild).toHaveTextContent('Choix')
      expect(legend?.firstElementChild).not.toBe(hint)
    })

    it('ne rend ni <legend> ni description sans légende', async () => {
      const { legend, container } = await renderOpen({ legendHint: 'Plusieurs choix possibles' })

      expect(legend).toBeNull()
      expect(container.querySelector('fieldset .fr-hint-text')).toBeNull()
    })

    it('masque la légende sans masquer la description', async () => {
      const { legend } = await renderOpen({ legend: 'Choix', legendHint: 'Plusieurs choix possibles', legendVisible: false })

      expect(legend?.firstElementChild).toHaveClass('fr-sr-only')
      expect(legend?.firstElementChild).toHaveTextContent('Choix')
      expect(legend?.querySelector('.fr-hint-text')).not.toHaveClass('fr-sr-only')
    })

    it('masque la description sans masquer la légende', async () => {
      const { legend } = await renderOpen({ legend: 'Choix', legendHint: 'Plusieurs choix possibles', legendHintVisible: false })

      expect(legend?.querySelector('.fr-hint-text')).toHaveClass('fr-sr-only')
      expect(legend?.firstElementChild).not.toHaveClass('fr-sr-only')
    })

    it('ajoute wrapperClass au conteneur et pas au bouton', () => {
      const { container, getByRole } = render(DsfrMultiselect, {
        props: { label: 'Départements', modelValue: [], options, wrapperClass: 'fr-mb-4w' },
      })

      expect(container.firstElementChild).toHaveClass('fr-select-group', 'fr-mb-4w')
      expect(getByRole('button')).not.toHaveClass('fr-mb-4w')
    })

    it('garde le rendu habituel sans les nouvelles props', async () => {
      const { legend, container } = await renderOpen({ legend: 'Choix' })

      expect(legend?.firstElementChild).not.toHaveClass('fr-sr-only')
      expect(container.querySelector('fieldset .fr-hint-text')).toBeNull()
      expect(container.firstElementChild?.className).toBe('fr-select-group')
    })
  })
})
