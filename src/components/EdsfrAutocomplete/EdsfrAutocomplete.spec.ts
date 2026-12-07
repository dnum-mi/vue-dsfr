import userEvent from '@testing-library/user-event'
import { render, screen } from '@testing-library/vue'
import { defineComponent, nextTick, ref } from 'vue'

import EdsfrAutocomplete from './EdsfrAutocomplete.vue'

interface Commune {
  nom: string
  code: string
  codesPostaux: string[]
}

const communes: Commune[] = [
  { nom: 'Pau', code: '64445', codesPostaux: ['64000'] },
  { nom: 'Paris', code: '75056', codesPostaux: ['75001'] },
  { nom: 'Pantin', code: '93055', codesPostaux: ['93500'] },
]

const communeLabel = (commune: Commune) => `${commune.nom} ${commune.codesPostaux[0]}`

interface RenderOptions {
  options?: unknown[]
  props?: Record<string, unknown>
  slotTemplate?: string
}

/** Rend le composant dans un formulaire, avec un parent qui tient tous les modèles */
function renderAutocomplete ({ options = communes, props = {}, slotTemplate = '' }: RenderOptions = {}) {
  const text = ref('')
  const selection = ref<unknown>(null)
  const optionsRef = ref<unknown[]>(options)
  const loading = ref(false)
  const onSelect = vi.fn()
  const onSubmit = vi.fn()
  const extraProps = ref<Record<string, unknown>>({ optionLabel: communeLabel, ...props })

  const Host = defineComponent({
    components: { EdsfrAutocomplete },
    setup: () => ({ text, selection, optionsRef, loading, onSelect, onSubmit, extraProps }),
    template: `
      <form @submit.prevent="onSubmit">
        <EdsfrAutocomplete
          v-model="text"
          v-model:selection="selection"
          :options="optionsRef"
          :loading="loading"
          label="Commune"
          v-bind="extraProps"
          @select="onSelect"
        >${slotTemplate}</EdsfrAutocomplete>
      </form>
    `,
  })

  const utils = render(Host)
  const input = screen.getByRole('combobox') as HTMLInputElement
  const user = userEvent.setup()

  return { ...utils, input, user, text, selection, optionsRef, loading, onSelect, onSubmit, extraProps }
}

function getListbox () {
  return document.querySelector('[role="listbox"]') as HTMLElement
}

function getOptions () {
  return [...document.querySelectorAll<HTMLElement>('[role="option"]')]
}

/** Envoie un événement annulable et indique s’il a été empêché (`preventDefault`) */
function dispatchAndCheckPrevented (target: Element, event: Event) {
  target.dispatchEvent(event)
  return event.defaultPrevented
}

