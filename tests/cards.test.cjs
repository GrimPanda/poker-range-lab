'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{boardInfo}=require('../hand-eval.js');
const app=fs.readFileSync(__dirname+'/../app.js','utf8');
const start=app.indexOf(";(()=>{\nconst ranks='AKQJT98765432'"),end=app.indexOf("\n})();",start);
assert(start>=0&&end>start);const src=app.slice(start,end+6);
function harness(initial){
 const storage=new Map([['range-exact-cards',JSON.stringify(initial)],['range-selected-hand','53o']]),els=new Map(),events=[],listeners={};
 class E{constructor(){this.children=[];this.attrs={};this.style={};this.classList={toggle(){}};this.hidden=false;this.disabled=false}
 append(...c){this.children.push(...c)} replaceChildren(...c){this.children=c}setAttribute(k,v){this.attrs[k]=v}addEventListener(){} }
 const $=id=>{if(!els.has(id))els.set(id,new E());return els.get(id)};
 const document={createElement:()=>new E(),addEventListener:(t,f)=>listeners[t]=f,dispatchEvent:e=>{events.push(e.type);listeners[e.type]?.(e)}};
 const context={document,$,KedderStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Event:class{constructor(t){this.type=t}},selected:'53o',showDetail(){},JSON,Math};
 vm.createContext(context);vm.runInContext(src,context);
 const cards=()=>JSON.parse(storage.get('range-exact-cards'));
 const button=(i,n)=>$(i<5?'boardSlots':'heroSlots').children[i<5?i:i-5].children[n];
 const clear=i=>button(i,1).onclick();
 function replace(i,r,s){button(i,0).onclick();$('pickerTargets').children.find(b=>b.textContent===r).onclick();$('pickerTargets').children.find(b=>b.textContent===s).onclick()}
 return {cards,button,clear,replace,events,storage,$};
}
const flop=['J♥','4♥','A♣',null,null,'3♣','5♥'],turn=[...flop];turn[3]='2♦';
let x=harness(turn);assert.equal(x.button(3,1).attrs['aria-label'],'Clear turn card');assert.equal(x.button(4,1).hidden,true);assert.equal(x.button(4,1).disabled,true);
x.clear(3);assert.deepEqual(x.cards(),flop);assert.equal(boardInfo(x.cards()).street,1);assert(x.button(3,1).hidden);
const cnt=x.events.length;x.clear(3);assert.equal(x.events.length,cnt);
x.replace(3,'2','♦');assert.deepEqual(x.cards(),turn);
x.clear(1);assert.equal(x.cards()[1],null);assert.equal(x.cards()[0],'J♥');assert.equal(x.cards()[2],'A♣');assert.equal(x.cards()[3],'2♦');assert.equal(x.cards()[5],'3♣');assert.equal(boardInfo(x.cards()).valid,false);
x.replace(1,'4','♥');assert.deepEqual(x.cards(),turn);
x.clear(5);assert.equal(x.cards()[5],null);assert.equal(x.cards()[6],'5♥');assert.equal(x.storage.has('range-selected-hand'),false);assert.equal(x.button(5,1).attrs['aria-label'],'Clear pocket card 1');
x.replace(5,'3','♣');assert.deepEqual(x.cards(),turn);
const river=[...turn];river[4]='9♠';x=harness(river);x.clear(3);const gap=x.cards();assert.equal(gap[3],null);assert.equal(gap[4],'9♠');assert.equal(gap[5],'3♣');assert.equal(boardInfo(gap).valid,false);assert.equal(boardInfo(gap).issue,'turn');assert.equal(boardInfo(gap).street,1);
x.replace(3,'2','♦');assert.deepEqual(x.cards(),river);assert(x.events.every(t=>t==='exact-cards-changed'),'Individual correction must never dispatch a journal event');
console.log('PASS: seven accessible single-card clear buttons; turn resets to flop, empty clear no-op, one flop/pocket replacement, river gap stays in original slot, no journal writes.');
