import React from 'react';
import { useEscape } from './useEscape.js';
import { renderAnchor } from '../navigation/NavItem.jsx';

const ITEMS = '[role="menuitem"]:not([disabled])';

// The button that opened it: the anchor, or the menu button inside it
const triggerOf = el => (el ? (el.matches('[aria-haspopup="menu"]') ? el : el.querySelector('[aria-haspopup="menu"]')) : null);

function Item({ item, onPick, renderLink }) {
  const [hover, setHover] = React.useState(false);
  const danger = item.tone === 'danger';
  const props = {
    role: 'menuitem',
    // Reached with the arrows, not with Tab
    tabIndex: -1,
    onClick: () => onPick(item),
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      display: 'flex', alignItems: 'center', gap: '10px', width: '100%', minHeight: 'var(--tap-min)', boxSizing: 'border-box',
      padding: '8px 10px', border: 0, borderRadius: 'var(--r-sm)', textAlign: 'left', textDecoration: 'none',
      fontFamily: 'inherit', fontSize: 'var(--ui-text-sm)', whiteSpace: 'nowrap',
      background: hover && !item.disabled ? 'var(--page)' : 'transparent', color: danger ? 'var(--alert)' : 'var(--ink)',
      opacity: item.disabled ? 0.45 : 1, cursor: item.disabled ? 'default' : 'pointer'
    }
  };
  const children = (
    <>
      {item.icon ? <i className={'ti ' + item.icon} aria-hidden="true" style={{ fontSize: '16px', color: danger ? 'var(--alert)' : 'var(--ink-2)' }} /> : null}
      {item.label}
    </>
  );
  if (item.href === undefined || item.disabled) {
    return <button type="button" disabled={item.disabled} {...props}>{children}</button>;
  }
  return renderLink({ ...props, href: item.href, children });
}

/**
 * The list a menu button opens. It focuses its first item, moves with the arrows, Home and End, and closes on
 * a pick, a press outside it and its anchor, Escape and Tab, the last three handing focus back to the button.
 */
export function Menu({ items = [], label, onClose, onPick, anchor, renderLink = renderAnchor, style, ...rest }) {
  const menu = React.useRef(null);
  const last = React.useRef({});
  last.current = { onClose, anchor };
  const close = () => {
    const trigger = triggerOf(last.current.anchor && last.current.anchor.current);
    if (trigger) trigger.focus();
    last.current.onClose();
  };
  useEscape(true, close);

  React.useEffect(() => {
    const first = menu.current && menu.current.querySelector(ITEMS);
    if (first) first.focus({ preventScroll: true });
    const down = e => {
      const holder = last.current.anchor && last.current.anchor.current;
      if (menu.current && !menu.current.contains(e.target) && !(holder && holder.contains(e.target))) last.current.onClose();
    };
    document.addEventListener('mousedown', down);
    return () => document.removeEventListener('mousedown', down);
  }, []);

  const pick = item => {
    // The button gets focus first, so a Dialog the item opens gives it back there when it closes
    close();
    if (item.onClick) item.onClick();
    if (onPick) onPick(item);
  };
  const onKeyDown = e => {
    const list = [...menu.current.querySelectorAll(ITEMS)];
    const at = list.indexOf(document.activeElement);
    const go = i => {
      e.preventDefault();
      if (list.length) list[(i + list.length) % list.length].focus();
    };
    if (e.key === 'ArrowDown') go(at + 1);
    else if (e.key === 'ArrowUp') go(at < 0 ? -1 : at - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(-1);
    else if (e.key === 'Tab') { e.preventDefault(); close(); }
  };

  return (
    <div ref={menu} role="menu" aria-label={label} onKeyDown={onKeyDown} {...rest} style={{
      display: 'flex', flexDirection: 'column', minWidth: 180, padding: 4, boxSizing: 'border-box',
      background: 'var(--card)', color: 'var(--ink)', border: 'var(--border-hair)', borderRadius: 'var(--r)',
      boxShadow: 'var(--shadow-menu)', fontFamily: 'var(--sans)', ...style
    }}>
      {items.map((item, i) => (
        <React.Fragment key={item.key != null ? item.key : i}>
          {item.divider ? <div role="separator" style={{ flex: 'none', height: 1, margin: '4px 0', background: 'var(--line-soft)' }} /> : null}
          {item.divider && item.label == null ? null : <Item item={item} onPick={pick} renderLink={renderLink} />}
        </React.Fragment>
      ))}
    </div>
  );
}
