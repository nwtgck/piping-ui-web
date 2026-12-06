<template>
  <file-pond @updatefiles="updateFiles"
             ref="filePondRef"
             :label-idle="labelIdle"
             :allow-multiple="true"
             :allow-paste="true"
             credits=""
  />
</template>

<script lang="ts">
import {defineAsyncComponent, type ComponentOptions} from "vue";

const FilePond = defineAsyncComponent(async () => {
  const {default: vueFilePond} = await import('vue-filepond');
  // vue-filepond's declaration still uses the Vue 2 ComponentOptions type parameters.
  const component = vueFilePond() as ComponentOptions;
  return {
    ...component,
    // Vue FilePond reads this even without the file type validation plugin.
    props: {acceptedFileTypes: [String, Array], ...component.props},
  };
});

(async () => require('filepond/dist/filepond.min.css'))();
</script>

<script setup lang="ts">
import {ref, watch, type PropType} from "vue";
import {type FilePond as FilePondInstance, type FilePondFile} from "filepond";

const props = defineProps({
  modelValue: Array as PropType<FilePondFile[]>,
  labelIdle: String,
});

const emit = defineEmits({
  "update:modelValue": (files: FilePondFile[]) => Array.isArray(files),
});

const filePondRef = ref<FilePondInstance>();

watch(() => props.modelValue, (files) => {
  if (files?.length === 0 && filePondRef.value?.getFiles?.().length) {
    filePondRef.value.removeFiles();
  }
});

function updateFiles(files: FilePondFile[]) {
  emit("update:modelValue", files);
}
</script>
