'use strict';const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('../pig-garden.js'),U=require('../pig-garden-ui.js');global.KedderGarden=G;global.KedderGardenWalk=require('../pig-garden-walk.js');global.KedderPig={population:()=>[{id:'maple',name:'Maple',variant:'original',trait:'Curious',adult:true}]};
class E{constructor(tag){this.tag=tag;this.children=[];this.parentElement=null;this.dataset={};this.className='';this.attrs={};this.hidden=false;this.textContent='';this.style={setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}};this.events={};this.isConnected=true;this.classList={add:s=>{if(!this.className.split(' ').includes(s))this.className=(this.className+' '+s).trim()},remove:(...ss)=>this.className=this.className.split(' ').filter(x=>!ss.includes(x)).join(' '),toggle:(s,f)=>f?this.classList.add(s):this.classList.remove(s),contains:s=>this.className.split(' ').includes(s)}}
 get nextSibling(){const p=this.parentElement;return p?.children[p.children.indexOf(this)+1]||null}
 append(...xs){for(const c of xs){c.remove();c.parentElement=this;this.children.push(c)}}
 before(n){this.parentElement?.insertBefore(n,this)}
 after(n){this.parentElement?.insertBefore(n,this.nextSibling)}
 get firstChild(){return this.children[0]||null}
 insertBefore(n,ref){n.remove();const i=ref?this.children.indexOf(ref):-1;n.parentElement=this;this.children.splice(i<0?this.children.length:i,0,n)}
 replaceChildren(...xs){this.children.forEach(x=>x.parentElement=null);this.children=[];this.append(...xs);this.rebuilds=(this.rebuilds||0)+1}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null}
 setAttribute(k,v){this.attrs[k]=v}
 contains(x){return x===this||this.children.some(c=>c.contains(x))}
 addEventListener(k,f){this.events[k]=f}
 removeEventListener(k){delete this.events[k]}
 getBoundingClientRect(){const x=parseFloat(this.style.left)||(this.className.includes('garden-plot-select')?80+Number(this.dataset.gardenFocus?.slice(-1)||0)*80:80),y=parseFloat(this.style.top)||(this.className.includes('garden-plot-select')?250:120);return {left:x-30,right:x+30,top:y-25,bottom:y+25,width:60,height:50}}
 querySelectorAll(sel){return this.children.flatMap(c=>{let match=sel.startsWith('.')?c.className.split(' ').includes(sel.slice(1)):sel.startsWith('[data-')?c.dataset[sel.slice(6,-1).replace(/-([a-z])/g,(_,m)=>m.toUpperCase())]!==undefined:c.tag===sel;return [...(match?[c]:[]),...c.querySelectorAll(sel)]})}
 querySelector(sel){return this.querySelectorAll(sel)[0]}
 closest(sel){return this.tag===sel?this:this.parentElement?.closest(sel)||null}
 focus(){doc.activeElement=this}}


const doc=new E('doc'),root=new E('section'),ids={pigGardenPanel:root};doc.createElement=t=>new E(t);doc.getElementById=id=>ids[id];doc.activeElement=root;let clock=1000,frames=new Map(),serial=0;const oldNow=Date.now;Date.now=()=>clock;doc.defaultView={matchMedia:()=>({matches:true}),requestAnimationFrame:f=>{frames.set(++serial,f);return serial},cancelAnimationFrame:id=>frames.delete(id)};let moveUI=false,subscriptions=[];doc.defaultView.KedderMoveUI={get:()=>moveUI,set:v=>{moveUI=v;subscriptions.forEach(fn=>fn(v))},subscribe:fn=>{subscriptions.push(fn);return()=>{subscriptions=subscriptions.filter(x=>x!==fn)}}};function advance(n=1){for(let i=0;i<n;i++){clock+=50;const pending=[...frames.values()];frames.clear();for(const f of pending)f(clock)}}
function add(id,parent,tag='div'){const n=new E(tag);ids[id]=n;parent.append(n);return n}
const vista=add('gardenVista',root),tabs=new E('nav');root.append(tabs);for(const k of ['grow','wander','make']){const b=new E('button');b.dataset.gardenTab=k;tabs.append(b)}const grow=add('gardenGrow',root),wander=add('gardenWander',root),make=add('gardenMake',root);for(const id of ['gardenExplorerPig','gardenExplorerName','gardenKeepsakeArt','gardenBreadCrumb'])add(id,vista);const practice=new E('div');grow.append(practice);for(const id of ['practiceGardenBalance','practiceSeedShop'])add(id,practice);add('gardenSeeds',grow);add('gardenBeds',grow);for(const id of ['gardenBasket','gardenNotice'])add(id,root);for(const id of ['gardenSpots','gardenSpotTitle','gardenSpotDescription','gardenForageFind','gardenForageButton'])add(id,wander);for(const id of ['gardenRecipes','gardenNaturalView','gardenGiftFriend','gardenGiftCrop','gardenGiftButton','gardenFriendship'])add(id,make);

