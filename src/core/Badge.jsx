import React from 'react';

const tones = { alert: 'var(--alert)', chrome: 'var(--chrome)' };
const sizes = {
  sm: { height: 16, padding: '0 4px', fontSize: '10.5px' },
  md: { height: 18, padding: '0 6px', fontSize: 'var(--text-xs)' }
};

/** A count on something: comprobantes in a queue, unread notices, the filters set. A dot without one. */
export function Badge({ value, tone = 'alert', size = 'md', dot = false, style, ...rest }) {
  const background = tones[tone] || tones.alert;
  if (dot) {
    return <span aria-hidden="true" {...rest} style={{ display: 'inline-block', flex: 'none', width: 8, height: 8, borderRadius: '50%', background, ...style }} />;
  }
  const s = sizes[size] || sizes.md;
  return (
    <span {...rest} style={{
      display: 'inline-grid', placeItems: 'center', flex: 'none', boxSizing: 'border-box',
      minWidth: s.height, height: s.height, padding: s.padding, borderRadius: 'var(--r-pill)',
      background, color: '#fff', fontSize: s.fontSize, fontWeight: 'var(--weight-semibold)',
      lineHeight: 1, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', ...style
    }}>{value}</span>
  );
}
