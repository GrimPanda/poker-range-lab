const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createKedderStorage}=require('../storage.js');
const source=fs.readFileSync(__dirname+'/../app.js','utf8'),start=source.indexOf(";(()=>{const key='kedder-journal-v1'"),end=source.indexOf('\n',start);
const code=source.slice(start,end<0?undefined:end);assert.ok(code.includes('journal-action'));
const disk=new Map([['kedder-journal-v1',JSON.stringify({hands:[{id:'old',time:Date.now(),actions:[{street:0,action:'Call',amount:20,position:'Button',unit:'BB',time:Date.now(),id:'old-action'}]}],current:'cur'})]]);
const storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k),get length(){return disk.size},key:i=>[...disk.keys()][i]??null};
class El{constructor(){this.children=[];this.textContent='';this.hidden=false;this.value='month'}append(n){this.children.push(n)}replaceChildren(...c){this.children=c}setAttribute(){}get text(){return this.textContent+' '+this.children.map(c=>c.text).join(' ')}}
function boot(){const els=new Map(),events=new Map(),$=id=>{if(!els.has(id))els.set(id,new El());return els.get(id)},document={createElement:()=>new El(),addEventListener:(t,f)=>events.set(t,f),dispatchEvent:e=>events.get(e.type)?.(e)};const ctx={document,$,KedderStorage:createKedderStorage(()=>storage),window:{confirm:()=>true},Date,Math,JSON,Set,console,CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail}},URL:{},Blob:class{}};vm.createContext(ctx);vm.runInContext(code,ctx);return {$,events,document}}
let {$,events}=boot(),db=()=>JSON.parse(disk.get('kedder-journal-v1')),event=(t,detail)=>events.get(t)({detail});
assert.match($('journalStats').text,/Unknown result\s+1/);assert.match($('journalLog').text,/Advice not captured/);
let x={action:'Call',amount:100,street:0,paid:0,pot:150,unit:'$',position:'Button',history:'raise',source:'custom',advice:{title:'Raise by adding $250',reason:'Original reasoning',action:'Raise',amount:250},comparison:'different'};
event('journal-action',x);event('journal-action',x);assert.equal(db().hands.length,2);assert.equal(db().hands[1].actions.length,1);assert.match($('journalSaved').textContent,/Journal saved.*1 action/);
assert.deepEqual(db().hands[1].actions[0].advice,x.advice);assert.match($('journalLog').text,/Actual: Call \$100/);assert.match($('journalLog').text,/Advice then: Raise by adding \$250/);assert.match($('journalLog').text,/Different from advice/);
event('journal-result',{outcome:'win'});assert.match($('journalDecisionReview').textContent,/1 won/);
event('journal-undo');assert.equal(db().hands[1].outcome,undefined);event('journal-result',{outcome:'win'});event('journal-new-hand');
event('journal-action',{...x,action:'Fold',amount:0});assert.equal(db().hands[2].outcome,'loss');event('journal-undo');assert.equal(db().hands.length,2);
event('journal-action',{...x,action:'Fold',amount:0});event('journal-new-hand');event('journal-result',{outcome:'split'});assert.equal(db().hands.length,4);
({$,events}=boot());assert.match($('journalStats').text,/Wins\s+1/);assert.match($('journalStats').text,/Losses\s+1/);assert.match($('journalStats').text,/Split pots\s+1/);assert.match($('journalStats').text,/Win rate\s+33.3%/);assert.match($('journalStats').text,/Unknown result\s+1/);
console.log('PASS: journal legacy history, duplicate suppression, actual/advice, results, undo, refresh and win rate.');