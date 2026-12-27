import type { Ref, ShallowRef } from 'vue';
import type { Tenra, GraphOptions } from '../tenra.mjs';

/** Use a template ref and replace the options object to remount. */
export function useTenra(
  elementRef: Readonly<Ref<HTMLElement | null | undefined>>,
  optionsRef: Readonly<Ref<GraphOptions>>,
  onError?: (error: unknown) => void
): ShallowRef<Tenra | null>;
