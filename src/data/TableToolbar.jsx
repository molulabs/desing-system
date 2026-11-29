import React from 'react';
import * as ReactDOM from 'react-dom';
import { Button, ButtonFill } from '../core/Button.jsx';
import { NARROW_BREAKPOINT, useNarrow } from '../core/useNarrow.js';

// With a bundler ReactDOM is the imported module. Claude Design strips imports and loads ReactDOM
// as a global, so the name may be undeclared there: check it with typeof, then try window.ReactDOM.
const portal = (node, target) => {
  const RD = typeof ReactDOM !== 'undefined' && ReactDOM.createPortal ? ReactDOM : typeof window !== 'undefined' && window.ReactDOM;
  return RD && RD.createPortal && target ? RD.createPortal(node, target) : node;
};

const NOT_A_FILTER = ['radio', 'hidden', 'button', 'submit', 'reset', 'file', 'range', 'color', 'image'];

/**
 * How many filters are set: a text with something typed, a select off its placeholder (value ""), a ticked
 * chip. Radios are left out (one of them is always on) and so is anything disabled.
 */
function countActive(root) {
  if (!root) return 0;
  let n = 0;
  root.querySelectorAll('input, select').forEach(el => {
    if (el.disabled) return;
    if (el.tagName === 'SELECT') { if (el.value !== '') n++; return; }
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type === 'checkbox') { if (el.checked) n++; return; }
    if (!NOT_A_FILTER.includes(type) && el.value.trim() !== '') n++;
  });
  return n;
}

function Count({ selection, onClearSelection }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 auto', minWidth: 0 }}>
      {onClearSelection ? <button type="button" aria-label="Quitar selección" onClick={onClearSelection} style={{
        border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--ink-2)', display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 'var(--r-sm)', fontSize: '16px', padding: 0
      }}><i className="ti ti-x" /></button> : null}
      <span style={{ fontSize: 'var(--ui-text)', fontWeight: 500, color: 'var(--ink)', whiteSpace: 'nowrap' }}>
        {selection} {selection === 1 ? 'seleccionado' : 'seleccionados'}
      </span>
    </div>
  );
}

