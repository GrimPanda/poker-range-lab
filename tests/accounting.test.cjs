'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const accounting=require('../accounting.js'),coach=require('../coach.js'),handEval=require('../hand-eval.js');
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
 const seatContext={seat:snapshot.seat??7,table:snapshot.table??9,locked:snapshot.locked||false};
 class El{
  constructor(){this.children=[];this.listeners={};this.dataset={};this.value='';this.textContent='';this.hidden=false;this.disabled=false}
  append(n){this.children.push(n)}replaceChildren(...n){this.children=n}setAttribute(){}addEventListener(t,f){(this.listeners[t]??=[]).push(f)} dispatchEvent(e){for(const f of this.listeners[e.type]||[])f(e)}
  get text(){return this.textContent+' '+this.children.map(x=>x.text).join(' ')}
 }
 const $=id=>{if(!els.has(id))els.set(id,new El());return els.get(id)};
 const document={createElement:()=>new El(),addEventListener(t,f){if(!events.has(t))events.set(t,[]);events.get(t).push(f)},dispatchEvent(e){for(const f of events.get(e.type)||[])f(e)},body:{classList:{contains:k=>k==='learning-mode'||classes.has(k),toggle(k,v){v?classes.add(k):classes.delete(k)},remove:k=>classes.delete(k)}}};
 const storage={getItem:k=>disk.get(k)||null,setItem:(k,v)=>disk.set(k,v),hasIssue:()=>false};
 class Event{constructor(type){this.type=type}}class CustomEvent extends Event{constructor(type,o){super(type);this.detail=o.detail}}
 $('actualAction').options=['','Check','Call','Bet','Raise','Fold'].map(value=>({value,hidden:false,disabled:false}));
 const base={pot:'900',heroPosted:'0',amount:'0',betHistory:'unknown',bigBlindSize:'600',simplePosition:String(seatContext.seat),units:'$',appMode:'learning',journalPeriod:'all',handResult:'',actualAction:'',actualAmount:'0'};
 Object.assign(base,snapshot.fields||{});for(const [k,v] of Object.entries(base))$(k).value=v;
 function refreshCoach(){const info=handEval.boardInfo(JSON.parse(disk.get('range-exact-cards')||'[]'));return coach.evaluate({mode:'learning',board:info.count,boardIssue:info.issue,seatChosen:seatContext.seat!==null,position:seatContext.seat,band:'play',exact:true,history:$('betHistory').value,pot:$('pot').value,cost:$('amount').value,paid:$('heroPosted').value,blind:$('bigBlindSize').value,stack:20000,unit:'$',equity:snapshot.equity??90,ended:classes.has('tracked-hand-ended'),result:$('handResult').value})}
 const context={document,$,KedderStorage:storage,KedderNumeric:{value:e=>e.value},KedderAccounting:accounting,KedderCoach:coach,KedderHandEval:handEval,fieldValue:id=>$(id).value,seatContext,positionLabel:()=>seatContext.seat===7?'Small Blind':'Button',seatLabel:()=>seatContext.seat===7?'Small Blind':'Big Blind',players:8,refreshCoach,Event,CustomEvent,MutationObserver:class{observe(){}},window:{confirm:()=>true},Date,Math,JSON,Set,console};
 // The application seat event locks first, resets the seat on new hand.
 document.addEventListener('journal-action',()=>seatContext.locked=true);
 document.addEventListener('journal-new-hand',()=>{seatContext.seat=null;seatContext.locked=false;$('simplePosition').value='';document.dispatchEvent(new Event('coach-refresh'))});
 vm.createContext(context);vm.runInContext(tracker+'\n'+journal,context);
 const change=(k,v)=>{$(k).value=String(v);$(k).dispatchEvent(new Event('input'));$(k).dispatchEvent(new Event('change'))};
 const seat=v=>{seatContext.seat=v;change('simplePosition',v===null?'':v)};
 const state=()=>JSON.parse(disk.get('kedder-hand-tracker'));
 const db=()=>JSON.parse(disk.get('kedder-journal-v1')||'{"hands":[]}');
 const vals=()=>['heroPosted','pot','amount'].map(k=>Number($(k).value));
 const dump=()=>({disk:Object.fromEntries(disk),seat:seatContext.seat,table:seatContext.table,locked:seatContext.locked,fields:Object.fromEntries(Object.keys(base).map(k=>[k,$(k).value]))});
 const board=cards=>{disk.set('range-exact-cards',JSON.stringify(cards));document.dispatchEvent(new Event('exact-cards-changed'))};
 return {$,change,seat,state,db,vals,dump,board};
}
let h=harness();assert.deepEqual(h.vals(),[300,900,300],'Auto blind and prefilled price do not add chips to entered pot');assert.equal(h.$('betHistory').value,'blinds','Exact pot and expected contribution show starting blinds');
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
h=harness();h.change('betHistory','blinds');h.$('quickCall').onclick();
const flop=['J♥','4♥','A♣',null,null,'3♣','5♥'];
h.board(flop);assert.equal(h.state().street,1);h.change('betHistory','bet');h.change('heroPosted','200');h.change('amount','100');
const turn=[...flop];turn[3]='2♦';h.board(turn);assert.equal(h.state().street,2);assert.deepEqual(h.vals(),[0,1200,0]);
const count=h.db().hands[0].actions.length;h.board(flop);assert.equal(h.state().street,1);assert.deepEqual(h.vals(),[200,1200,100]);assert.equal(h.db().hands[0].actions.length,count,'Clearing an unacted turn must not alter journal history');
h.board(turn);const river=[...turn];river[4]='9♠';h.board(river);const gap=[...river];gap[3]=null;h.board(gap);assert.equal(h.state().street,3);assert(h.$('recordActual').disabled);assert.equal(h.db().hands[0].actions.length,count);h.board(river);assert.equal(h.state().street,3);assert(!h.$('recordActual').disabled);
const allowed=h=>$=>(h.$('actualAction').options.filter(o=>o.value&&!o.disabled).map(o=>o.value));
h=harness({seat:6,fields:{pot:'1000'}});h.change('betHistory','raise');h.change('amount','525');assert.deepEqual(allowed(h)(),['Call','Raise','Fold']);assert(h.$('quickCheck').hidden&&h.$('quickBet').hidden&&!h.$('quickFold').hidden);
h.$('quickFold').onclick();assert.deepEqual(h.vals(),[0,1000,0]);assert.equal(h.db().hands[0].actions[0].amount,0);assert.equal(h.db().hands[0].actions[0].paid,0);assert.match(h.$('trackerNote').textContent,/Added \$0/);
h=harness({seat:6,fields:{pot:'1000',heroPosted:'525'}});h.change('betHistory','raise');h.change('amount','525');h.change('actualAction','Fold');h.change('actualAmount','525');h.$('recordActual').onclick();assert.deepEqual(h.vals(),[525,1000,0]);assert.equal(h.db().hands[0].actions[0].amount,0);assert.equal(h.db().hands[0].actions[0].paid,525);assert.match(h.$('trackerNote').textContent,/\$525 previously put in/);
h=harness(h.dump());assert.deepEqual(h.vals(),[525,1000,0],'Fold never reposts after refresh');
h=harness({seat:6,equity:0,fields:{pot:'1000'}});h.change('betHistory','raise');h.change('amount','525');h.$('confirmAction').onclick();assert.deepEqual(h.vals(),[0,1000,0]);assert.equal(h.db().hands[0].actions[0].action,'Fold');assert.equal(h.db().hands[0].actions[0].amount,0);
h=harness({seat:8,fields:{bigBlindSize:'525',pot:'1000'}});h.change('betHistory','blinds');assert.deepEqual(allowed(h)(),['Check','Raise','Fold']);assert(h.$('quickBet').hidden&&!h.$('quickFold').hidden);h.$('quickFold').onclick();assert.deepEqual(h.vals(),[525,1000,0]);assert.equal(h.db().hands[0].actions[0].amount,0);
h=harness({seat:6});h.board(flop);h.change('betHistory','check');assert.deepEqual(allowed(h)(),['Check','Bet','Fold']);assert(!h.$('quickCheck').hidden&&!h.$('quickBet').hidden&&!h.$('quickFold').hidden&&h.$('quickCall').hidden&&h.$('quickRaise').hidden);
h.change('betHistory','bet');h.change('amount','300');assert.deepEqual(allowed(h)(),['Call','Raise','Fold']);assert(h.$('quickCheck').hidden&&h.$('quickBet').hidden&&!h.$('quickRaise').hidden);h.$('actualActionOverride').checked=true;h.$('actualActionOverride').dispatchEvent({type:'change'});assert.deepEqual(allowed(h)(),['Check','Call','Bet','Raise','Fold']);
// Direct amount workflow, without selecting any betting history.
const inf=(street,blind,contribution,cost)=>accounting.inferHistory({street,blind,contribution,cost});
assert.equal(inf(0,1000,500,1015),'raise');assert.equal(inf(0,600,300,300),'blind-price');assert.equal(inf(0,600,null,1000),'raise');assert.equal(inf(0,'',0,100),'facing-price');assert.equal(inf(0,1000,500,0),'preflop-free');assert.equal(inf(1,1000,0,1015),'bet');assert.equal(inf(1,1000,0,0),'check');assert.equal(inf(1,1000,0,''),'unknown');
h=harness({fields:{bigBlindSize:'1000',pot:'2500'}});assert.deepEqual(h.vals(),[500,2500,500]);assert.equal(h.$('betHistory').value,'unknown');assert(!h.$('confirmCallAmount').hidden);
h.change('amount','1015');assert.deepEqual(h.vals(),[500,2500,1015]);assert.equal(h.$('bigBlindSize').value,'1000');assert.equal(h.$('betHistory').value,'raise');assert.equal(h.state().historyMode,'auto');assert.equal(h.state().callMode,'manual');assert.deepEqual(allowed(h)(),['Call','Raise','Fold']);
h=harness(h.dump());assert.deepEqual(h.vals(),[500,2500,1015]);assert.equal(h.$('betHistory').value,'raise');
h.$('quickFold').onclick();assert.deepEqual(h.vals(),[500,2500,0]);assert.equal(h.db().hands[0].actions[0].amount,0);assert.equal(h.db().hands[0].actions[0].paid,500);
h.$('undoAction').onclick();assert.deepEqual(h.vals(),[500,2500,1015]);assert.equal(h.$('betHistory').value,'raise');assert.equal(h.state().historyMode,'auto');
h.$('newTrackedHand').onclick();assert.deepEqual(h.vals(),[0,0,0]);assert.equal(h.state().callMode,'auto');assert.equal(h.state().historyMode,'auto');assert.equal(h.$('betHistory').value,'unknown');
h=harness({fields:{pot:'1000'}});h.$('confirmCallAmount').onclick();assert.equal(h.$('betHistory').value,'blind-price','Larger pot and equal blind price do not prove no callers');assert.equal(h.state().callMode,'manual');assert.deepEqual(h.vals(),[300,1000,300]);h.change('betHistory','blinds');assert.equal(h.state().historyMode,'manual');h.change('amount','700');assert.equal(h.$('betHistory').value,'raise');assert.equal(h.state().historyMode,'auto');h.change('betHistory','reraise');h.change('amount','800');assert.equal(h.$('betHistory').value,'reraise','Explicit compatible detail retained');h.$('useAutoHistory').onclick();assert.equal(h.$('betHistory').value,'raise');
h=harness({seat:8});assert.deepEqual(h.vals(),[600,900,0]);h.$('confirmCallAmount').onclick();assert.equal(h.$('betHistory').value,'blinds');assert.deepEqual(allowed(h)(),['Check','Raise','Fold']);
h=harness({seat:6});h.board(flop);h.change('amount','0');assert.equal(h.$('betHistory').value,'check');assert.deepEqual(allowed(h)(),['Check','Bet','Fold']);h.change('amount','1015');assert.equal(h.$('betHistory').value,'bet');assert.equal(h.$('amount').value,'1015');assert.deepEqual(allowed(h)(),['Call','Raise','Fold']);
h=harness({seat:6,table:3,fields:{bigBlindSize:'300',pot:'450'}});assert.equal(h.$('betHistory').value,'blinds');assert.deepEqual(h.vals(),[0,450,300]);h.change('amount','300');assert.equal(h.$('betHistory').value,'blinds');assert.equal(h.state().historyMode,'auto');h.change('pot','750');assert.equal(h.$('betHistory').value,'blind-price');h.change('pot','450');assert.equal(h.$('betHistory').value,'blinds');
h=harness({seat:6,table:3,fields:{bigBlindSize:'300',pot:'0'}});assert.equal(h.$('betHistory').value,'unknown');h.change('amount','300');assert.equal(h.$('betHistory').value,'blinds');
console.log('PASS: BTN three-handed first decision, matching pot and blind prefill infer unopened action; larger pot reverts to uncertain price, no history guess on unconfirmed missing pot.');
console.log('PASS: direct call amount (BB1000/SB500/owed1015), clear separation, sticky manual amount, inferred unknown/raised/free/price context, explicit correction and re-raise preservation, Fold zero, undo/refresh/new hand, postflop zero and positive.');
console.log('PASS: context-sensitive actions and Fold zero-add across quick, custom stale amount, recommended and known blind; prior amount preserved, no duplicate on refresh.');
console.log('PASS: single-card street correction preserves prior chips/history and journal; turn gap with river retains later round until corrected.');
console.log('PASS: automatic SB300/BB600 + call300, no pot double-count, logged call increment and later action, refresh/undo/street/new hand, BB check, correction/auto restoration, unknown contribution preserved, CALL advice → Fold override and journal loss.');

