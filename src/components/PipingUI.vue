<template>
  <div class="piping-form">
      <v-card :elevation="2" style="padding: 1em; margin-bottom: 1em;">

        <div style="text-align: center; margin-bottom: 1.2rem;">
          <v-btn-toggle v-model="sendOrGet" mandatory border divided class="send-get-toggle">
            <v-btn variant="text" value="send" data-testid="send_menu_button">
              {{ strings?.['send'] }}
              <v-icon :icon="mdiUpload" :size="18" end />
            </v-btn>
            <v-btn variant="text" value="get" data-testid="get_menu_button">
              {{ strings?.['get'] }}
              <v-icon :icon="mdiDownload" :size="18" end />
            </v-btn>
          </v-btn-toggle>
        </div>

        <div v-show="sendOrGet === 'send'">
          <file-pond-wrapper v-model="inputFiles"
                             :label-idle="filePondLabelIdle"
                             data-testid="file_input"
          />
          <v-textarea :label="strings?.['text_placeholder']"
                      v-model="inputText"
                      clearable
                      :clear-icon="mdiClose"
                      :prepend-inner-icon="mdiPencil"
                      color="primary"
                      icon-color
                      glow
                      rows="2"
                      auto-grow
                      variant="outlined"
                      class="piping-field piping-textarea"
          ></v-textarea>
        </div>

        <v-combobox :label="strings?.['secret_path']"
                    :model-value="secretPath || null"
                    @update:model-value="secretPath = $event ?? ''"
                    :items="secretPathHistory"
                    :placeholder="strings?.['secret_path_placeholder']"
                    inputmode="numeric"
                    class="ma-0 pa-0 readable-font piping-field"
                    variant="outlined"
                    :return-object="false"
                    clearable
                    :clear-icon="mdiClose"
                    data-testid="secret_path_input"
        >
          <template v-if="secretPathHistory.length === 0" #append-inner>
            <v-icon icon="$dropdown" />
          </template>
          <template v-slot:item="{ item, props }">
            <v-list-item v-bind="props" role="option" class="readable-font">
              <template #append>
                <v-btn :icon="mdiDelete" variant="text" aria-label="Delete" tabindex="-1" @click.stop="deleteSecretPath(item.raw)" />
              </template>
            </v-list-item>
          </template>
        </v-combobox>

        <div style="text-align: right;">
          <template v-if="suggestedSecretPaths.length !== 0" >
            <!-- Secret path suggestion  -->
            <v-chip v-for="suggestedSecretPath in suggestedSecretPaths"
                    :key="suggestedSecretPath"
                    @click="secretPath = suggestedSecretPath"
                    class="ma-0 readable-font"
                    label
                    variant="outlined"
                    style="font-size: 1em; border-color: rgba(var(--v-border-color), var(--v-border-opacity));"
            >
              {{ suggestedSecretPath }}
            </v-chip>
          </template>
          <v-btn v-if="secretPath !== halfWidthLatestSecretPath"
                 @click="secretPath = halfWidthLatestSecretPath"
                 color="warning"
                 variant="outlined"
                 style="margin-left: 1rem; text-transform: none">
            <v-icon :icon="mdiAlert" start />
            {{ strings?.['make_half_width'](secretPath) }}
          </v-btn>
        </div>

        <div>
          <div class="protection-row">
            <div class="protection-option">
              <v-switch :model-value="protectionType === 'passwordless'"
                        @update:model-value="onEnablePasswordlessProtection"
                        inset
                        hide-details
                        class="protection-switch"
                        data-testid="passwordless_switch">
                <template v-slot:label>
                  <v-icon :icon="mdiShieldHalfFull" class="icon-and-text-margin" :color="protectionType === 'passwordless' ? 'blue' : ''" />
                  {{ strings?.['passwordless_protection'] }}
                </template>
              </v-switch>

              <v-tooltip location="top" :open-on-hover="tooltipOpenOnHover" :open-on-click="!tooltipOpenOnHover" content-class="protection-tooltip">
                <template v-slot:activator="{ props }">
                  <v-icon :icon="mdiInformation" v-bind="props" :size="16" class="tooltip-icon-after-switch" style="margin-right: 1.5rem;" />
                </template>
                <div v-html="strings?.['passwordless_protection_info_html']" style="width: 20rem" />
              </v-tooltip>
            </div>

            <div v-if="sendOrGet === 'send' && protectionType === 'passwordless'" class="protection-option">
              <v-switch v-model="passwordlessSendAndVerify"
                        inset
                        hide-details
                        class="protection-switch"
                        data-testid="passwordless_send_and_verify_switch">
                <template v-slot:label>
                  <v-icon :icon="mdiShieldCheck" class="icon-and-text-margin" :color="passwordlessSendAndVerify ? 'blue' : ''" />
                  {{ strings?.['passwordless_verify_and_send'] }}
                </template>
              </v-switch>

              <v-tooltip location="top" :open-on-hover="tooltipOpenOnHover" :open-on-click="!tooltipOpenOnHover" content-class="protection-tooltip">
                <template v-slot:activator="{ props }">
                  <v-icon :icon="mdiInformation" v-bind="props" :size="16" class="tooltip-icon-after-switch" />
                </template>
                <div v-html="strings?.['passwordless_verify_and_send_info_html']" style="width: 20rem" />
              </v-tooltip>
            </div>
          </div>

          <div v-if='showsMoreOptions' class="protection-row password-protection-row">
            <div class="protection-option">
              <v-switch :model-value="protectionType === 'password'"
                        @update:model-value="onEnablePasswordProtection"
                        inset
                        hide-details
                        color="blue"
                        class="protection-switch"
                        data-testid="password_switch">
                <template v-slot:label>
                  <v-icon :icon="mdiKey" class="icon-and-text-margin" :color="protectionType === 'password' ? 'blue' : ''" />
                  {{ protectionType === 'password' ? '' : strings?.['protect_with_password'] }}
                </template>
              </v-switch>

              <v-tooltip location="top" :open-on-hover="tooltipOpenOnHover" :open-on-click="!tooltipOpenOnHover" content-class="protection-tooltip">
                <template v-slot:activator="{ props }">
                  <v-icon :icon="mdiInformation" v-bind="props" :size="16" class="tooltip-icon-after-switch" />
                </template>
                <div v-html="strings?.['password_info_html']" style="width: 20rem" />
              </v-tooltip>
            </div>

            <v-text-field v-if="protectionType === 'password'"
                          v-model="password"
                          :type="showsPassword ? 'text' : 'password'"
                          :label="strings?.['password']"
                          :append-inner-icon="showsPassword ? mdiEye : mdiEyeOff"
                          @click:append-inner="showsPassword = !showsPassword"
                          variant="underlined"
                          color="primary"
                          icon-color
                          glow
                          density="compact"
                          hide-details
                          single-line
                          class="pa-0 password-field"
                          style="margin-left: 0.5em;"
                          data-testid="password_input" />
          </div>
        </div>

        <div>
          <v-btn v-if="sendOrGet === 'send'"
                 color="primary"
                 v-on:click="send()"
                 block
                 data-testid="send_button"
                 style="height: 3.5rem;">
            {{ strings?.['send_button']({ nFiles: inputFiles.length, textIsBlank: inputText === '' }) }}
            <v-icon :icon="mdiUpload" :size="18" end />
          </v-btn>
          <div v-if="sendOrGet === 'get'" class="receive-actions">
              <v-btn color="light-blue"
                     @click="view()"
                     block
                     data-testid="view_button"
                     style="height: 3.5rem;">
                {{ strings?.['view'] }}
                <v-icon :icon="mdiFileFind" :size="18" end />
              </v-btn>
              <v-btn color="blue"
                     @click="get()"
                     block
                     data-testid="download_button"
                     style="height: 3.5rem;">
                {{ strings?.['download'] }}
                <v-icon :icon="mdiDownload" :size="18" end />
              </v-btn>
          </div>
        </div>

        <v-btn @click="showsMoreOptions = !showsMoreOptions" variant="plain" style="margin-top: 1.2rem; text-transform: none" data-testid="more_options_button">
          <v-icon :icon="showsMoreOptions ? mdiCollapseAll : mdiExpandAll" start />
          {{ showsMoreOptions ? strings?.['hide_options'] : strings?.['more_options'] }}
        </v-btn>

      </v-card>

      <div style="padding: 0.5em;">
        <v-expansion-panels v-model="expandedPanelIds" multiple>
          <template v-for="(expandedPanel, idx) in expandedPanels" :key="expandedPanel.id">
            <template v-if="expandedPanel.type === 'data_uploader'">
              <DataUploader :composedProps="expandedPanel.props" :data-testid="`expand_panel_${idx}`" />
            </template>
            <template v-if="expandedPanel.type === 'data_viewer'">
              <DataViewer :composedProps="expandedPanel.props" :data-testid="`expand_panel_${idx}`"/>
            </template>
            <template v-if="expandedPanel.type === 'data_downloader'">
              <DataDownloader :composedProps="expandedPanel.props" :data-testid="`expand_panel_${idx}`"/>
            </template>
          </template>
        </v-expansion-panels>
      </div>
    <v-snackbar v-model="showsSnackbar"
                color="error"
                location="top">
      {{ snackbarMessage }}
      <template #actions>
        <v-btn variant="text" :icon="mdiClose" @click="showsSnackbar = false" />
      </template>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref, watch, defineAsyncComponent} from 'vue';
