import React from 'react';
import { IconButton } from '../core/IconButton.jsx';
import { NARROW_BREAKPOINT, useNarrow } from '../core/useNarrow.js';
import { NavItem, renderAnchor } from './NavItem.jsx';

export const DEFAULT_USER_ACTIONS = [
  { key: 'perfil', label: 'Configurar mi usuario', icon: 'ti-user-cog' },
  { key: 'password', label: 'Cambiar contraseña', icon: 'ti-key' },
  { key: 'logout', label: 'Cerrar sesión', icon: 'ti-logout', divider: true }
];

/** Below this width (px) the nav is a top bar and a drawer: the apps' narrow breakpoint. */
export const SIDENAV_DRAWER_BREAKPOINT = NARROW_BREAKPOINT;

/** From the drawer breakpoint up to this width (px), a tablet: the nav is its icons and opens over the page. */
export const SIDENAV_RAIL_BREAKPOINT = 1024;

const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

function Brand({ initials, brand, sub, showName }) {
  return (
    <>
      <div aria-hidden={showName ? 'true' : undefined} title={showName ? undefined : brand} style={{
        width: 28, height: 28, flex: 'none', borderRadius: 'var(--r-sm)', background: 'var(--leather)', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '12.5px', fontWeight: 'var(--weight-semibold)', letterSpacing: '0.02em'
      }}>{initials}</div>
      {showName ? (
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            color: '#fff', fontSize: 'var(--ui-text-lg)', fontWeight: 'var(--weight-semibold)',
            letterSpacing: '-0.015em', lineHeight: 'var(--leading-tight)', ...ellipsis
          }}>{brand}</div>
          {sub ? <div style={{ fontSize: 'var(--text-xs)', color: 'var(--chrome-mut)', ...ellipsis }}>{sub}</div> : null}
        </div>
      ) : null}
    </>
  );
}

function Sections({ sections, current, collapsed, renderLink, onPick }) {
  return (
    <nav aria-label="Principal" style={{
      flex: '1 1 auto', minHeight: 0, overflowY: 'auto', overflowX: 'hidden',
      display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', margin: '0 -4px', padding: '0 4px'
    }}>
      {sections.map((s, i) => (
        <React.Fragment key={i}>
          {s.label && !collapsed ? (
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--chrome-mut)', padding: '14px 10px 5px', ...ellipsis }}>{s.label}</div>
          ) : null}
          {/* Collapsed, a section head is drawn as a rule: the groups still read apart */}
          {s.rule || (s.label && collapsed) ? (
            <div role="separator" style={{ flex: 'none', borderTop: '1px solid var(--chrome-line)', margin: '10px 10px' }} />
          ) : null}
          {s.items.map(it => (
            <NavItem key={it.key} icon={it.icon} label={it.label} badge={it.badge} href={it.href}
              active={it.key === current} collapsed={collapsed} renderLink={renderLink}
              onClick={() => onPick(it.key)} />
          ))}
        </React.Fragment>
      ))}
    </nav>
  );
}

function MenuItem({ action, onPick, renderLink }) {
  const [hover, setHover] = React.useState(false);
  const danger = action.tone === 'danger';
  const props = {
    role: 'menuitem',
    onClick: () => onPick(action),
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      display: 'flex', alignItems: 'center', gap: '10px', width: '100%', minHeight: 'var(--tap-min)',
      padding: 'var(--pad-button-sm)', border: 0, cursor: 'pointer', textAlign: 'left', textDecoration: 'none',
      fontFamily: 'inherit', fontSize: 'var(--ui-text-sm)', whiteSpace: 'nowrap',
      background: hover ? 'var(--page)' : 'transparent', color: danger ? 'var(--alert)' : 'var(--ink)'
    }
  };
  const children = (
    <>
      {action.icon ? (
        <i className={'ti ' + action.icon} aria-hidden="true" style={{ fontSize: '16px', color: danger ? 'var(--alert)' : 'var(--ink-2)' }} />
      ) : null}
      {action.label}
    </>
  );

  if (action.href === undefined) {
    return <button type="button" {...props}>{children}</button>;
  }

  return renderLink({ ...props, href: action.href, children });
}

