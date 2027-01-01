'use strict';
const assert=require('node:assert/strict'),G=require('../pig-garden.js'),U=require('../pig-garden-ui.js');
const at=1700000000000,opts={step:0,at,residents:[]},run=(g,action)=>G.evolve(g,action,opts);
for(const crop of ['carrot','clover','daisy']){
 const raw=G.chapterSeed(at);raw.inventory[G.plants[crop].seed]=2;const prepared=run(raw,{type:'garden-prep',plot:1}).garden,before=JSON.stringify(prepared),result=run(prepared,{type:'garden-plant',plot:1,crop}),after=result.garden,seed=G.plants[crop].seed;
 assert(!result.error);assert.equal(after.inventory[seed],1);assert.equal(after.stats.plants,prepared.stats.plants+1);assert.equal(after.plots[1].growth,0);assert.equal(after.plots[1].watered,false);assert(U.plantReceipt(prepared,after,{...result,saved:true},1,crop,G));
 assert(!U.plantReceipt(prepared,after,{...result,saved:false},1,crop,G));assert(!U.plantReceipt(prepared,after,{...result,saved:true,error:'No save'},1,crop,G));assert(!U.plantReceipt(prepared,after,{...result,saved:true},0,crop,G));assert(!U.plantReceipt(prepared,after,{...result,saved:true},1,crop==='carrot'?'clover':'carrot',G));assert(!U.plantReceipt(raw,after,{...result,saved:true},1,crop,G));assert(!U.plantReceipt(after,after,{...result,saved:true},1,crop,G));assert(!U.plantReceipt(prepared,{...after,inventory:{...after.inventory,[seed]:0}},{...result,saved:true},1,crop,G));assert(!U.plantReceipt(prepared,{...after,inventory:{...after.inventory,[seed]:2}},{...result,saved:true},1,crop,G));assert(!U.plantReceipt(prepared,{...after,stats:{...after.stats,plants:prepared.stats.plants}},{...result,saved:true},1,crop,G));
 const again=run(after,{type:'garden-plant',plot:1,crop});assert(again.error);assert.equal(again.garden.inventory[seed],1);assert.equal(again.garden.stats.plants,after.stats.plants);
 const water=run(after,{type:'garden-water',plot:1});assert(water.garden.plots[1].watered);assert(!U.plantReceipt(prepared,water.garden,{...result,saved:true},1,crop,G));assert.equal(JSON.stringify(prepared),before)
}
console.log('PASS exact real saved single-seed planting receipt all three crops, no duplicate, wrong/impossible/unsaved rejected, no growth before water.');
