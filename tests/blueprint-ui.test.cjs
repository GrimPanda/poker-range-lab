'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),UI=require('../pig-blueprint-ui.js');
const material={twine:{name:'Twine'},lumber:{name:'Lumber'},flax:{name:'Flax'}},tile=(id,label)=>({id,label,icon:'◇'});
const path=[{prompt:'Add first twine',options:[tile('twine','Twine'),tile('flax','Flax')],answer:'twine'},{prompt:'Add second twine',options:[tile('twine','Twine'),tile('flax','Flax')],answer:'twine'},{prompt:'Add lumber',options:[tile('lumber','Lumber'),tile('flax','Flax')],answer:'lumber'},{prompt:'Finish',options:[tile('weave','Weave'),tile('flax','Flax')],answer:'weave'}];
const pig={population:w=>w.residents},jobs={assemblySteps:id=>id==='cushion'?path:[],materials:material},shop={};
let world={chapter:2,room:'workshop',jobs:{roles:{pup:'crafter'},inventory:{twine:0,lumber:0},crafted:{},assembly:null},residents:[{id:'pup',adult:true,room:'workshop'}],shop:{owned:[],placements:{hay:{}}}};
let calls=[],opened=[],failNext=false;
const tracker={read:()=>({world})};
class N{constructor(tag,doc){this.tagName=tag;this.doc=doc;this.children=[];this.dataset={};this.attrs={};this.style={};this.className='';this.hidden=false;this.disabled=false;this.inert=false;this._text='';this.events={};this.classList={add:x=>{if(!this.className.split(' ').includes(x))this.className+=' '+x},remove:x=>{this.className=this.className.split(' ').filter(y=>y!==x).join(' ')},toggle:(x,on)=>{if(on)this.classList.add(x);else this.classList.remove(x)}}}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join('')}set textContent(v){this._text=String(v);this.children=[]}
 set innerHTML(v){this.html=v}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}replaceChildren(...nodes){for(const n of this.children)n.parent=null;this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v)}removeAttribute(k){delete this.attrs[k]}
 get isConnected(){return !!this.parent||this===this.doc.dialog}contains(n){return this===n||this.children.some(x=>x.contains(n))}
 querySelectorAll(select){let acc=[];for(const n of this.children){if(select.split(',').some(s=>n.matches(s.trim())))acc.push(n);acc.push(...n.querySelectorAll(select))}return [...new Set(acc)]}
 matches(s){if(s==='[data-bp-focus]')return this.dataset.bpFocus!==undefined;if(s==='button:not([disabled])')return this.tagName==='button'&&!this.disabled;if(s==='.bp-choice:not([disabled])')return this.className.split(' ').includes('bp-choice')&&!this.disabled;if(s==='.bp-primary:not([disabled])')return this.className.split(' ').includes('bp-primary')&&!this.disabled;if(s[0]==='.')return this.className.split(' ').includes(s.slice(1));return false}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 focus(){this.doc.activeElement=this}remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null}
 cloneNode(deep){const c=new N(this.tagName,this.doc);c.className=this.className;c._text=this._text;c.attrs={...this.attrs};if(deep)c.append(...this.children.map(n=>n.cloneNode(true)));return c}
 addEventListener(n,f){(this.events[n]??=[]).push(f)}removeEventListener(n,f){this.events[n]=(this.events[n]||[]).filter(x=>x!==f)}
 fire(n,e){for(const f of this.events[n]||[])f(e)}
 hasPointerCapture(){return false}setPointerCapture(){}releasePointerCapture(){}
 getBoundingClientRect(){return {left:100,right:180,top:100,bottom:180}}
}
class Doc{constructor(){this.events={};this.dialog=new N('dialog',this);this.shell=new N('div',this);this.shell.className='pig-house-shell';this.dialog.append(this.shell);this.activeElement=new N('button',this);this.shell.append(this.activeElement)}createElement(t){return new N(t,this)}getElementById(id){return id==='pigHouseDialog'?this.dialog:null}addEventListener(n,f){(this.events[n]??=[]).push(f)}removeEventListener(n,f){this.events[n]=(this.events[n]||[]).filter(x=>x!==f)}fire(n,e){for(const f of this.events[n]||[])f(e)}}
const doc=new Doc();let ui,focus=doc.activeElement;
async function act(a){calls.push(a);if(failNext){failNext=false;return {saved:false}}const j=world.jobs;
 if(a.type==='job-sample-cushion'){if(j.sampleClaimed)return {error:'Already claimed'};j.sampleClaimed=true;j.inventory.twine+=2;j.inventory.lumber+=1}
 else if(a.type==='job-assemble-start'){j.assembly={recipe:'cushion',step:0}}
 else if(a.type==='job-assemble-step'){assert.equal(a.step,j.assembly.step);if(a.choice!==path[a.step].answer)return {error:'Wrong piece'};if(++j.assembly.step===4){j.assembly=null;j.inventory.twine-=2;j.inventory.lumber-=1;j.crafted.cushion=1;world.shop.owned.push('toys-woven-cushion')}}
 else if(a.type==='shop-place'){assert.equal(a.room,'hay');world.shop.placements.hay.toys=a.id}
 ui.render(tracker.read());return {saved:true,message:'Saved'};
}
ui=UI.mount({doc,tracker,act,pig,jobs,shop,openShop:()=>opened.push('shop'),openNursery:()=>opened.push('nursery'),openWorkshop:()=>opened.push('workshop'),openMain:()=>opened.push('main'),reduced:()=>true});
const get=()=>doc.dialog.querySelector('.bp-overlay'),buttons=()=>get().querySelectorAll('button:not([disabled])'),by=(key)=>buttons().find(n=>n.dataset.bpFocus===key),slots=()=>get().querySelectorAll('.bp-slot'),board=()=>get().querySelector('.bp-blueprint-board'),draft=()=>get().querySelector('.bp-draft'),note=()=>get().querySelector('.bp-stage-note');
(async()=>{
 let m=UI.viewModel(world,pig,jobs);assert(m.canGrant&&!m.canStart);assert.equal(ui.open('tunnel'),false);assert(ui.open('cushion'));assert(doc.shell.inert);
 assert(by('sample'));failNext=true;await by('sample').onclick();assert.equal(world.jobs.inventory.twine,0);assert(by('sample'));assert.match(get().querySelector('.bp-status').textContent,/could not be saved/);await by('sample').onclick();assert.equal(world.jobs.inventory.twine,2);assert(!by('sample'));assert.equal(calls.filter(a=>a.type==='job-sample-cushion').length,2);
 assert(by('begin'));await by('begin').onclick();assert.equal(slots().filter(s=>s.dataset.filled==='true').length,0);assert.equal(board().dataset.stage,'0');assert.equal(draft().html,UI.blueprintArt(0));assert.match(note().textContent,/first side/);assert.match(get().querySelector('.bp-stock-note').textContent,/until.*finished/);
 await by('choice-flax').onclick();assert.equal(world.jobs.assembly.step,0);assert.equal(world.jobs.inventory.twine,2);assert.equal(board().dataset.stage,'0');assert.equal(draft().html,UI.blueprintArt(0));
 const b=by('choice-twine');const pointer={button:0,isPrimary:true,pointerId:1,clientX:260,clientY:210,preventDefault(){}};
 b.fire('pointerdown',pointer);doc.fire('pointermove',{...pointer,clientX:140,clientY:140});doc.fire('pointerup',{...pointer,clientX:140,clientY:140});
 // resolve asynchronous run; tap immediate synthetic click is suppressed
 await new Promise(r=>setImmediate(r));assert.equal(world.jobs.assembly.step,1);assert.equal(slots().filter(s=>s.dataset.filled==='true').length,1);assert.equal(board().dataset.stage,'1');assert.equal(draft().html,UI.blueprintArt(1));assert.match(note().textContent,/second side/);assert.match(get().querySelector('.bp-stock-placed').textContent,/1 \/ 2/);ui.close();assert(!doc.shell.inert);assert.equal(doc.activeElement,focus);ui.open();assert.equal(slots().filter(s=>s.dataset.filled==='true').length,1);assert.equal(draft().html,UI.blueprintArt(1));
 await new Promise(r=>setTimeout(r,410));await by('choice-twine').onclick();assert.equal(slots().filter(s=>s.dataset.filled==='true').length,2);assert.equal(draft().html,UI.blueprintArt(2));assert.match(note().textContent,/Fit the frame/);await by('choice-lumber').onclick();assert.equal(slots().filter(s=>s.dataset.filled==='true').length,3);assert.equal(draft().html,UI.blueprintArt(3));assert(get().querySelector('.bp-weave-center'));assert.match(note().textContent,/Weave the cushion/);assert.equal(world.jobs.inventory.twine,2);await by('choice-weave').onclick();assert.equal(world.jobs.inventory.twine,0);assert.equal(world.jobs.inventory.lumber,0);assert(world.jobs.crafted.cushion);assert(get().querySelector('.bp-finished-art'));assert(by('place'));
 world.shop.placements.hay.toys='toy-different';ui.render(tracker.read(),true);assert(!by('place'));assert(by('shop'));world.shop.placements.hay={};ui.render(tracker.read(),true);await by('place').onclick();assert.equal(world.shop.placements.hay.toys,'toys-woven-cushion');assert(by('visit-main'));await by('visit-main').onclick();assert.deepEqual(opened,['main']);assert(!doc.shell.inert);
 // a new player cannot assemble without a crafter physically present
 world.jobs={roles:{pup:'crafter'},inventory:{twine:2,lumber:1},crafted:{},assembly:null,sampleClaimed:true};world.residents[0].room='hay';world.shop={owned:[],placements:{hay:{}}};ui.open();assert(!by('begin'));assert(by('move-crafter'));assert(!by('nursery'));await by('move-crafter').onclick();assert.deepEqual(opened,['main','workshop']);world.jobs.roles={};ui.open();assert(!by('begin'));assert(by('nursery'));ui.close();
 const css=fs.readFileSync(__dirname+'/../style.css','utf8');assert.match(css,/#pigHouseDialog \.bp-choice/);assert.match(css,/prefers-reduced-motion/);
 console.log('PASS: sample once, canonical step 0–3 with real simulated pointer drag, incorrect choice free, persisted slot rendering on reopen, final material debit, safe placement, no crafter gate, inert/focus, reduced-motion CSS');
})().catch(e=>{console.error(e);process.exitCode=1});
