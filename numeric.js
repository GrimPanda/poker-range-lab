/* Transactional editing for typed numeric fields, separate from sliders. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderNumeric=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const sessions=new WeakMap();
const value=el=>sessions.get(el)?.original??el.value;
function attach(el){
 if(el.dataset.numericReady)return;
 el.dataset.numericReady='true';
 el.setAttribute('enterkeyhint','done');
 el.setAttribute('inputmode','decimal');
 const doc=el.ownerDocument,wrap=doc.createElement('div');
 wrap.className='numeric-entry';el.before(wrap);wrap.append(el);
 const makeButton=(text,label)=>{const b=doc.createElement('button');b.type='button';b.className='numeric-edit-button';b.textContent=text;b.setAttribute('aria-label',label);b.tabIndex=-1;b.hidden=true;b.addEventListener('pointerdown',e=>e.preventDefault());wrap.append(b);return b};
 const done=makeButton('Done','Done editing '+(el.labels?.[0]?.textContent.trim()||'amount'));
 const optional=el.hasAttribute('data-optional-number'),clear=optional?makeButton('Clear','Clear optional amount'):null;
 const toggle=on=>{wrap.classList.toggle('numeric-editing',on);done.hidden=!on;if(clear)clear.hidden=!on};
 function end(kind){
  const current=sessions.get(el);if(!current)return;
  const raw=el.value;
  const valid=raw!==''&&Number.isFinite(Number(raw))&&el.validity.valid;
  const next=kind==='clear'&&optional?'':kind==='cancel'||!valid?current.original:raw;
  sessions.delete(el);toggle(false);el.value=next;
  if(next!==current.original){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}else if((kind==='commit'&&valid)||(kind==='clear'&&optional)){el.dispatchEvent(new Event('numeric-commit',{bubbles:true}))}
 }
 el.addEventListener('focus',()=>{if(sessions.has(el))return;sessions.set(el,{original:el.value});el.value='';toggle(true)});
 // Draft changes are deliberately not sent to calculator, tracker or storage.
 el.addEventListener('input',e=>{
  if(!sessions.has(el))return;
  if(e.isTrusted===false){sessions.delete(el);toggle(false);el.blur();return}
  e.stopImmediatePropagation();e.stopPropagation();
 },true);
 el.addEventListener('change',e=>{if(sessions.has(el)){e.stopImmediatePropagation();e.stopPropagation();end('commit')}},true);
 el.addEventListener('blur',()=>end('commit'));
 el.addEventListener('beforeinput',e=>{if(e.inputType==='insertLineBreak'||e.inputType==='insertParagraph'){e.preventDefault();end('commit');el.blur()}});
 doc.addEventListener('pointerdown',e=>{if(sessions.has(el)&&!wrap.contains(e.target)){end('commit');el.blur()}},true);
 el.addEventListener('keydown',e=>{
  if(e.isComposing||e.key==='Process')return;
  if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopPropagation();end(e.key==='Escape'?'cancel':'commit');el.blur()}
 });
 done.addEventListener('click',()=>{end('commit');el.blur()});
 if(clear)clear.addEventListener('click',()=>{end('clear');el.blur()});
}
 function install(doc){for(const el of doc.querySelectorAll('input[type="number"]'))attach(el)}
 return {attach,install,value};
});
