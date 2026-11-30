/**
 * While `active`, Escape calls `onEscape`, unless something that opened after it is still open: only the top
 * layer gets it. Modal, Dialog, Menu, the Autocomplete list, the SideNav drawer and TableToolbar's floating
 * selection use it, so one Escape closes the menu in a modal, not the modal too. A layer that should not close
 * now (a busy modal) still takes the Escape and does nothing with it.
 */
export declare function useEscape(active: unknown, onEscape: () => void): void;
