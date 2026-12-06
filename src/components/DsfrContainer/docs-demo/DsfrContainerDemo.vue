<script lang="ts" setup>
import DsfrContainer from '../DsfrContainer.vue'
</script>

<template>
  <div class="demo">
    <DsfrContainer class="demo__container">
      <p class="demo__content">
        Conteneur standard : marges latérales et largeur maximale de 78 rem.
      </p>
    </DsfrContainer>

    <DsfrContainer
      from="md"
      class="demo__container"
    >
      <p class="demo__content">
        Conteneur à partir de <code>md</code> : bord à bord sur mobile, centré au-delà.
      </p>
    </DsfrContainer>

    <DsfrContainer
      fluid
      tag="section"
      class="demo__container"
    >
      <p class="demo__content">
        Conteneur fluide rendu comme une <code>section</code> : ni marges latérales ni largeur maximale.
      </p>
    </DsfrContainer>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.demo__container {
  background-color: var(--background-alt-blue-france);
}

.demo__content {
  margin: 0;
  padding: 1rem;
  background-color: var(--background-default-grey);
}
</style>
