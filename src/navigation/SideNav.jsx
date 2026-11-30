import React from 'react';
import { IconButton } from '../core/IconButton.jsx';
import { Menu } from '../core/Menu.jsx';
import { NARROW_BREAKPOINT, useNarrow } from '../core/useNarrow.js';
import { useBackToClose } from '../core/useBackToClose.js';
import { useEscape } from '../core/useEscape.js';
import { useScrim } from '../core/scrim.js';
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

// The green column, also what the sheet over a tablet's page draws, and the row with the brand
const column = {
  display: 'flex', flexDirection: 'column', gap: 'var(--space-9)', padding: 'var(--space-9) var(--space-6)',
  background: 'var(--chrome)', color: 'var(--chrome-ink)'
};
const headRow = { display: 'flex', alignItems: 'center', gap: 'var(--space-4)', minHeight: 32, flex: 'none' };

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

function UserFooter({ user, actions, expanded, buttonSize, menuOpen, setMenuOpen, onToggle, onPick, renderLink }) {
  const hasMenu = Boolean(actions && actions.length);
  // The menu's anchor: a press anywhere on the footer is not outside it, and ⋯ gets focus back
  const footerRef = React.useRef(null);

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
        <Menu items={actions} label="Opciones de usuario" anchor={footerRef} onClose={() => setMenuOpen(false)} onPick={onPick}
          renderLink={renderLink} style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, minWidth: 0, marginBottom: '8px', zIndex: 10 }} />
      ) : null}
    </div>
  );
}

// What closes the drawer and may open a page: a section, an item of the user menu
const PICKS = 'nav a[href], nav button, [role="menuitem"]';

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
  const shut = () => setDrawerOpen(false);
  // Browser Back, Android's back button, closes the drawer instead of leaving the page
  const leave = useBackToClose(drawerOpen, shut);
  // A pick in it waits until Back has taken the drawer's entry off, and then runs as clicked, so the page it
  // opens replaces that entry. Not a click with a modifier: that opens a tab and leaves this page where it is
  const deferPick = e => {
    const el = e.target.closest(PICKS);
    if (!el || el.disabled || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!leave(() => el.click())) return;
    e.preventDefault();
    e.stopPropagation();
  };

  // Escape closes the drawer, once the user menu in it (a layer above) is shut
  useEscape(drawerOpen, shut);
  const scrim = useScrim(shut);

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
  // The menu has closed itself and run the action's onClick
  const pickAction = action => {
    setDrawerOpen(false);
    if (onUserAction) onUserAction(action.key);
  };
  const togglePinned = () => {
    const next = !isPinned;
    if (pinned === undefined) setOwnPinned(next);
    if (onPinnedChange) onPinnedChange(next);
    setHovering(false);
  };

  // A footer with onToggle (the rail's) only opens the drawer: the menu shows in the drawer's
  const footer = (isExpanded, buttonSize, onToggle) => (
    <UserFooter user={user} actions={userActions} expanded={isExpanded} buttonSize={buttonSize}
      menuOpen={!onToggle && menuOpen} setMenuOpen={setMenuOpen} onToggle={onToggle} onPick={pickAction} renderLink={renderLink} />
  );

  // The whole nav over a tablet's page, as the column draws it, or a phone's drawer, touch-sized
  const sheet = rail ? { close: 'ti-arrow-left', button: 28 } : {
    density: 'touch', close: 'ti-x', button: 40, style: {
      width: 'min(300px, 85vw)', gap: 'var(--space-7)',
      padding: 'var(--space-7) var(--space-6) calc(var(--space-7) + env(safe-area-inset-bottom, 0px))'
    }
  };
  const drawer = drawerOpen ? (
    <div {...scrim} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'var(--scrim)' }}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label="Menú" data-density={sheet.density} data-ds-drawer=""
        onClick={e => e.stopPropagation()} onClickCapture={deferPick} onKeyDown={e => trapTab(panelRef.current, e)}
        style={{
          position: 'absolute', top: 0, bottom: 0, left: 0, width: 'var(--nav-width)', ...column,
          boxShadow: 'var(--shadow-dialog)', animation: 'nav-drawer-in .18s var(--ease)', ...sheet.style
        }}>
        <div style={headRow}>
          <Brand initials={initials} brand={brand} sub={sub} showName />
          <IconButton icon={sheet.close} label="Cerrar menú" on="chrome" size={sheet.button} onClick={shut}
            style={{ color: 'var(--chrome-mut)' }} />
        </div>
        <Sections sections={sections} current={current} collapsed={false} renderLink={renderLink} onPick={pickSection} />
        {footer(true, sheet.button)}
      </div>
    </div>
  ) : null;

  if (!narrow) {
    return (
      <>
        <aside
          onMouseEnter={!isPinned && !rail ? () => setHovering(true) : undefined}
          onMouseLeave={() => setHovering(false)}
          style={{
            ...column, width: expanded ? 'var(--nav-width)' : 'var(--nav-width-collapsed)', flex: 'none',
            position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', transition: 'width .15s ease', ...style
          }}>
          <div style={headRow}>
            {rail ? (
              <NavItem icon="ti-menu-2" label="Abrir menú" collapsed aria-haspopup="dialog" aria-expanded={drawerOpen} onClick={openDrawer} />
            ) : <Brand initials={initials} brand={brand} sub={sub} showName={expanded} />}
            {collapsible && expanded ? (
              <IconButton icon={isPinned ? 'ti-arrow-left' : 'ti-layout-sidebar'} label={isPinned ? 'Colapsar menú' : 'Fijar menú'}
                on="chrome" size={28} onClick={togglePinned} style={{ color: 'var(--chrome-mut)' }} />
            ) : null}
          </div>
          <Sections sections={sections} current={current} collapsed={!expanded} renderLink={renderLink} onPick={pickSection} />
          {/* On the rail, ⋯ opens the sheet with the menu showing */}
          {footer(expanded, 28, rail ? e => openDrawer(e, true) : undefined)}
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
        <IconButton icon="ti-menu-2" label="Abrir menú" on="chrome" size={44} aria-haspopup="dialog" aria-expanded={drawerOpen}
          onClick={openDrawer} style={{ color: '#fff', fontSize: '22px' }} />
        <Brand initials={initials} brand={brand} showName />
      </header>
      {drawer}
    </>
  );
}
