<script setup lang="ts">
import { ref } from 'vue'

import AsyncButton from '../components/AsyncButton.vue'
import useToaster from '../composables/use-toaster'

import EdsfrAutocomplete from '@/components/EdsfrAutocomplete/EdsfrAutocomplete.vue'
import { useAutocompleteSearch } from '@/composables/useAutocompleteSearch'

defineProps({})

const toaster = useToaster()

interface Commune {
  nom: string
  code: string
  codesPostaux: string[]
}

const MIN_LENGTH = 2

/**
 * Recherche les communes dont le nom correspond au texte saisi
 *
 * @param query - Texte saisi
 * @param signal - Signal d’annulation, transmis à `fetch`
 */
async function searchCommunes (query: string, signal: AbortSignal): Promise<Commune[]> {
  const response = await fetch(
    `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(query)}&fields=nom,code,codesPostaux&limit=10`,
    { signal },
  )
  return response.json()
}

const cityQuery = ref('')
const selectedCommune = ref<Commune | null>(null)
const { options: cityList, loading: isCityLoading } = useAutocompleteSearch(cityQuery, searchCommunes, { minLength: MIN_LENGTH })
// Libellé court et recherchable : c’est lui qui est inséré dans le champ, puis renvoyé à l’API
// si l’utilisateur modifie le texte. Les codes postaux sont affichés dans la liste par le slot `option`.
const communeLabel = (commune: Commune) => commune.nom

const isLoading = ref(false)
const disabled = ref(false)

const onClick = () => {
  isLoading.value = true
  disabled.value = true
  setTimeout(() => {
    disabled.value = false
    isLoading.value = false
  }, 2000)
}

const activeAccordion = ref(-1)

const selection = ref([])
const headers = [
  {
    key: 'id',
    label: 'ID',
  },
  {
    key: 'name',
    label: 'Name',
  },
  {
    key: 'email',
    label: 'Email',
  },
]
const rows = [
  [1, 'John Doe', 'john.doe@gmail.com'],
  [2, 'Jane Doe', 'jane.doe@gmail.com'],
  [3, 'James Bond', 'james.bond@mi6.gov.uk'],
]
</script>

<template>
  <EdsfrAutocomplete
    v-model="cityQuery"
    v-model:selection="selectedCommune"
    :options="cityList"
    :loading="isCityLoading"
    :option-label="communeLabel"
    :min-length="MIN_LENGTH"
    label="Commune (champ avec suggestions)"
    label-visible
    placeholder="Commencez à taper le nom d’une commune…"
  >
    <template #option="{ option }">
      {{ option.nom }} <span class="fr-text--sm">({{ option.codesPostaux.join(', ') }})</span>
    </template>
  </EdsfrAutocomplete>
  <p v-if="selectedCommune">
    Commune choisie&nbsp;: {{ selectedCommune.nom }} (code INSEE {{ selectedCommune.code }})
  </p>
  <p>
    <a
      href="https://www.systeme-de-design.gouv.fr/comment-utiliser-le-dsfr/developpeurs/prise-en-main-du-dsfr"
      target="_blank"
    >
      Prise en main du DSFR
    </a>
  </p>

  <VIcon
    name="ri-search-line"
    scale="1.25"
  />

  équivaut à
  <span class="fr-fi-search-line" />

  <p class="fr-my-2w">
    <DsfrButton @click="toaster.addMessage({ description: 'Message pour l’utilisateur', type: 'info' })">
      Cliquer pour voir une alerte
    </DsfrButton>
  </p>

  <h2 class="fr-mt-4w">
    Infobulles
  </h2>

  <div>
    <DsfrAccordionsGroup
      v-model="activeAccordion"
    >
      <DsfrAccordion
        style="position: relative;"
        title="Accordéon avec infobulle"
      >
        Test infobulle dans accordéon
        <DsfrTooltip

          content="Texte de l’info-bulle qui apparaît au survol"
        />
      </DsfrAccordion>
    </DsfrAccordionsGroup>
  </div>
  <div>
    <DsfrDataTable
      v-model:selection="selection"
      title="Titre du tableau (caption)"
      :headers-row="headers"
      :rows="rows"
      selectable-rows
      sortable-rows
      :row-key="0"
    >
      <template #cell="{ colKey, cell }">
        <template v-if="colKey === 'email'">
          <DsfrTooltip
            content="Envoyer un courriel"
            on-hover
          >
            <a :href="`mailto:${cell as string}`">{{ cell }}</a>
          </DsfrTooltip>
        </template>
        <template v-else>
          <div class="flex items-center">
            {{ cell }}
            <DsfrTooltip
              :content="`(${colKey})`"
              href="#"
            />
          </div>
        </template>
      </template>
    </DsfrDataTable>
  </div>

  <div class="flex justify-between items-center gap-2 w-full relative">
    <DsfrTooltip
      on-hover
      title="Titre"
      aria-label="Le libellé"
      content="Texte de l’info-bulle qui apparaît au survol"
    >
      Au survol
    </DsfrTooltip>

    <span>Et au clic avec une icône seulement :</span>

    <DsfrTooltip
      content="Texte de l’info-bulle qui apparaît au clic"
    />
  </div>

  <h2 class="fr-mt-4w">
    Idée pour un bouton avec action asynchrone
  </h2>

  <AsyncButton
    :is-loading="isLoading"
    :disabled="disabled"
    @click="onClick()"
  >
    Cliquer pour voir un chargement
  </AsyncButton>

  <h2 class="fr-mt-4w">
    Boutons France Connect
  </h2>
  <p class="fr-my-2v">
    <DsfrFranceConnect secure />
  </p>

  <p class="fr-my-2v">
    <DsfrFranceConnect
      url="https://example.com"
      help-title="titre du lien d’aide"
      help-label="texte du lien d’aide"
    >
      <span>Se connecter avec</span>
    </DsfrFranceConnect>
  </p>
</template>
