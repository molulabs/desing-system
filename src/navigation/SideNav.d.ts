import * as React from 'react';
import type { RenderLink } from './NavItem';

export interface NavEntry {
  key: string;
  label: string;
  /** Tabler icon class, drawn collapsed and expanded. */
  icon: string;
  /** Where it goes, drawn with `renderLink`. Without it the entry only calls `onNavigate`. */
  href?: string;
  /** Small red count, e.g. comprobantes in the queue; a dot on the icon while collapsed. */
  badge?: string | number;
}

export interface NavSection {
  /** Muted section head — "Comercial", "Stock", "Catálogo", "Padrón". Omit for the top item. Collapsed, a rule. */
  label?: string;
  /** Draw a hairline above this section instead of a label. */
  rule?: boolean;
  items: NavEntry[];
}

export interface UserAction {
  key: string;
  label: string;
  /** Link: drawn with `renderLink`, as the sections are. */
  href?: string;
  /** Run when picked, with or without `href` (logout, a modal). The menu closes by itself. */
  onClick?: () => void;
  /** Text colour. "danger" is the alert red, e.g. "Cerrar sesión". Default "default". */
  tone?: 'default' | 'danger';
  /** Tabler icon class. */
  icon?: string;
  /** Hairline above this item. */
  divider?: boolean;
}

/**
 * The app's navigation, in three parts: brand, sections, and the user with their menu.
 *
 * - From `railBreakpoint` up it is the green column on the left, full height.
 *   With `collapsible` it shrinks to its icons (`--nav-width-collapsed`) unless pinned, and
 *   opens to `--nav-width` while the pointer is over it.
 * - From `drawerBreakpoint` to `railBreakpoint` (a tablet) it is only its icons, pinned or not, so the
 *   page keeps its width. Its ☰ opens the whole column over the page, and its user button opens it with
 *   the menu showing.
 * - Below `drawerBreakpoint`, it is a top bar whose button opens the same content as a drawer over the page.
 *   The drawer, and the column over a tablet's page, close on any pick, on the scrim, on Escape, on browser
 *   Back (Android's back button: it does not leave the page). A `current` that changes while it is open,
 *   as when the sections arrive with the signed-in user, leaves it open.
 *
 * It renders as a row child from the breakpoint up and as a column child below it, so the parent
 * must lay it out in a row on wide screens and in a column on narrow ones (with 768, Panda's
 * `md`): `flexDirection={{ base: 'column', md: 'row' }}`. Give that parent
 * `data-density="adaptive"` too, so the page switches from compact to touch at the same width.
 */
export interface SideNavProps {
  brand?: string;
  sub?: string;
  /** The brand mark's letters, e.g. "CP". */
  initials?: string;
  sections: NavSection[];
  /** key of the active entry. */
  current?: string;
  /** Called with the entry's key when one is picked (links still navigate through `href`). */
  onNavigate?: (key: string) => void;
  /** How entries and user actions with `href` are drawn. Default a plain `<a>`; with react-router pass its `Link`. */
  renderLink?: RenderLink;
  /** `initials` draws an avatar and `role` a second line; the name alone is enough. */
  user?: { name: string; role?: string; initials?: string };
  /** Items of the (···) menu in the user footer, in order. Defaults: Configurar mi usuario, Cambiar contraseña, Cerrar sesión. Pass [] to hide the button. */
  userActions?: UserAction[];
  /** Called with the action key when any user-menu item is picked. */
  onUserAction?: (key: string) => void;
  /** Offers the button that pins it open or collapses it to icons. Default false: always open. */
  collapsible?: boolean;
  /** Pinned open, controlled: pass it with `onPinnedChange` to keep it (e.g. in localStorage). */
  pinned?: boolean;
  /** Pinned open at first, when `pinned` is not passed. Default true. */
  defaultPinned?: boolean;
  onPinnedChange?: (pinned: boolean) => void;
  /** Width in px below which it is a top bar and a drawer. Default 768 (`SIDENAV_DRAWER_BREAKPOINT`); 0 never. */
  drawerBreakpoint?: number;
  /** Width in px below which, down to `drawerBreakpoint`, it is only its icons. Default 1024 (`SIDENAV_RAIL_BREAKPOINT`); 0 never. */
  railBreakpoint?: number;
  /** Onto the column, or onto the top bar below the breakpoint. */
  style?: React.CSSProperties;
}

/** Default items of the user menu: Configurar mi usuario, Cambiar contraseña, Cerrar sesión. */
export declare const DEFAULT_USER_ACTIONS: UserAction[];

/** The default `drawerBreakpoint`: 768. */
export declare const SIDENAV_DRAWER_BREAKPOINT: number;

/** The default `railBreakpoint`: 1024, Panda's `lg`. */
export declare const SIDENAV_RAIL_BREAKPOINT: number;

export declare function SideNav(props: SideNavProps): React.JSX.Element;