const Pig=require('../pig-progress.js'),Shop=require('../pig-decor-shop.js'),ShopUI=require('../pig-decor-ui.js'),vm=require('node:vm');
global.KedderPig=Pig;global.KedderDecorShop=Shop;
E.prototype.scrollIntoView=function(){this.scrolled=true};
const base=Pig.seed(null,1700000000000,false,2);
let w=base,actions=[];
const act=async a=>{actions.push(a);const r=Pig.evolveWorld(w.world,a,{at:1700000000000});if(r.changed)w={...w,world:r.world};return {...r,state:w,saved:true}};
const shop=add('pigShopPanel',root),shell=new E('main'),nav=new E('nav'),guide=add('pigGuide',shell),explore=add('pigExplorePanel',shell);shell.append(nav,root,shop);doc.append(shell);const shopTab=new E('button');shopTab.dataset.pigTab='shop';nav.append(shopTab);const homeTab=new E('button');homeTab.dataset.pigTab='explore';nav.append(homeTab);
for(const id of ['pigFriendsPanel','pigFamilyPanel','pigAlbumPanel','pigChapterNotice','pigChapterArchive','pigTrailTitle','pigDownloadRecovery'])add(id,shell);
const select=add('shopRoomSelect',shop,'select');select.options=['hay','nursery','workshop'].map(v=>({value:v}));select.value='hay';
for(const id of ['shopWallet','shopOwned','shopRoomName','shopRoomPreview','shopRoomSlots','shopCatalog','shopNotice'])add(id,shop);
ids.shopRoomPreview.ownerDocument=doc;ids.shopRoomPreview.style.removeProperty=function(k){delete this[k]};
const garden=U.mount({doc,tracker:{read:()=>w},act,picture:()=>'<svg/>',returnHome:()=>{}});
const shopUI=ShopUI.mount({doc,tracker:{read:()=>w},act});
const navSource=fs.readFileSync(__dirname+'/../pig-world-ui.js','utf8');
const fn=name=>navSource.split('\n').find(line=>line.startsWith(' function '+name+'('));
const navigation=vm.runInNewContext('(()=>{let currentTab="explore",roomTicket=0,chapterLater=false;const $=id=>ids[id],closeJobs=()=>{},enterRoom=()=>{},scene={querySelectorAll:()=>[]};'+fn('switchPanels')+fn('setTab')+fn('renderChapter')+';for(const b of doc.querySelectorAll("[data-pig-tab]"))b.onclick=()=>setTab(b.dataset.pigTab);return {renderChapter}})()',{
 ids,doc:{querySelectorAll:s=>s==='[data-pig-tab]'?[shopTab,homeTab]:[],querySelector:s=>s==='[data-pig-tab=shop]'?shopTab:null},shell,tracker:{read:()=>w,chapterBackup:()=>null},KedderPig:Pig,gardenUI:garden,shopUI,room3d:{close(){}},blueprint:{close(){}},
});
(async()=>{ids.pigTrailTitle.closest=()=>ids.pigTrailTitle;navigation.renderChapter(w);assert.equal(w.world.chapter,2);assert.equal(Object.keys(w.world.jobs.roles).length,0);assert.equal(shopTab.disabled,false);shopTab.onclick();assert.equal(shop.hidden,false);assert.equal(explore.hidden,true);assert.equal(shop.nextSibling,guide);assert.equal(actions.length,0);const buy=()=>ids.shopCatalog.querySelectorAll('button').find(b=>b.dataset.shopFocus==='buy-wallpaper-gingham');assert(buy().disabled);w={...w,world:{...w.world,shop:Shop.earn(w.world.shop,10)}};shopUI.render(w);assert(!buy().disabled);await buy().onclick();assert.equal(w.world.shop.coins,7);assert(w.world.shop.owned.includes('wallpaper-gingham'));shopUI.render(w);const place=ids.shopCatalog.querySelectorAll('button').find(b=>b.dataset.shopFocus==='place-wallpaper-gingham');await place.onclick();assert.equal(w.world.shop.placements.hay.wallpaper,'wallpaper-gingham');
garden.enter();await Promise.resolve();const seedButton=root.querySelector('.garden-field-market'),market=root.querySelector('.garden-seed-market'),before=actions.length;assert(seedButton&&!seedButton.hidden);seedButton.onclick();assert(market.open&&market.scrolled);assert.equal(doc.activeElement,market.querySelector('summary'));assert.equal(actions.length,before);const seedBuy=()=>ids.practiceSeedShop.querySelectorAll('button').find(b=>b.dataset.gardenFocus==='buy-seed-carrot');assert(!seedBuy().disabled);const seedsBefore=w.world.garden.inventory.carrotSeed,coinsBefore=w.world.shop.coins;await seedBuy().onclick();assert.equal(w.world.shop.coins,coinsBefore-5);assert.equal(w.world.garden.inventory.carrotSeed,seedsBefore+3);garden.render(w);assert(seedBuy().disabled);seedButton.onclick();assert(market.open);garden.leave();console.log('PASS: untrained chapter Shop navigation, guide after catalog, real purchase/place; one seed market opens/focuses without action, canonical cottage coin seed purchase and insufficient balance.');})().catch(e=>{console.error(e);process.exitCode=1});