import {VBtn, VBtnToggle, VCard, VChip, VCombobox, VExpansionPanels, VIcon, VListItem, VSnackbar, VSwitch, VTextField, VTextarea, VTooltip} from 'vuetify/components';
import {type DataUploaderProps} from '@/components/DataUploader.vue';
import {type DataViewerProps} from "@/components/DataViewer.vue";
import {type DataDownloaderProps} from "@/components/DataDownloader.vue";
import {mdiAlert, mdiClose, mdiCollapseAll, mdiDelete, mdiDownload, mdiExpandAll, mdiEye, mdiEyeOff, mdiFileFind, mdiKey, mdiShieldCheck, mdiShieldHalfFull, mdiUpload, mdiPencil, mdiInformation} from "@mdi/js";
import {strings} from "@/strings/strings";
import {type FilePondFile} from "filepond";
import {type Protection} from "@/datatypes";
import {recordsServerUrlHistory} from "@/states/recordsServerUrlHistory";
import {recordsSecretPathHistory} from "@/states/recordsSecretPathHistory";
import {secretPathHistory} from "@/states/secretPathHistory";
import {pipingServerUrl} from "@/states/pipingServerUrl";
import {pipingServerUrlHistory} from "@/states/pipingServerUrlHistory";
import {defineAsyncComponentWithPreload} from "@/utils/defineAsyncComponentWithPreload";

