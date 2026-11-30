import React from 'react';
import { Menu } from '../core/Menu.jsx';
import { portal, scopeOf } from '../core/portal.js';

export function RowActions({ actions = [], label = 'Acciones', style }) {
  // Where the menu sits while it is open, null while closed
  const [pos, setPos] = React.useState(null);
  const btn = React.useRef(null);
  const open = pos != null;
  const close = () => setPos(null);
  // Fixed to the window, it would drift away from its row: a scroll or a resize closes it
  React.useEffect(() => {
    if (!open) return undefined;
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);
  const toggle = e => {
    e.stopPropagation();
    if (open) { close(); return; }
    const r = btn.current.getBoundingClientRect();
    const up = window.innerHeight - r.bottom < 40 + actions.length * 40;
    setPos({ ...scopeOf(btn.current), right: window.innerWidth - r.right, top: up ? undefined : r.bottom + 4, bottom: up ? window.innerHeight - r.top + 4 : undefined });
  };
  return (
    <span onClick={e => e.stopPropagation()} style={{ display: 'inline-flex', ...style }}>
      <button ref={btn} type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={toggle} style={{
        width: 'var(--tap-min)', height: 'var(--tap-min)', maxHeight: 36, maxWidth: 36, border: 0, borderRadius: 'var(--r)',
        background: open ? 'var(--mut-bg)' : 'transparent', color: 'var(--ink-2)', cursor: 'pointer', fontSize: 18,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
      }}><i className="ti ti-dots-vertical" /></button>
      {/* On <body>: inside a table its cell may be a stacking context (the pinned ⋮ column) that the next rows cover */}
      {open ? portal(
        <Menu items={actions} label={label} anchor={btn} onClose={close} data-theme={pos.theme} data-density={pos.density}
          style={{ position: 'fixed', right: pos.right, top: pos.top, bottom: pos.bottom, zIndex: 70 }} />,
        btn.current && btn.current.ownerDocument.body
      ) : null}
    </span>
  );
}
