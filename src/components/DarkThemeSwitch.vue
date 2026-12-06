<template>
  <v-switch v-model="darkTheme" density="compact" color="primary" hide-details />
</template>

<script setup lang="ts">
import {computed} from 'vue';
import {VSwitch} from 'vuetify/components';
import {useTheme} from 'vuetify';
import {enableDarkTheme} from "@/states/enableDarkTheme";

const theme = useTheme();
const darkTheme = computed({
  get: () => enableDarkTheme.value,
  set: (v: boolean) => {
    enableDarkTheme.value = v;
    // Enable dark theme
    theme.change(v ? 'dark' : 'light');
  },
});
</script>
