import * as ReactDOM from 'react-dom';

// With a bundler ReactDOM is the imported module. Claude Design strips imports and loads ReactDOM
// as a global, so the name may be undeclared there: check it with typeof, then try window.ReactDOM.
export const portal = (node, target) => {
  const RD = typeof ReactDOM !== 'undefined' && ReactDOM.createPortal ? ReactDOM : typeof window !== 'undefined' && window.ReactDOM;
  return RD && RD.createPortal && target ? RD.createPortal(node, target) : node;
};

/** The theme and density an element sits in, to set again on what it portals to <body>. */
export const scopeOf = el => {
  const th = el && el.closest('[data-theme]'), dn = el && el.closest('[data-density]');
  return { theme: th ? th.getAttribute('data-theme') : undefined, density: dn ? dn.getAttribute('data-density') : undefined };
};
