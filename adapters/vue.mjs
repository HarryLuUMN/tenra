import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import { createGraph } from '../tenra.mjs';

/** Pass a template ref and a shallowRef of options. Replace options to remount. */
export function useTenra(elementRef, optionsRef, onError = console.error) {
  const graph = shallowRef(null);
  let stop;
  onMounted(() => {
    stop = watch([elementRef, optionsRef], ([element, options], _, onCleanup) => {
      if (!element) return;
      let active = true;
      let instance;
      function dispose() {
        if (!active) return;
        active = false;
        graph.value = null;
        instance?.destroy();
      }
      function fail(error) {
        if (!active) return;
        dispose();
        onError(error);
      }

      onCleanup(dispose);
      try {
        instance = createGraph(element, options);
        graph.value = instance;
        instance.ready.then(() => {
          if (active) instance.on('error', event => onError(event.error));
        }, fail);
      } catch (error) {
        fail(error);
      }
    }, { immediate: true, flush: 'post' });
  });
  onBeforeUnmount(() => stop?.());
  return graph;
}
