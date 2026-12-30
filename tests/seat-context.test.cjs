'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
function slice(start,end){const a=app.indexOf(start),b=app.indexOf(end,a+start.length);assert(a>=0&&b>a,'Missing source anchor: '+start);return app.slice(a,b)}
const core=slice('const tableSize=','let selected=null;');
const ui=slice('function updatePositionButtons(){','function calculate(){');
const POS=['UTG','UTG+1','MP','Lojack','Hijack','Cutoff','Button','Small Blind','Big Blind'];
function harness(old={},n=8){
 const map=new Map(Object.entries(old)),writes=[],listeners={},E=(id)=>({id,value:'',textContent:'',hidden:false,disabled:false,options:[],replaceChildren(...items){this.options=items},add(v){this.options.push(v)},querySelectorAll(){return this.children||[]},dispatchEvent(e){emit(e.type,e)}});
 const els={positions:E('positions'),opener:E('opener'),simplePosition:E('simplePosition'),players:E('players'),style:E('style'),rangeIntensity:E('rangeIntensity'),activeContext:E('activeContext'),playerCount:E('playerCount'),seatContextHint:E('seatContextHint')};
 els.positions.children=Array.from({length:9},(_,i)=>E(i));els.opener.options=Array.from({length:8},(_,i)=>E(i));
 function emit(event,info={}){for(const f of listeners[event]||[])f(info)}
 const storage={getItem:k=>map.get(k)||null,setItem(k,v){writes.push(k);map.set(k,v+'')}};
 const context={POS,Option:class{constructor(text,value){this.textContent=text;this.value=value}},Event:class{constructor(type){this.type=type}},document:{addEventListener(t,f){(listeners[t]??=[]).push(f)}},$:id=>els[id],localStorage:storage,KedderStorage:storage,Number,String,Math,Array,Boolean,JSON,console};
 vm.createContext(context);
 vm.runInContext('let players='+n+',pos=0,opener=6;const autoStyle=n=>n<=2?"loose":n<=5?"balanced":"tight";let style=autoStyle(players);function render(){KedderStorage.setItem("range-lab-v1",JSON.stringify({pos,opener,seatContext:seatStateForSave()}))}'+core+ui+'; adjustSeats();',context);
 function x(s){return vm.runInContext(s,context)}
 return {map,els,writes,emit,x,active(v){els.players.oninput({target:{value:String(v)}})},seat(v){return x('chooseSeat('+JSON.stringify(v)+')')},state(){return JSON.parse(x('JSON.stringify(seatContext)'))}};
}
const a=harness();
for(let n=1;n<=8;n++){a.active(n);assert.equal(a.state().table,n+1);assert.equal(a.els.simplePosition.options.length,n+2);assert.equal(a.els.positions.children.filter(c=>!c.hidden).length,n+1)}
a.active(1);assert.equal(a.els.simplePosition.options[1].textContent,'Button / Small Blind');a.seat(7);assert.equal(a.x('seatLabel()'),'Button / Small Blind');a.active(8);a.seat(0);assert.equal(a.state().seat,0);a.emit('journal-action');a.active(1);assert.deepEqual(a.state(),{table:9,seat:0,locked:true});assert.equal(a.x('pos'),0);assert.equal(a.x('players'),1);assert.equal(a.x('style'),'tight');assert.equal(a.seat(8),false);assert(a.els.simplePosition.disabled);assert.equal(a.els.simplePosition.options.length,10);assert.equal(a.els.players.max,'8');
a.active(3);assert.equal(a.state().table,9);assert.equal(a.x('players'),3);let data=Object.fromEntries(a.map);const saved=harness(data,3);assert.deepEqual(saved.state(),{table:9,seat:0,locked:true});assert.equal(saved.x('pos'),0);
a.emit('journal-new-hand');assert.deepEqual(a.state(),{table:9,seat:null,locked:false});assert.equal(a.x('players'),8);assert(!a.els.simplePosition.disabled);a.active(1);assert.equal(a.state().table,2);
let b=harness();b.active(3);b.seat(5);assert.equal(b.x('seatLabel()'),'UTG');b.map.set('range-exact-cards',JSON.stringify(['A♠','2♠','3♠',null,null,null,null]));b.emit('exact-cards-changed');b.active(1);assert.equal(b.state().table,4);assert.equal(b.state().seat,5);assert(b.state().locked);assert.equal(b.x('seatLabel()'),'UTG');b.active(8);assert.equal(b.x('players'),3);assert.equal(b.els.players.max,'3');
let c=harness();c.active(2);c.emit('journal-action');assert(c.state().locked);assert.equal(c.state().seat,null);assert(c.seat(6));assert(!c.seat(8));
let oldJournal=JSON.stringify({current:'abc',hands:[{id:'abc',actions:[{position:'Lojack'}]}]});let old=harness({'kedder-journal-v1':oldJournal,'kedder-learning-seat':'8'},1);assert.deepEqual(old.state(),{table:6,seat:3,locked:true});assert.equal(old.map.get('kedder-journal-v1'),oldJournal);assert(!old.writes.includes('kedder-journal-v1'));
let malformed=harness({'kedder-journal-v1':'{"hands":{}}','range-exact-cards':'"foo"'},3);assert.equal(malformed.state().locked,false);
assert.equal((app.match(/function updatePositionButtons\(/g)||[]).length,1);assert(!app.includes('function syncSeat(){'),'Legacy redundant builder remains');
console.log('PASS: 2–9 seat options; combined heads-up button; table/seat/style lock through folds and refresh; flop/action lock; restored new-hand table count; missing-seat assignment; legacy journal undamaged; malformed state; one position builder.');