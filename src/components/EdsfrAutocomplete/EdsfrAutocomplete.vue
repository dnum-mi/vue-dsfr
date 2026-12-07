<script lang="ts" setup generic="T">
import type { EdsfrAutocompleteProps } from './EdsfrAutocomplete.types'

import { computed, nextTick, ref, useAttrs, useTemplateRef, watch } from 'vue'

import { useRandomId } from '../../utils/random-utils'
import DsfrInput from '../DsfrInput/DsfrInput.vue'
import DsfrInputGroup from '../DsfrInput/DsfrInputGroup.vue'

export type { EdsfrAutocompleteProps }

defineOptions({
  // Les attributs (`placeholder`, `disabled`, `name`…) vont au champ, pas au conteneur
  inheritAttrs: false,
})

const props = withDefaults(defineProps<EdsfrAutocompleteProps<T>>(), {
  options: () => [],
  optionLabel: (option: T) => String(option),
  minLength: 1,
  id: () => useRandomId('edsfr-autocomplete', 'input'),
  label: '',
  loadingText: 'Chargement…',
  noResultText: 'Aucune suggestion',
  resultsText: (count: number) => count === 1 ? '1 suggestion' : `${count} suggestions`,
})

const emit = defineEmits<{
  /** Émis quand l’utilisateur choisit une suggestion, avec la suggestion complète */
  select: [option: T]
}>()

defineSlots<{
  /** Contenu d’une suggestion dans la liste (par défaut : `optionLabel(option)`) */
  option?: (props: { option: T, index: number, active: boolean }) => any
}>()

/** Texte du champ : texte libre, ou libellé de la suggestion choisie */
const text = defineModel<string>({ default: '' })
/** Suggestion choisie, remise à `null` dès que le texte ne correspond plus à son libellé */
const selection = defineModel<T | null>('selection', { default: null })

const listboxId = useRandomId('edsfr-autocomplete', 'listbox')
const listbox = useTemplateRef<HTMLUListElement>('listbox')

const hasFocus = ref(false)
// Vrai quand l’utilisateur a demandé la liste (saisie ou flèche) depuis la dernière sélection,
// fermeture ou perte de focus : la liste ne se rouvre pas toute seule quand `options` change.
const isListRequested = ref(false)
const activeIndex = ref(-1)

const isOpen = computed(() => hasFocus.value && isListRequested.value && props.options.length > 0)

const getOptionId = (index: number) => `${listboxId}-option-${index}`
// L’index actif ne doit jamais désigner une suggestion qui n’existe plus
const hasActiveOption = computed(() => activeIndex.value >= 0 && activeIndex.value < props.options.length)
const activeDescendant = computed(() => isOpen.value && hasActiveOption.value ? getOptionId(activeIndex.value) : undefined)

const statusText = computed(() => {
  if (!hasFocus.value || !isListRequested.value || text.value.length < props.minLength) {
    return ''
  }
  if (props.loading) {
    return props.loadingText
  }
  return props.options.length ? props.resultsText(props.options.length) : props.noResultText
})

// `deep: 1` : réagit aussi aux modifications en place du tableau (`splice`, `push`, remplacement
// d’un élément), dont la référence ne change pas, sans parcourir le contenu des suggestions
watch(() => props.options, () => {
  activeIndex.value = -1
}, { deep: 1 })

watch(text, (value) => {
  // Comparer au libellé, plutôt que remettre à zéro à chaque saisie, permet au parent
  // de réécrire le même texte sans perdre la suggestion choisie.
  if (selection.value !== null && props.optionLabel(selection.value) !== value) {
    selection.value = null
  }
})

function closeList () {
  isListRequested.value = false
  activeIndex.value = -1
}

const attrs = useAttrs()

/**
 * Indique si l’utilisateur peut modifier la valeur : un champ en lecture seule reste focalisable,
 * mais ne doit pas pouvoir sélectionner de suggestion.
 * Lu au moment de l’événement, `$attrs` n’étant pas réactif d’après la documentation de Vue.
 * Comme pour le DOM, une valeur `false`, `null` ou absente désactive l’attribut booléen.
 */
function isEditable (): boolean {
  const isSet = (value: unknown) => value !== undefined && value !== null && value !== false
  return !isSet(attrs.readonly) && !isSet(attrs.disabled)
}

function selectOption (option: T) {
  if (!isEditable()) {
    return
  }
  text.value = props.optionLabel(option)
  selection.value = option
  emit('select', option)
  closeList()
}

function onInput (value: string | number | undefined) {
  text.value = String(value ?? '')
  isListRequested.value = true
  activeIndex.value = -1
}

function onBlur () {
  hasFocus.value = false
  closeList()
}

