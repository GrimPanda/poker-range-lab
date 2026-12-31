'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ui=require('../pig-blueprint-ui.js');
const stages=[0,1,2,3].map(ui.blueprintArt);
assert.equal(new Set(stages).size,4);
for(const svg of stages){assert.match(svg,/<svg[^>]+aria-hidden="true"/);assert.match(svg,/stroke-dasharray="6 5"/);assert.doesNotMatch(svg,/<script|onload=|href=/i)}
assert.doesNotMatch(stages[0],/stroke="url\(#bpThread91\)"/);
assert.match(stages[1],/stroke="url\(#bpThread91\)"/);
assert.doesNotMatch(stages[1],/stroke="#ecc3b1"/);
assert.match(stages[2],/stroke="#ecc3b1"/);
assert.doesNotMatch(stages[2],/fill="url\(#bpFrame91\)"/);
assert.match(stages[3],/fill="url\(#bpFrame91\)"/);
assert.equal(ui.blueprintArt(-4),stages[0]);assert.equal(ui.blueprintArt(42),stages[3]);
const css=fs.readFileSync(__dirname+'/../style.css','utf8');assert.match(css,/\.bp-blueprint-board\s*\{[^}]*position:relative/);assert.match(css,/\.bp-physical-slot\[data-piece="2"\]/);assert.match(css,/\.bp-weave-center/);assert.match(css,/prefers-reduced-motion:reduce/);
console.log('PASS: pure 4-stage cushion geometry (draft, warp, weft, frame) with clamped input, no active markup, physical layout and motion fallback');
