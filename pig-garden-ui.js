/* Tumbleleaf Garden UI: a new cozy chapter inside the cottage. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderGardenUI=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function mount({doc,tracker,act,picture}){
 const $=id=>doc.getElementById(id),G=KedderGarden,root=$('pigGardenPanel'),vista=$('gardenVista');let tab='grow',crop='clover',recipientKey='',sceneKey='',giftKey='';
 async function run(action){const result=await act(action);if(result.error||result.message)$('gardenNotice').textContent=result.error||result.message;return result}
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 function button(text,label,fn,disabled=false,key=''){const b=el('button','',text);b.type='button';if(label)b.setAttribute('aria-label',label);b.disabled=disabled;if(key)b.dataset.gardenFocus=key;b.onclick=fn;return b}
 function replace(container,nodes){
  const focus=doc.activeElement,focusKey=container.contains(focus)?focus?.dataset?.gardenFocus:'';
  container.replaceChildren(...nodes);
  if(focusKey){const b=[...container.querySelectorAll('[data-garden-focus]')].find(x=>x.dataset.gardenFocus===focusKey&&!x.disabled);if(b)b.focus()}
 }
 function setTab(next){tab=next;for(const b of root.querySelectorAll('[data-garden-tab]'))b.setAttribute('aria-pressed',String(b.dataset.gardenTab===next));for(const [id,key] of [['gardenGrow','grow'],['gardenWander','wander'],['gardenMake','make']])$(id).hidden=key!==next;render(tracker.read())}
 function renderVista(s){
  const w=s.world,g=w.garden,p=KedderPig.population(w).find(r=>r.id===w.activeId);
  vista.dataset.spot=g.spot;vista.dataset.keepsake=g.keepsake||'';const key=p.id+'|'+p.variant+'|'+p.trait+'|'+p.adult+'|'+g.spot;
  if(key!==sceneKey){sceneKey=key;$('gardenExplorerPig').innerHTML=picture(p.variant,p.trait,p.adult)}
  $('gardenExplorerName').textContent=p.name+' · '+G.spots[g.spot].name;
  $('gardenKeepsakeArt').textContent=g.keepsake?G.recipes[g.keepsake].icon:'';
  $('gardenKeepsakeArt').hidden=!g.keepsake;
  $('gardenBreadCrumb').textContent=Object.keys(g.visited).length+' / 4 meadow spots discovered';
 }
 function renderBasket(g){$('gardenBasket').replaceChildren(...Object.entries(G.items).map(([id,d])=>{const chip=el('span','garden-basket-chip'+(g.inventory[id]===0?' empty':''));chip.append(el('span','',d.icon),el('small','',d.name),el('strong','',String(g.inventory[id])));return chip}))}
 function renderGrow(s){const g=s.world.garden,step=s.world.step;
  const wallet=g.practice;$('practiceGardenBalance').textContent='🟣 '+wallet.coins+' Practice Coin'+(wallet.coins===1?'':'s')+' · '+wallet.cost+' per packet';
  replace($('practiceSeedShop'),Object.entries(G.plants).map(([id,p])=>{const b=button('Buy 3 '+p.name+' seeds · '+wallet.cost,null,()=>{crop=id;return run({type:'garden-seed-buy',crop:id})},wallet.coins<wallet.cost,'buy-seed-'+id);return b}));
  if(!g.inventory[G.plants[crop].seed])crop=Object.keys(G.plants).find(k=>g.inventory[G.plants[k].seed]>0)||crop;
  replace($('gardenSeeds'),Object.entries(G.plants).map(([id,p])=>{const b=button(p.icon+' '+p.name+' · '+g.inventory[p.seed],null,()=>{crop=id;renderGrow(tracker.read())},g.inventory[p.seed]<=0,'seed-'+id);b.setAttribute('aria-pressed',String(crop===id));return b}));
  const beds=$('gardenBeds'),nextBeds=g.plots.map((p,i)=>{
   const bed=el('div','garden-bed');bed.dataset.crop=p?.crop||'';const title=el('strong','garden-bed-name','Bed '+(i+1));const soil=el('div','garden-soil');const sprout=el('span','garden-crop',p?(G.ready(p,step)?G.plants[p.crop].icon:p.growth<25?'🌱':p.growth<70?'🌿':G.plants[p.crop].icon):'·');soil.append(sprout);if(p){sprout.style.setProperty('--growth-scale',String(.55+.45*(p.growth/100)));bed.dataset.stage=G.ready(p)?'ripe':p.growth<25?'sprout':p.growth<70?'leaf':'maturing'}bed.append(title,soil);
   if(!p){bed.dataset.prepared=String(g.prepared[i]);bed.append(el('small','',g.prepared[i]?'Soil ready':'Unprepared soil'));if(g.prepared[i])bed.append(button('Plant '+G.plants[crop].name,'Plant '+G.plants[crop].name.toLowerCase()+' in bed '+(i+1),()=>run({type:'garden-plant',plot:i,crop}),g.inventory[G.plants[crop].seed]<=0,'plant-'+i));else bed.append(button('Prepare soil','Prepare soil in bed '+(i+1),()=>run({type:'garden-prep',plot:i}),false,'prep-'+i))}
   else{const progress=G.plotProgress(p,step),bar=el('progress');bar.max=progress.total;bar.value=progress.grown;bar.setAttribute('aria-label',G.plants[p.crop].name+' growth');bed.append(el('span','garden-crop-name',G.plants[p.crop].name),bar,el('small','garden-growth-note',progress.ready?'Ready to pick!':!p.watered?'Water to start growing':progress.grown+' / '+progress.total+' growth · '+progress.left+' trips left'));
    if(progress.ready)bed.append(button('Harvest','Harvest bed '+(i+1),()=>run({type:'garden-harvest',plot:i}),false,'harvest-'+i));
    else if(!p.watered)bed.append(button('Water','Water bed '+(i+1),()=>run({type:'garden-water',plot:i}),false,'water-'+i));else{const tend=button('☀ Tend +2','Tend bed '+(i+1)+' for two growth points',()=>run({type:'garden-tend',plot:i}),false,'tend-'+i);tend.className='garden-tend';bed.append(tend)}}
   return bed
  });
  // Keep the Tend button mounted while it is active, so rapid tapping and keyboard repeats are not lost to DOM rebuilds.
  if(beds.children.length!==nextBeds.length)replace(beds,nextBeds);else nextBeds.forEach((next,i)=>{const old=beds.children[i],tend=old.querySelector('.garden-tend');if(tend&&next.querySelector('.garden-tend')&&old.dataset.crop===next.dataset.crop){old.querySelector('progress').value=next.querySelector('progress').value;old.querySelector('.garden-growth-note').textContent=next.querySelector('.garden-growth-note').textContent;const os=old.querySelector('.garden-crop'),ns=next.querySelector('.garden-crop');os.textContent=ns.textContent;os.style.setProperty('--growth-scale',ns.style.getPropertyValue('--growth-scale'));old.dataset.stage=next.dataset.stage}else{const focus=old.contains(doc.activeElement);old.replaceWith(next);if(focus){const target=next.querySelector('button:not(:disabled)');if(target)target.focus({preventScroll:true})}}});
 }
 function renderWander(s){const g=s.world.garden,step=s.world.step,id=g.spot,spot=G.spots[id],left=Math.max(0,(g.finds[id]?.readyAt||0)-step);
  replace($('gardenSpots'),Object.entries(G.spots).map(([k,v])=>{const b=button('',v.name,()=>run({type:'garden-move',spot:k}),false,'spot-'+k);b.className='garden-spot spot-'+k;b.setAttribute('aria-pressed',String(k===id));b.append(el('span','',v.icon),el('strong','',v.name),el('small','',g.visited[k]?'✦ Discovered':'Find a new place'));return b}));
  $('gardenSpotTitle').textContent=spot.name;$('gardenSpotDescription').textContent=spot.view;$('gardenForageFind').textContent=left?'Let the spot rest for '+left+' more cozy '+(left===1?'step':'steps')+'.':'Next find: '+G.rewardsText(G.findPreview(g));
  $('gardenForageButton').disabled=left>0;
 }
 function renderMake(s){const g=s.world.garden,pop=KedderPig.population(s.world),key=JSON.stringify(pop.map(r=>[r.id,r.name]));
  replace($('gardenRecipes'),Object.entries(G.recipes).map(([id,r])=>{
   const card=el('div','garden-recipe');const art=el('span','garden-recipe-art',r.icon),info=el('div','');info.append(el('strong','',r.name),el('small','',r.description));const materials=el('div','garden-materials');for(const [k,n] of Object.entries(r.cost))materials.append(el('span',g.inventory[k]>=n?'enough':'missing',G.items[k].icon+' '+g.inventory[k]+'/'+n));info.append(materials);card.append(art,info);
   if(g.crafted[id])card.append(button(g.keepsake===id?'On display':'Display','Display '+r.name,()=>run({type:'garden-display',recipe:id}),g.keepsake===id,'display-'+id));
   else card.append(button('Craft','Craft '+r.name,()=>run({type:'garden-craft',recipe:id}),!G.canCraft(g,id),'craft-'+id));
   return card;
  }));
  $('gardenNaturalView').disabled=g.keepsake===null;
  if(key!==recipientKey){recipientKey=key;const select=$('gardenGiftFriend'),prior=select.value;select.replaceChildren(...pop.map(r=>{const o=el('option','',r.name+' · '+r.trait);o.value=r.id;return o}));if(pop.some(r=>r.id===prior))select.value=prior;else if(pop.some(r=>r.id===s.world.activeId))select.value=s.world.activeId}
  const gift=$('gardenGiftCrop'),old=gift.value,newGiftKey=JSON.stringify(G.gifts.map(k=>g.inventory[k]));if(newGiftKey!==giftKey){giftKey=newGiftKey;gift.replaceChildren(...G.gifts.map(k=>{const o=el('option','',G.items[k].icon+' '+G.items[k].name+' ('+g.inventory[k]+')');o.value=k;o.disabled=g.inventory[k]<=0;return o}));if(G.gifts.includes(old)&&g.inventory[old]>0)gift.value=old;else gift.value=G.gifts.find(k=>g.inventory[k]>0)||'';}
  $('gardenGiftButton').disabled=!gift.value||!$('gardenGiftFriend').value||!g.inventory[gift.value];
  const known=Object.entries(g.friends).sort((a,b)=>b[1].gifts-a[1].gifts);
  $('gardenFriendship').replaceChildren(...(known.length?known.map(([id,v])=>{const r=pop.find(p=>p.id===id),line=el('li','garden-friend-line'),heart=G.hearts(v.gifts);line.append(el('strong','',r?.name||'Friend'),el('span','garden-hearts','♥'.repeat(heart)+'♡'.repeat(5-heart)),el('small','',v.gifts+' '+(v.gifts===1?'gift':'gifts')));return line}):[el('li','garden-empty','Share your first harvest and watch your friendships grow.')]));
 }
 function render(s){renderVista(s);renderBasket(s.world.garden);if(tab==='grow')renderGrow(s);if(tab==='wander')renderWander(s);if(tab==='make')renderMake(s)}
 function enter(){const s=tracker.read();render(s);if(!s.world.garden.visited[s.world.garden.spot])run({type:'garden-move',spot:s.world.garden.spot})}
 for(const b of root.querySelectorAll('[data-garden-tab]'))b.onclick=()=>setTab(b.dataset.gardenTab);
 $('gardenForageButton').onclick=()=>run({type:'garden-forage'});$('gardenNaturalView').onclick=()=>run({type:'garden-display',recipe:null});
 $('gardenGiftCrop').addEventListener('change',()=>{$('gardenGiftButton').disabled=!$('gardenGiftCrop').value||!tracker.read().world.garden.inventory[$('gardenGiftCrop').value]});
 $('gardenGiftFriend').addEventListener('change',()=>{$('gardenGiftButton').disabled=!$('gardenGiftCrop').value||!$('gardenGiftFriend').value});
 $('gardenGiftButton').onclick=()=>run({type:'garden-gift',resident:$('gardenGiftFriend').value,crop:$('gardenGiftCrop').value});
 return {render,enter};
}
return{mount};
});
