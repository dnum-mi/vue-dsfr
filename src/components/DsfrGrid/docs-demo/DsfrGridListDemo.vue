<script lang="ts" setup>
import DsfrContainer from '../../DsfrContainer/DsfrContainer.vue'
import DsfrGrid from '../DsfrGrid.vue'
import DsfrGridItem from '../DsfrGridItem.vue'

const fruits = ['Banane', 'Pomme', 'Poire', 'Kiwi', 'Mangue', 'Cerise']
</script>

<template>
  <DsfrContainer>
    <DsfrGrid
      tag="ul"
      gutters
      class="demo-list"
    >
      <DsfrGridItem
        v-for="fruit of fruits"
        :key="fruit"
        tag="li"
        :span="6"
        :md="4"
        :lg="2"
      >
        <p class="demo-cell">
          {{ fruit }}
        </p>
      </DsfrGridItem>
    </DsfrGrid>
  </DsfrContainer>
</template>

<style scoped>
.demo-list {
  list-style: none;
}

.demo-cell {
  margin: 0;
  padding: 1rem;
  background-color: var(--background-alt-blue-france);
}
</style>
