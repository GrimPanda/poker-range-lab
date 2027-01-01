'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),css=fs.readFileSync(__dirname+'/../style.css','utf8');
const mark='/* Short-screen cottage usability; world camera and gameplay rules are untouched. */';
assert(css.includes(mark));const patch=css.slice(css.lastIndexOf(mark));assert.match(patch,/\.pig-house-close\{min-width:44px;min-height:44px/);
assert.match(patch,/\.garden-walk-settings-panel\{max-height:calc\(100% - 61px\);overflow:auto;overscroll-behavior:contain/);
assert.match(patch,/\.room3d-training-panel\{touch-action:pan-y\}/);
assert.match(patch,/\.room3d-resident-head\)\{position:sticky;top:0/);
assert.match(patch,/@media\(orientation:landscape\) and \(max-height:500px\) and \(max-width:1000px\)/);
assert.match(patch,/\.room3d-stage\.room3d-blueprint-open\{height:clamp\(210px,calc\(100dvh - 118px\),390px\);min-height:210px/);
assert.match(patch,/#pigHouseDialog\.room3d-expanded \.room3d-walk-mode \.room3d-stage/);
assert.match(patch,/\.bp-in-room \.bp-card\{width:min\(100%,340px\);max-height:100%;overflow:auto/);
// Evaluate exact CSS bounds on representative short landscape viewports; this is
// a deterministic source/layout guard, not a browser emulation or screenshot.
const bounds=h=>Math.max(210,Math.min(h-118,390));
for(const [w,h] of [[740,360],[844,390],[915,412],[990,500]]){assert(w<=1000&&h<=500&&w>h);const stage=bounds(h);assert(stage+118<=h);assert(stage>=210&&stage<=390);const settings=stage-61;assert(settings>44&&settings+53+8<=stage)}
assert.match(patch,/padding-top:max\(10px,env\(safe-area-inset-top\)\)/);
console.log('PASS: scoped landscape fit, compact scene math 360–500px, scrollable bounded settings and sticky local headers, 44px Close targets and portrait safe areas. Browser layout not simulated.');
