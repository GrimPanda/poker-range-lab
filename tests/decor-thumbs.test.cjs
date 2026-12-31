const assert=require('node:assert/strict'),M=require('../pig-room-mesh.js'),S=require('../pig-decor-shop.js');
const all=Object.values(S.catalog),svgs=all.map(d=>M.decorThumb(d));
assert.equal(new Set(svgs).size,all.length,'every catalog design is distinct');
for(let i=0;i<all.length;i++){
 const d=all[i],svg=svgs[i];assert.match(svg,/^<svg class="decor-thumb-art"/);assert.match(svg,/viewBox="0 0 120 90"/);assert.match(svg,/aria-hidden="true"/);assert.match(svg,/<(?:ellipse|polygon) /);
 assert(!/(NaN|Infinity|<script|onload=|href=|url\()/i.test(svg));assert(svg.length<16000);assert.equal(M.decorThumb(d.id),svg);
 const colors=d.pattern.match(/#[a-f0-9]{6}/gi)||[];
 // Base palette is actually represented (front-facing planar surfaces keep color).
 if(d.category!=='toys'&&!d.craftOnly)assert(colors.some(c=>svg.toLowerCase().includes(c.toLowerCase())),d.id+' palette');
}
assert.equal(M.decorThumb({id:'<svg onload=alert(1)>'}), '');
assert.equal(M.decorThumb('__proto__'),'');
assert.equal(M.decorThumb({id:'toys-teddy',name:'<script>',pattern:'<script>'}),M.decorThumb('toys-teddy'),'canonical catalog, not arbitrary supplied CSS');
assert.match(M.decorThumb('posters-flower-garland'),/#7c9e63/);assert.match(M.decorThumb('posters-crafted-shelf'),/#99683e/);
const n={innerHTML:'fallback',style:{background:'pink'},setAttribute(k,v){this[k]=v}};
assert.equal(M.applyDecorThumb(n,'not-owned'),false);assert.equal(n.innerHTML,'fallback');assert.equal(n.style.background,'pink');
assert.equal(M.applyDecorThumb(n,'toys-teddy'),true);assert.equal(n.innerHTML,M.decorThumb('toys-teddy'));assert.equal(n.style.background,'');assert.equal(n['aria-hidden'],'true');
const plan={room:'hay',chapter:true,residents:[],items:{toys:S.catalog['toys-teddy']}},before=JSON.stringify(M.build(plan));M.decorThumb('toys-teddy');assert.equal(JSON.stringify(M.build(plan)),before);
console.log('decor thumbs: all '+all.length+' canonical designs distinct, bounded, safe, cached, no scene mutation');