export function TableToolbar({ filters, actions, selection = 0, selectionActions, onClearSelection, selectionPlacement = 'inline', filtersMin = 180, collapseFiltersBelow = NARROW_BREAKPOINT, activeFilters, style }) {
  const floating = selectionPlacement === 'floating';
  const sel = selection > 0;
  const inlineSel = sel && !floating;
  const anchor = React.useRef(null);
  const filtersRef = React.useRef(null);
  const actionsRef = React.useRef(null);
  const panelId = React.useId();
  const [scope, setScope] = React.useState({});
  const [shown, setShown] = React.useState(false);
  // On a phone the filters fold behind a "Filtros" button, so the table starts near the top
  const narrowFold = useNarrow(collapseFiltersBelow) && Boolean(filters);
  // and the actions go first, three to a row
  const phone = useNarrow();
  // On a tablet they fold too, when the actions beside them would leave them a single column. The button
  // then sits left of the actions, in their row
  const [crowded, setCrowded] = React.useState(false);
  const canCrowd = Boolean(filters) && Boolean(actions) && collapseFiltersBelow > 0 && !narrowFold && !inlineSel;
  const collapse = narrowFold || (canCrowd && crowded);
  const stacked = (narrowFold || phone) && !inlineSel;
  const [open, setOpen] = React.useState(false);
  const [counted, setCounted] = React.useState(0);
  const recount = () => {
    const n = collapse ? countActive(filtersRef.current) : 0;
    setCounted(c => (c === n ? c : n));
  };
  // After every render: the page re-renders the toolbar whenever one of its filters changes
  React.useLayoutEffect(recount);
  const active = activeFilters ?? counted;
  // Whether two filter columns fit beside the actions. It reads the toolbar's width and the actions' own
  // (they keep it in both layouts), which folding doesn't change, so it can't flip back and forth
  React.useLayoutEffect(() => {
    if (!canCrowd) return undefined;
    const fits = () => {
      const root = anchor.current, box = actionsRef.current, cells = filtersRef.current;
      if (!root || !box || !cells) return;
      const width = root.getBoundingClientRect().width;
      // Not laid out (jsdom, display none): keep the filters where they are
      if (!width) return;
      const cols = Math.min(2, cells.children.length);
      setCrowded(width - box.getBoundingClientRect().width - 16 < cols * filtersMin + (cols - 1) * 8);
    };
    fits();
    if (typeof ResizeObserver === 'undefined' || !actionsRef.current) return undefined;
    // On the next frame: folding changes the toolbar's height inside this observer's own loop
    let frame = 0;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fits); });
    ro.observe(anchor.current);
    ro.observe(actionsRef.current);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); };
  }, [canCrowd, filtersMin]);
  React.useLayoutEffect(() => {
    if (!floating || !anchor.current) return;
    const th = anchor.current.closest('[data-theme]'), dn = anchor.current.closest('[data-density]');
    setScope({ theme: th ? th.getAttribute('data-theme') : undefined, density: dn ? dn.getAttribute('data-density') : undefined });
  }, [floating, sel]);
  React.useEffect(() => {
    if (!floating) return;
    if (!sel) { setShown(false); return; }
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [floating, sel]);
  React.useEffect(() => {
    if (!floating || !sel || !onClearSelection) return;
    const k = e => { if (e.key === 'Escape') onClearSelection(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [floating, sel, onClearSelection]);
  // grid: on a phone, left-aligned in three equal columns, each Button as wide as its cell. The provider is
  // always there, so crossing the breakpoint doesn't remount the actions
  const actionsBox = (node, layout) => node ? (
    <div key="actions" ref={node === actions ? actionsRef : undefined} style={layout === 'grid' ? {
      display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', alignItems: 'center', flex: '1 1 100%', minWidth: 0
    } : {
      display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'flex-end', marginLeft: 'auto',
      flex: layout === 'row' ? '1 1 100%' : 'none', maxWidth: '100%'
    }}><ButtonFill.Provider value={layout === 'grid'}>{node}</ButtonFill.Provider></div>
  ) : null;
  const bar = floating && sel ? portal(
    <div role="region" aria-label="Acciones sobre la selección" data-theme={scope.theme} data-density={scope.density} style={{
      position: 'fixed', left: '50%', bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))', zIndex: 70,
      transform: 'translate(-50%, ' + (shown ? '0' : '12px') + ')', opacity: shown ? 1 : 0,
      transition: 'transform var(--dur-fast) ease-out, opacity var(--dur-fast) ease-out',
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 20px', boxSizing: 'border-box',
      width: 'max-content', maxWidth: 'calc(100vw - 24px)', minHeight: 'var(--tap-min)', padding: '8px 10px 8px 12px',
      background: 'var(--card)', border: '1px solid var(--chrome)', borderRadius: 'var(--r)',
      boxShadow: 'var(--shadow-menu)', fontFamily: 'var(--sans)', color: 'var(--ink)'
    }}>
      <Count selection={selection} onClearSelection={onClearSelection} />
      {actionsBox(selectionActions)}
    </div>, anchor.current && anchor.current.ownerDocument.body) : null;
  const toggle = collapse && !inlineSel ? (
    <Button key="toggle" tone="secondary" size="sm" icon="ti-adjustments-horizontal" aria-expanded={open} aria-controls={panelId}
      aria-label={active ? 'Filtros, ' + active + (active === 1 ? ' activo' : ' activos') : undefined}
      onClick={() => setOpen(o => !o)}>
      Filtros
      {active ? (
        <span aria-hidden="true" style={{
          minWidth: 20, height: 20, padding: '0 6px', boxSizing: 'border-box', borderRadius: '10px',
          background: 'var(--chrome)', color: '#fff', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-medium)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1
        }}>{active}</span>
      ) : null}
    </Button>
  ) : null;
  // Collapsed, the filters stay mounted but hidden: they keep what was typed and still count as active
  const cells = 'repeat(auto-fit, minmax(min(100%, ' + filtersMin + 'px), max-content))';
  const filtersBox = (
    <div key="filters" ref={filtersRef} id={collapse ? panelId : undefined} onChange={recount} onInput={recount} style={collapse ? {
      // A row of its own under the button: one filter per line on a phone, as many as fit on a tablet
      display: open ? 'grid' : 'none', gridTemplateColumns: narrowFold ? 'minmax(0, 1fr)' : cells, gap: '8px',
      alignItems: narrowFold ? undefined : 'center', flex: '1 1 100%', minWidth: 0
    } : {
      display: 'grid', gridTemplateColumns: cells, gap: '8px', alignItems: 'center', flex: '1 1 ' + filtersMin + 'px', minWidth: 0
    }}>{filters}</div>
  );
  return (
    <div ref={anchor} role="toolbar" style={{
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 16px',
      minHeight: 'var(--tap-min)', boxSizing: 'border-box',
      ...(inlineSel ? { background: 'var(--mut-bg)', border: '1px solid var(--chrome)', borderRadius: 'var(--r)', padding: '6px 8px 6px 12px' } : {}),
      ...style
    }}>
      {/* Keyed, so a resize from one layout to another moves the filters without remounting them */}
      {toggle && !narrowFold ? [
        // On a tablet: "Filtros" left and the actions right in one row, its panel under them, then the table
        toggle, actionsBox(actions), filtersBox
      ] : stacked ? [
        // On a phone, top to bottom: the actions, the "Filtros" button and its panel, then the table
        actionsBox(actions, phone ? 'grid' : 'row'), toggle, filters ? filtersBox : null
      ] : [
        inlineSel ? <Count key="count" selection={selection} onClearSelection={onClearSelection} /> : filtersBox,
        actionsBox(inlineSel ? selectionActions : actions)
      ]}
      {bar}
    </div>
  );
}
