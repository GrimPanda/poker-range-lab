/* Tumbleleaf Garden — a deterministic, local cozy chapter. No timers tied to real time. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./practice-coins.js'):root.KedderPractice);if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderGarden=api})(typeof globalThis!=='undefined'?globalThis:this,function(Practice){
'use strict';
const items={cloverSeed:{name:'Clover seed',icon:'🫘'},carrotSeed:{name:'Carrot seed',icon:'🫘'},daisySeed:{name:'Daisy seed',icon:'🫘'},clover:{name:'Clover',icon:'🍀'},carrot:{name:'Carrot',icon:'🥕'},daisy:{name:'Daisy',icon:'🌼'},pebble:{name:'River pebble',icon:'🪨'},twine:{name:'Ribbon twine',icon:'🧵'}};
const plants={clover:{name:'Clover',icon:'🍀',seed:'cloverSeed',steps:100,yield:2},carrot:{name:'Carrot',icon:'🥕',seed:'carrotSeed',steps:100,yield:2},daisy:{name:'Daisy',icon:'🌼',seed:'daisySeed',steps:100,yield:2}};
const spots={gate:{name:'Clover gate',icon:'🍀',view:'Sunny clover grows beside the little gate.',finds:[{clover:1,twine:1},{clover:2}]},brook:{name:'Pebble brook',icon:'💧',view:'Smooth stones hide near the quiet water.',finds:[{pebble:2},{pebble:1,twine:1}]},hill:{name:'Daisy hill',icon:'🌼',view:'Tiny yellow flowers catch the morning light.',finds:[{daisy:1,twine:1},{daisy:2}]},patch:{name:'Carrot patch',icon:'🥕',view:'Little bits of ribbon and smooth pebbles hide among the leafy carrot tops.',finds:[{twine:1},{pebble:1,clover:1}]}};
const recipes={cushion:{name:'Flower cushion',icon:'🌼',cost:{daisy:2,twine:1},description:'A soft flower-shaped cushion beside the garden gate.'},picnic:{name:'Picnic basket',icon:'🧺',cost:{carrot:2,clover:1,twine:1},description:'A little picnic spread for the cottage friends.'},lantern:{name:'Brook lantern',icon:'🏮',cost:{pebble:2,daisy:1},description:'A warm lantern that lights up the meadow at dusk.'},arch:{name:'Friendship arch',icon:'🌷',cost:{daisy:2,clover:2,pebble:2},description:'A flowering arch to welcome every tiny adventurer.'}};
const gifts=['clover','carrot','daisy'];
const integer=n=>Number.isSafeInteger(n)&&n>=0;
function seed(){return{inventory:{cloverSeed:0,carrotSeed:0,daisySeed:0,clover:0,carrot:2,daisy:0,pebble:0,twine:0},plots:[null,null,null],prepared:[false,false,false],practice:Practice.seed(),spot:'gate',finds:{},visited:{},crafted:{},keepsake:null,friends:{},stats:{plants:0,harvests:0,watered:0,foraged:0,crafted:0,gifts:0}}}
function chapterSeed(at){const g=seed();return {...g,inventory:{...g.inventory,carrot:0,cloverSeed:2,carrotSeed:2},practice:Practice.seed(at)}}
function valid(g){
 if(!g||!Practice.valid(g.practice)||!g.inventory||!Object.keys(items).every(k=>integer(g.inventory[k]))||!Array.isArray(g.prepared)||g.prepared.length!==3||!g.prepared.every(v=>typeof v==='boolean')||!Array.isArray(g.plots)||g.plots.length!==3||!g.plots.every(p=>p===null||p&&plants[p.crop]&&integer(p.plantedAt)&&integer(p.readyAt)&&p.readyAt>p.plantedAt&&typeof p.watered==='boolean'&&integer(p.growth)&&p.growth<=plants[p.crop].steps)||!spots[g.spot]||!g.finds||!Object.entries(g.finds).every(([k,v])=>spots[k]&&v&&integer(v.count)&&integer(v.readyAt))||!g.visited||!Object.entries(g.visited).every(([k,v])=>spots[k]&&integer(v)&&v>0)||!g.crafted||!Object.entries(g.crafted).every(([k,v])=>recipes[k]&&integer(v)&&v>0)||!(g.keepsake===null||recipes[g.keepsake]&&g.crafted[g.keepsake])||!g.friends||!Object.entries(g.friends).every(([id,v])=>/^[a-z0-9-]{1,30}$/.test(id)&&v&&integer(v.gifts)&&v.gifts>0&&integer(v.firstAt)&&integer(v.lastAt))||!g.stats||!['plants','harvests','watered','foraged','crafted','gifts'].every(k=>integer(g.stats[k])))return false;
 return true;
}
// Preserve the proportion that existing crops grew before upgrading their clock.
function upgrade(g,step){if(!g||!Array.isArray(g.plots))return g;let changed=false;const plots=g.plots.map(p=>{if(!p||Object.prototype.hasOwnProperty.call(p,'growth')||!plants[p.crop]||!integer(p.plantedAt)||!integer(p.readyAt)||p.readyAt<=p.plantedAt)return p;changed=true;return {...p,growth:Math.floor(100*Math.max(0,Math.min(1,(step-p.plantedAt)/(p.readyAt-p.plantedAt))))}});const practice=Practice.upgrade(g.practice)||Practice.seed();return changed||practice!==g.practice?{...g,plots,practice}:g}
function ready(plot){return !!plot&&plot.watered&&plot.growth>=plants[plot.crop].steps}
function plotProgress(plot){if(!plot)return {grown:0,total:0,left:0,ready:false};const total=plants[plot.crop].steps,grown=Math.min(total,plot.growth),left=total-grown;return{grown,total,left,ready:left===0&&plot.watered}}
function advance(g){let changed=false;const plots=g.plots.map(p=>{if(!p||!p.watered||ready(p))return p;changed=true;return {...p,growth:Math.min(plants[p.crop].steps,p.growth+1)}});return changed?{...g,plots}:g}
function findPreview(g,id=g.spot){const s=spots[id],n=g.finds[id]?.count||0;return s.finds[n%s.finds.length]}
function canCraft(g,id){const r=recipes[id];return !!r&&!g.crafted[id]&&Object.entries(r.cost).every(([k,n])=>g.inventory[k]>=n)}
function hearts(gifts){return gifts>=10?5:gifts>=6?4:gifts>=3?3:gifts>=2?2:gifts>=1?1:0}
function rewardsText(rewards){return Object.entries(rewards).map(([k,n])=>items[k].icon+' '+n+' '+items[k].name).join(' · ')}
function evolve(g,a,{step,at,residents}){
 let n={...g},changed=false,error=null,message='',steps=0,stars=0;
 const inc=(key,num=1)=>{n.stats={...n.stats,[key]:n.stats[key]+num}};
 const add=(key,num)=>{n.inventory={...n.inventory,[key]:n.inventory[key]+num}};
 const finish=(text,progress=1,award=0)=>{changed=true;message=text;steps=progress;stars=award};
 const p=Number.isInteger(a.plot)&&a.plot>=0&&a.plot<g.plots.length?a.plot:-1;
 switch(a.type){
 case 'garden-practice-award':{const r=Practice.award(g.practice,a.hand);if(r.changed){n.practice=r.wallet;finish(r.reason,0)}else error=r.reason;break}
 case 'garden-practice-cost':{const r=Practice.setCost(g.practice,a.cost);if(r.error){error=r.error;break}if(r.changed){n.practice=r.wallet;finish('Seed packet price saved.',0)}break}
 case 'garden-seed-buy':{const crop=plants[a.crop];if(!crop){error='Choose a type of seed.';break}const r=Practice.spend(g.practice);if(r.error){error=r.error;break}n.practice=r.wallet;add(crop.seed,Practice.PACKET_SIZE);finish('Bought '+Practice.PACKET_SIZE+' '+crop.name.toLowerCase()+' seeds.',0);break}
 case 'garden-move':
  if(!spots[a.spot]){error='Choose a meadow destination.';break}
  if(g.spot===a.spot&&g.visited[a.spot])break;
  n.spot=a.spot;n.visited={...g.visited,[a.spot]:(g.visited[a.spot]||0)+1};finish(spots[a.spot].view,1,g.visited[a.spot]?0:1);break;
 case 'garden-forage':{
  const id=g.spot,old=g.finds[id]||{count:0,readyAt:0};
  if(step<old.readyAt){error='Let this spot rest for '+(old.readyAt-step)+' more cozy steps. Try growing, visiting or another spot.';break}
  const finds=findPreview(g,id);for(const [k,v] of Object.entries(finds))add(k,v);
  n.finds={...g.finds,[id]:{count:old.count+1,readyAt:step+4}};if(!g.visited[id])n.visited={...g.visited,[id]:1};inc('foraged');finish('Found '+rewardsText(finds)+'!',1,g.visited[id]?0:1);break
 }
 case 'garden-prep':{if(p<0||g.plots[p]){error='Choose an empty bed to prepare.';break}if(g.prepared[p]){error='This bed is already prepared.';break}n.prepared=g.prepared.slice();n.prepared[p]=true;finish('The soil is soft and ready for a seed.');break}
 case 'garden-plant':{
  const crop=plants[a.crop];if(p<0||!crop){error='Choose a seed and garden bed.';break}
  if(g.plots[p]){error='That garden bed is already growing.';break}if(!g.prepared[p]){error='Prepare the soil before planting a seed.';break}
  if(g.inventory[crop.seed]<=0){error='Buy a seed packet with Practice Coins.';break}
  add(crop.seed,-1);n.plots=g.plots.slice();n.plots[p]={crop:a.crop,plantedAt:step+1,readyAt:step+1+crop.steps,watered:false,growth:0};inc('plants');finish('Planted '+crop.name.toLowerCase()+'. Water it to begin growing.');break
 }
 case 'garden-water':{
  const plot=g.plots[p];if(p<0||!plot){error='Plant something in that bed first.';break}
  if(plot.watered){error='This plant has had enough water.';break}
  n.plots=g.plots.slice();n.plots[p]={...plot,watered:true};inc('watered');finish('Watered! This crop now grows with each card trip, or tap to tend it.',2);break
 }
 case 'garden-tend':{const plot=g.plots[p];if(p<0||!plot||!plot.watered){error='Water a seed before tending it.';break}if(ready(plot))break;n.plots=g.plots.slice();n.plots[p]={...plot,growth:Math.min(plants[plot.crop].steps,plot.growth+2)};finish(ready(n.plots[p])?'Your crop is ready to harvest!':'+2 growth. A little more sunshine!',0);break}
 case 'garden-harvest':{
  const plot=g.plots[p];if(p<0||!plot){error='This garden bed is empty.';break}
  if(!ready(plot,step)){error=!plot.watered?'Water this plant before harvesting.':'This plant needs '+plotProgress(plot).left+' more growth points.';break}
  const crop=plants[plot.crop];add(plot.crop,crop.yield);n.plots=g.plots.slice();n.plots[p]=null;n.prepared=g.prepared.slice();n.prepared[p]=false;inc('harvests');finish('Picked '+crop.yield+' '+crop.name.toLowerCase()+' from your garden.');break
 }
 case 'garden-craft':{
  const recipe=recipes[a.recipe];if(!recipe){error='Choose a keepsake.';break}
  if(!canCraft(g,a.recipe)){error=g.crafted[a.recipe]?'You already made that keepsake.':'Your basket needs a few more supplies.';break}
  for(const [k,v] of Object.entries(recipe.cost))add(k,-v);n.crafted={...g.crafted,[a.recipe]:at||1};n.keepsake=a.recipe;inc('crafted');finish('You made the '+recipe.name.toLowerCase()+'! It is on display in the meadow.',1,1);break
 }
 case 'garden-display':
  if(a.recipe!==null&&(!recipes[a.recipe]||!g.crafted[a.recipe])){error='Make that keepsake first.';break}
  if(a.recipe===g.keepsake)break;n.keepsake=a.recipe;finish(a.recipe?'Your '+recipes[a.recipe].name.toLowerCase()+' is displayed in the meadow.':'Back to the natural garden view.',0);break;
 case 'garden-gift':{
  const friend=residents.find(r=>r.id===a.resident),crop=a.crop;
  if(!friend||!gifts.includes(crop)){error='Choose a friend and something you grew.';break}
  if(g.inventory[crop]<=0){error='Grow or find that little gift first.';break}
  add(crop,-1);const prev=g.friends[friend.id],total=(prev?.gifts||0)+1;n.friends={...g.friends,[friend.id]:{gifts:total,firstAt:prev?.firstAt??at,lastAt:at}};inc('gifts');finish(friend.name+' loved your '+items[crop].name.toLowerCase()+' gift. '+(hearts(total)>hearts(prev?.gifts||0)?'A friendship heart grew!':'A little sweeter together.'),1);break
 }
 default:error='Choose a garden activity.';
 }
 return{garden:n,changed,error,message,steps,stars};
}
function consumeCarrot(g){if(g.inventory.carrot<1)return null;return {...g,inventory:{...g.inventory,carrot:g.inventory.carrot-1}}}
function goals(g){return[{name:'Find all four meadow spots',value:Object.keys(g.visited).length,target:4},{name:'Bring in three harvests',value:Math.min(g.stats.harvests,3),target:3},{name:'Craft a keepsake',value:Math.min(g.stats.crafted,1),target:1},{name:'Surprise three friends',value:Math.min(Object.keys(g.friends).length,3),target:3}].map(x=>({...x,done:x.value>=x.target}))}
return{items,plants,spots,recipes,gifts,seed,chapterSeed,valid,upgrade,advance,ready,plotProgress,findPreview,canCraft,hearts,rewardsText,evolve,consumeCarrot,goals};
});
