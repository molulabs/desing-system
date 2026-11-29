import React from 'react';
import { NARROW_BREAKPOINT, useNarrow } from '../core/useNarrow.js';

const th = (align) => ({
  textAlign: align || 'left', fontWeight: 'var(--weight-medium)', fontSize: 'var(--text-sm)',
  color: 'var(--ink-3)', padding: 'var(--pad-head)', borderBottom: 'var(--border-hair)',
  background: 'var(--zebra)', whiteSpace: 'nowrap'
});

const td = (o = {}) => ({
  padding: 'var(--pad-cell)', borderBottom: 'var(--border-hair-soft)',
  fontSize: o.mono ? '13px' : 'var(--text-base)', textAlign: o.align || 'left',
  color: o.mut ? 'var(--ink-2)' : 'var(--ink)',
  fontFamily: o.mono ? 'var(--mono)' : 'inherit',
  whiteSpace: o.align === 'right' ? 'nowrap' : 'normal'
});

// A cell is a { value, sub } descriptor only if it's a plain object that isn't a React element
// ($$typeof also catches elements from another React copy/version, where isValidElement returns false).
const isDescriptor = c => !!c && typeof c === 'object' && !Array.isArray(c) && !React.isValidElement(c) && !('$$typeof' in c) && ('value' in c || 'sub' in c);

const ICON_TONE = { ok: 'var(--ok)', warn: 'var(--warn)', alert: 'var(--alert)', bad: 'var(--alert)', mut: 'var(--ink-3)', info: 'var(--ink-2)' };

// Regular weight: under a card's title it would take the title's medium
const sub = text => <div style={{ fontSize: '12px', fontWeight: 'var(--weight-regular)', color: 'var(--ink-3)' }}>{text}</div>;

/** What a cell draws, in a table cell or on a card: its column's icon, its value and its second line. */
function cellParts(cell, col, row) {
  const v = isDescriptor(cell) ? cell : { value: cell };
  const ic = col.icon ? (typeof col.icon === 'function' ? col.icon(row) : col.icon) : null;
  const hasVal = v.value != null && v.value !== '';
  const icon = ic ? <i className={'ti ' + ic} aria-hidden="true" style={{ fontSize: '17px', flex: 'none', color: ICON_TONE[row.tone] || ICON_TONE.mut, marginTop: hasVal ? '1px' : 0 }} /> : null;
  const node = icon && hasVal ? (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start' }}>
      {icon}<div style={{ minWidth: 0 }}>{v.value}{v.sub ? sub(v.sub) : null}</div>
    </div>
  ) : icon ? <span style={{ display: 'inline-flex', verticalAlign: 'middle' }}>{icon}</span> : (<>
    {v.value}
    {v.sub ? sub(v.sub) : null}
  </>);
  // A lone dash is how a table shows an empty cell; a card leaves the field out instead
  const blank = !hasVal || (typeof v.value === 'string' && /^[—–-]$/.test(v.value.trim()));
  return { iconOnly: Boolean(ic) && !hasVal, empty: !ic && blank && !v.sub, node };
}

const hasLabel = c => c.label != null && c.label !== '';

/**
 * Where each column goes on a card: the title, a labelled field, or, for a column without a label
 * (row actions, a status icon), beside the title: before it ("lead") or in the top right corner ("trail").
 */
function cardRoles(columns) {
  const chosen = columns.findIndex(c => c.card === 'title');
  const title = chosen >= 0 ? chosen : columns.findIndex(c => hasLabel(c) && c.card !== 'hidden');
  return columns.map((c, j) => {
    if (j === title) return 'title';
    if (c.card === 'hidden') return 'hidden';
    if (!hasLabel(c)) return j < title ? 'lead' : 'trail';
    return 'field';
  });
}

function Box({ state, onToggle, label, disabled, radio }) {
  const on = state === true, mixed = state === 'mixed';
  return (
    <label onClick={e => e.stopPropagation()} title={disabled ? 'No se puede seleccionar' : undefined} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, margin: '-6px 0', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1, position: 'relative', verticalAlign: 'middle' }}>
      <input type={radio ? 'radio' : 'checkbox'} aria-label={label} checked={on} disabled={disabled} aria-checked={mixed ? 'mixed' : on}
        ref={el => { if (el) el.indeterminate = mixed; }}
        onChange={e => !disabled && onToggle(e.nativeEvent.shiftKey)} onClick={e => { if (radio && on && !disabled) onToggle(false); }}
        style={{ position: 'absolute', opacity: 0, width: 1, height: 1, pointerEvents: 'none' }} />
      <span style={{
        width: 16, height: 16, borderRadius: radio ? '50%' : '3px', boxSizing: 'border-box',
        border: '1px solid ' + (on || mixed ? 'var(--chrome)' : 'var(--line)'),
        background: disabled ? 'var(--zebra)' : on || mixed ? 'var(--chrome)' : 'var(--card)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px'
      }}>{on ? (radio ? <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} /> : <i className="ti ti-check" />) : mixed ? <i className="ti ti-minus" /> : null}</span>
    </label>
  );
}

