<template>
  <v-btn color="warning" size="x-large" block @click="update()">
    <v-icon :icon="mdiRefresh" />
    {{ strings?.['update_the_app'] }}
  </v-btn>
</template>

<script setup lang="ts">
import {VBtn, VIcon} from 'vuetify/components';
import {strings} from "@/strings/strings";
import {mdiRefresh} from "@mdi/js";

function update() {
  window.location.reload();
}
</script>
