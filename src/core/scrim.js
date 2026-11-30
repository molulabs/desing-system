import React from 'react';

/**
 * Props for a scrim that `close`s on a tap on it, with null for one that doesn't. A press that begins in the
 * panel and ends on the scrim (a text selection dragged out of a field) is no tap on it.
 */
export function useScrim(close) {
  const pressed = React.useRef(false);
  if (!close) return null;
  return {
    onPointerDown: e => { pressed.current = e.target === e.currentTarget; },
    onClick: e => { if (pressed.current && e.target === e.currentTarget) close(); }
  };
}
