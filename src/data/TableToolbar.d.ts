import * as React from 'react';

export interface TableToolbarSelectAll {
  /** How many rows that is: the ones that can be chosen, on every page. */
  count: number;
  /**
   * They are all chosen: the bar adds "de todas las páginas" to the count in place of the link. The count is
   * still `selection`, so pass `selection={count}` too.
   */
  selected?: boolean;
  onSelect: () => void;
}

export interface TableToolbarProps {
  /**
   * Left side: any controls — TextInput, Autocomplete, Select, DateRange, FilterBar, SegmentedControl.
   * Pass them as a fragment; each child becomes a grid cell that wraps on narrow screens.
   * On a phone (below `collapseFiltersBelow`) they fold behind a "Filtros" button and open one per row.
   * Wider (a tablet), they fold too when the actions beside them would leave them a single column: the button
   * goes left of the actions, in their row, and opens them full width below, as many per row as fit.
   */
  filters?: React.ReactNode;
  /**
   * Right side: page actions — Exportar (secondary), Nuevo registro (primary). Wraps below filters when narrow.
   * On a phone (below `NARROW_BREAKPOINT`) they go first, left-aligned, three to a row: each child is a cell,
   * and a Button or BrandButton fills it, its label on two lines if it is long.
   */
  actions?: React.ReactNode;
  /** Number of selected rows. When > 0, filters are replaced by "N seleccionados" and actions by selectionActions. */
  selection?: number;
  /** Bulk actions shown while selection > 0 — Exportar, Asignar, Eliminar (danger). */
  selectionActions?: React.ReactNode;
  /** Shows a ✕ before the count that clears the selection. */
  onClearSelection?: () => void;
  /**
   * Offers to choose every row of the list, not only the page's, as Gmail does: after the count, a link reads
   * "Seleccionar los 312 de todas las páginas". Pass it once the page's rows are all chosen and more can be;
   * leave it out otherwise. Choosing them is the page's to do (a filter sent to the server, not ids).
   */
  selectAll?: TableToolbarSelectAll;
  /**
   * Where the selection bar appears. 'inline' (default): replaces filters/actions in place.
   * 'floating': filters and actions stay; a bar with the count and selectionActions floats centered at the
   * bottom of the viewport (portal, follows theme/density), wherever the table is. Esc clears the selection.
   */
  selectionPlacement?: 'inline' | 'floating';
  /** Min width in px of each filter cell before wrapping. Default 180. */
  filtersMin?: number;
  /**
   * Window width (px) below which the filters fold behind a "Filtros" button that shows how many are set.
   * Default 768 (`NARROW_BREAKPOINT`). 0 never folds them, neither on a phone nor beside crowding actions.
   */
  collapseFiltersBelow?: number;
  /**
   * How many filters are set, for the "Filtros" button. By default the toolbar counts them itself, one per
   * cell of `filters` however many values it holds (a group of chips, a from-to pair wrapped in one element):
   * a cell counts when it has a text with something typed, a select off its placeholder (value ""), a ticked
   * checkbox (never a radio), or an element marked `data-filled`, as AutocompleteMulti with chips is.
   * A control of your own whose inputs don't show its value can set `data-filled` too.
   * Pass it when a filter's empty state is something else.
   */
  activeFilters?: number;
  style?: React.CSSProperties;
}
/**
 * The bar above a table: filters left, actions right. Place it above the Card that holds the DataTable
 * (or inside the Card header area). Layout only — it doesn't know what the filters are.
 */
export declare function TableToolbar(props: TableToolbarProps): React.JSX.Element;
