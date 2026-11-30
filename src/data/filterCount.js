const NOT_A_FILTER = ['radio', 'hidden', 'button', 'submit', 'reset', 'file', 'range', 'color', 'image'];

/** Whether a native control holds a filter: something typed, a select off its placeholder (""), a tick. */
const isSet = el => {
  if (el.disabled) return false;
  if (el.tagName === 'SELECT') return el.value !== '';
  const type = (el.getAttribute('type') || 'text').toLowerCase();
  if (type === 'checkbox') return el.checked;
  return !NOT_A_FILTER.includes(type) && el.value.trim() !== '';
};

// A TextInput without an icon is its <input>, so the cell can be the control itself
const CONTROLS = 'input, select';
const controlsIn = cell => (cell.matches(CONTROLS) ? [cell] : [...cell.querySelectorAll(CONTROLS)]);

/**
 * How many filters are set: each cell of the toolbar's grid is one filter, however many values it holds,
 * so two ticked chips of a group or a from-to pair in one cell count once. A cell counts when one of its
 * controls is set, or when a control in it is marked data-filled (AutocompleteMulti with chips: its text
 * input is empty). Radios are left out, one of them is always on, and so is anything disabled.
 */
export function countActive(root) {
  if (!root) return 0;
  let n = 0;
  for (const cell of root.children) {
    if (cell.matches('[data-filled]') || cell.querySelector('[data-filled]')) n++;
    else if (controlsIn(cell).some(isSet)) n++;
  }
  return n;
}
