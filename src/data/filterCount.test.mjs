import assert from 'node:assert/strict';
import { test } from 'node:test';

import { countActive } from './filterCount.js';

// Just enough of an element for countActive: a control, or a cell holding controls
const control = (tagName, { type, value = '', checked = false, disabled = false } = {}) => ({
  tagName, value, checked, disabled, getAttribute: name => (name === 'type' ? type || null : null),
  matches: selector => selector === 'input, select', querySelector: () => null
});
const cell = (controls, { filled = false, inner = false } = {}) => ({
  matches: selector => selector === '[data-filled]' && filled && !inner,
  querySelector: () => (filled && inner ? {} : null),
  querySelectorAll: () => controls
});
const text = value => control('INPUT', { value });
const chip = checked => control('INPUT', { type: 'checkbox', checked });

test('counts one per cell, however many of its values are set', () => {
  const root = { children: [cell([chip(true), chip(true)]), cell([text('2024-01-01'), text('2024-02-01')]), cell([text('')])] };
  assert.equal(countActive(root), 2);
});

test('a cell counts for a select off its placeholder, typed text or a tick; not radios, hidden or disabled', () => {
  assert.equal(countActive({ children: [cell([control('SELECT', { value: '3' })])] }), 1);
  assert.equal(countActive({ children: [cell([control('SELECT', { value: '' })])] }), 0);
  assert.equal(countActive({ children: [cell([text('   ')])] }), 0);
  assert.equal(countActive({ children: [cell([control('INPUT', { type: 'radio', value: 'all', checked: true })])] }), 0);
  assert.equal(countActive({ children: [cell([control('INPUT', { type: 'hidden', value: '7' })])] }), 0);
  assert.equal(countActive({ children: [cell([control('INPUT', { value: 'x', disabled: true })])] }), 0);
});

test('a cell that is the control itself, as a TextInput without an icon is', () => {
  assert.equal(countActive({ children: [text('Rosa'), text(''), control('SELECT', { value: 'y' })] }), 2);
});

test('a cell marked data-filled counts with its text empty, on itself or inside', () => {
  const root = { children: [cell([text('')], { filled: true }), cell([text('')], { filled: true, inner: true })] };
  assert.equal(countActive(root), 2);
});

test('nothing to count without the filters', () => {
  assert.equal(countActive(null), 0);
  assert.equal(countActive({ children: [] }), 0);
});
