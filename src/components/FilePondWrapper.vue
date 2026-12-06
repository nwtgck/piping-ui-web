<template>
  <file-pond @updatefiles="updateFiles"
             ref="filePond"
             :label-idle="labelIdle"
             :allow-multiple="true"
             :allow-paste="true"
             credits=""
  />
</template>

<script lang="ts">
import {defineAsyncComponent, defineComponent, type ComponentOptions, type PropType} from "vue";
import {type FilePond as FilePondInstance, type FilePondFile} from "filepond";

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

export default defineComponent({
  components: {
    FilePond,
  },
  props: {
    modelValue: Array as PropType<FilePondFile[]>,
    labelIdle: String,
  },
  emits: {
    "update:modelValue": (files: FilePondFile[]) => Array.isArray(files),
  },
  watch: {
    modelValue(files) {
      if (files?.length === 0) {
        const filePond = this.$refs.filePond as FilePondInstance | undefined;
        if (filePond?.getFiles?.().length) {
          filePond.removeFiles();
        }
      }
    }
  },
  methods: {
    updateFiles(files: FilePondFile[]) {
      this.$emit("update:modelValue", files);
    },
  },
});
</script>