export function DataTable({ columns, rows = [], onRowClick, footer, footerTotal, empty, selectable, selected = [], onSelectedChange, selectionMode = 'multiple', selectAll = true, cardsBelow = NARROW_BREAKPOINT }) {
  const single = selectionMode === 'single';
  const cards = useNarrow(cardsBelow);
  const [hover, setHover] = React.useState(-1);
  const last = React.useRef(-1);
  // A last column without a label (the row's ⋮) stays on the right edge while a wide table scrolls
  // under it, so the actions never go off-screen. The shadow shows only while something is under it
  const pin = !cards && columns.length > 0 && !hasLabel(columns[columns.length - 1]);
  // The scrolling box as state: it is a new element whenever the table comes back after the empty state
  const [el, setScroller] = React.useState(null);
  const [covering, setCovering] = React.useState(false);
  // A pinned cell is a stacking context, so the menu its ⋮ opens would go under the next rows' cells:
  // the row last clicked there stays on top of them
  const [raised, setRaised] = React.useState(-1);
  React.useLayoutEffect(() => {
    if (!pin || !el) return undefined;
    const check = () => setCovering(el.scrollWidth - el.clientWidth - el.scrollLeft > 1);
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    if (ro) {
      ro.observe(el);
      if (el.firstElementChild) ro.observe(el.firstElementChild);
    }
    return () => {
      el.removeEventListener('scroll', check);
      if (ro) ro.disconnect();
    };
  }, [pin, el]);
  const keyOf = (r, i) => (r.id != null ? r.id : i);
  const keys = rows.map(keyOf);
  const isSel = (r, i) => selected.includes(keyOf(r, i));
  const canSel = r => r.selectable !== false;
  const selKeys = rows.filter(canSel).map(r => keyOf(r, rows.indexOf(r)));
  const nSel = selKeys.filter(k => selected.includes(k)).length;
  const allState = nSel === 0 ? false : nSel === selKeys.length ? true : 'mixed';
  const toggleAll = () => {
    const rest = selected.filter(k => !selKeys.includes(k));
    onSelectedChange && onSelectedChange(allState === true ? rest : [...rest, ...selKeys]);
  };
  const toggleRow = (i, shift) => {
    const k = keys[i], on = selected.includes(k);
    let next;
    if (single) next = on ? [] : [k];
    else if (shift && last.current >= 0 && last.current !== i) {
      const [a, b] = [Math.min(last.current, i), Math.max(last.current, i)];
      const range = rows.slice(a, b + 1).filter(canSel).map(r => keyOf(r, rows.indexOf(r)));
      next = on ? selected.filter(x => !range.includes(x)) : [...selected.filter(x => !range.includes(x)), ...range];
    } else next = on ? selected.filter(x => x !== k) : [...selected, k];
    last.current = i;
    onSelectedChange && onSelectedChange(next);
  };
  if (!rows.length && empty) return <div style={{ padding: '32px 16px', display: 'flex', justifyContent: 'center' }}>{empty}</div>;
  const showSelectAll = selectable && !single && selectAll && selKeys.length > 0;

  const pinned = (j, background, i) => pin && j === columns.length - 1 ? {
    position: 'sticky', right: 0, zIndex: i === raised ? 2 : 1, background,
    boxShadow: covering ? '-6px 0 6px -6px rgba(0, 0, 0, .18), inset 1px 0 0 var(--line-soft)' : 'none'
  } : null;

  const table = (
    <div ref={setScroller} style={{ overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            {selectable ? <th style={{ ...th(), width: 1, paddingRight: 0 }}>{showSelectAll ? <Box state={allState} onToggle={toggleAll} label="Seleccionar todas" /> : null}</th> : null}
            {columns.map((c, i) => <th key={i} style={{ ...th(c.align), ...pinned(i, 'var(--zebra)') }}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const bg = selectable && isSel(r, i) ? 'var(--mut-bg)' : hover === i && onRowClick ? 'var(--zebra)' : null;
            return (
              <tr key={keyOf(r, i)} aria-selected={selectable ? isSel(r, i) : undefined}
                onClick={onRowClick ? () => onRowClick(r, i) : undefined}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(-1)}
                style={{ cursor: onRowClick ? 'pointer' : 'default', background: bg || 'transparent' }}>
                {selectable ? <td style={{ ...td(), width: 1, paddingRight: 0 }}><Box state={isSel(r, i)} radio={single} disabled={!canSel(r)} onToggle={shift => toggleRow(i, shift)} label="Seleccionar fila" /></td> : null}
                {r.cells.map((cell, j) => {
                  const col = columns[j] || {};
                  const { iconOnly, node } = cellParts(cell, col, r);
                  return (
                    <td key={j} onClickCapture={pin && j === columns.length - 1 ? () => setRaised(i) : undefined}
                      style={{ ...td({ align: col.align, mono: col.mono, mut: col.muted }), ...(iconOnly ? { width: 1, paddingRight: 0 } : {}), ...pinned(j, bg || 'var(--card)', i) }}>
                      {node}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  // Below the breakpoint each row is a card: the title, the labelled fields under it, and the columns
  // without a label (the row's ⋮) in the corner, so nothing is off to the right
  const roles = cards ? cardRoles(columns) : [];
  const list = cards ? (
    <div>
      {showSelectAll ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px', padding: 'var(--pad-row)', paddingTop: '8px', paddingBottom: '8px',
          background: 'var(--zebra)', borderBottom: 'var(--border-hair)', fontSize: 'var(--ui-text-sm)', color: 'var(--ink-3)'
        }}>
          <Box state={allState} onToggle={toggleAll} label="Seleccionar todas" />
          <span aria-hidden="true" onClick={toggleAll} style={{ cursor: 'pointer' }}>Seleccionar todas</span>
        </div>
      ) : null}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {rows.map((r, i) => {
          const parts = r.cells.map((cell, j) => ({ j, col: columns[j] || {}, role: roles[j] || 'field', ...cellParts(cell, columns[j] || {}, r) }));
          const title = parts.find(p => p.role === 'title');
          const fields = parts.filter(p => p.role === 'field' && !p.empty);
          const lead = parts.filter(p => p.role === 'lead' && !p.empty);
          const trail = parts.filter(p => p.role === 'trail' && !p.empty);
          return (
            <li key={keyOf(r, i)} data-selected={selectable ? isSel(r, i) : undefined}
              onClick={onRowClick ? () => onRowClick(r, i) : undefined}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: '12px', padding: 'var(--pad-row)',
                borderBottom: 'var(--border-hair-soft)', cursor: onRowClick ? 'pointer' : 'default',
                background: selectable && isSel(r, i) ? 'var(--mut-bg)' : 'transparent'
              }}>
              {selectable ? <span style={{ flex: 'none', display: 'flex', marginTop: '2px' }}><Box state={isSel(r, i)} radio={single} disabled={!canSel(r)} onToggle={shift => toggleRow(i, shift)} label="Seleccionar fila" /></span> : null}
              {lead.map(p => <span key={p.j} style={{ flex: 'none', display: 'flex', marginTop: '2px' }}>{p.node}</span>)}
              <div style={{ flex: 1, minWidth: 0 }}>
                {title && !title.empty ? (
                  <div style={{
                    fontSize: 'var(--ui-text)', fontWeight: 'var(--weight-medium)', lineHeight: 'var(--leading-tight)', overflowWrap: 'anywhere',
                    color: title.col.muted ? 'var(--ink-2)' : 'var(--ink)', fontFamily: title.col.mono ? 'var(--mono)' : 'inherit'
                  }}>{title.node}</div>
                ) : null}
                {fields.length ? (
                  <dl style={{
                    display: 'grid', gridTemplateColumns: 'fit-content(45%) minmax(0, 1fr)', gap: '6px 12px', alignItems: 'baseline',
                    margin: title && !title.empty ? '10px 0 0' : 0, fontSize: 'var(--ui-text-sm)', lineHeight: 'var(--leading-tight)'
                  }}>
                    {fields.map(p => (
                      <React.Fragment key={p.j}>
                        <dt style={{ color: 'var(--ink-3)' }}>{p.col.label}</dt>
                        <dd style={{
                          margin: 0, minWidth: 0, overflowWrap: 'anywhere',
                          color: p.col.muted ? 'var(--ink-2)' : 'var(--ink)', fontFamily: p.col.mono ? 'var(--mono)' : 'inherit'
                        }}>{p.node}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                ) : null}
              </div>
              {trail.length ? <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '4px', margin: '-6px -6px 0 0' }}>{trail.map(p => <React.Fragment key={p.j}>{p.node}</React.Fragment>)}</div> : null}
            </li>
          );
        })}
      </ul>
    </div>
  ) : null;

  return (
    <div>
      {cards ? list : table}
      {(footer || footerTotal) ? (
        <div style={{
          display: 'flex', gap: '12px', alignItems: 'baseline', padding: '10px 14px',
          fontSize: 'var(--text-sm)', color: 'var(--ink-3)', background: 'var(--zebra)',
          borderTop: 'var(--border-hair)'
        }}>
          <span>{footer}</span>
          <span style={{ marginLeft: 'auto', fontFamily: 'var(--mono)' }}>{footerTotal}</span>
        </div>
      ) : null}
    </div>
  );
}
