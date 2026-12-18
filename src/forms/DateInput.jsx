import React from 'react';
import { controlStyle } from './Field.jsx';

export function DateInput({ value, onChange, invalid, disabled, id, style }) {
  const [focus, setFocus] = React.useState(false);
  return (
    <span style={{ position: 'relative', display: 'block' }}>
      {/* tokens/base.css lays the browser's calendar button over this 32px and expects the icon right after the input */}
      <input id={id} type="date" value={value} disabled={disabled} data-ds-date=""
        onChange={e => onChange && onChange(e.target.value)}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{ ...controlStyle({ invalid, disabled, mono: true, focus }), paddingRight: 'var(--ds-date-pad-end, 32px)', ...style }} />
      <i className="ti ti-calendar" data-ds-date-icon="" aria-hidden="true" style={{
        position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
        fontSize: '16px', color: 'var(--ink-3)', pointerEvents: 'none'
      }} />
    </span>
  );
}

export function DateRange({ from, to, onFrom, onTo, style }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', ...style }}>
      <DateInput value={from} onChange={onFrom} />
      <span style={{ fontSize: 'var(--ui-text)', color: 'var(--ink-3)', flex: 'none' }}>a</span>
      <DateInput value={to} onChange={onTo} />
    </div>
  );
}
