import { useEffect, useRef } from 'react';
import { createGraph } from '../tenra.mjs';

/** Memoize options. Changing their identity or replacing the host remounts the graph. */
export function useTenra(elementRef, options, onError = console.error) {
  const graph = useRef(null);
  const mounted = useRef(null);

  // Read the host after each commit. React can replace a DOM node without
  // replacing the ref itself, and the error callback can change independently.
  useEffect(() => {
    const element = elementRef.current;
    const previous = mounted.current;
    if (previous && previous.element === element && previous.options === options) {
      previous.report = onError;
      return;
    }
    previous?.dispose();
    if (!element) return;

    const state = { element, options, report: onError, dispose };
    mounted.current = state;
    let instance;

    function dispose() {
      if (mounted.current !== state) return;
      mounted.current = null;
      graph.current = null;
      instance?.destroy();
    }
    function fail(error) {
      if (mounted.current !== state) return;
      instance?.destroy();
      graph.current = null;
      state.report(error);
    }
    try {
      instance = createGraph(element, options);
      graph.current = instance;
      instance.ready.then(() => {
        if (mounted.current === state) {
          instance.on('error', event => state.report(event.error));
        }
      }, fail);
    } catch (error) {
      fail(error);
    }
  });

  useEffect(() => () => mounted.current?.dispose(), []);
  return graph;
}
