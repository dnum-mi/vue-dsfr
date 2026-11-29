import { render } from '@testing-library/vue'

import VIcon from '../VIcon/VIcon.vue'

import CheckBox from './DsfrCheckbox.vue'

describe('DsfrCheckbox', () => {
  it('should render a simple checkbox with label in div', () => {
    // Given
    const label = 'Check box label'
    const modelValue = true
    const validMessage = 'Message de succès'

    // When
    const { getByText, getByLabelText, getByRole } = render(CheckBox, {
      global: {
        components: {
          VIcon,
        },
      },
      props: {
        value: 1,
        label,
        modelValue,
        name: 'label-1',
        validMessage,
      },
    })

    const input = getByRole('checkbox')
    const labelEl = getByText(label)
    const inputCheckBox = getByLabelText(label)

    // Then
    expect(labelEl).toHaveClass('fr-label')
    expect(input.checked).toBe(true)
    expect(inputCheckBox).toBeInTheDocument()
    expect(labelEl.getAttribute('for')).toBe(inputCheckBox.id)
    expect(inputCheckBox.getAttribute('type')).toBe('checkbox')
    expect(inputCheckBox).not.toHaveAttribute('disabled')
  })

  it('should render a checkbox with label in div', () => {
    // Given
    const label = 'Check box label'
    const modelValue = false
    const disabled = true
    const errorMessage = 'Message d’erreur'

    // When
    const { getByText, getByLabelText, getByRole } = render(CheckBox, {
      global: {
        components: {
          VIcon,
        },
      },
      props: {
        value: 1,
        label,
        modelValue,
        name: 'label-1',
        disabled,
        errorMessage,
      },
    })

    const input = getByRole('checkbox')
    const labelEl = getByText(label)
    const inputCheckBox = getByLabelText(label)

    // Then
    expect(labelEl).toHaveClass('fr-label')
    expect(inputCheckBox).toBeInTheDocument()
    expect(input.checked).toBe(false)
    expect(labelEl.getAttribute('for')).toBe(inputCheckBox.id)
    expect(inputCheckBox.getAttribute('type')).toBe('checkbox')
    expect(inputCheckBox).toHaveAttribute('disabled')
  })

  it('should render an indeterminate checkbox', () => {
    // Given
    const label = 'Check box label'

    // When
    const { getByRole } = render(CheckBox, {
      global: {
        components: {
          VIcon,
        },
      },
      props: {
        value: 1,
        label,
        modelValue: false,
        name: 'label-1',
        indeterminate: true,
      },
    })

    const input = getByRole('checkbox') as HTMLInputElement

    // Then
    expect(input.indeterminate).toBe(true)
    expect(input.checked).toBe(false)
  })

  it('should not render an indeterminate checkbox without the indeterminate prop', () => {
    // When
    const { getByRole } = render(CheckBox, {
      global: {
        components: {
          VIcon,
        },
      },
      props: {
        value: 1,
        label: 'Case ordinaire',
        modelValue: false,
        name: 'label-2',
      },
    })

    const input = getByRole('checkbox') as HTMLInputElement

    // Then
    expect(input.indeterminate).toBe(false)
  })

  it('should keep a selected checkbox checked and leave modelValue untouched when indeterminate', () => {
    // Given
    const modelValue = [1]

    // When
    const { getByRole, emitted } = render(CheckBox, {
      global: {
        components: {
          VIcon,
        },
      },
      props: {
        value: 1,
        label: 'Case cochée et indéterminée',
        modelValue,
        name: 'label-3',
        indeterminate: true,
      },
    })

    const input = getByRole('checkbox') as HTMLInputElement

    // Then
    expect(input.indeterminate).toBe(true)
    expect(input.checked).toBe(true)
    expect(modelValue).toEqual([1])
    expect(emitted('update:modelValue')).toBeUndefined()
  })
})
