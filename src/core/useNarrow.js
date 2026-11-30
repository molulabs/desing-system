import React from 'react';

/**
 * The width (px) below which the web apps are on a phone. Below it the SideNav is a top bar and a drawer,
 * a DataTable shows its rows as cards and data-density="adaptive" is touch.
 */
export const NARROW_BREAKPOINT = 768;

/** Whether the window is narrower than the breakpoint; false without matchMedia (jsdom) or with 0. */
export function useNarrow(breakpoint = NARROW_BREAKPOINT) {
  const list = React.useMemo(() => (
    breakpoint > 0 && typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(max-width: ' + (breakpoint - 0.02) + 'px)')
      : null
  ), [breakpoint]);
  const subscribe = React.useCallback(onChange => {
    if (!list) return () => {};
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [list]);
  return React.useSyncExternalStore(subscribe, () => Boolean(list && list.matches), () => false);
}
