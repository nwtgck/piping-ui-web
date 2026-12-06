<template>
  <v-card class="settings-menu">
    <v-list>
      <v-list-item min-height="98">
        <template #prepend>
          <img class="settings-logo" :src="require('../assets/logo.svg')" alt="Piping UI" />
        </template>

        <v-list-item-title>Piping UI</v-list-item-title>
        <v-list-item-subtitle>{{ strings?.['version'] }}</v-list-item-subtitle>
        <a href="https://github.com/nwtgck/piping-ui-web" target="_blank">
          <font-awesome-icon :icon="faGithub" />
          {{ strings?.['view_on_github'] }}
        </a>
      </v-list-item>

      <v-divider></v-divider>

      <div class="settings-language-row">
        <v-select v-model="selectedLanguage"
                  :items="availableLanguages"
                  :label="strings?.['language']"
                  :menu-props="{ location: 'bottom start', offset: -56 }"
                  item-title="str"
                  item-value="lang"
                  variant="outlined"
                  color="primary"
                  hide-details
                  class="settings-language"/>
      </div>

      <v-list-item>
        <v-list-item-title>{{ strings?.['dark_theme'] }}</v-list-item-title>
        <template #append>
          <dark-theme-switch :aria-label="strings?.['dark_theme']" />
        </template>
      </v-list-item>

      <v-list-item>
        <v-list-item-title>{{ strings?.['record_server_url'] }}</v-list-item-title>
        <template #append>
          <v-switch v-model="recordsServerUrlHistory" :aria-label="strings?.['record_server_url']"
                    density="compact" color="primary" hide-details />
        </template>
      </v-list-item>

      <v-list-item>
        <v-list-item-title>{{ strings?.['record_secret_path'] }}</v-list-item-title>
        <template #append>
          <v-switch v-model="recordsSecretPathHistory" :aria-label="strings?.['record_secret_path']"
                    density="compact" color="primary" hide-details />
        </template>
      </v-list-item>

      <v-list-item>
        <v-list-item-title>Force disable streaming upload</v-list-item-title>
        <template #append>
          <v-switch v-model="forceDisableStreamingUpload" aria-label="Force disable streaming upload"
                    density="compact" color="primary" hide-details />
        </template>
      </v-list-item>

      <v-list-item tabindex="0" @click="$emit('open-licenses')">
        <v-list-item-title>{{ strings?.['open_source_licenses'] }}</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-card>
</template>

<script lang="ts">
import {computed, defineComponent} from "vue";
import {VCard, VDivider, VList, VListItem, VListItemSubtitle, VListItemTitle, VSelect, VSwitch} from 'vuetify/components';
import {strings} from "@/strings/strings";
import {language} from "@/states/language";
import DarkThemeSwitch from "@/components/DarkThemeSwitch.vue";
import {recordsServerUrlHistory} from "@/states/recordsServerUrlHistory";
import {recordsSecretPathHistory} from "@/states/recordsSecretPathHistory";
import {forceDisableStreamingUpload} from "@/states/forceDisableStreamingUpload";
import {FontAwesomeIcon} from "@fortawesome/vue-fontawesome";
import {faGithub} from "@fortawesome/free-brands-svg-icons";

// Available languages
type Language = 'en' | 'ja';

export default defineComponent({
  components: {
    VCard,
    VDivider,
    VList,
    VListItem,
    VListItemSubtitle,
    VListItemTitle,
    VSelect,
    VSwitch,
    DarkThemeSwitch,
    FontAwesomeIcon,
  },
  emits: ['open-licenses'],
  setup() {
    const availableLanguages: {lang: Language, str: string}[] = [
      {lang: 'en', str: 'English'},
      {lang: 'ja', str: '日本語'},
    ];
    // Keep the field empty when the browser locale is not one of the available choices.
    const selectedLanguage = computed({
      get: () => availableLanguages.find(({lang}) => lang === language.value)?.lang ?? null,
      set: (value: Language | null) => {
        if (value !== null) {
          language.value = value;
        }
      },
    });

    return {
      availableLanguages,
      strings,
      selectedLanguage,
      recordsServerUrlHistory,
      recordsSecretPathHistory,
      forceDisableStreamingUpload,
      faGithub,
    };
  },
});
</script>

<style scoped>
.settings-menu {
  width: clamp(320px, 80vw, 484px);
  max-width: calc(100vw - 24px);
}
.settings-logo {
  width: 40px;
  height: 40px;
  margin-inline-end: 16px;
}
.settings-language-row {
  min-height: 101px;
  padding: 12px 16px;
}
.settings-language {
  width: min(308px, 100%);
}
</style>
