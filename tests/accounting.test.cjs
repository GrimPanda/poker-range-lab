'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const accounting=require('../accounting.js'),coach=require('../coach.js');
const forced=(seat,blind,street=0)=>accounting.forcedContribution({seat,blind,street});
assert.equal(forced(7,600),300);assert.equal(forced(8,600),600);assert.equal(forced(6,600),0);assert.equal(forced(7,''),null);assert.equal(forced(null,600),null);assert.equal(forced(7,600,1),0);
const due=(history,contribution,blind=600,street=0)=>accounting.forcedCall({history,contribution,blind,street});
assert.equal(due('blinds',300),300);assert.equal(due('limp',600),0);assert.equal(due('blinds',0),600);assert.equal(due('raise',300),0);assert.equal(due('blinds',null),null);assert.equal(due('check',0,600,1),0);
assert.equal(accounting.migrate({street:0,locked:false,paid:300,cost:300}).contributionMode,'manual');
assert.equal(accounting.migrate({street:0,locked:true,paid:300,cost:0}).contributionMode,'recorded');
const src=fs.readFileSync(__dirname+'/../app.js','utf8'),i=src.indexOf(";(()=>{\n const pot=$('pot'),paid=$('heroPosted')"),j=src.indexOf("\n;(()=>{const h=$('betHistory')",i);assert(i>=0&&j>i);const tracker=src.slice(i,j);
const ji=src.indexOf(";(()=>{const key='kedder-journal-v1'"),jj=src.indexOf('\n',ji),journal=src.slice(ji,jj);
function harness(snapshot={}){
 const disk=new Map(Object.entries(snapshot.disk||{})),events=new Map(),els=new Map(),classes=new Set();
 const seatContext={seat:snapshot.seat??7,table:9,locked:snapshot.locked||false};
 class El{
  constructor(){this.children=[];this.listeners={};this.dataset={};this.value='';this.textContent='';this.hidden=false;this.disabled=false}
  append(n){this.children.push(n)}replaceChildren(...n){this.children=n}setAttribute(){}addEventListener(t,f){(this.listeners[t]??=[]).push(f)} dispatchEvent(e){for(const f of this.listeners[e.type]||[])f(e)}
  get text(){return this.textContent+' '+this.children.map(x=>x.text).join(' ')}
 }
 const $=id=>{if(!els.has(id))els.set(id,new El());return els.get(id)};
 const document={createElement:()=>new El(),addEventListener(t,f){if(!events.has(t))events.set(t,[]);events.get(t).push(f)},dispatchEvent(e){for(const f of events.get(e.type)||[])f(e)},body:{classList:{contains:k=>k==='learning-mode'||classes.has(k),toggle(k,v){v?classes.add(k):classes.delete(k)},remove:k=>classes.delete(k)}}};
 const storage={getItem:k=>disk.get(k)||null,setItem:(k,v)=>disk.set(k,v),hasIssue:()=>false};
 class Event{constructor(type){this.type=type}}class CustomEvent extends Event{constructor(type,o){super(type);this.detail=o.detail}}
 const base={pot:'900',heroPosted:'0',amount:'0',betHistory:'unknown',bigBlindSize:'600',simplePosition:String(seatContext.seat),units:'$',appMode:'learning',journalPeriod:'all',handResult:'',actualAction:'',actualAmount:'0'};
 Object.assign(base,snapshot.fields||{});for(const [k,v] of Object.entries(base))$(k).value=v;
 function refreshCoach(){return coach.evaluate({mode:'learning',board:0,seatChosen:seatContext.seat!==null,position:seatContext.seat,band:'play',exact:true,history:$('betHistory').value,pot:$('pot').value,cost:$('amount').value,paid:$('heroPosted').value,blind:$('bigBlindSize').value,stack:20000,unit:'$',equity:90,ended:classes.has('tracked-hand-ended'),result:$('handResult').value})}
 const context={document,$,KedderStorage:storage,KedderNumeric:{value:e=>e.value},KedderAccounting:accounting,KedderCoach:coach,fieldValue:id=>$(id).value,seatContext,positionLabel:()=>seatContext.seat===7?'Small Blind':'Button',seatLabel:()=>seatContext.seat===7?'Small Blind':'Big Blind',players:8,refreshCoach,Event,CustomEvent,MutationObserver:class{observe(){}},window:{confirm:()=>true},Date,Math,JSON,Set,console};
 // The application seat event locks first, resets the seat on new hand.
 document.addEventListener('journal-action',()=>seatContext.locked=true);
 document.addEventListener('journal-new-hand',()=>{seatContext.seat=null;seatContext.locked=false;$('simplePosition').value='';document.dispatchEvent(new Event('coach-refresh'))});
 vm.createContext(context);vm.runInContext(tracker+'\n'+journal,context);
 const change=(k,v)=>{$(k).value=String(v);$(k).dispatchEvent(new Event('input'));$(k).dispatchEvent(new Event('change'))};
 const seat=v=>{seatContext.seat=v;change('simplePosition',v===null?'':v)};
 const state=()=>JSON.parse(disk.get('kedder-hand-tracker'));
 const db=()=>JSON.parse(disk.get('kedder-journal-v1')||'{"hands":[]}');
 const vals=()=>['heroPosted','pot','amount'].map(k=>Number($(k).value));
 const dump=()=>({disk:Object.fromEntries(disk),seat:seatContext.seat,locked:seatContext.locked,fields:Object.fromEntries(Object.keys(base).map(k=>[k,$(k).value]))});
 return {$,change,seat,state,db,vals,dump};
}
let h=harness();assert.deepEqual(h.vals(),[300,900,0],'Auto blind does not add chips to entered pot');
h.change('betHistory','blinds');assert.deepEqual(h.vals(),[300,900,300]);assert(!h.$('quickCall').hidden);assert(!h.$('quickFold').hidden);
h.$('quickCall').onclick();assert.deepEqual(h.vals(),[600,1200,0]);assert.equal(h.state().contributionMode,'recorded');assert.equal(h.db().hands[0].actions[0].paid,300);assert.equal(h.db().hands[0].actions[0].amount,300);assert.equal(h.db().hands[0].actions[0].comparison,'different');
h=harness(h.dump());assert.deepEqual(h.vals(),[600,1200,0],'Refresh must not repost the blind');
h.change('bigBlindSize','1200');assert.deepEqual(h.vals(),[600,1200,0],'Later blind changes cannot overwrite logged contribution');
h.change('betHistory','raise');h.change('amount','400');h.$('confirmAction').onclick();assert.deepEqual(h.vals(),[1000,1600,0]);
h.$('undoAction').onclick();assert.deepEqual(h.vals(),[600,1200,400]);assert.equal(h.db().hands[0].actions.length,1);
h.$('nextRound').onclick();assert.deepEqual(h.vals(),[0,1200,0]);assert.equal(h.state().past,600);assert.equal(h.state().street,1);
h.$('undoAction').onclick();assert.deepEqual(h.vals(),[600,1200,400]);assert.equal(h.state().street,0);assert.equal(h.state().past,0);
h.$('quickFold').onclick();assert.equal(h.db().hands[0].outcome,'loss');assert.equal(h.db().hands[0].actions.at(-1).action,'Fold');assert.equal(h.db().hands[0].actions.at(-1).advice.action,'Call');assert.equal(h.db().hands[0].actions.at(-1).comparison,'different');assert.deepEqual(h.vals(),[600,1200,0]);assert.equal(h.state().ended,true);
h.$('undoAction').onclick();assert.equal(h.state().ended,false);assert.equal(h.db().hands[0].outcome,undefined);assert.deepEqual(h.vals(),[600,1200,400]);
h.$('newTrackedHand').onclick();assert.deepEqual(h.vals(),[0,0,0]);assert.equal(h.state().past,0);assert.equal(h.state().contributionMode,'auto');h.change('bigBlindSize','600');h.seat(8);h.change('betHistory','blinds');assert.deepEqual(h.vals(),[600,0,0]);assert.equal(h.$('quickCall').hidden,true);
h=harness();h.change('betHistory','blinds');h.change('heroPosted','250');assert.deepEqual(h.vals(),[250,900,350]);h.change('bigBlindSize','800');assert.deepEqual(h.vals(),[250,900,550]);h.$('useAutoPosted').onclick();assert.deepEqual(h.vals(),[400,900,400]);
h=harness({fields:{bigBlindSize:''}});h.change('betHistory','blinds');assert.equal(h.$('postedSummary').textContent,'Not known');h.change('amount','300');h.$('quickCall').onclick();assert.equal(h.db().hands.length,0);assert(h.$('postedCorrection').open);h.$('quickFold').onclick();assert.equal(h.db().hands[0].actions[0].paid,null);assert.equal(h.db().hands[0].outcome,'loss');
console.log('PASS: automatic SB300/BB600 + call300, no pot double-count, logged call increment and later action, refresh/undo/street/new hand, BB check, correction/auto restoration, unknown contribution preserved, CALL advice → Fold override and journal loss.');
