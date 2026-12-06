<script lang="ts" setup>
import DsfrContainer from '../../DsfrContainer/DsfrContainer.vue'
import DsfrGrid from '../DsfrGrid.vue'
import DsfrGridItem from '../DsfrGridItem.vue'
</script>

<template>
  <DsfrContainer>
    <DsfrGrid gutters>
      <DsfrGridItem
        :span="12"
        :md="6"
        :offset-md="3"
      >
        <p class="demo-cell">
          fr-col-12 fr-col-md-6 fr-col-offset-md-3
        </p>
      </DsfrGridItem>
    </DsfrGrid>

    <DsfrGrid
      gutters
      justify="right"
    >
      <DsfrGridItem
        :span="12"
        :md="4"
        :offset-md="2"
        offset-right
      >
        <p class="demo-cell">
          fr-col-12 fr-col-md-4 fr-col-offset-md-2--right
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
</style>
