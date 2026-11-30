import * as React from 'react';

/**
 * What SideNav and NavItem hand to `renderLink`: spread it on the router's link, with `href` as
 * its destination. `onClick` must run and the click must not be prevented, so the drawer closes
 * and the router still navigates.
 */
export interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  style: React.CSSProperties;
  onClick?: (event: React.MouseEvent) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  title?: string;
  role?: string;
  'aria-current'?: 'page';
  'aria-label'?: string;
}

/**
 * Draws a link. The default is a plain `<a>`. With react-router:
 * `renderLink={({ href, ...rest }) => <Link to={href} {...rest} />}`.
 */
export type RenderLink = (props: NavLinkProps) => React.ReactNode;

/** The default `renderLink`: a plain `<a>`. */
export declare const renderAnchor: RenderLink;

/**
 * One row of the SideNav: its icon, and its label unless collapsed. The active row is filled with
 * --chrome-2 and carries a leather bar on its left edge.
 */
export interface NavItemProps {
  /** Tabler icon class, e.g. "ti-users". */
  icon: string;
  label: React.ReactNode;
  /** Small red count; only a dot on the icon while collapsed. */
  badge?: string | number;
  active?: boolean;
  /** Destination. Without it the row is a button that only calls `onClick`. */
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Only the icon; a string label becomes its tooltip and accessible name. */
  collapsed?: boolean;
  renderLink?: RenderLink;
  style?: React.CSSProperties;
  /** Other aria attributes, e.g. `aria-expanded` when the row opens something, go onto the row. */
  [aria: `aria-${string}`]: string | boolean | undefined;
}

export declare function NavItem(props: NavItemProps): React.ReactNode;
