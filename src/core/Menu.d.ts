import * as React from 'react';
import type { RenderLink } from '../navigation/NavItem';

export interface MenuItem {
  key?: string;
  label?: React.ReactNode;
  /** Tabler icon class, e.g. "ti-edit". */
  icon?: string;
  /** Link: drawn with `renderLink`. Without it the item is a button. */
  href?: string;
  /** Run when picked, after the menu closes. */
  onClick?: () => void;
  /** "danger" is the alert red: destructive, placed last after a divider (confirm it with Dialog). */
  tone?: 'default' | 'danger';
  disabled?: boolean;
  /** A hairline above the item; with no `label`, only the hairline. */
  divider?: boolean;
}

export interface MenuProps {
  items: MenuItem[];
  /** Accessible name, e.g. "Opciones de usuario". */
  label?: string;
  /** Called to close it: render it only while open. */
  onClose: () => void;
  /** Called with the item picked, after its `onClick`. */
  onPick?: (item: MenuItem) => void;
  /**
   * The button that opened it (with `aria-haspopup="menu"`), or an element holding it. A press there does not
   * count as outside, so the button can toggle it, and Escape, Tab and a pick give that button focus back.
   */
  anchor?: React.RefObject<HTMLElement | null>;
  renderLink?: RenderLink;
  /** Its position: `position: 'fixed'` portaled to <body> (RowActions), or `absolute` beside the button (SideNav). */
  style?: React.CSSProperties;
  /** e.g. `data-theme` / `data-density` when it is portaled out of the page's scope. */
  [data: `data-${string}`]: string | undefined;
}

/**
 * The list a menu button opens, for RowActions, the SideNav's user menu and any other ⋮ or ⋯.
 * The caller owns the button, the open state and the position; the menu focuses its first item, moves with
 * ↑ ↓ Home End and closes on a pick, a press outside, Escape and Tab.
 */
export declare function Menu(props: MenuProps): React.JSX.Element;
