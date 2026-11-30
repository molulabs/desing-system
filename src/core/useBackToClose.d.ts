/**
 * While `open`, browser Back (Android's back button) calls `onClose` instead of leaving the page. It pushes a
 * history entry when it opens and takes it off when closed some other way. Modal and the SideNav drawer use it.
 * With one open over another, Back closes the top one only; one that opens as another closes takes its entry.
 *
 * Returns `leave(then)`, for a pick inside that opens a page: while the entry is there it goes back over it,
 * runs `then` after and returns true, so the new page replaces the entry instead of sitting above it (Back would
 * show this page twice). With no entry to leave it returns false and runs nothing. Cancel the click when it
 * returns true and redo it in `then`.
 */
export declare function useBackToClose(open: boolean, onClose: () => void): (then: () => void) => boolean;