async function scrollActiveOptionIntoView () {
  await nextTick()
  const activeOption = listbox.value?.children[activeIndex.value]
  // `block: 'nearest'` : ne fait défiler que la liste, jamais la page
  activeOption?.scrollIntoView?.({ block: 'nearest' })
}

function moveActiveOption (direction: 1 | -1) {
  const count = props.options.length
  if (!isOpen.value) {
    // La flèche ouvre d’abord la liste, sur la première (ou la dernière) suggestion
    isListRequested.value = true
    activeIndex.value = direction === 1 ? 0 : count - 1
  } else if (activeIndex.value === -1) {
    activeIndex.value = direction === 1 ? 0 : count - 1
  } else {
    activeIndex.value = (activeIndex.value + direction + count) % count
  }
  scrollActiveOptionIntoView()
}

function onKeydown (event: KeyboardEvent) {
  // Pendant une composition IME, les flèches et Entrée servent à choisir et valider les candidats.
  // Safari envoie le `keydown` de validation avec `isComposing` à false, mais `keyCode` à 229.
  if (event.isComposing || event.keyCode === 229) {
    return
  }
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      // En lecture seule, la liste ne s’ouvre pas (Échap et Tab peuvent toujours la fermer)
      if (!props.options.length || !isEditable()) {
        return
      }
      event.preventDefault()
      moveActiveOption(event.key === 'ArrowDown' ? 1 : -1)
      break
    case 'Enter':
      // Sans option active, Entrée n’est pas interceptée : le formulaire peut être envoyé
      if (isOpen.value && hasActiveOption.value && isEditable()) {
        event.preventDefault()
        selectOption(props.options[activeIndex.value])
      }
      break
    case 'Escape':
      if (isOpen.value) {
        // Empêche par exemple une modale parente de se fermer en même temps que la liste
        event.stopPropagation()
        closeList()
      }
      break
    case 'Tab':
      closeList()
      break
  }
}
</script>

<template>
  <DsfrInputGroup
    :label="label"
    :label-visible="labelVisible"
    :hint="hint"
    :error-message="errorMessage"
    :valid-message="validMessage"
    :wrapper-class="wrapperClass"
    :model-value="text"
  >
    <template #default="{ isValid, isInvalid, descriptionId }">
      <div class="edsfr-autocomplete">
        <DsfrInput
          :id="id"
          autocomplete="off"
          v-bind="$attrs"
          :model-value="text"
          :label="label"
          :label-visible="labelVisible"
          :hint="hint"
          :description-id="descriptionId"
          :is-valid="isValid"
          :is-invalid="isInvalid"
          role="combobox"
          aria-autocomplete="list"
          :aria-controls="listboxId"
          :aria-expanded="isOpen ? 'true' : 'false'"
          :aria-activedescendant="activeDescendant"
          @update:model-value="onInput"
          @keydown="onKeydown"
          @focus="hasFocus = true"
          @blur="onBlur"
        />
        <ul
          v-show="isOpen"
          :id="listboxId"
          ref="listbox"
          role="listbox"
          :aria-label="label || undefined"
          class="edsfr-autocomplete__listbox"
        >
          <li
            v-for="(option, index) of options"
            :id="getOptionId(index)"
            :key="index"
            role="option"
            :aria-selected="index === activeIndex ? 'true' : 'false'"
            class="edsfr-autocomplete__option"
            :class="{ 'edsfr-autocomplete__option--active': index === activeIndex }"
            @mousedown.prevent
            @click="selectOption(option)"
          >
            <slot
              name="option"
              :option="option"
              :index="index"
              :active="index === activeIndex"
            >
              {{ optionLabel(option) }}
            </slot>
          </li>
        </ul>
        <div
          role="status"
          class="fr-sr-only"
        >
          {{ statusText }}
        </div>
      </div>
    </template>
  </DsfrInputGroup>
</template>

<style scoped>
.edsfr-autocomplete {
  position: relative;
}

.edsfr-autocomplete__listbox {
  position: absolute;
  top: 100%;
  right: 0;
  left: 0;
  z-index: 1000;
  max-height: 17rem;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  background-color: var(--background-overlap-grey);
  filter: drop-shadow(var(--overlap-shadow));
}

.edsfr-autocomplete__option {
  margin: 0;
  padding: 0.75rem 1rem;
  cursor: pointer;
}

.edsfr-autocomplete__option:hover {
  background-color: var(--background-contrast-grey);
}

.edsfr-autocomplete__option--active,
.edsfr-autocomplete__option--active:hover {
  background-color: var(--background-action-low-blue-france);
  color: var(--text-action-high-blue-france);
  outline: 2px solid var(--text-action-high-blue-france);
  outline-offset: -2px;
}
</style>
