import React from 'react';

// The layers open now, each with the order it opened in: Escape goes to the last one only
const layers = new Set();
let lastOrder = 0;
const onKey = e => {
  if (e.key !== 'Escape') return;
  let top = null;
  layers.forEach(layer => { if (!top || layer.order > top.order) top = layer; });
  if (top) top.run.current();
};

/** See useEscape.d.ts. */
export function useEscape(active, onEscape) {
  const run = React.useRef(onEscape);
  run.current = onEscape;
  // Taken while rendering, where a parent goes before its children: a menu that opens with its drawer is above it
  const order = React.useMemo(() => (active ? ++lastOrder : 0), [Boolean(active)]);
  React.useEffect(() => {
    if (!order) return undefined;
    const layer = { order, run };
    if (!layers.size) window.addEventListener('keydown', onKey);
    layers.add(layer);
    return () => {
      layers.delete(layer);
      if (!layers.size) window.removeEventListener('keydown', onKey);
    };
  }, [order]);
}
