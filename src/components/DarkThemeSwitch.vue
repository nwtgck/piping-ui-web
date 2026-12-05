<template>
  <v-switch v-model="enableDarkTheme"></v-switch>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
import {enableDarkTheme} from "@/states/enableDarkTheme";

export default defineComponent({
  computed: {
    enableDarkTheme: {
      get () {
        return enableDarkTheme.value;
      },
      set (v: boolean) {
        enableDarkTheme.value = v;
        // Enable dark theme
        // NOTE: `this.$vuetify.theme.dark` is not available in Composition API
        this.$vuetify.theme.dark = v;
      },
    },
  }
});
</script>