const urlJoinAsync = () => import('url-join').then(p => p.default);
const {component: DataUploader, preload: preloadDataUploader} = defineAsyncComponentWithPreload(() => import('@/components/DataUploader.vue'));
const {component: DataViewer, preload: preloadDataViewer} = defineAsyncComponentWithPreload(() => import("@/components/DataViewer.vue"));
const {component: DataDownloader, preload: preloadDataDownloader} = defineAsyncComponentWithPreload(() => import('@/components/DataDownloader.vue'));
// NOTE: Use `const FilePond = () => import('vue-filepond').then(vueFilePond => vueFilePond.default())` and <file-pond> in template causes "[Vue warn]: Failed to mount component: template or render function not defined."
const FilePondWrapper = defineAsyncComponent(() => import("@/components/FilePondWrapper.vue"));


function normalizeUrl(url: string): string {
  return new URL(url).href;
}

const chars = {
  nonConfusing: ["a", "b", "c", "d", "e", "f", "h", "i", "j", "k", "m", "n", "p", "r", "s", "t", "u", "v", "w", "x", "y", "z", "2", "3", "4", "5", "6", "7", "8"],
  alphanum: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
  numbers: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
};

function randomStr(len: number, chars: ReadonlyArray<string>){
  // NOTE: Confusing characters are erased
  const randomArr = window.crypto.getRandomValues(new Uint32Array(len));
  return Array.from(randomArr).map(n => chars[n % chars.length]).join('');
}

