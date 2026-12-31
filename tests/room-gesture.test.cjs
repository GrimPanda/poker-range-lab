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

const assertLayout=R.doorLayout('workshop',[{id:'hay'},{id:'nursery'}]);
assert.deepEqual(assertLayout.map(d=>[d.id,d.x,d.z,d.inZ,d.yaw]),[['hay',0,180,-1,0],['nursery',190,-180,1,180]]);
assert.deepEqual(R.doorLayout('hay',[{id:'nursery'},{id:'workshop'}]).map(d=>[d.x,d.z,d.yaw]),[[-190,-180,180],[190,-180,180]]);
const shelves=[{x:0,z:-133,w:160,d:64},{x:-180,z:-70,w:110,d:52},{x:180,z:-70,w:110,d:52},{x:-218,z:58,w:63,d:54},{x:212,z:59,w:68,d:53},{x:210,z:133,w:65,d:43},{x:-230,z:145,w:40,d:32}];
const front=R.arrivalSpawn(assertLayout[0],shelves,[],[]);
assert.deepEqual(front,{x:0,z:72},'Front arrival keeps the follow camera clear of door panels');assert(R.canWalk(front.x,front.z,shelves,[]));
assert(R.canWalk(front.x,front.z-36,shelves,[]),'front runway');
const alternate=R.arrivalSpawn(assertLayout[0],shelves,[front],[]);
assert(alternate&&R.canWalk(alternate.x,alternate.z,shelves,[front]));
const blocked=[{x:0,z:0,w:520,d:400}];assert.equal(R.arrivalSpawn(assertLayout[0],blocked,[],[]),null);
assert.equal(R.pinchZoom(1,100,200),1.5);assert.equal(R.pinchZoom(1,100,30),.65);assert.equal(R.pinchZoom(1,0,200),1);
assert.equal(R.orbitCamera({yaw:170,pitch:-20,zoom:1},20,0,0,true).yaw,-170);
let last,meshOpts;global.KedderRoomMesh={mount:opts=>(meshOpts=opts,{render(plan,cam){last=cam;return true},destroy(){},needsFrame:()=>false})};
const w={chapter:2,room:'hay',activeId:'maple',decor:'classic',garden:{inventory:{carrot:3}},careByResident:{},shop:{placements:{hay:{},workshop:{},nursery:{}}},jobs:{roles:{},tasks:{},inventory:{},log:[]}},state={world:w},api={rooms:{hay:{name:'Main room',icon:'🏠'},nursery:{name:'Nursery',icon:'🐾'},workshop:{name:'Workshop',icon:'🛠'}},roomName:(w,id)=>id,availableRooms:()=>['hay','nursery','workshop'],population:()=>[{id:'maple',name:'Maple',room:'hay',variant:'original',trait:'Curious',adult:true}]},shop={catalog:{},slotFor:()=>null};
const ui=R.mount({doc,scene,tracker:{read:()=>state},api,shop,picture:()=>'<svg/>',greet:()=>{},enterRoom:()=>{},act:async()=>({error:'denied'}),reduced:()=>true});ui.open('hay',state,{autoWalk:true});
const panel=ui.overlayHost(),stage=panel.querySelector('.room3d-stage'),canvas=panel.querySelector('.room3d-mesh-canvas'),world=panel.querySelector('.room3d-world');let captured=[];
function touch(id,x,y,type='pointermove',target=canvas){return{type,target,pointerId:id,pointerType:'touch',button:0,clientX:x,clientY:y,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true}}}
stage.setPointerCapture=id=>{captured.push(id);stage.events.lostpointercapture(touch(id,0,0,'lostpointercapture',canvas))}; // transfer implicit touch capture: child bubble must not kill the drag
stage.hasPointerCapture=id=>captured.includes(id);stage.releasePointerCapture=()=>{};
const yaw0=parseFloat(world.style['--r-yaw']),cue=panel.querySelector('.world-gesture-cue');assert(!cue.hidden);assert.equal(cue.dataset.working,'false');assert(ui.walkGround({x:0,z:150}));assert.equal(stage.dataset.walkTargetZ,'150');const dist0=stage.dataset.walkDistance;
stage.events.pointerdown(touch(11,100,120,'pointerdown'));assert(meshOpts.canPick(),'unmoved single touch stays eligible for floor/object tap');
stage.events.pointermove(touch(11,140,121));const yaw1=parseFloat(world.style['--r-yaw']);assert(Math.abs(yaw1-yaw0)>24);assert(!meshOpts.canPick());assert.equal(stage.dataset.walkTargetZ,undefined);assert.equal(cue.dataset.working,'true');advanceFrame(1000);advanceFrame(1050);assert.equal(stage.dataset.walkDistance,dist0,'camera orbit never walks');
stage.events.pointermove(touch(11,180,122));const yaw2=parseFloat(world.style['--r-yaw']);assert(Math.abs(yaw2-yaw1)>24,'second finger-motion update survives bubbled lostpointercapture');
stage.events.pointerup(touch(11,180,122,'pointerup'));assert(!meshOpts.canPick(),'drag release suppresses pick');assert.equal(cue.dataset.working,'false');
stage.events.pointerdown(touch(21,100,120,'pointerdown'));stage.events.pointerdown(touch(22,200,120,'pointerdown'));assert(captured.includes(21)&&captured.includes(22));assert(!meshOpts.canPick());
const z0=last.zoom;stage.events.pointermove(touch(22,250,120));assert(last.zoom>z0);assert(last.zoom<=1.5);stage.events.pointermove(touch(22,120,120));assert(last.zoom<z0);assert(last.zoom>=.50);
stage.events.pointerup(touch(22,120,120,'pointerup'));assert(!meshOpts.canPick(),'remaining pinch finger cannot select an object');const afterPinchYaw=stage.dataset.cameraYaw;stage.events.pointermove(touch(21,160,150));assert.equal(stage.dataset.cameraYaw,afterPinchYaw,'remaining pinch finger cannot orbit');assert.equal(stage.dataset.walkDistance,dist0);
stage.events.pointercancel(touch(21,100,120,'pointercancel'));stage.events.pointerdown(touch(31,190,200,'pointerdown'));assert(meshOpts.canPick(),'true tap after pinch is eligible');stage.events.pointerup(touch(31,190,200,'pointerup'));
assert.equal(R.orbitCamera({yaw:0,pitch:-20,zoom:1},0,0,-2,true,true).zoom,.50);assert.equal(R.orbitCamera({yaw:0,pitch:-20,zoom:1},0,0,-2,true,false).zoom,.65);
const byLabel=label=>panel.querySelectorAll('button').find(b=>b.attrs['aria-label']===label);
byLabel('Room view settings').onclick();assert(last.follow,'opening settings preserves active Walk');const recenter=byLabel('Recenter behind pig');assert(!recenter.hidden&&!recenter.disabled);recenter.onclick();assert.equal(last.yaw,0);assert.equal(stage.dataset.walkDistance,dist0);
const cut=byLabel('Toggle cutaway walls');assert.equal(cut.attrs['aria-pressed'],'true');for(let i=0;i<8;i++)byLabel('Zoom out').onclick();assert.equal(last.zoom,.50);assert(last.cutaway);cut.onclick();assert.equal(last.cutaway,false);assert.equal(last.zoom,.65);for(let i=0;i<8;i++)byLabel('Zoom out').onclick();assert.equal(last.zoom,.65);cut.onclick();assert(last.cutaway);byLabel('Room view settings').onclick();assert(last.follow,'closing settings preserves active Walk');
const label=panel.querySelector('.room3d-walk-ui');label.closest=()=>label;stage.events.pointerdown(touch(41,30,250,'pointerdown',label));assert(meshOpts.canPick(),'joystick subregion excluded from orbit');
assert(ui.walkGround({x:0,z:150}));assert.equal(stage.dataset.walkTargetZ,'150');for(let i=0;i<120;i++)advanceFrame(1100+i*50);assert.equal(stage.dataset.walkTargetZ,undefined,'arrival clears 3D target');ui.close(false);delete global.KedderRoomMesh;console.log('PASS matched front doorway/runway, collision alternatives, single drag preserves capture, two touch IDs pinch bounds, secondary cancellation and genuine tap suppression');
