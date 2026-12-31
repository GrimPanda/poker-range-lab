'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {attach,value}=require('../numeric.js');
class E {
 constructor(type,options={}){this.type=type;this.isTrusted=!!options.trusted;this.key=options.key;this.inputType=options.inputType;this.target=options.target;this.stopped=false;this.prevented=false;}
 preventDefault(){this.prevented=true} stopPropagation(){} stopImmediatePropagation(){this.stopped=true}
}
global.Event=E;
class El {
 constructor(doc){this.ownerDocument=doc;this.dataset={};this.listeners={};this.children=[];this.attrs={};this.hidden=false;this.classList={toggle(){}};this.labels=[{textContent:'Amount'}];this.value='';this.validity={valid:true}}
 addEventListener(t,fn,capture){(this.listeners[t]??=[]).push({fn,capture})}
 dispatchEvent(e){for(const l of (this.listeners[e.type]||[]).slice().sort((a,b)=>Number(!!b.capture)-Number(!!a.capture))){if(e.stopped)break;l.fn(e)}return !e.prevented}
 setAttribute(k,v){this.attrs[k]=v} hasAttribute(k){return k in this.attrs}
 append(...a){this.children.push(...a)} before(el){this.wrapper=el}
 contains(target){return this===target||this.children.includes(target)}
 focus(){this.dispatchEvent(new E('focus',{trusted:true}))}
 blur(){this.dispatchEvent(new E('blur',{trusted:true}))}
}
function setup(initial,optional=false){
 const doc=new El();doc.createElement=()=>new El(doc);
 const el=new El(doc);el.value=initial;if(optional)el.attrs['data-optional-number']='';
 let saved=initial,updates=0,changes=0;
 el.addEventListener('input',()=>{saved=value(el);updates++});
 el.addEventListener('change',()=>{saved=value(el);changes++});
 attach(el);const done=el.wrapper.children[1],clear=el.wrapper.children[2];
 const emit=(type,options={})=>el.dispatchEvent(new E(type,{trusted:true,...options}));
 const type=v=>{el.value=v;emit('input')};
 return {doc,el,done,clear,emit,type,get saved(){return saved},get updates(){return updates},get changes(){return changes}};
}
let x=setup('300');
assert.equal(x.el.attrs.enterkeyhint,'done');assert.equal(x.el.attrs.inputmode,'decimal');
assert(x.done.hidden);x.el.focus();assert.equal(x.el.value,'');assert.equal(value(x.el),'300');assert.equal(x.saved,'300');assert(!x.done.hidden);assert.equal(x.updates,0);
x.el.blur();assert.equal(x.el.value,'300');assert.equal(x.updates,0);
x.el.focus();x.type('600');assert.equal(x.saved,'300');assert.equal(value(x.el),'300');assert.equal(x.updates,0);assert.equal(x.emit('keydown',{key:'Enter'}),false);assert.equal(x.el.value,'600');assert.equal(x.saved,'600');assert.equal(x.updates,1);assert.equal(x.changes,1);assert(x.done.hidden);
x.el.focus();x.type('200');assert.equal(x.emit('keydown',{key:'Escape'}),false);assert.equal(x.el.value,'600');assert.equal(x.saved,'600');
x.el.focus();x.type('-10');x.el.validity.valid=false;x.el.blur();assert.equal(x.el.value,'600');assert.equal(x.saved,'600');x.el.validity.valid=true;
x.el.focus();x.type('0');x.done.dispatchEvent(new E('click',{trusted:true}));assert.equal(x.saved,'0');assert.equal(x.el.value,'0');
x.el.focus();x.type('12.5');assert.equal(x.emit('keydown',{key:'Tab'}),true);x.el.blur();assert.equal(x.saved,'12.5');
x.el.focus();x.type('300');x.emit('change');x.el.blur();assert.equal(x.saved,'300');
let equalCommit=0;x.el.addEventListener('numeric-commit',()=>equalCommit++);x.el.focus();x.type('300');x.emit('keydown',{key:'Enter'});assert.equal(equalCommit,1);
x.el.focus();x.type('900');x.doc.dispatchEvent(new E('pointerdown',{target:new El(x.doc),trusted:true}));assert.equal(x.saved,'900');
x.el.focus();x.type('450');x.emit('beforeinput',{inputType:'insertLineBreak'});assert.equal(x.saved,'450');
x.el.focus();x.el.value='0';x.el.dispatchEvent(new E('input'));assert.equal(x.saved,'0','programmatic update wins');
x=setup('600',true);x.el.focus();x.el.blur();assert.equal(x.saved,'600');x.el.focus();x.clear.dispatchEvent(new E('click'));assert.equal(x.saved,'');assert.equal(x.el.value,'');
const html=fs.readFileSync(__dirname+'/../index.html','utf8'),app=fs.readFileSync(__dirname+'/../app.js','utf8'),sw=fs.readFileSync(__dirname+'/../sw.js','utf8');
const fields=html.match(/<input\b[^>]*type="number"[^>]*>/g);
assert.equal(fields.length,7);for(const f of fields){assert.match(f,/enterkeyhint="done"/);assert.match(f,/inputmode="decimal"/)}
assert.match(app,/const fieldValue=id=>KedderNumeric.value/);assert.match(app,/ids.map\(id=>\[id,fieldValue\(id\)\]\)/);assert.match(app,/KedderNumeric.install\(document\)/);
assert.match(sw,/numeric.js\?v=1.99.14.2/);assert(html.indexOf('id="simplePosition"')<html.indexOf('id="coachAction"'));assert.match(html,/id="historyExamples"/);assert.match(html,/id="handResultDetails"/);
console.log('PASS: all seven amount fields, transactional focus clear, no persistence until commit, Done/Enter/Tab/blur/IME, escape/invalid restore, intentional zero and optional Clear, programmatic updates, disclosure and cache wiring.');
