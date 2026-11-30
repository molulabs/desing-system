import * as React from 'react';

export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'style'> {
  /** The count, or a short text. Ignored with `dot`. */
  value?: React.ReactNode;
  /** alert (default): red, something waiting — a queue, unread notices. chrome: green, a plain count, e.g. the filters set. */
  tone?: 'alert' | 'chrome';
  /** sm: 16px, over an icon (TabBar, AppBarAction). md (default): 18px, beside a label (NavItem, a Button). */
  size?: 'sm' | 'md';
  /** An 8px dot with no number, e.g. on a collapsed NavItem's icon. Hidden from screen readers. */
  dot?: boolean;
  /** Position it here when it sits over an icon: `{ position: 'absolute', top, right }`. */
  style?: React.CSSProperties;
}
/**
 * The small count pill. It is inline: over an icon, the parent is `position: relative` and the badge gets
 * `position: absolute` through `style`. Beside a count that is already in the accessible name (an
 * aria-label), pass `aria-hidden`.
 */
export declare function Badge(props: BadgeProps): React.JSX.Element;
