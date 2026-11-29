import React from 'react';

/**
 * The width (px) below which the web apps are on a phone. Below it the SideNav is a top bar and a drawer,
 * a DataTable shows its rows as cards and data-density="adaptive" is touch.
 */
export const NARROW_BREAKPOINT = 768;

/** Whether the window is narrower than the breakpoint; false without matchMedia (jsdom) or with 0. */
export function useNarrow(breakpoint = NARROW_BREAKPOINT) {
  const query = breakpoint > 0 ? '(max-width: ' + (breakpoint - 0.02) + 'px)' : null;
  const read = () => Boolean(query && typeof window !== 'undefined' && window.matchMedia && window.matchMedia(query).matches);
  const [narrow, setNarrow] = React.useState(read);
  React.useEffect(() => {
    if (!query || typeof window === 'undefined' || !window.matchMedia) {
      setNarrow(false);
      return undefined;
    }
    const list = window.matchMedia(query);
    const update = () => setNarrow(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return narrow;
}
