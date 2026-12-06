<template>
  <v-app class="piping-ui-app">
    <v-app-bar ref="appBarRef" :height="smAndDown ? 56 : 64">
      <v-toolbar-title style="flex: 0 1 auto; margin-inline: 16px 0.6em;">
        <!-- Show version on app title -->
        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <span v-bind="props">
              Piping
              <span class="font-weight-light">UI</span>
            </span>
          </template>
          <span>{{ VERSION }}</span>
        </v-tooltip>
      </v-toolbar-title>

      <v-spacer></v-spacer>

      <v-responsive class="ma-0 pa-0 overflow-visible" :style="{ maxWidth: `${Math.max(10, (latestPipingServerUrlWithoutProtocol ?? '').length - 1)}em` }">
        <v-combobox
          v-model="pipingServerUrlWithoutProtocol"
          :items="pipingServerUrlHistory"
          :label="strings?.['server']"
          @focus="pipingServerUrlClearable = true"
          @blur="removeHttpsFromPipingServerUrl(); pipingServerUrlClearable = false"
          @keyup="setLatestPipingServerUrlWithoutProtocol($event)"
          :clearable="pipingServerUrlClearable"
          :clear-icon="mdiClose"
          variant="outlined"
          density="compact"
          hide-details
          class="readable-font">
          <template v-slot:item="{ item, props }">
            <v-list-item v-bind="props" role="option" class="readable-font">
              <template #append>
                <v-btn icon variant="text" tabindex="-1" @click.stop.prevent="deleteServerUrl(item.raw)">
                  <v-icon>{{ mdiDelete }}</v-icon>
                </v-btn>
              </template>
            </v-list-item>
          </template>
        </v-combobox>
      </v-responsive>

      <!-- Menu -->
      <v-menu :close-on-content-click="false" location="top end" origin="overlap" :offset="[smAndDown ? -8 : -4, -8]" transition="settings-menu-transition">
        <template #activator="{ props }">
          <v-btn icon v-bind="props" size="48">
            <v-icon>{{ mdiDotsVertical }}</v-icon>
          </v-btn>
        </template>

        <MenuContent @open-licenses="openLicenseDialog" />
      </v-menu>
    </v-app-bar>

    <!--  Open source licenses -->
    <v-dialog v-model="licenseDialog" scrollable max-width="70%" max-height="90%" @after-leave="restoreLicenseDialogFocus">
      <!-- `v-if="licenseDialog"` enables to load <Licenses> asynchronously-->
      <Licenses v-if="licenseDialog" @close="licenseDialog = false"/>
    </v-dialog>

    <v-main style="padding-top: 2.2rem;">
      <PipingUI/>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
/* eslint-disable */
import {defineAsyncComponent, onMounted, ref, watch, type ComponentPublicInstance} from "vue";
import {VApp, VAppBar, VBtn, VCombobox, VDialog, VIcon, VListItem, VMain, VMenu, VResponsive, VSpacer, VToolbarTitle, VTooltip} from 'vuetify/components';
import {useDisplay} from "vuetify";
import {VERSION} from '@/version';
import {mdiClose, mdiDelete, mdiDotsVertical} from "@mdi/js";
import {appBarPromiseResolverWhichShouldBeUsedInAppVue} from "@/app-bar-promise";
import {strings} from "@/strings/strings";
import {pipingServerUrl} from "@/states/pipingServerUrl";
import {pipingServerUrlHistory} from "@/states/pipingServerUrlHistory";

const PipingUI = defineAsyncComponent(() => import('@/components/PipingUI.vue'));
const MenuContent = defineAsyncComponent(() => import('@/components/MenuContent.vue'));
const Licenses = defineAsyncComponent(() => import("@/components/Licenses.vue"));


const {smAndDown} = useDisplay();
const appBarRef = ref<ComponentPublicInstance>();
const licenseDialog = ref(false);
let focusedBeforeLicenseDialog: Element | null = null;

function openLicenseDialog() {
  focusedBeforeLicenseDialog = document.activeElement;
  licenseDialog.value = true;
}

function restoreLicenseDialogFocus() {
  if (focusedBeforeLicenseDialog instanceof HTMLElement) {
    focusedBeforeLicenseDialog.focus({preventScroll: true});
  }
  focusedBeforeLicenseDialog = null;
}

// NOTE: Clearing input makes inputtingPipingServerUrl null
const pipingServerUrlWithoutProtocol = ref<string | null>(pipingServerUrl.value);
removeHttpsFromPipingServerUrl();
const latestPipingServerUrlWithoutProtocol = ref(pipingServerUrlWithoutProtocol.value);
watch(pipingServerUrlWithoutProtocol, () => {
  latestPipingServerUrlWithoutProtocol.value = pipingServerUrlWithoutProtocol.value;
});
const pipingServerUrlClearable = ref(false);
watch(latestPipingServerUrlWithoutProtocol, () => {
  pipingServerUrl.value = attachHttpsToUrlIfNeed(latestPipingServerUrlWithoutProtocol.value);
});

function setLatestPipingServerUrlWithoutProtocol(event: any) {
  if (typeof event.target.value !== "string") {
    throw new Error("event.target.value is not string");
  }
  latestPipingServerUrlWithoutProtocol.value = event.target.value;
}

function removeHttpsFromPipingServerUrl() {
  const url = pipingServerUrlWithoutProtocol.value;
  if (url === null) {
    return;
  }
  pipingServerUrlWithoutProtocol.value = url.replace(/^https:\/\//, "");
}

function deleteServerUrl(url: string): void {
  // Remove path
  pipingServerUrlHistory.value = pipingServerUrlHistory.value.filter(u => u !== url);
}
function attachHttpsToUrlIfNeed(url: string | null) {
  url = url ?? "";
  return (url.startsWith("http://") || url === "") ? url : `https://${url}`;
}

onMounted(() => {
  // Resolve app bar element
  appBarPromiseResolverWhichShouldBeUsedInAppVue(appBarRef.value!.$el);
});
</script>

<style>
.piping-ui-app {
  /*font-family: 'Avenir', Helvetica, Arial, sans-serif;*/
  /*-webkit-font-smoothing: antialiased;*/
  /*-moz-osx-font-smoothing: grayscale;*/
  /*text-align: center;*/
  /*color: #2c3e50;*/
  padding-top: 2em;
}

@media (prefers-reduced-motion: no-preference) {
  .settings-menu-transition-enter-active,
  .settings-menu-transition-leave-active {
    transition: opacity 200ms ease-out;
  }

  .settings-menu-transition-enter-from,
  .settings-menu-transition-leave-to {
    opacity: 0;
  }
}
</style>
