/* Cottage decorating workshop. Designs remain reusable after purchase. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderDecorShopUI=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function decorate(node,shop,room){
 const placements=shop.placements[room]||{},catalog=KedderDecorShop.catalog,doc=node.ownerDocument;
 const wallpaper=catalog[placements.wallpaper];node.dataset.shopWallpaper=wallpaper?.id||'';if(wallpaper)node.style.setProperty('--shop-wallpaper',wallpaper.pattern);else node.style.removeProperty('--shop-wallpaper');
 for(const category of ['curtains','toys','posters']){
  const item=catalog[placements[category]];let n=node.querySelector('.shop-placed-'+category);
  if(!n){n=doc.createElement('span');n.className='shop-placed-'+category;n.setAttribute('aria-hidden','true');node.append(n)}
  n.hidden=!item;n.textContent=item&&category!=='curtains'?item.icon:'';
  if(item)n.style.setProperty('--shop-item-pattern',item.pattern);else n.style.removeProperty('--shop-item-pattern');
 }
}
function mount({doc,tracker,act,openDecor}){
 const $=id=>doc.getElementById(id),S=KedderDecorShop,root=$('pigShopPanel');let category='wallpaper',room='hay',lastKey='',ownedOnly=false,previewBusy=false;
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 function btn(text,label,fn,disabled=false,key=''){const b=el('button','',text);b.type='button';b.disabled=disabled;if(label)b.setAttribute('aria-label',label);if(key)b.dataset.shopFocus=key;b.onclick=fn;return b}
 function replace(container,nodes){const key=container.contains(doc.activeElement)?doc.activeElement?.dataset?.shopFocus:'';container.replaceChildren(...nodes);if(key){const b=[...container.querySelectorAll('[data-shop-focus]')].find(x=>x.dataset.shopFocus===key&&!x.disabled);if(b)b.focus()}}
 async function run(a){const result=await act(a);if(result.message||result.error)$('shopNotice').textContent=result.message||result.error;return result}
 const filter=btn('Show owned only','Show owned designs only',()=>{ownedOnly=!ownedOnly;render(tracker.read())});filter.className='shop-owned-filter';filter.setAttribute('aria-pressed','false');$('shopCatalog').before(filter);
 async function preview(id,b){if(previewBusy||!tracker.read().world.shop.owned.includes(id)||!openDecor)return;previewBusy=true;b.disabled=true;try{if(!await openDecor(room,id))$('shopNotice').textContent='Could not open this room. Please try again.'}catch{$('shopNotice').textContent='Could not open this room. Please try again.'}finally{previewBusy=false;b.disabled=false}}
 function render(state){
  for(const o of $('shopRoomSelect').options){o.hidden=!KedderPig.availableRooms(state.world).includes(o.value);o.disabled=o.hidden}if(!KedderPig.availableRooms(state.world).includes(room)){room='hay';$('shopRoomSelect').value=room}
  $('shopRoomSelect').options[0].textContent=KedderPig.roomName(state.world,'hay');const s=state.world.shop,key=JSON.stringify([state.world.chapter,s,category,room,ownedOnly]);$('shopWallet').textContent='🟡 '+s.coins.toLocaleString()+' cozy coins';$('shopOwned').textContent=s.owned.length+' / '+Object.values(S.catalog).filter(d=>state.world.chapter===2||!d.craftOnly).length+' designs owned';
  if(key===lastKey)return;lastKey=key;
  filter.textContent=ownedOnly?'Owned only ✓':'Show owned only';filter.setAttribute('aria-pressed',String(ownedOnly));for(const b of root.querySelectorAll('[data-shop-category]')){const cat=b.dataset.shopCategory,count=s.owned.filter(id=>S.catalog[id]?.category===cat).length,total=Object.values(S.catalog).filter(d=>d.category===cat&&(state.world.chapter===2||!d.craftOnly)).length;b.setAttribute('aria-pressed',String(cat===category));b.textContent=S.categories[cat].icon+' '+S.categories[cat].name+' '+count+'/'+total;b.setAttribute('aria-label',S.categories[cat].name+', '+count+' of '+total+' owned')}
  $('shopRoomName').textContent=KedderPig.roomName(state.world,room);decorate($('shopRoomPreview'),s,room);
  replace($('shopRoomSlots'),Object.entries(S.categories).map(([cat,v])=>{const item=S.catalog[s.placements[room]?.[cat]],row=el('div','shop-slot');row.append(el('span','',v.name),el('strong','',item?.name||'Not decorated'),btn('Remove','Remove '+v.name.toLowerCase()+' from '+KedderPig.roomName(state.world,room),()=>run({type:'shop-clear',room,category:cat}),!item,'clear-'+cat));return row}));
  const designs=Object.values(S.catalog).filter(d=>d.category===category&&(state.world.chapter===2||!d.craftOnly)&&(!ownedOnly||s.owned.includes(d.id)));replace($('shopCatalog'),designs.length?designs.map(d=>{
   const own=s.owned.includes(d.id),placed=s.placements[room]?.[d.category]===d.id,card=el('div','shop-item'),swatch=el('div','shop-swatch',d.category==='wallpaper'||d.category==='curtains'?'':d.icon);swatch.style.background=d.pattern;swatch.dataset.category=d.category;globalThis.KedderDecorThumb?.apply(swatch,d);card.append(swatch,el('strong','',d.name),el('small','',placed?'Placed here':own?'Owned — reusable':d.craftOnly?'Craft in workshop':d.price+' cozy coins'));
   card.dataset.owned=String(own);card.dataset.placed=String(placed);const previewButton=own&&openDecor?btn(placed?'Move / preview':'Preview in room','Preview '+d.name+' in '+KedderPig.roomName(state.world,room),()=>preview(d.id,previewButton),previewBusy,'preview-'+d.id):null;card.append(previewButton|| (own?btn(placed?'Placed':'Place','Place '+d.name+' in '+KedderPig.roomName(state.world,room),()=>run({type:'shop-place',id:d.id,room}),placed,'place-'+d.id):btn(d.craftOnly?'Craft first':'Buy · '+d.price,d.craftOnly?'Craft '+d.name+' in the workshop':'Buy '+d.name+' for '+d.price+' cozy coins',()=>run({type:'shop-buy',id:d.id}),d.craftOnly||s.coins<d.price,'buy-'+d.id)));return card;
  }):[el('p','shop-empty-owned','No owned designs in this category yet. Turn off the filter to see the shop.')]);
 }
 for(const b of root.querySelectorAll('[data-shop-category]'))b.onclick=()=>{category=b.dataset.shopCategory;render(tracker.read())};
 $('shopRoomSelect').addEventListener('change',()=>{room=$('shopRoomSelect').value;render(tracker.read())});
 return {render};
}
return{mount,decorate};
});