function UserFooter({ footerRef, user, actions, expanded, buttonSize, menuOpen, setMenuOpen, onToggle, onPick, renderLink }) {
  const hasMenu = Boolean(actions && actions.length);

  React.useEffect(() => {
    if (!menuOpen) return undefined;
    const down = e => { if (footerRef.current && !footerRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', down);
    return () => document.removeEventListener('mousedown', down);
  }, [menuOpen]);

  if (!user && !hasMenu) return null;

  return (
    <div ref={footerRef} style={{ position: 'relative', flex: 'none', borderTop: '1px solid var(--chrome-line)', paddingTop: 'var(--space-6)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', justifyContent: expanded ? 'flex-start' : 'center' }}>
        {expanded && user ? (
          <>
            {user.initials ? (
              <div aria-hidden="true" style={{
                width: 32, height: 32, flex: 'none', borderRadius: 'var(--r-round)', background: 'var(--chrome-2)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'var(--weight-medium)'
              }}>{user.initials}</div>
            ) : null}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 'var(--ui-text)', color: 'var(--chrome-ink)', ...ellipsis }}>{user.name}</div>
              {user.role ? <div style={{ fontSize: 'var(--text-xs)', color: 'var(--chrome-mut)', ...ellipsis }}>{user.role}</div> : null}
            </div>
          </>
        ) : null}
        {hasMenu ? (
          <IconButton icon="ti-dots" label="Opciones de usuario" on="chrome" size={buttonSize}
            aria-haspopup="menu" aria-expanded={menuOpen} onClick={onToggle || (() => setMenuOpen(open => !open))}
            style={menuOpen ? { color: '#fff', background: 'var(--chrome-2)' } : { color: 'var(--chrome-mut)' }} />
        ) : null}
      </div>
      {hasMenu && menuOpen ? (
        <div role="menu" aria-label="Opciones de usuario" style={{
          position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: '8px', zIndex: 10,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          background: 'var(--card)', color: 'var(--ink)', border: 'var(--border-hair)',
          borderRadius: 'var(--r)', boxShadow: 'var(--shadow-menu)'
        }}>
          {actions.map(a => (
            <React.Fragment key={a.key}>
              {a.divider ? <div role="separator" style={{ borderTop: 'var(--border-hair)' }} /> : null}
              <MenuItem action={a} onPick={onPick} renderLink={renderLink} />
            </React.Fragment>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The rail's ☰, laid out as a NavItem so its icon lines up with theirs. */
function RailOpener({ open, onClick }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button type="button" aria-label="Abrir menú" title="Abrir menú" aria-haspopup="dialog" aria-expanded={open} onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{
        display: 'flex', alignItems: 'center', width: '100%', minHeight: 'var(--tap-min)', padding: 'var(--pad-nav-item)',
        border: 0, borderRadius: 'var(--r)', cursor: 'pointer', fontFamily: 'inherit', fontSize: 'var(--ui-text)',
        background: hover ? 'var(--chrome-2)' : 'transparent', color: hover ? '#fff' : 'var(--chrome-ink)',
        transition: 'background var(--dur-fast), color var(--dur-fast)'
      }}>
      <i className="ti ti-menu-2" aria-hidden="true" style={{ fontSize: 'calc(var(--ui-text) + 4.5px)' }} />
    </button>
  );
}

/** Keeps Tab inside the open drawer. */
function trapTab(panel, e) {
  if (e.key !== 'Tab' || !panel) return;
  const focusable = panel.querySelectorAll('a[href], button:not([disabled])');
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

export function SideNav({
  brand = 'Coop. de Productores', sub, initials = 'CP', sections, current, onNavigate, renderLink = renderAnchor,
  user, userActions = DEFAULT_USER_ACTIONS, onUserAction,
  collapsible = false, pinned, defaultPinned = true, onPinnedChange,
  drawerBreakpoint = SIDENAV_DRAWER_BREAKPOINT, railBreakpoint = SIDENAV_RAIL_BREAKPOINT, style
}) {
  const narrow = useNarrow(drawerBreakpoint);
  // A tablet: only the icons, pinned or not, so the page keeps its width. Its button opens the whole nav
  // over the page, as the drawer does on a phone
  const rail = useNarrow(railBreakpoint) && !narrow;
  const [ownPinned, setOwnPinned] = React.useState(defaultPinned);
  const [hovering, setHovering] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const footerRef = React.useRef(null);
  const panelFooterRef = React.useRef(null);
  const openerRef = React.useRef(null);
  const panelRef = React.useRef(null);

  const isPinned = !collapsible || (pinned === undefined ? ownPinned : pinned);
  const expanded = !rail && (isPinned || hovering);

  // The menu would be clipped by the collapsed nav, and belongs to one layout
  React.useEffect(() => { if (!expanded) setMenuOpen(false); }, [expanded]);
  React.useEffect(() => {
    setMenuOpen(false);
    setDrawerOpen(false);
    setHovering(false);
  }, [narrow, rail]);
  // A navigation the drawer did not make (the browser's back) closes it too
  React.useEffect(() => { setDrawerOpen(false); }, [current]);

  React.useEffect(() => {
    if (!menuOpen && !drawerOpen) return undefined;
    const onKey = e => {
      if (e.key !== 'Escape') return;
      if (menuOpen) {
        setMenuOpen(false);
        const footerNode = (drawerOpen ? panelFooterRef : footerRef).current;
        const button = footerNode && footerNode.querySelector('[aria-haspopup="menu"]');
        if (button) button.focus();
      } else {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen, drawerOpen]);

  React.useEffect(() => {
    if (!drawerOpen) return undefined;
    const opener = openerRef.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = panelRef.current && panelRef.current.querySelector('a[href], button');
    if (first) first.focus();
    return () => {
      setMenuOpen(false);
      document.body.style.overflow = overflow;
      if (opener && opener.isConnected) opener.focus();
    };
  }, [drawerOpen]);

  // Focus goes back to whichever button opened it: ☰, or the rail's user button
  const openDrawer = (e, withMenu) => {
    openerRef.current = e.currentTarget;
    setDrawerOpen(true);
    if (withMenu) setMenuOpen(true);
  };
  const pickSection = key => {
    setDrawerOpen(false);
    if (onNavigate) onNavigate(key);
  };
  const pickAction = action => {
    setMenuOpen(false);
    setDrawerOpen(false);
    if (action.onClick) action.onClick();
    if (onUserAction) onUserAction(action.key);
  };
  const togglePinned = () => {
    const next = !isPinned;
    if (pinned === undefined) setOwnPinned(next);
    if (onPinnedChange) onPinnedChange(next);
    setHovering(false);
  };

  const footer = (ref, isExpanded, buttonSize, onToggle) => (
    <UserFooter footerRef={ref} user={user} actions={userActions} expanded={isExpanded} buttonSize={buttonSize}
      menuOpen={onToggle ? false : menuOpen} setMenuOpen={setMenuOpen} onToggle={onToggle} onPick={pickAction} renderLink={renderLink} />
  );

  // The drawer of a phone, touch-sized, or the whole nav over a tablet's page, at the column's size
  const sheet = rail
    ? { width: 'var(--nav-width)', gap: 'var(--space-9)', padding: 'var(--space-9) var(--space-6)', close: 'ti-arrow-left', button: 28 }
    : { density: 'touch', width: 'min(300px, 85vw)', gap: 'var(--space-7)', close: 'ti-x', button: 40,
        padding: 'var(--space-7) var(--space-6) calc(var(--space-7) + env(safe-area-inset-bottom, 0px))' };
  const drawer = drawerOpen ? (
    <div onClick={() => setDrawerOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'var(--scrim)' }}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label="Menú" data-density={sheet.density} data-ds-drawer=""
        onClick={e => e.stopPropagation()} onKeyDown={e => trapTab(panelRef.current, e)}
        style={{
          position: 'absolute', top: 0, bottom: 0, left: 0, width: sheet.width,
          display: 'flex', flexDirection: 'column', gap: sheet.gap, padding: sheet.padding,
          background: 'var(--chrome)', color: 'var(--chrome-ink)', boxShadow: 'var(--shadow-dialog)',
          animation: 'nav-drawer-in .18s var(--ease)'
        }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', minHeight: 32, flex: 'none' }}>
          <Brand initials={initials} brand={brand} sub={sub} showName />
          <IconButton icon={sheet.close} label="Cerrar menú" on="chrome" size={sheet.button} onClick={() => setDrawerOpen(false)}
            style={{ color: 'var(--chrome-mut)' }} />
        </div>
        <Sections sections={sections} current={current} collapsed={false} renderLink={renderLink} onPick={pickSection} />
        {footer(panelFooterRef, true, sheet.button)}
      </div>
    </div>
  ) : null;

  if (!narrow) {
    return (
      <>
        <aside
          onMouseEnter={collapsible && !isPinned && !rail ? () => setHovering(true) : undefined}
          // Not on the rail: its menu opens in the sheet, outside the column, and this would close it
          onMouseLeave={rail ? undefined : () => { setHovering(false); setMenuOpen(false); }}
          style={{
            width: expanded ? 'var(--nav-width)' : 'var(--nav-width-collapsed)', flex: 'none',
            position: 'sticky', top: 0, height: '100vh', overflow: 'hidden',
            display: 'flex', flexDirection: 'column', gap: 'var(--space-9)', padding: 'var(--space-9) var(--space-6)',
            background: 'var(--chrome)', color: 'var(--chrome-ink)', transition: 'width .15s ease', ...style
          }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', minHeight: 32, flex: 'none' }}>
            {rail ? <RailOpener open={drawerOpen} onClick={openDrawer} /> : <Brand initials={initials} brand={brand} sub={sub} showName={expanded} />}
            {collapsible && expanded ? (
              <IconButton icon={isPinned ? 'ti-arrow-left' : 'ti-layout-sidebar'} label={isPinned ? 'Colapsar menú' : 'Fijar menú'}
                on="chrome" size={28} onClick={togglePinned} style={{ color: 'var(--chrome-mut)' }} />
            ) : null}
          </div>
          <Sections sections={sections} current={current} collapsed={!expanded} renderLink={renderLink} onPick={pickSection} />
          {footer(footerRef, expanded, 28, rail ? e => openDrawer(e, true) : undefined)}
        </aside>
        {rail ? drawer : null}
      </>
    );
  }

  return (
    <>
      <header data-density="touch" style={{
        display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flex: 'none',
        minHeight: 'calc(var(--tap-min) + 12px)', padding: '6px 16px 6px 6px',
        background: 'var(--chrome)', color: 'var(--chrome-ink)', borderBottom: '1px solid var(--chrome-line)',
        position: 'sticky', top: 0, zIndex: 20, ...style
      }}>
        <button type="button" aria-label="Abrir menú" aria-haspopup="dialog" aria-expanded={drawerOpen}
          onClick={openDrawer} style={{
            flex: 'none', width: 'var(--tap-min)', height: 'var(--tap-min)', display: 'grid', placeItems: 'center',
            border: 0, borderRadius: 'var(--r-sm)', background: 'transparent', color: '#fff'
          }}>
          <i className="ti ti-menu-2" aria-hidden="true" style={{ fontSize: '22px' }} />
        </button>
        <Brand initials={initials} brand={brand} showName />
      </header>
      {drawer}
    </>
  );
}
