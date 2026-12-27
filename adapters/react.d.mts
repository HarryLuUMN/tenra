import type { RefObject } from 'react';
import type { Tenra, GraphOptions } from '../tenra.mjs';

/** Memoize options. The graph is set after mount and cleared on unmount. */
export function useTenra(
  elementRef: RefObject<HTMLElement | null>,
  options: GraphOptions,
  onError?: (error: unknown) => void
): { current: Tenra | null };
