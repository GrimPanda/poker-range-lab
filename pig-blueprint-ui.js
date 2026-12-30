/* Wheekwood Workshop: accessible in-room cushion blueprint. Canonical model owns every mutation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderBlueprintUI=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const RECIPE='cushion',ITEM='toys-woven-cushion',PIECES=['twine','twine','lumber'],COST={twine:2,lumber:1};
const qty=(j,k)=>Number(j?.inventory?.[k]||0);
function viewModel(w,pig,jobs){
 const j=w?.jobs||{},chapter=w?.chapter===2,here=chapter&&w.room==='workshop',residents=chapter?pig.population(w):[],crafters=residents.filter(p=>p.adult&&j.roles?.[p.id]==='crafter'&&p.room==='workshop'),hasCrafter=crafters.length>0,hasCrafterElsewhere=residents.some(p=>p.adult&&j.roles?.[p.id]==='crafter'&&p.room!=='workshop'),done=!!j.crafted?.[RECIPE],owned=(w?.shop?.owned||[]).includes(ITEM),assembly=j.assembly?.recipe===RECIPE?j.assembly:null,other=!!j.assembly&&!assembly;
 const path=jobs.assemblySteps(RECIPE)||[],step=done?path.length:assembly?Math.max(0,Math.min(path.length-1,assembly.step)):0,stock={twine:qty(j,'twine'),lumber:qty(j,'lumber')},enough=stock.twine>=2&&stock.lumber>=1;
 const toy=w?.shop?.placements?.hay?.toys,placed=toy===ITEM;
 return {chapter,here,hasCrafter,hasCrafterElsewhere,done,owned,assembly,other,path,step,stock,enough,canGrant:here&&!done&&!j.sampleClaimed,claimed:!!j.sampleClaimed,canStart:here&&hasCrafter&&!done&&!assembly&&!other&&enough,canContinue:here&&hasCrafter&&!!assembly&&!done&&enough,canPlace:done&&owned&&!toy,placed,conflict:!!toy&&!placed,placedPieces:done?3:assembly?Math.min(step,3):0};
}
const artwork={
 twine:'<svg viewBox="0 0 74 64" aria-hidden="true"><ellipse cx="37" cy="53" rx="24" ry="5" fill="#63412d" opacity=".18"/><path d="M17 16h40v30H17z" fill="#d69a5d" stroke="#8b5a37" stroke-width="2"/><ellipse cx="37" cy="16" rx="23" ry="8" fill="#f0cb8a" stroke="#8b5a37" stroke-width="2"/><ellipse cx="37" cy="16" rx="8" ry="3" fill="#9b6842"/><ellipse cx="37" cy="45" rx="23" ry="8" fill="#e7b470" stroke="#8b5a37" stroke-width="2"/><path d="M18 20h38M18 24h38M18 28h38M18 32h38M18 36h38M18 40h38" stroke="#ae7548" stroke-width="2" stroke-linecap="round"/><path d="M52 32q13 0 11 9t6 10" fill="none" stroke="#b37c49" stroke-width="3" stroke-linecap="round"/></svg>',
 lumber:'<svg viewBox="0 0 74 64" aria-hidden="true"><ellipse cx="37" cy="53" rx="28" ry="5" fill="#63412d" opacity=".18"/><path d="M9 37l34-20 22 9-34 22z" fill="#e2b17c" stroke="#805536" stroke-width="2"/><path d="M9 37v10l22 9v-8M31 48l34-22v10L31 56" fill="#b67b4c" stroke="#805536" stroke-width="2"/><path d="M15 38l31-18M21 40l32-18M27 43l30-18M38 32q5 0 9-4" fill="none" stroke="#9e6b43" stroke-width="1.7" stroke-linecap="round"/><path d="M13 46l15 6M43 47l18-11" stroke="#e6b17a" stroke-width="1.8"/></svg>',
 weave:'<svg viewBox="0 0 74 64" aria-hidden="true"><rect x="12" y="7" width="50" height="48" rx="7" fill="#dfae73" stroke="#8c5d39" stroke-width="3"/><rect x="19" y="15" width="36" height="31" rx="2" fill="#ead4af"/><path d="M25 15v31M31 15v31M37 15v31M43 15v31M49 15v31M19 21h36M19 27h36M19 33h36M19 39h36" stroke="#bc8462" stroke-width="2"/><path d="M9 31h56" stroke="#8c5d39" stroke-width="5" stroke-linecap="round"/><path d="M8 31l9-3v6zM66 31l-9-3v6z" fill="#f3d7a2"/></svg>'
};
const cushion='<svg class="bp-cushion-svg" viewBox="0 0 230 145" aria-hidden="true"><defs><linearGradient id="bpCushionGradient" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5d9c5"/><stop offset=".58" stop-color="#dba7a9"/><stop offset="1" stop-color="#be8292"/></linearGradient><pattern id="bpCushionWeave" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L8 8M8 0L0 8" stroke="#fff3e3" opacity=".2" stroke-width=".8"/></pattern></defs><ellipse cx="116" cy="130" rx="89" ry="10" fill="#513528" opacity=".20"/><path d="M25 28Q48 32 75 22Q115 7 154 22Q181 32 204 28Q210 53 201 78Q215 110 204 119Q177 112 154 122Q115 136 76 122Q52 113 25 119Q13 109 29 79Q16 53 25 28Z" fill="url(#bpCushionGradient)" stroke="#9a6077" stroke-width="3"/><path d="M25 28Q48 32 75 22Q115 7 154 22Q181 32 204 28Q210 53 201 78Q215 110 204 119Q177 112 154 122Q115 136 76 122Q52 113 25 119Q13 109 29 79Q16 53 25 28Z" fill="url(#bpCushionWeave)"/><path d="M35 40Q69 34 90 28Q115 21 140 28Q166 35 194 40Q191 68 193 78L195 106Q163 111 139 121Q116 127 91 121Q65 112 35 106Q40 80 35 40Z" fill="none" stroke="#fff4dd" stroke-width="2.5" stroke-dasharray="5 5" stroke-linecap="round"/><path d="M103 69q-11-16-22-5q-10 12 23 32q33-19 23-32q-11-11-24 5Z" fill="#f7ead8" opacity=".85" stroke="#a56d80" stroke-width="1.5"/><path d="M41 47q35-21 66-19" fill="none" stroke="#fff4e0" stroke-width="4" stroke-linecap="round" opacity=".55"/></svg>';
function mount({doc,tracker,act,pig,jobs,shop,openShop,openNursery,openWorkshop,openMain,reduced=()=>false}){
 const dialog=doc.getElementById('pigHouseDialog'),shell=dialog?.querySelector('.pig-house-shell');
 if(!dialog||!shell)return {open(){},close(){},render(){}};
 const el=(tag,cls,txt)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const root=el('div','bp-overlay'),card=el('section','bp-card'),header=el('div','bp-header'),headcopy=el('div'),title=el('h2','','Woven cushion'),subtitle=el('span','bp-eyebrow','Wheekwood • Workshop blueprint'),closeBtn=el('button','bp-close','×'),body=el('div','bp-body'),status=el('p','bp-status');
 title.id='bpCushionTitle';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby',title.id);
 closeBtn.type='button';closeBtn.setAttribute('aria-label','Close cushion blueprint');status.setAttribute('role','status');status.setAttribute('aria-live','polite');headcopy.append(subtitle,title);header.append(headcopy,closeBtn);card.append(header,body,status);root.append(card);dialog.append(root);
 let shown=false,busy=false,key='',prevFocus=null,priorInert=false,gesture=null,notice='',suppressUntil=0,reveal=false,focusAfterAction=false;
 const read=()=>tracker.read();
 function btn(text,fn,{disabled=false,primary=false,keyName='',aria}={}){const b=el('button','bp-button'+(primary?' bp-primary':''),text);b.type='button';b.disabled=disabled||busy;if(keyName)b.dataset.bpFocus=keyName;if(aria)b.setAttribute('aria-label',aria);b.onclick=fn;return b}
 function art(id){const x=el('span','bp-art');x.innerHTML=artwork[id]||'';return x}
 function makeCushion(){const x=el('span','bp-finished-art');x.innerHTML=cushion;return x}
 function notify(text){notice=text||'';status.textContent=notice;status.hidden=!notice}
 function cancelGesture(e){if(e&&gesture&&e.pointerId!==gesture.pointer)return;const g=gesture;if(!g)return;gesture=null;g.ghost?.remove();g.target?.classList.remove('bp-target-over');doc.removeEventListener('pointermove',moveGesture);doc.removeEventListener('pointerup',endGesture);doc.removeEventListener('pointercancel',cancelGesture);if(g.moved)suppressUntil=Date.now()+400;try{if(g.source.hasPointerCapture(g.pointer))g.source.releasePointerCapture(g.pointer)}catch{}}
 function contains(g,x,y){const r=g.target.getBoundingClientRect();return x>=r.left-8&&x<=r.right+8&&y>=r.top-8&&y<=r.bottom+8}
 function moveGesture(e){const g=gesture;if(!g||e.pointerId!==g.pointer)return;if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<8)return;e.preventDefault();if(!g.moved){g.moved=true;g.ghost=g.source.cloneNode(true);g.ghost.className='bp-drag-ghost';g.ghost.setAttribute('aria-hidden','true');g.ghost.removeAttribute('aria-label');g.ghost.tabIndex=-1;root.append(g.ghost)}g.ghost.style.left=e.clientX+'px';g.ghost.style.top=e.clientY+'px';g.target.classList.toggle('bp-target-over',contains(g,e.clientX,e.clientY))}
 function endGesture(e){const g=gesture;if(!g||e.pointerId!==g.pointer)return;const good=g.moved&&contains(g,e.clientX,e.clientY);cancelGesture();if(good)g.choose();else if(g.moved){notify('Drop a material into the highlighted space, or tap it to place.');render(read(),true)}}
 function startGesture(e,source,target,choose){if(busy||gesture||e.button!==0||e.isPrimary===false)return;gesture={pointer:e.pointerId,x:e.clientX,y:e.clientY,source,target,choose,moved:false,ghost:null};doc.addEventListener('pointermove',moveGesture,{passive:false});doc.addEventListener('pointerup',endGesture);doc.addEventListener('pointercancel',cancelGesture);try{source.setPointerCapture(e.pointerId)}catch{}}
 function route(next){close();if(typeof next==='function')next()}
 async function run(action){if(busy||!shown)return null;const before=viewModel(read().world,pig,jobs);cancelGesture();busy=true;notify('');render(read(),true);try{const r=await act(action);const after=viewModel(read().world,pig,jobs);if(r?.error)notify(r.error);else if(r?.saved===false)notify('The change could not be saved. Please try again.');else if(!r)notify('No change was recorded. Please try again.');else if(!before.done&&after.done){reveal=true;notify('Your cushion is ready! Materials used once and the design is saved.');focusAfterAction=true}else if(action.type==='job-sample-cushion')notify('Sample supplies added to your workshop inventory.');else if(action.type==='job-assemble-step')notify(r.message||'Piece placed.');else if(action.type==='shop-place')notify(r.message||'Your cushion is placed in Main.');else notify(r.message||'');return r}catch{notify('Could not complete that action. Please try again.');return null}finally{busy=false;if(shown){focusAfterAction=true;render(read(),true)}}}
 function choose(choice,step){return run({type:'job-assemble-step',choice,step})}
 function labelFor(id){return jobs.materials?.[id]?.name||({weave:'Weave the fibers',fit:'Fit pieces snugly',join:'Join the pieces'})[id]||id}
 function progress(v){const p=el('progress','bp-progress');p.max=v.path.length||4;p.value=v.done?p.max:v.step;p.setAttribute('aria-label','Cushion assembly progress');const row=el('div','bp-progress-row');row.append(el('span','',v.done?'Complete':v.assembly?'Step '+(v.step+1)+' of '+(v.path.length||4):'Blueprint ready'),p);return row}
 function supplies(v){const wrap=el('div','bp-supplies');wrap.setAttribute('aria-label','Workshop materials required');for(const id of ['twine','lumber']){const tile=el('div','bp-stock');tile.dataset.enough=String(v.stock[id]>=COST[id]);const words=el('span');words.append(el('strong','',labelFor(id)),el('span','bp-qty',''+v.stock[id]+' / '+COST[id]+' needed'));tile.append(art(id),words);wrap.append(tile)}return wrap}
 function workbench(v){
  const bench=el('section','bp-bench'),shapes=el('div','bp-pieces');bench.setAttribute('aria-label','Cushion assembly workbench');
  const mini=el('div','bp-bench-label','WORKBENCH • '+v.placedPieces+' / 3 materials placed');bench.append(mini);
  let target=null;PIECES.forEach((id,i)=>{const slot=el('div','bp-slot');slot.dataset.filled=String(i<v.placedPieces);slot.dataset.current=String(v.assembly&&v.step===i);slot.setAttribute('aria-label',(i<v.placedPieces?'Placed ':v.step===i?'Place ':'Space for ')+labelFor(id)+(id==='twine'?' '+(i+1):''));const a=art(id);slot.append(a,el('small','',i<v.placedPieces?'✓ '+labelFor(id):labelFor(id)+(id==='twine'?' '+(i+1):'')));if(v.assembly&&v.step===i)target=slot;shapes.append(slot)});
  bench.append(shapes);if(v.assembly&&v.step>=3){target=el('div','bp-weave-target');target.append(art('weave'),el('strong','','Finish weaving here'));bench.append(target)}
  return {bench,target};
 }
 function choicePanel(v,target){const task=v.path[v.step],section=el('section','bp-choices');if(!task||!target)return section;section.append(el('h3','bp-question',task.prompt));const grid=el('div','bp-choice-grid');
  for(const o of task.options){const b=btn('',()=>{if(Date.now()>=suppressUntil)choose(o.id,v.step)},{disabled:!v.canContinue,keyName:'choice-'+o.id,aria:o.label});b.classList.add('bp-choice');const a=art(o.id);if(!artwork[o.id])a.textContent=o.icon||'◇';b.append(a,el('strong','',o.label));if(v.canContinue)b.addEventListener('pointerdown',e=>startGesture(e,b,target,()=>choose(o.id,v.step)));grid.append(b)}
  section.append(grid,el('p','bp-hint','Drag the right material onto the highlighted space or simply tap it. Wrong choices use nothing.'));return section;
 }
 function render(s=read(),force=false){
  if(!shown||gesture)return;const v=viewModel(s.world,pig,jobs),k=JSON.stringify([v,busy,reveal,notice]);if(!force&&k===key)return;key=k;
  const was=body.contains(doc.activeElement)?doc.activeElement.dataset.bpFocus:null;
  const nodes=[];
  if(!v.chapter){nodes.push(el('p','bp-copy','This workshop blueprint belongs to the new cottage chapter.'))}
  else if(v.done){
   const prize=el('div','bp-reveal');if(reveal&&!reduced())prize.classList.add('bp-new-reveal');prize.append(el('span','bp-sparkles','✦'),makeCushion(),el('strong','bp-complete-title','Handcrafted & ready'),el('p','bp-copy','Your woven cushion is now a reusable decoration in your collection.'));nodes.push(prize);
   if(v.placed)nodes.push(el('p','bp-placed','✓ Woven cushion is in the Main room.'),btn('Visit Main room',()=>route(openMain),{primary:true,keyName:'visit-main'}));
   else if(v.canPlace)nodes.push(btn('Place cushion in Main room',()=>run({type:'shop-place',id:ITEM,room:'hay',slot:'center'}),{primary:true,keyName:'place'}));
   else if(v.conflict)nodes.push(el('p','bp-copy','Main room already has a toy or floor decoration. Choose a placement in Shop to avoid replacing it by accident.'));
   if(typeof openShop==='function')nodes.push(btn('Open decorating Shop',()=>route(openShop),{keyName:'shop'}));
  }else{
   nodes.push(progress(v),supplies(v));
   if(v.canGrant)nodes.push(btn('Claim one-time sample: 2 twine + 1 lumber',()=>run({type:'job-sample-cushion'}),{keyName:'sample'}),el('p','bp-hint','A one-time workshop test bundle. Normal gathering and crafting progress remain unchanged.'));
   if(!v.here)nodes.push(el('p','bp-copy','Enter the Workshop to use this blueprint.'));
   else if(v.other)nodes.push(el('p','bp-copy','Finish your other workbench project first.'));
   else if(!v.hasCrafter){nodes.push(el('p','bp-copy','A trained Crafter needs to be in the Workshop to assemble the cushion.'));if(v.hasCrafterElsewhere&&typeof openWorkshop==='function')nodes.push(btn('Move your Crafter into Workshop',()=>route(openWorkshop),{keyName:'move-crafter'}));else if(!v.hasCrafterElsewhere&&typeof openNursery==='function')nodes.push(btn('Go to Nursery',()=>route(openNursery),{keyName:'nursery'}))}
   else if(!v.enough)nodes.push(el('p','bp-copy','Collect or process two twine and one lumber before beginning.'));
   const {bench,target}=workbench(v);nodes.push(bench);
   if(v.assembly)nodes.push(choicePanel(v,target));
   else nodes.push(btn('Begin woven cushion',()=>run({type:'job-assemble-start',recipe:RECIPE}),{disabled:!v.canStart,primary:true,keyName:'begin'}),el('p','bp-hint','Your materials are reserved visually as you work and used only when you finish.'));
  }
  body.replaceChildren(...nodes);
  if(focusAfterAction){focusAfterAction=false;const next=v.assembly&&!v.done?body.querySelector('.bp-choice:not([disabled])'):body.querySelector('.bp-primary:not([disabled]),button:not([disabled])');(next||closeBtn).focus({preventScroll:true})}
  else if(was){const next=[...body.querySelectorAll('[data-bp-focus]')].find(n=>n.dataset.bpFocus===was&&!n.disabled);if(next)next.focus({preventScroll:true})}
  if(reveal&&v.done)reveal=false;
 }
 function open(recipe=RECIPE){if(recipe!==RECIPE&&recipe!=='woven-cushion')return false;if(!shown){shown=true;prevFocus=doc.activeElement;priorInert=!!shell.inert;shell.inert=true;root.hidden=false;notice='';status.hidden=true;key='';reveal=false;render(read(),true);closeBtn.focus({preventScroll:true})}else render(read(),true);return true}
 function close(){if(!shown)return;shown=false;cancelGesture();root.hidden=true;shell.inert=priorInert;if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true});prevFocus=null;key='';reveal=false}
 closeBtn.onclick=close;root.addEventListener('pointerdown',e=>{if(e.target===root)close()});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}if(e.key==='Tab'){const focusable=[closeBtn,...body.querySelectorAll('button:not([disabled])')],i=focusable.indexOf(doc.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();focusable.at(-1)?.focus()}else if(!e.shiftKey&&i===focusable.length-1){e.preventDefault();closeBtn.focus()}}});
 dialog.addEventListener('close',close);dialog.addEventListener('cancel',e=>{if(shown){e.preventDefault();close()}});
 return {open,close,render};
}
return {mount,viewModel,PIECES,COST};
});
