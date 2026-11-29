/**
 * The width (px) below which the web apps are on a phone: 768, Panda's `md`. Below it the SideNav is a top
 * bar and a drawer, a DataTable shows its rows as cards and `data-density="adaptive"` is touch.
 */
export declare const NARROW_BREAKPOINT: number;

/**
 * Whether the window is narrower than `breakpoint` (default `NARROW_BREAKPOINT`), following resizes.
 * False without `matchMedia` (jsdom) and with 0.
 */
export declare function useNarrow(breakpoint?: number): boolean;
