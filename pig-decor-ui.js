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
function mount({doc,tracker,act}){
 const $=id=>doc.getElementById(id),S=KedderDecorShop,root=$('pigShopPanel');let category='wallpaper',room='hay',lastKey='';
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 function btn(text,label,fn,disabled=false,key=''){const b=el('button','',text);b.type='button';b.disabled=disabled;if(label)b.setAttribute('aria-label',label);if(key)b.dataset.shopFocus=key;b.onclick=fn;return b}
 function replace(container,nodes){const key=container.contains(doc.activeElement)?doc.activeElement?.dataset?.shopFocus:'';container.replaceChildren(...nodes);if(key){const b=[...container.querySelectorAll('[data-shop-focus]')].find(x=>x.dataset.shopFocus===key&&!x.disabled);if(b)b.focus()}}
 async function run(a){const result=await act(a);if(result.message||result.error)$('shopNotice').textContent=result.message||result.error;return result}
 function render(state){
  const s=state.world.shop,key=JSON.stringify([s,category,room]);$('shopWallet').textContent='🟡 '+s.coins.toLocaleString()+' cozy coins';$('shopOwned').textContent=s.owned.length+' / '+Object.keys(S.catalog).length+' designs owned';
  if(key===lastKey)return;lastKey=key;
  for(const b of root.querySelectorAll('[data-shop-category]'))b.setAttribute('aria-pressed',String(b.dataset.shopCategory===category));
  $('shopRoomName').textContent=KedderPig.rooms[room].name;decorate($('shopRoomPreview'),s,room);
  replace($('shopRoomSlots'),Object.entries(S.categories).map(([cat,v])=>{const item=S.catalog[s.placements[room]?.[cat]],row=el('div','shop-slot');row.append(el('span','',v.name),el('strong','',item?.name||'Not decorated'),btn('Remove','Remove '+v.name.toLowerCase()+' from '+KedderPig.rooms[room].name,()=>run({type:'shop-clear',room,category:cat}),!item,'clear-'+cat));return row}));
  replace($('shopCatalog'),Object.values(S.catalog).filter(d=>d.category===category).map(d=>{
   const own=s.owned.includes(d.id),placed=s.placements[room]?.[d.category]===d.id,card=el('div','shop-item'),swatch=el('div','shop-swatch',d.category==='wallpaper'||d.category==='curtains'?'':d.icon);swatch.style.background=d.pattern;swatch.dataset.category=d.category;card.append(swatch,el('strong','',d.name),el('small','',placed?'Placed here':own?'Owned — reusable':d.price+' cozy coins'));
   card.append(own?btn(placed?'Placed':'Place','Place '+d.name+' in '+KedderPig.rooms[room].name,()=>run({type:'shop-place',id:d.id,room}),placed,'place-'+d.id):btn('Buy · '+d.price,'Buy '+d.name+' for '+d.price+' cozy coins',()=>run({type:'shop-buy',id:d.id}),s.coins<d.price,'buy-'+d.id));return card;
  }));
 }
 for(const b of root.querySelectorAll('[data-shop-category]'))b.onclick=()=>{category=b.dataset.shopCategory;render(tracker.read())};
 $('shopRoomSelect').addEventListener('change',()=>{room=$('shopRoomSelect').value;render(tracker.read())});
 return {render};
}
return{mount,decorate};
});
