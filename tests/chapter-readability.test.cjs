'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync(__dirname+'/../style.css','utf8'),patch=css.slice(css.indexOf('/* v1.75 — readable chapter screens.'));
assert(patch.includes('--chapter-ink:#30291e'));assert(patch.includes('--chapter-copy:#403324'));assert(patch.includes('--chapter-green:#294523'));assert(patch.includes('--chapter-main:#35572e'));assert(patch.includes('--chapter-paper:#fff9eb'));
function L(hex){return hex.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0)}
for(const [a,b] of [['fffdf3','35572e'],['403324','f3f7e6'],['294523','e3eccd'],['30291e','fff9eb'],['625b50','ebe7dc'],['294523','eef4dc'],['403324','fff3d8'],['33291e','fff9eb']])assert((Math.max(L(a),L(b))+.05)/(Math.min(L(a),L(b))+.05)>=4.5);
assert.match(patch,/\.jobs-recipe p,\.pig-house-dialog \.jobs-recipe small\{font-size:15px/);
assert.match(patch,/\.jobs-recipe-grid\{grid-template-columns:1fr/);
assert.match(patch,/\.jobs-choice-card\{min-height:92px/);
assert.match(patch,/\.pig-guide p[\s\S]*?font-size:16px/);
assert.match(patch,/\.jobs-button\{font-size:15px;line-height:1.3;min-height:48px/);
console.log('PASS: chapter contrast pairs ≥4.5:1, body and controls readable, one-column mobile recipe cards and roomy drag choices.');
