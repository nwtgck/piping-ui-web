import {computed, ref} from "vue";
import {keys} from "@/local-storage-keys";

const inner = ref(window.localStorage.getItem(keys.recordsSecretPathHistory) === "true");

export const recordsSecretPathHistory = computed<boolean>({
  get() {
    return inner.value;
  },
  set(b: boolean) {
    window.localStorage.setItem(keys.recordsSecretPathHistory, b+"");
    inner.value = b;
  },
});
