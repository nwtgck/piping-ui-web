import {computed, ref} from "vue";
import {keys} from "@/local-storage-keys";

const inner = ref((window.localStorage.getItem(keys.recordsServerUrlHistory) ?? "true") === "true");

export const recordsServerUrlHistory = computed<boolean>({
  get() {
    return inner.value;
  },
  set(b: boolean) {
    window.localStorage.setItem(keys.recordsServerUrlHistory, b+"");
    inner.value = b;
  },
});
