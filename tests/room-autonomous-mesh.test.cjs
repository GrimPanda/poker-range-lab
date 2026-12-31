'use strict';
const assert=require('node:assert/strict'),R=require('../pig-room3d.js');
class E{constructor(tag){this.tag=tag;this.children=[];this.parentElement=null;this.dataset={};this.className='';this.attrs={};this.hidden=false;this.textContent='';this.style={setProperty(k,v){this[k]=v}};this.events={};this.isConnected=true;this.classList={add:s=>{if(!this.className.split(' ').includes(s))this.className=(this.className+' '+s).trim()},remove:(...ss)=>this.className=this.className.split(' ').filter(x=>!ss.includes(x)).join(' '),toggle:(s,f)=>f?this.classList.add(s):this.classList.remove(s),contains:s=>this.className.split(' ').includes(s)}}
 get nextSibling(){const p=this.parentElement;return p?.children[p.children.indexOf(this)+1]||null}
 append(...xs){for(const c of xs){c.remove();c.parentElement=this;this.children.push(c)}}
 before(n){this.parentElement?.insertBefore(n,this)}
 insertBefore(n,ref){n.remove();const i=ref?this.children.indexOf(ref):-1;n.parentElement=this;this.children.splice(i<0?this.children.length:i,0,n)}
 replaceChildren(...xs){this.children.forEach(x=>x.parentElement=null);this.children=[];this.append(...xs);this.rebuilds=(this.rebuilds||0)+1}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null}
 setAttribute(k,v){this.attrs[k]=v}
 contains(x){return x===this||this.children.some(c=>c.contains(x))}
 addEventListener(k,f){this.events[k]=f}
 querySelectorAll(sel){return this.children.flatMap(c=>{let match=sel.startsWith('.')?c.className.split(' ').includes(sel.slice(1)):sel.startsWith('[data-')?c.dataset[sel.slice(6,-1).replace(/-([a-z])/g,(_,m)=>m.toUpperCase())]!==undefined:c.tag===sel;return [...(match?[c]:[]),...c.querySelectorAll(sel)]})}
 querySelector(sel){return this.querySelectorAll(sel)[0]}
 closest(sel){return this.tag===sel?this:this.parentElement?.closest(sel)||null}
 focus(){doc.activeElement=this}}
const modal=new E('dialog'),shell=new E('main'),scene=new E('div'),tail=new E('div'),care=new E('div'),feed=new E('button'),play=new E('button'),doc=new E('doc');modal.append(shell);shell.append(scene,tail,care);care.append(feed,play);doc.activeElement=scene;let nextFrame=1,frames=new Map();doc.defaultView={CSS:{supports:()=>true},requestAnimationFrame:fn=>{const id=nextFrame++;frames.set(id,fn);return id},cancelAnimationFrame:id=>frames.delete(id)};function advanceFrame(at){const pending=[...frames.values()];frames.clear();for(const fn of pending)fn(at)}doc.createElement=t=>new E(t);doc.getElementById=id=>id==='pigHouseFeed'?feed:id==='pigHousePlay'?play:null;

let clock=1000,timerId=1,timers=new Map(),draws=[],destroyed=0;
const realSet=setTimeout,realClear=clearTimeout,realNow=Date.now;
global.setTimeout=(fn,ms)=>{const id=timerId++;timers.set(id,{fn,at:clock+ms});return id};
global.clearTimeout=id=>timers.delete(id);Date.now=()=>clock;
global.KedderRoomMesh={mount:()=>({render(plan,cam){draws.push({positions:JSON.parse(JSON.stringify(plan.residentPositions)),follow:cam.follow?.id||null});return true},needsFrame:()=>false,destroy(){destroyed++}})};
const w={chapter:2,room:'hay',activeId:'maple',decor:'classic',garden:{inventory:{carrot:3}},careByResident:{},shop:{placements:{hay:{},workshop:{},nursery:{}}},jobs:{roles:{},tasks:{reserved:{kind:'crafter'}},training:{trainee:{}},inventory:{},log:[]}};
const state={world:w},api={rooms:{hay:{name:'Main room',icon:'🏠'},nursery:{name:'Nursery',icon:'🐾'},workshop:{name:'Workshop',icon:'🛠'}},roomName:(w,id)=>id,availableRooms:()=>['hay','nursery','workshop'],population:()=>['maple','idle','reserved','trainee'].map(id=>({id,name:id,room:'hay',variant:'original',trait:'Curious',adult:true}))},shop={catalog:{},slotFor:()=>null};
let reduce=false,ui;
try{
 ui=R.mount({doc,scene,tracker:{read:()=>state},api,shop,picture:()=>'<svg/>',greet:()=>{},enterRoom:()=>{},act:async()=>({error:'denied'}),reduced:()=>reduce});
 ui.open('hay',state,{autoWalk:true});
 const panel=ui.overlayHost(),walker=panel.querySelector('.room3d-walk-toggle');
 function advance(n){for(let i=0;i<n;i++){clock+=33;for(const [id,t] of [...timers])if(t.at<=clock){timers.delete(id);t.fn()}advanceFrame(clock)}}
 function last(){return draws.at(-1)}
 const start=last();assert.equal(start.follow,'maple');
 advance(170);const end=last();assert.equal(end.follow,'maple');
 for(const id of ['maple','reserved','trainee'])assert.deepEqual([start.positions[id].x,start.positions[id].z],[end.positions[id].x,end.positions[id].z]);
 const samples=draws.map(d=>d.positions.idle).filter(Boolean);const distinct=new Set(samples.map(p=>p.x.toFixed(2)+','+p.z.toFixed(2)));assert(distinct.size>6,'WebGL must receive continuous idle resident positions, not only a CSS teleport: '+distinct.size);
 for(let i=1;i<samples.length;i++)assert(Math.hypot(samples[i].x-samples[i-1].x,samples[i].z-samples[i-1].z)<9,'bounded per-frame motion');
 walker.onclick();const managerFirst=draws.length;advance(150);assert.equal(last().follow,null);assert(new Set(draws.slice(managerFirst).map(d=>d.positions.idle.x.toFixed(2)+','+d.positions.idle.z.toFixed(2))).size>2,'manager continues autonomous redraw');
 reduce=true;const before=last().positions.idle;advance(160);assert.deepEqual([last().positions.idle.x,last().positions.idle.z],[before.x,before.z]);ui.close(false);let n=draws.length;advance(100);assert.equal(draws.length,n);assert.equal(destroyed,1);
 console.log('PASS WebGL draws gradual autonomous motion in Walk and manager, excludes controlled, busy and training, obeys reduced motion, cleans up');
}finally{if(ui)ui.close(false);global.setTimeout=realSet;global.clearTimeout=realClear;Date.now=realNow;delete global.KedderRoomMesh}