// Text from Web Share Target API
function getShareTargetText(): string | null {
  return new URL(window.location.toString()).searchParams.get("text");
}

const sendOrGet = ref<'send' | 'get'>('send');
const initialSecretPath = randomStr(4, chars.numbers);
// The combobox updates the path as the user types and emits null when cleared.
const secretPath = ref<string>(initialSecretPath);
const inputText = ref<string>((() => {
  const shareTargetText = getShareTargetText();
  return shareTargetText === null ? '' :  shareTargetText;
})());
watch(inputText, () => {
  // NOTE: inputText can be null after cleared
  if (inputText.value === null) {
    inputText.value = '';
  }
});
const inputFiles = ref<FilePondFile[]>([]);
const protectionType = ref<Protection["type"]>('passwordless');
const password = ref<string>('');
const showsPassword = ref<boolean>(false);
const passwordlessSendAndVerify = ref<boolean>(false);
const showsMoreOptions = ref<boolean>(false);
// Tooltip does not show in iOS Safari without `:open-on-hover="false"`
// https://github.com/vuetifyjs/vuetify/issues/7114#issuecomment-695188818
const tooltipOpenOnHover: boolean = !matchMedia('(hover: none), (pointer: coarse)').matches;

// Random strings for suggested secret paths
const randomStrs = ref<string[]>([
  // mini
  '',
]);

const uploadCount = ref<number>(0);
const viewCount = ref<number>(0);
const downloadCount = ref<number>(0);
const expandedPanels = ref<
  ({id: string} & (
    {type: 'data_uploader', props: DataUploaderProps} |
    {type: 'data_viewer', props: DataViewerProps} |
    {type: 'data_downloader', props: DataDownloaderProps}
  ))[]
>([]);
const expandedPanelIds = ref<string[]>([]);

// Show snackbar
const showsSnackbar = ref<boolean>(false);
// Message of snackbar
const snackbarMessage = ref<string>('');

const halfWidthLatestSecretPath = computed(() =>
  secretPath.value.replace(/[！-～]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 0xFEE0))
)

const filePondLabelIdle = computed<string | undefined>(() => {
  if (strings.value === undefined) {
    return undefined;
  }
  // If files are nothing
  if (inputFiles.value.length === 0) {
    // Hint with file icon
    return `<img src='img/file-icon.svg' style='width: 2em'><br>${strings.value['drop_files_here_or_browse']}`;
  } else {
    return strings.value['drop_files_here_or_browse'];
  }
});

const enablePasswordProtection = computed<boolean>(() => protectionType.value === 'password');

// eslint-disable-next-line vue/return-in-computed-property
const protection = computed<Protection>(() => {
  switch (protectionType.value) {
    case 'raw':
    case 'passwordless':
      return {type: protectionType.value, alwaysSendVerify: !passwordlessSendAndVerify.value};
    case 'password':
      return {type: protectionType.value, password: password.value};
  }
});

function updateRandomStrs() {
  randomStrs.value = [
    initialSecretPath,
    randomStr(5, chars.numbers),
    randomStr(6, chars.numbers),
  ];
}

const suggestedSecretPaths = computed<string[]>(() => {
  const candidates: string[] = (() => {
    if (secretPath.value) {
      return [];
    }
    return randomStrs.value;
  })();

  return candidates.filter(c => secretPath.value !== c);
});

function onEnablePasswordProtection(enable: boolean | null) {
  protectionType.value = enable ? 'password' : 'raw';
}

function onEnablePasswordlessProtection(enable: boolean | null) {
  protectionType.value = enable ? 'passwordless' : 'raw';
}

