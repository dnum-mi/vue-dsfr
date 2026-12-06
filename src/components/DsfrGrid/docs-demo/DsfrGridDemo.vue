<script lang="ts" setup>
import DsfrContainer from '../../DsfrContainer/DsfrContainer.vue'
import DsfrGrid from '../DsfrGrid.vue'
import DsfrGridItem from '../DsfrGridItem.vue'
</script>

<template>
  <DsfrContainer>
    <p class="fr-text--bold">
      Colonnes automatiques : l’espace est partagé à parts égales
    </p>
    <DsfrGrid gutters>
      <DsfrGridItem
        v-for="index in 3"
        :key="index"
      >
        <p class="demo-cell">
          fr-col
        </p>
      </DsfrGridItem>
    </DsfrGrid>

    <p class="fr-text--bold fr-mt-4w">
      Largeurs par point de rupture : 1 colonne sur mobile, 2 à partir de md, 4 à partir de lg
    </p>
    <DsfrGrid gutters>
      <DsfrGridItem
        v-for="index in 4"
        :key="index"
        :span="12"
        :md="6"
        :lg="3"
      >
        <p class="demo-cell">
          fr-col-12 fr-col-md-6 fr-col-lg-3
        </p>
      </DsfrGridItem>
    </DsfrGrid>

    <p class="fr-text--bold fr-mt-4w">
      Colonnes alignées en bas, centrées horizontalement
    </p>
    <DsfrGrid
      gutters
      justify="center"
      align="bottom"
    >
      <DsfrGridItem :span="4">
        <p class="demo-cell demo-cell--tall">
          fr-col-4
        </p>
      </DsfrGridItem>
      <DsfrGridItem :span="4">
        <p class="demo-cell">
          fr-col-4
        </p>
      </DsfrGridItem>
    </DsfrGrid>
  </DsfrContainer>
</template>

<style scoped>
.demo-cell {
  margin: 0;
  padding: 1rem;
  overflow-wrap: anywhere;
  background-color: var(--background-alt-blue-france);
}

.demo-cell--tall {
  min-height: 8rem;
}
</style>