// Record the player's entered remaining stack, not effective stack or total pot.
assert.equal(accounting.allInAction({remaining:'',cost:300,street:0,priceKnown:true}),null);
assert.equal(accounting.allInAction({remaining:900,cost:300,street:0,priceKnown:false}),null);
assert.deepEqual(accounting.allInAction({remaining:200,cost:300,street:0,priceKnown:true}),{name:'Call',n:200,allIn:true,shortCall:true});
assert.deepEqual(accounting.allInAction({remaining:300,cost:300,street:0,priceKnown:true}),{name:'Call',n:300,allIn:true,shortCall:false});
assert.equal(accounting.allInAction({remaining:900,cost:0,street:1,priceKnown:true}).name,'Bet');
assert.equal(accounting.allInAction({remaining:900,cost:0,street:0,priceKnown:true}).name,'Raise');
h=harness();h.change('betHistory','blinds');h.change('effectiveStack','150');h.$('quickAllIn').onclick();assert(h.$('recordAllIn').disabled);h.change('allInStack','900');assert(!h.$('recordAllIn').disabled);h.$('recordAllIn').onclick();assert.deepEqual(h.vals(),[1200,1800,0]);assert.equal(h.db().hands[0].actions[0].action,'Raise');assert.equal(h.db().hands[0].actions[0].allIn,true);assert.equal(h.db().hands[0].actions[0].amount,900);assert(h.state().allIn);assert(h.$('quickOverrides').hidden);h.$('quickFold').onclick();assert.equal(h.db().hands[0].actions.length,1);
h=harness(h.dump());assert(h.state().allIn);h.$('saveWin').onclick();assert.equal(h.db().hands[0].outcome,'win');h.$('saveWin').onclick();assert.equal(h.db().hands.length,1);assert.equal(h.db().hands[0].actions.length,1);h.$('undoAction').onclick();assert(h.state().allIn);assert(!h.state().ended);assert.equal(h.db().hands[0].outcome,undefined);h.$('saveSplit').onclick();assert.equal(h.db().hands[0].outcome,'split');h.$('saveUnknown').onclick();assert.equal(h.db().hands[0].outcome,'unknown');h.$('newTrackedHand').onclick();assert(!h.state().allIn);assert(!h.state().ended);
h=harness();h.change('betHistory','blinds');h.$('quickAllIn').onclick();h.change('allInStack','200');h.$('recordAllIn').onclick();assert.deepEqual(h.vals(),[500,1100,0]);assert.equal(h.db().hands[0].actions[0].action,'Call');assert(h.db().hands[0].actions[0].shortCall);h.$('undoAction').onclick();assert.deepEqual(h.vals(),[300,900,300]);assert(!h.state().allIn);assert.equal(h.db().hands.length,0);
console.log('PASS: actual all-in remaining stack, short call, no duplicate, refresh, results and undo.');