onMounted(() => {
  // Update random strings
  updateRandomStrs();

  window.addEventListener('load', () => {
    preloadForUserExperience();
  });
});

function preloadForUserExperience() {
  preloadDataUploader();
  preloadDataViewer();
  preloadDataDownloader();
  import("jwk-thumbprint");
  import("@/utils/openpgp-utils");
  import("file-type");
  import("linkifyjs");
  import("linkify-string");
  import("jszip");
  import("@/components/MenuContent.vue");

  const logoImage = new Image();
  logoImage.src = require('@/assets/logo.svg');
  logoImage.style.display = 'none';
  document.body.appendChild(logoImage);
}

async function send() {
  if (strings.value === undefined) {
    alert("error: language is not loaded");
    return;
  }

  if (inputText.value === '' && inputFiles.value.length === 0) {
    // Show error message
    showSnackbar(strings.value['error_input_file_or_text']);
    return;
  }
  // If secret path is empty
  if (secretPath.value === '') {
    // Show error message
    showSnackbar(strings.value['error_secret_path_not_specified']);
    return;
  }

  // If enabling password protection and password is empty
  if (protectionType.value === 'password' && password.value === '') {
    // Show error message
    showSnackbar(strings.value['password_is_required']);
    return;
  }

  const files: File[] = inputFiles.value.map(f => new File([f.file], f.file.name, f.file));
  const body: File[] | string = (() => {
    if (inputFiles.value.length === 0) {
      return inputText.value;
    }
    if (inputText.value !== '') {
      return [new File([inputText.value], "input.txt", { type: 'text/plain' }), ...files];
    }
    return files;
  })();

  const sendingFilePondFiles: FilePondFile[] = inputFiles.value;
  const sendingText: string = inputText.value;
  // Increment upload counter
  uploadCount.value++;
  // Delegate data uploading
  const panelId = `upload-${uploadCount.value}`;
  expandedPanels.value.unshift({
    id: panelId,
    type: 'data_uploader',
    props: {
      uploadNo: uploadCount.value,
      data: body,
      inputFileName: Array.isArray(body) && body.length === 1 ? body[0].name : undefined,
      serverUrl: pipingServerUrl.value,
      secretPath: secretPath.value,
      protection: protection.value,
      // NOTE: This may leak when not succeeded
      onSentSuccessfully() {
        if (inputFiles.value === sendingFilePondFiles) {
          // clear input files
          inputFiles.value = [];
        }
        if (inputText.value === sendingText) {
          // clear input text
          inputText.value = '';
        }
      },
    }
  });
  // Open by default
  expandedPanelIds.value.push(panelId);

  // If history is enable and user-input server URL is new
  if (recordsServerUrlHistory.value && !pipingServerUrlHistory.value.map(normalizeUrl).includes(normalizeUrl(pipingServerUrl.value))) {
    // Enroll server URLs
    pipingServerUrlHistory.value = [...pipingServerUrlHistory.value, pipingServerUrl.value];
  }

  // If history is enable and user-input secret path is new
  if (recordsSecretPathHistory.value) {
    // Add secret path
    addSecretPath();
  }
}

// Add secret path: latest-used path is the top
function addSecretPath(): void {
  const tmpHistory = secretPathHistory.value.slice();
  // Remove element
  const idx = tmpHistory.indexOf(secretPath.value);
  if (idx !== -1) {
    tmpHistory.splice(idx, 1);
  }
  // Enrol secret path
  tmpHistory.unshift(secretPath.value);
  secretPathHistory.value = tmpHistory;
}

// NOTE: Some file types are displayed inline
async function get() {
  if (strings.value === undefined) {
    alert("error: language is not loaded");
    return;
  }

  // If secret path is empty
  if (secretPath.value === '') {
    // Show error message
    showSnackbar(strings.value['error_secret_path_not_specified']);
    return;
  }

  const urlJoin = await urlJoinAsync();
  // If enabling password protection and password is empty
  if (protectionType.value === 'password' && password.value === '') {
    // Show error message
    showSnackbar(strings.value['password_is_required']);
    return;
  }

  downloadCount.value++;
  // Delegate data downloading
  const panelId = `download-${downloadCount.value}`;
  expandedPanels.value.unshift({
    id: panelId,
    type: 'data_downloader',
    props: {
      downloadNo: downloadCount.value,
      serverUrl: pipingServerUrl.value,
      secretPath: secretPath.value,
      protection: protection.value,
    }
  });
  expandedPanelIds.value.push(panelId);
}

