<template>
  <v-alert type="info" class="mb-4" :color="color">
    <span style="font-size: 1.2em">{{ strings?.['verification_code'] }}: <b style="overflow-wrap: anywhere">{{ value }}</b></span>
  </v-alert>
</template>

<script setup lang="ts">
/* eslint-disable */

import {VAlert} from 'vuetify/components';
import {strings} from "@/strings/strings";

const props = defineProps<{
  value: string,
  color?: string,
}>()
</script>
