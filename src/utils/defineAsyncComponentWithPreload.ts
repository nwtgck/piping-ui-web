import {defineAsyncComponent, type Component} from 'vue';

type AsyncComponentOptions = Extract<Parameters<typeof defineAsyncComponent>[0], {loader: unknown}>;

export function defineAsyncComponentWithPreload<T extends Component>(
  load: () => Promise<T | {default: T}>,
  options?: Omit<AsyncComponentOptions, 'loader'>,
) {
  return {component: defineAsyncComponent({...options, loader: load}), preload: load};
}