async function view() {
  if (strings.value === undefined) {
    alert("error: language is not loaded");
    return;
  }

  // If secret path is empty
  if (secretPath.value === '') {
    // Show error message
    showSnackbar(strings.value['error_secret_path_not_specified']);
    return;
  }

  // If enabling password protection and password is empty
  if (enablePasswordProtection.value && password.value === '') {
    // Show error message
    showSnackbar(strings.value['password_is_required']);
    return;
  }

  viewCount.value++;
  const panelId = `view-${viewCount.value}`;
  expandedPanels.value.unshift({
    id: panelId,
    type: 'data_viewer',
    props: {
      viewNo: viewCount.value,
      serverUrl: pipingServerUrl.value,
      secretPath: secretPath.value,
      protection: protection.value,
    }
  });
  // Open by default
  expandedPanelIds.value.push(panelId);
}

// Show error message
function showSnackbar(message: string): void {
  showsSnackbar.value = true;
  snackbarMessage.value = message;
}

function deleteSecretPath(path: string): void {
  // Remove path
  secretPathHistory.value = secretPathHistory.value.filter(p => p !== path);
}
</script>

<style scoped>
.piping-form {
  margin-inline: auto;
}

@media (min-width: 600px) {
  .piping-form {
    width: calc(100% * 2 / 3);
  }
}

@media (min-width: 960px) {
  .piping-form {
    width: 50%;
  }
}

.send-get-toggle :deep(.v-btn) {
  min-width: 48px;
  padding-inline: 12px;
}

.piping-field :deep(.v-input__details) {
  min-height: 30px;
}

.piping-textarea :deep(.v-field) {
  /* VTextarea counts these paddings when measuring the auto-grow sizer. */
  --v-input-padding-top: 10px;
  --v-field-padding-bottom: 0px;
  --v-field-padding-start: 4px;
  caret-color: rgb(var(--v-theme-primary));
}

.piping-textarea :deep(.v-field__prepend-inner),
.piping-textarea :deep(.v-label.v-field-label:not(.v-field-label--floating)) {
  --v-input-padding-top: 18px;
}

.protection-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.protection-option {
  display: flex;
  align-items: center;
  padding-block: 20px 22px;
}

.password-protection-row {
  padding-block: 0.5em 22px;
}

.password-protection-row .protection-option {
  padding-block: 0;
}

.password-field :deep(.v-field) {
  --v-field-padding-bottom: 4px;
  caret-color: rgb(var(--v-theme-primary));
}

.protection-switch {
  --v-focus-opacity: 0.2;
}

.protection-switch :deep(.v-selection-control) {
  min-height: 24px;
}

.protection-switch :deep(.v-selection-control__wrapper) {
  width: 48px;
  height: 24px;
  transform: translateX(-4px);
}

.protection-switch :deep(.v-switch__track) {
  min-width: 48px;
  height: 28px;
}

.protection-switch :deep(.v-switch__thumb) {
  width: 20px;
  height: 20px;
  transform: none;
}

.protection-switch :deep(.v-label) {
  padding-inline-start: 8px;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  letter-spacing: normal;
}

:global(.v-overlay__content.protection-tooltip) {
  color: white;
  background: rgba(97, 97, 97, 0.9);
}

.receive-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.icon-and-text-margin {
  margin-right: 0.3em;
}

.readable-font {
  /* Fonts used in GitHub code */
  /* easier to distinguish similar words */
  font-family: SFMono-Regular,Consolas,Liberation Mono,Menlo,monospace;
}

.tooltip-icon-after-switch {
  margin-left: 0.5rem;
}
</style>