function pressKey (target: Element, key: string) {
  return dispatchAndCheckPrevented(target, new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
}

function isListOpen (input: HTMLInputElement) {
  return input.getAttribute('aria-expanded') === 'true' && getListbox().style.display !== 'none'
}

describe('EdsfrAutocomplete', () => {
  describe('champ de formulaire', () => {
    it('se présente comme un champ DSFR, avec son libellé et son message d’erreur', () => {
      const { input, container } = renderAutocomplete({ props: { errorMessage: 'Commune inconnue' } })

      expect(screen.getByRole('combobox', { name: 'Commune' })).toBe(input)
      expect(container.querySelector('.fr-input-group')).toHaveClass('fr-input-group--error')
      const message = screen.getByText('Commune inconnue')
      expect(input.getAttribute('aria-describedby')).toBe(message.id)
    })

    it('transmet les attributs au champ', () => {
      const { input } = renderAutocomplete({ props: { placeholder: 'Ex. : Pau', name: 'commune' } })

      expect(input).toHaveAttribute('placeholder', 'Ex. : Pau')
      expect(input).toHaveAttribute('name', 'commune')
      expect(input).toHaveAttribute('autocomplete', 'off')
    })

    it('accepte un texte qui ne correspond à aucune suggestion', async () => {
      const { input, user, text } = renderAutocomplete()

      await user.type(input, 'Pantin-sur-Mer')

      expect(text.value).toBe('Pantin-sur-Mer')
    })
  })

  describe('sémantique de combobox', () => {
    it('porte les attributs du motif combobox, sans option active à l’ouverture', async () => {
      const { input, user } = renderAutocomplete()

      await user.type(input, 'Pa')

      expect(input).toHaveAttribute('role', 'combobox')
      expect(input).toHaveAttribute('aria-autocomplete', 'list')
      expect(input).toHaveAttribute('aria-expanded', 'true')
      expect(input).not.toHaveAttribute('aria-activedescendant')
      expect(input.getAttribute('aria-controls')).toBe(getListbox().id)
    })

    it('rend les suggestions avec optionLabel, chacune avec un identifiant unique', async () => {
      const { input, user } = renderAutocomplete()

      await user.type(input, 'Pa')

      expect(getListbox()).toHaveAttribute('aria-label', 'Commune')
      expect(getOptions().map(option => option.textContent?.trim())).toEqual(['Pau 64000', 'Paris 75001', 'Pantin 93500'])
      expect(new Set(getOptions().map(option => option.id)).size).toBe(3)
    })

    it('utilise String(option) sans optionLabel', async () => {
      const { input, user } = renderAutocomplete({ options: ['Pau', 'Paris'], props: { optionLabel: undefined } })

      await user.type(input, 'Pa')

      expect(getOptions().map(option => option.textContent?.trim())).toEqual(['Pau', 'Paris'])
    })
  })

  describe('ouverture et fermeture', () => {
    it('s’ouvre à l’arrivée des suggestions', async () => {
      const { input, user, optionsRef } = renderAutocomplete({ options: [] })

      await user.type(input, 'Pa')
      expect(isListOpen(input)).toBe(false)

      optionsRef.value = communes
      await nextTick()
      expect(isListOpen(input)).toBe(true)
    })

    it('se ferme à la perte du focus sans changer le texte', async () => {
      const { input, user, text } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.tab()

      expect(isListOpen(input)).toBe(false)
      expect(text.value).toBe('Pa')
    })

    it('désactive l’option active quand les suggestions changent', async () => {
      const { input, user, optionsRef } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}{ArrowDown}')
      expect(input).toHaveAttribute('aria-activedescendant')

      optionsRef.value = communes.slice(0, 2)
      await nextTick()
      expect(input).not.toHaveAttribute('aria-activedescendant')
    })
    it('désactive l’option active quand les suggestions sont modifiées en place', async () => {
      const { input, user, optionsRef, onSelect } = renderAutocomplete({ options: [...communes] })

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowUp}')
      expect(input).toHaveAttribute('aria-activedescendant', getOptions()[2].id)

      // Même tableau, modifié en place : sa référence ne change pas
      optionsRef.value.splice(2, 1)
      await nextTick()
      expect(input).not.toHaveAttribute('aria-activedescendant')

      expect(pressKey(input, 'Enter')).toBe(false)
      expect(onSelect).not.toHaveBeenCalled()
    })
  })

  describe('clavier', () => {
    it('parcourt les options avec les flèches, sans quitter le champ', async () => {
      const { input, user } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}{ArrowDown}')

      const [, paris] = getOptions()
      expect(paris).toHaveAttribute('aria-selected', 'true')
      expect(input).toHaveAttribute('aria-activedescendant', paris.id)
      expect(document.activeElement).toBe(input)
    })

    it('revient à la première option après la dernière, et à la dernière avant la première', async () => {
      const { input, user } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowUp}')
      expect(input).toHaveAttribute('aria-activedescendant', getOptions()[2].id)

      await user.keyboard('{ArrowDown}')
      expect(input).toHaveAttribute('aria-activedescendant', getOptions()[0].id)
    })

    it('ouvre la liste fermée avec une flèche', async () => {
      const { input, user } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{Escape}')
      expect(isListOpen(input)).toBe(false)

      await user.keyboard('{ArrowDown}')
      expect(isListOpen(input)).toBe(true)
      expect(input).toHaveAttribute('aria-activedescendant', getOptions()[0].id)
    })

    it('sélectionne l’option active avec Entrée sans envoyer le formulaire', async () => {
      const { input, user, onSelect, onSubmit } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}{ArrowDown}')
      const prevented = pressKey(input, 'Enter')
      await nextTick()

      expect(prevented).toBe(true)
      expect(onSelect).toHaveBeenCalledWith(communes[1])
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('n’intercepte pas Entrée sans option active', async () => {
      const { input, user, text, onSelect } = renderAutocomplete()

      await user.type(input, 'Pantin')
      const prevented = pressKey(input, 'Enter')
      await nextTick()

      expect(prevented).toBe(false)
      expect(text.value).toBe('Pantin')
      expect(onSelect).not.toHaveBeenCalled()
    })

    it('ferme la liste avec Échap sans vider le champ, même au second appui', async () => {
      const { input, user, text } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{Escape}{Escape}')

      expect(isListOpen(input)).toBe(false)
      expect(text.value).toBe('Pa')
    })

    it('ferme la liste avec Tab sans sélectionner l’option active', async () => {
      const { input, user, text, onSelect } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}')
      await user.tab()

      expect(isListOpen(input)).toBe(false)
      expect(text.value).toBe('Pa')
      expect(onSelect).not.toHaveBeenCalled()
    })
  })

  describe('lecture seule et composition IME', () => {
    function dispatchKey (target: Element, init: KeyboardEventInit) {
      const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
      target.dispatchEvent(event)
      return event.defaultPrevented
    }

    it.each(['readonly', 'disabled'])('ne sélectionne rien avec %s', async (attribute) => {
      const { input, text, selection, onSelect } = renderAutocomplete({ props: { [attribute]: true } })
      text.value = 'Pa'
      await nextTick()

      input.focus()
      expect(pressKey(input, 'ArrowDown')).toBe(false)
      await nextTick()
      expect(pressKey(input, 'Enter')).toBe(false)
      await nextTick()

      expect(isListOpen(input)).toBe(false)
      expect(text.value).toBe('Pa')
      expect(selection.value).toBeNull()
      expect(onSelect).not.toHaveBeenCalled()
    })

    it('ne sélectionne rien si le champ passe en lecture seule liste ouverte', async () => {
      const { input, user, text, onSelect, extraProps } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}')
      extraProps.value = { ...extraProps.value, readonly: true }
      await nextTick()

      expect(pressKey(input, 'Enter')).toBe(false)
      expect(onSelect).not.toHaveBeenCalled()
      expect(text.value).toBe('Pa')
    })

    it('laisse les flèches et Entrée à l’IME pendant une composition', async () => {
      const { input, user, text, onSelect } = renderAutocomplete()

      await user.type(input, 'Pa')
      expect(dispatchKey(input, { key: 'ArrowDown', isComposing: true })).toBe(false)
      await nextTick()
      expect(input).not.toHaveAttribute('aria-activedescendant')

      expect(dispatchKey(input, { key: 'Enter', isComposing: true })).toBe(false)
      await nextTick()
      expect(onSelect).not.toHaveBeenCalled()
      expect(text.value).toBe('Pa')
    })

    it('laisse à l’IME la validation envoyée avec le keyCode 229', async () => {
      const { input, user, onSelect } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}')
      expect(dispatchKey(input, { key: 'Enter', keyCode: 229 })).toBe(false)
      await nextTick()

      expect(onSelect).not.toHaveBeenCalled()
    })
  })

  describe('souris', () => {
    it('sélectionne une option au clic en gardant le focus dans le champ', async () => {
      const { input, user, onSelect } = renderAutocomplete()

      await user.type(input, 'Pa')
      const pau = getOptions()[0]
      const prevented = dispatchAndCheckPrevented(pau, new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
      await user.click(pau)

      expect(prevented).toBe(true)
      expect(onSelect).toHaveBeenCalledWith(communes[0])
      expect(document.activeElement).toBe(input)
    })
  })

  describe('sélection', () => {
    it('met à jour le texte et la sélection, émet select puis ferme la liste', async () => {
      const paars = { nom: 'Paars', code: '02581', codesPostaux: ['02220'] }
      const { input, user, text, selection, onSelect } = renderAutocomplete({ options: [paars] })

      await user.type(input, 'Paa')
      await user.keyboard('{ArrowDown}{Enter}')

      expect(text.value).toBe('Paars 02220')
      expect(selection.value).toEqual(paars)
      expect(onSelect).toHaveBeenCalledWith(paars)
      expect(isListOpen(input)).toBe(false)
    })

    it('garde la liste fermée quand les suggestions changent sans nouvelle saisie', async () => {
      const { input, user, optionsRef } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}{Enter}')
      optionsRef.value = [...communes]
      await nextTick()

      expect(isListOpen(input)).toBe(false)
    })

    it('rouvre la liste quand l’utilisateur modifie le texte après une sélection', async () => {
      const { input, user } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}{Enter}')
      expect(isListOpen(input)).toBe(false)

      await user.keyboard('{Backspace}')
      expect(isListOpen(input)).toBe(true)
    })

    it('remet la sélection à null quand le texte ne correspond plus', async () => {
      const { input, user, text, selection } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}{Enter}')
      expect(selection.value).toEqual(communes[0])

      await user.keyboard('{Backspace}')
      expect(text.value).toBe('Pau 6400')
      expect(selection.value).toBeNull()
    })

    it('garde la sélection quand le parent réécrit le même texte', async () => {
      const { input, user, text, selection } = renderAutocomplete()

      await user.type(input, 'Pa')
      await user.keyboard('{ArrowDown}{Enter}')
      text.value = 'Pau 64000'
      await nextTick()

      expect(selection.value).toEqual(communes[0])
    })

    it('insère optionLabel même avec un slot option personnalisé', async () => {
      const { input, user, text } = renderAutocomplete({
        slotTemplate: '<template #option="{ option, active }"><strong>{{ option.nom }}</strong> <span :data-active="active">{{ option.codesPostaux[0] }}</span></template>',
      })

      await user.type(input, 'Pa')
      expect(getOptions()[0].querySelector('strong')).toHaveTextContent('Pau')

      await user.keyboard('{ArrowDown}')
      expect(getOptions()[0].querySelector('span')).toHaveAttribute('data-active', 'true')

      await user.keyboard('{Enter}')
      expect(text.value).toBe('Pau 64000')
    })
  })

  describe('annonces', () => {
    function getStatus () {
      return screen.getByRole('status')
    }

    it('annonce le chargement puis le nombre de suggestions', async () => {
      const { input, user, loading } = renderAutocomplete()

      loading.value = true
      await user.type(input, 'Pa')
      expect(getStatus()).toHaveTextContent('Chargement…')

      loading.value = false
      await nextTick()
      expect(getStatus()).toHaveTextContent('3 suggestions')
    })

    it('annonce une seule suggestion au singulier', async () => {
      const { input, user } = renderAutocomplete({ options: [communes[0]] })

      await user.type(input, 'Pa')

      expect(getStatus()).toHaveTextContent('1 suggestion')
    })

    it('annonce l’absence de suggestion', async () => {
      const { input, user } = renderAutocomplete({ options: [] })

      await user.type(input, 'Xy')

      expect(getStatus()).toHaveTextContent('Aucune suggestion')
    })

    it('n’annonce rien sous la longueur minimale', async () => {
      const { input, user } = renderAutocomplete({ options: [], props: { minLength: 2 } })

      await user.type(input, 'P')

      expect(getStatus()).toBeEmptyDOMElement()
    })

    it('permet de personnaliser les annonces', async () => {
      const { input, user } = renderAutocomplete({
        props: { resultsText: (count: number) => `${count} communes trouvées` },
      })

      await user.type(input, 'Pa')

      expect(getStatus()).toHaveTextContent('3 communes trouvées')
    })
  })
})
