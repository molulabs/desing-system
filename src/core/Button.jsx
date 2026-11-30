import React from 'react';

// minHeight: the density's tap target, which only touch (44px) makes taller than the padding does
const base = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '9px', minHeight: 'var(--tap-min)',
  fontFamily: 'var(--sans)', fontWeight: 'var(--weight-medium)', borderRadius: 'var(--r)',
  textDecoration: 'none', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'background var(--dur-fast), border-color var(--dur-fast)'
};

// Set by TableToolbar on a phone: each button fills a cell of its three-column grid, and a long label
// takes two lines without growing past the 44px tap target. BrandButton takes FILL too, with its own padding
export const ButtonFill = React.createContext(false);
export const FILL = { width: '100%', minWidth: 0, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.15 };
const filled = { ...FILL, padding: '4px 8px', gap: '6px' };

const sizes = {
  md: { padding: 'var(--pad-button)', fontSize: 'var(--text-md)' },
  sm: { padding: 'var(--pad-button-sm)', fontSize: 'var(--text-base)' },
  lg: { padding: 'var(--pad-control)', fontSize: 'var(--ui-text-lg)' }
};

// Border as longhands: hover only swaps borderColor, and React warns when a longhand is removed while
// the shorthand stays set
const edge = color => ({ borderWidth: '1px', borderStyle: 'solid', borderColor: color });

const tones = {
  primary:   { background: 'var(--chrome)', ...edge('var(--chrome)'), color: '#fff' },
  secondary: { background: 'var(--card)', ...edge('var(--line)'), color: 'var(--ink)', fontWeight: 'var(--weight-regular)' },
  ghost:     { background: 'transparent', ...edge('transparent'), color: 'var(--ink-2)', fontWeight: 'var(--weight-regular)' },
  danger:    { background: 'var(--alert)', ...edge('var(--alert)'), color: '#fff' }
};

const hovers = {
  primary: { background: 'var(--chrome-2)', borderColor: 'var(--chrome-2)' },
  secondary: { borderColor: 'var(--ink-3)' },
  ghost: { background: 'var(--page)', color: 'var(--ink)' },
  danger: { background: '#8C2219', borderColor: '#8C2219' }
};

export function Button({ tone = 'primary', size = 'md', icon, disabled, href, onClick, style, children, ...rest }) {
  const [hover, setHover] = React.useState(false);
  const fill = React.useContext(ButtonFill);
  const Tag = href ? 'a' : 'button';
  const css = {
    ...base, ...sizes[size] || sizes.md, ...tones[tone] || tones.primary, ...(fill ? filled : {}),
    ...(hover && !disabled ? hovers[tone] || {} : {}),
    ...(disabled ? { opacity: .45, cursor: 'not-allowed' } : {}),
    ...style
  };
  return (
    <Tag href={href} onClick={disabled ? undefined : onClick} disabled={!href ? disabled : undefined}
      style={css} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} {...rest}>
      {icon ? <i className={'ti ' + icon} style={{ fontSize: size === 'sm' ? '17px' : size === 'lg' ? '20px' : '18px' }} /> : null}
      {children}
    </Tag>
  );
}
