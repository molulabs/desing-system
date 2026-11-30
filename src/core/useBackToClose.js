import React from 'react';

const KEY = '__dsModal';
// A reload while one was open leaves its entry on top: drop the mark, so Back doesn't treat it as one
if (typeof window !== 'undefined' && window.history && window.history.state && window.history.state[KEY]) {
  try { window.history.replaceState(null, ''); } catch (e) {}
}

const mark = () => window.history.state && window.history.state[KEY];
// Unique across reloads too: entries from before one are still further back in the history
let lastId = Date.now();
// The open ones; an entry on top that none of them holds is released
const owners = new Set();
const free = () => {
  const m = mark();
  return Boolean(m) && ![...owners].some(o => o.id === m);
};
// Entries whose owners just closed. They go a tick later, unless one that opens first takes the top one
// over: a remount (React's StrictMode does it in development), or the next modal when one replaces another
let released = 0;
let timer = null;
const flush = () => {
  const n = released;
  released = 0;
  timer = null;
  // Not when a page was opened from it, nor under one still open: going back would undo or close that
  if (n && free()) { try { window.history.go(-n); } catch (e) {} }
};
const release = () => {
  released += 1;
  if (!timer) timer = setTimeout(flush, 0);
};
const reclaim = () => {
  if (!released || !free()) return null;
  released -= 1;
  return mark();
};

// Off its entry: what a pick left to run after Back runs now
const settle = s => {
  s.id = null;
  clearTimeout(s.fallback);
  const then = s.then;
  s.then = null;
  if (then) then();
};

/** See useBackToClose.d.ts. */
export function useBackToClose(open, onClose) {
  const close = React.useRef(onClose);
  close.current = onClose;
  const entry = React.useRef({ id: null, then: null, fallback: null });

  React.useEffect(() => {
    if (!open) return undefined;
    const s = entry.current;
    s.id = reclaim();
    if (!s.id) {
      try { window.history.pushState({ [KEY]: ++lastId }, ''); s.id = lastId; } catch (e) { return undefined; }
    }
    owners.add(s);
    const onPop = () => {
      // Back from one above it lands on its entry: it stays open
      if (mark() === s.id) return;
      settle(s);
      if (close.current) close.current();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      owners.delete(s);
      s.then = null;
      clearTimeout(s.fallback);
      if (s.id) { s.id = null; release(); }
    };
  }, [open]);

  return React.useCallback(then => {
    const s = entry.current;
    if (!s.id || mark() !== s.id) return false;
    s.then = then;
    window.history.back();
    // Should the browser not answer with popstate, the pick still happens
    s.fallback = setTimeout(() => settle(s), 400);
    return true;
  }, []);
}
