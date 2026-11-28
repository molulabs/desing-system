import React from 'react';

/** The link SideNav and NavItem draw when the app passes none: a plain anchor. */
export const renderAnchor = props => <a {...props} />;

export function NavItem({ icon, label, badge, active, href, onClick, collapsed, renderLink = renderAnchor, style }) {
  const [hover, setHover] = React.useState(false);
  const lit = active || hover;
  const name = typeof label === 'string' ? label : undefined;
  const props = {
    'aria-current': active ? 'page' : undefined,
    // Only the icon is drawn: the name goes to the tooltip and to screen readers
    'aria-label': collapsed ? name : undefined,
    title: collapsed ? name : undefined,
    onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      position: 'relative', display: 'flex', alignItems: 'center', gap: '10px', flex: 'none',
      minHeight: 'var(--tap-min)', padding: 'var(--pad-nav-item)', borderRadius: 'var(--r)',
      fontFamily: 'inherit', fontSize: 'var(--ui-text)', fontWeight: active ? 'var(--weight-medium)' : 'inherit',
      lineHeight: 'var(--leading-tight)', textAlign: 'left', textDecoration: 'none', whiteSpace: 'nowrap',
      background: lit ? 'var(--chrome-2)' : 'transparent', color: lit ? '#fff' : 'var(--chrome-ink)',
      transition: 'background var(--dur-fast), color var(--dur-fast)',
      ...style
    }
  };
  const children = (
    <>
      {active ? (
        <span aria-hidden="true" style={{
          position: 'absolute', left: 0, top: 4, bottom: 4, width: 2, borderRadius: 2, background: 'var(--leather-2)'
        }} />
      ) : null}
      <span style={{ position: 'relative', flex: 'none', display: 'flex' }}>
        {/* 18px next to compact text, larger with the drawer's touch text */}
        <i className={'ti ' + icon} aria-hidden="true" style={{ fontSize: 'calc(var(--ui-text) + 4.5px)' }} />
        {collapsed && badge ? (
          <span aria-hidden="true" style={{
            position: 'absolute', top: -2, right: -3, width: 8, height: 8, borderRadius: '50%',
            background: 'var(--alert)', boxShadow: '0 0 0 2px var(--chrome)'
          }} />
        ) : null}
      </span>
      {collapsed ? null : <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>}
      {!collapsed && badge ? (
        <span style={{
          flex: 'none', background: 'var(--alert)', color: '#fff', fontSize: 'var(--text-xs)',
          padding: '0 7px', borderRadius: '9px', lineHeight: '18px'
        }}>{badge}</span>
      ) : null}
    </>
  );

  if (href === undefined) {
    return (
      <button type="button" {...props} style={{ ...props.style, width: '100%', border: 0, cursor: 'pointer' }}>
        {children}
      </button>
    );
  }

  return renderLink({ ...props, href, children });
}
