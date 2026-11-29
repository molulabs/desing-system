import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../tokens/density.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const declarations = (body) => Object.fromEntries([...body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));

/** The tokens of the top-level `[data-density="…"]` rule. */
const density = (name) => {
    const rule = css.match(new RegExp(`(?:^|\\})\\s*\\[data-density="${name}"\\]\\s*\\{([^}]*)\\}`));

    assert.ok(rule, `no [data-density="${name}"] rule`);

    return declarations(rule[1]);
};

/** The adaptive tokens under `@media (<feature>: <px>)`, with the width. */
const adaptive = (feature) => {
    const rule = css.match(new RegExp(`@media\\s*\\(${feature}:\\s*([\\d.]+)px\\)\\s*\\{\\s*\\[data-density="adaptive"\\]\\s*\\{([^}]*)\\}\\s*\\}`));

    assert.ok(rule, `no adaptive rule under @media (${feature})`);

    return { px: Number(rule[1]), tokens: declarations(rule[2]) };
};

const narrowBreakpoint = Number(
    readFileSync(new URL('../src/core/useNarrow.js', import.meta.url), 'utf8').match(/NARROW_BREAKPOINT = (\d+)/)[1]
);

test('adaptive is compact from the narrow breakpoint up', () => {
    const wide = adaptive('min-width');

    assert.equal(wide.px, narrowBreakpoint);
    assert.deepEqual(wide.tokens, density('compact'));
});

test('adaptive is touch below the narrow breakpoint', () => {
    const narrow = adaptive('max-width');

    // The same .02px below as useNarrow's query, so the two never disagree at a fractional width
    assert.equal(narrow.px, narrowBreakpoint - 0.02);
    assert.deepEqual(narrow.tokens, density('touch'));
});
