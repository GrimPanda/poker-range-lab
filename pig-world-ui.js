/* Wheekwood Cottage: local, touch-friendly companion world. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderPigWorld=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const coats={original:['#bd895d','#fff0d8','#e8bd90','#aa7458'],cinnamon:['#ae6e3a','#f5c68b','#d99b65','#95613c'],snowdrop:['#f2eee3','#dcd8d5','#fff8ec','#bca7a3'],pepper:['#595357','#f7eccf','#8d7776','#6f555b'],honey:['#dca65a','#fff0a9','#f3ca84','#b88a48'],party:['#d5a482','#fdf0ff','#ffe1bf','#a67b63']};
function makePigSvg(variant,trait,adult=true){
 const [fur,patch,face,ear]=coats[variant]||coats.original;
 const accessory=variant==='party'?'<path d="M42 9L48 1 54 10Z" fill="#edc25f" stroke="#8c6346" stroke-width=".8"/><circle cx="48" cy="1.5" r="1.6" fill="#efa0b0"/>':trait==='Playful'?'<path d="M37 29l-5 7 8-3 6 3-1-7z" fill="#e98e8b" stroke="#a65c5a" stroke-width=".5"/>':trait==='Dreamy'?'<path d="M20 5l2 4 4 1-3 3 .4 4-3.4-2-4 2 1-4-3-3 4-1z" fill="#f5d97e"/>':'';
 return '<svg viewBox="0 0 66 40" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="31" cy="35" rx="24" ry="3.3" fill="#59462c" opacity=".15"/><ellipse cx="28" cy="23" rx="23" ry="12.5" fill="'+fur+'" stroke="#926b50" stroke-width=".8"/><path d="M13 13Q24 7 35 14L31 34Q17 38 10 28Z" fill="'+patch+'"/><path d="M11 21Q16 18 20 19M16 15Q20 12 23 12" fill="none" stroke="#fff8e9" stroke-width="1.1" stroke-linecap="round" opacity=".48"/><ellipse cx="49" cy="22" rx="13" ry="10.8" fill="'+face+'" stroke="#a87b59" stroke-width=".65"/><ellipse cx="43" cy="12" rx="5.4" ry="6" fill="'+ear+'"/><ellipse cx="43.2" cy="12.2" rx="3.2" ry="3.8" fill="#e7a5a2"/><circle cx="53" cy="19.7" r="'+(adult?'2.5':'2.8')+'" fill="#30221e"/><circle cx="53.8" cy="19" r=".9" fill="#fff"/><ellipse cx="57" cy="24" rx="2.7" ry="1.9" fill="#f3aeaa" opacity=".75"/><ellipse cx="61.3" cy="24.8" rx="2.1" ry="1.5" fill="#aa6c73"/><path d="M60 27q-2 2-4 1m4-4 4-3m-4 5 5 1" stroke="#805a51" stroke-width=".6" stroke-linecap="round" fill="none"/><g fill="'+face+'"><ellipse cx="16" cy="34.5" rx="5" ry="2.8"/><ellipse cx="42" cy="33.8" rx="5" ry="2.7"/></g>'+accessory+'</svg>';
}
function mount({doc,tracker,emit,interact,reduced=()=>false,schedule=setTimeout,cancel=clearTimeout}){
 const $=id=>doc.getElementById(id),modal=$('pigHouseDialog'),home=doc.querySelector('.pig-home'),scene=$('pigHouseScene');
 let sceneKey='',friendKey='',familyKey='',activeInputId='',effectTimer=null,greetingTimer=null,snackTimer=null,currentTab='explore';
 const el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const say=s=>{$('pigHouseMessage').textContent=s};
 const nameOf=(pop,id)=>pop.find(r=>r.id===id)?.name||'Unknown friend';
 const countText=n=>Number(n||0).toLocaleString();
 function pigPicture(r){const picture=el('span','resident-picture');picture.innerHTML=makePigSvg(r.variant,r.trait,r.adult);return picture}
 function selectedResident(s){return KedderPig.population(s.world).find(p=>p.id===s.world.activeId)}
 function showGreeting(s){const g=$('pigGreeting');g.textContent=s;if(greetingTimer!==null)cancel(greetingTimer);greetingTimer=schedule(()=>{if(g.textContent===s)g.textContent='';greetingTimer=null},4200)}
 function handleArrival(result){if(!result?.arrival)return;const r=result.arrival,pop=KedderPig.population(result.state.world),message=r.name+' has joined the cottage! Tiny paws, '+nameOf(pop,r.parents[0])+' and '+nameOf(pop,r.parents[1])+' are now a little family.';if(modal.open)say(message);else showGreeting(r.name+' joined the cottage! 🐾')}
 async function act(action,message){const result=await tracker.worldAct(action);emit(result);if(result.error){say(result.error);return result}if(result.arrival)return result;if(result.reward)say('A treasure! '+result.reward.icon+' '+result.reward.name+' is in your album. You earned a cottage star.');else if(!result.arrival&&message)say(typeof message==='function'?message(result):message);return result}
 async function greet(r){
  const picked=await act({type:'select',id:r.id});
  if(picked.error)return;
  const result=await interact('residentGreetings',r.id);
  if(result?.arrival)return;
  const lines={Curious:'Come on, let’s see what is hiding around the next corner!',Gentle:'Wheek! I am happy you stopped by.',Dreamy:'Can we have a little snack and a little nap?',Brave:'I am ready for a tiny adventure!',Playful:'Race you to the tunnel!',Mischievous:'I may have hidden a carrot somewhere.'};
  say(r.name+' says: '+(lines[r.trait]||'Wheek!'));
 }
 function setTab(tab){currentTab=tab;for(const b of doc.querySelectorAll('[data-pig-tab]'))b.setAttribute('aria-pressed',String(b.dataset.pigTab===tab));for(const [id,key] of [['pigExplorePanel','explore'],['pigFriendsPanel','friends'],['pigFamilyPanel','family'],['pigAlbumPanel','album']])$(id).hidden=key!==tab;if(tab==='friends')renderFriends(tracker.read(),true);if(tab==='family')renderFamily(tracker.read(),true);if(tab==='album')renderAlbum(tracker.read())}
 function makeResident(r,s){const b=el('button','resident-pig');b.type='button';b.dataset.selected=String(s.world.activeId===r.id);b.dataset.baby=String(!r.adult);b.style.setProperty('--pig-delay',(-((r.id.length*53+r.name.length*97)%2800)/1000)+'s');b.setAttribute('aria-label','Say hello to '+r.name+', '+r.trait.toLowerCase()+' guinea pig');b.append(pigPicture(r),el('small','',r.name));b.onclick=()=>greet(r);return b}
 function renderScene(s,force=false){
  const w=s.world,pop=KedderPig.population(w),key=JSON.stringify([w.activeId,w.room,w.names,w.decor,pop.map(p=>[p.id,p.adult])]);
  $('pigWorldActive').textContent='Exploring as '+nameOf(pop,w.activeId)+' · '+KedderPig.rooms[w.room].name;$('pigWorldStars').textContent='✦ '+countText(w.stars)+' stars';
  scene.dataset.decor=w.decor;for(const b of scene.querySelectorAll('[data-pig-room]')){b.parentElement.dataset.active=String(b.dataset.pigRoom===w.room);b.setAttribute('aria-pressed',String(b.dataset.pigRoom===w.room))}
  if(!force&&key===sceneKey)return;sceneKey=key;
  const roomEls={hay:$('pigRoomHay'),play:$('pigRoomPlay'),snack:$('pigRoomSnack'),nap:$('pigRoomNap')};
  for(const v of Object.values(roomEls))v.replaceChildren();$('pigBabyResidents').replaceChildren();let babies=0;
  for(const r of pop){if(!r.adult&&r.id!==w.activeId){$('pigBabyResidents').append(makeResident(r,s));babies++}else roomEls[r.id===w.activeId?w.room:r.room].append(makeResident(r,s))}
  $('pigNursery').hidden=babies===0;$('pigNapTitle').textContent=babies?'Nursery & nap nook':'Nap nook';$('pigNapIcon').textContent=babies?'🐾':'🌙';
 }
 function renderFriends(s,force=false){
  const w=s.world,pop=KedderPig.population(w),active=selectedResident(s),key=JSON.stringify([w.activeId,w.names,pop.map(p=>[p.id,p.adult])]);
  if(force||activeInputId!==active.id){$('pigRenameInput').value=active.name;activeInputId=active.id}
  if(!force&&key===friendKey)return;friendKey=key;
  const card=el('div','pig-selected-card');const meta=el('div');meta.append(el('strong','',active.name),el('small','',KedderPig.varieties[active.variant].name+' · '+active.trait+(active.adult?'':' · Little pup')));card.append(pigPicture(active),meta);$('pigSelectedFriend').replaceChildren(card);
  $('pigFriendsList').replaceChildren(...pop.map(r=>{const b=el('button','pig-friend-card');b.type='button';b.setAttribute('aria-pressed',String(r.id===w.activeId));b.setAttribute('aria-label','Explore as '+r.name);const info=el('div');info.append(el('strong','',r.name),el('small','',KedderPig.varieties[r.variant].name+' · '+r.trait));if(r.parents.length)info.append(el('small','',(r.adult?'Grown friend':'Growing pup')+' · '+nameOf(pop,r.parents[0])+' + '+nameOf(pop,r.parents[1])));b.append(pigPicture(r),info);b.onclick=async()=>{await greet(r);$('pigRenameInput').value=r.name;$('pigRenameInput').focus()};return b}));
 }
 function renderFamily(s,force=false){
  const w=s.world,pop=KedderPig.population(w),adult=pop.filter(p=>p.adult),key=JSON.stringify([w.names,pop.map(r=>[r.id,r.adult])]);
  if(force||familyKey!==key){familyKey=key;for(const id of ['pigParentA','pigParentB']){const sel=$(id),before=sel.value;sel.replaceChildren(...adult.map(r=>{const o=el('option','',r.name+' · '+KedderPig.varieties[r.variant].name);o.value=r.id;return o}));if(adult.some(p=>p.id===before))sel.value=before;else if(id==='pigParentB'&&adult[1])sel.value=adult[1].id}}
  const pending=w.pending,progress=$('pigFamilyProgress');$('pigPlanFamily').disabled=!!pending||w.children.length>=80;
  if(pending){const remaining=Math.max(0,pending.target-w.step);progress.hidden=false;progress.value=6-remaining;$('pigFamilyStatus').textContent=nameOf(pop,pending.parents[0])+' + '+nameOf(pop,pending.parents[1])+' · '+remaining+' care, exploration, or card steps until arrival.'}
  else{progress.hidden=true;$('pigFamilyStatus').textContent='Pick two separate grown friends. Their pup will arrive after six little adventures.'}
  const treeKey=key+'|'+(w.children.some(p=>p.grownAt>w.step)?w.step:'grown');if(force||$('pigFamilyTree').dataset.key!==treeKey){$('pigFamilyTree').dataset.key=treeKey;
   if(!w.children.length)$('pigFamilyTree').replaceChildren(el('p','pig-world-copy','No little pups yet. Plan a family when you are ready.'));
   else $('pigFamilyTree').replaceChildren(...w.children.map(p=>{const r=pop.find(x=>x.id===p.id),card=el('div','pig-family-entry'),info=el('div');info.append(el('strong','',r.name+' · Generation '+p.generation),el('small','',nameOf(pop,p.parents[0])+' + '+nameOf(pop,p.parents[1])),el('small','',KedderPig.varieties[r.variant].name+' · '+r.trait+' · '+(r.adult?'Grown':Math.max(0,p.grownAt-w.step)+' steps until grown')),el('small','','Joined '+new Date(p.bornAt).toLocaleDateString()));card.append(pigPicture(r),info);return card}))}
 }
 function renderTrail(s){const w=s.world,path=KedderPig.trailPath(w),target=KedderPig.trailTiles.find(t=>t.id===path[w.trail.cursor]);$('pigTrailProgress').textContent=w.trail.cursor+' / 3';$('pigTrailHint').textContent=w.room!=='play'?'Visit the play tunnel to follow the pawprints.':'Follow the little pawprints to the '+target.name+'.';
  for(const b of $('pigTrailTiles').querySelectorAll('button'))b.disabled=w.room!=='play';
 }
 function renderAlbum(s){const w=s.world;$('pigGoals').replaceChildren(...KedderPig.goals(w,s.residents).map(g=>{const li=el('li',g.done?'done':''),title=el('span','',(g.done?'✓ ':'')+g.name);li.append(title,el('strong','',Math.min(g.value,g.target)+' / '+g.target));return li}));$('pigTreasureAlbum').replaceChildren(...KedderPig.treasures.map(t=>{const known=w.trail.treasures.includes(t.id),tile=el('div','pig-album-tile'+(known?'':' locked'));tile.append(el('span','',known?t.icon:'✧'),el('small','',known?t.name:'Undiscovered'));return tile}));
  $('pigDecorChoices').replaceChildren(...Object.entries(KedderPig.decorations).map(([id,d])=>{const b=el('button');b.type='button';b.disabled=w.stars<d.stars;b.setAttribute('aria-pressed',String(w.decor===id));b.append(el('span','',d.icon),el('strong','',d.name),el('small','',b.disabled?'Unlock at '+d.stars+' stars':w.decor===id?'In use':'Choose'));b.onclick=()=>act({type:'decor',id},d.name+' is now decorating the cottage.');return b}));
 }
 function renderJournal(s){$('pigLifetimeLabel').textContent=s.minimum?'Lifetime cards (known minimum)':'Lifetime cards delivered';$('pigLifetime').textContent=(s.minimum?'≥ ':'')+countText(s.total);$('pigMilestoneCount').textContent=countText(s.milestones.length);$('pigVariantCount').textContent=Object.keys(s.variants).length+' / '+Object.keys(KedderPig.varieties).length;$('pigResidentCount').textContent=Object.keys(s.residents).length+' / '+KedderPig.population(s.world).length;
  $('pigHistoryNote').textContent=s.corrupt?'Saved pet history could not be read; the original is preserved. Current progress may only be temporary.':s.minimum?'Older versions saved only the current counter. Earlier thousand-card celebrations and their dates are unknown. This is the known minimum, with new milestones recorded from now on.':'Each delivered card and milestone is saved on this device. Pet life is not included in poker totals.';
  for(const [id,k] of [['pigStatPets','pets'],['pigStatVisits','houseVisits'],['pigStatSnacks','snacks'],['pigStatScares','scares'],['pigStatSurprises','surprises'],['pigStatGreetings','residentGreetings'],['pigStatPlay','playSessions'],['pigStatNursery','nurseryVisits']])$(id).textContent=countText(s.interactions[k]);
  const variants=Object.entries(s.variants).sort((a,b)=>a[1].firstSeen-b[1].firstSeen);$('pigVariantList').replaceChildren(...(variants.length?variants.map(([id,v])=>el('li','',KedderPig.varieties[id].icon+' '+KedderPig.varieties[id].name+' · '+countText(v.count)+' deliveries')):[el('li','','Let the collector bring home cards to meet different varieties.')]));
  const period=$('journalPeriod').value,month=$('journalMonth').value,entries=s.milestones.filter(m=>KedderPig.inPeriod(m.at,period,month)).slice().reverse();$('pigMilestonePeriod').textContent=period==='all'?'· All time':period==='year'?'· This year':period==='custom'?'· '+month:'· This month';
  $('pigMilestoneLog').replaceChildren(...(entries.length?entries.map(m=>{const li=el('li'),strong=el('strong','','Guinea pig reached '+countText(m.total)+(s.minimum?' tracked':'')+' cards 🎉');li.append(strong,el('small','',new Date(m.at).toLocaleString()));return li}):[el('li','','No milestone recorded in this period.')]));
 }
 function render(s,force=false){if(modal.open){renderScene(s,force);renderTrail(s);if(currentTab==='friends')renderFriends(s,force);if(currentTab==='family')renderFamily(s,force);if(currentTab==='album')renderAlbum(s)}if(force||!$('journalPage').hidden)renderJournal(s)}
 function pulse(cls){if(effectTimer!==null)cancel(effectTimer);scene.classList.remove('pig-play-party','pig-carrot-party');void scene.offsetWidth;scene.classList.add(cls);effectTimer=schedule(()=>{scene.classList.remove(cls);effectTimer=null},1250)}
 function open(greeting){
  if(modal.open)return;
  if(typeof modal.showModal==='function')modal.showModal();else modal.setAttribute('open','');
  setTab('explore');say(greeting||'Welcome to Wheekwood! Choose a friend and tap a room to explore.');
  render(tracker.read(),true);home.classList.add('cottage-welcome');
  const state=tracker.read();if(!state.world.visits[state.world.room])tracker.worldAct({type:'move',room:state.world.room}).then(emit);interact('houseVisits');if(tracker.read().world.children.some(c=>c.grownAt>tracker.read().world.step))interact('nurseryVisits');
  $('pigHouseClose').focus()
 }
 function close(){if(modal.open){if(typeof modal.close==='function')modal.close();else{modal.removeAttribute('open');home.focus()}}}
 modal.addEventListener('close',()=>{home.classList.remove('cottage-welcome');if(effectTimer!==null)cancel(effectTimer);effectTimer=null;scene.classList.remove('pig-play-party','pig-carrot-party');home.focus()});
 modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
 $('pigHouseClose').onclick=$('pigHouseBack').onclick=close;
 for(const b of doc.querySelectorAll('[data-pig-tab]'))b.onclick=()=>setTab(b.dataset.pigTab);
 for(const b of scene.querySelectorAll('[data-pig-room]'))b.onclick=async()=>{const room=b.dataset.pigRoom,prior=tracker.read().world.room,s=await act({type:'move',room},r=>nameOf(KedderPig.population(r.state.world),r.state.world.activeId)+' '+(prior===room?'is already exploring':'toddled over to')+' the '+KedderPig.rooms[room].name.toLowerCase()+'.');if(!s.error&&room==='nap'&&prior!==room&&s.state.world.children.some(c=>c.grownAt>s.state.world.step))interact('nurseryVisits')};
 $('pigTrailTiles').replaceChildren(...KedderPig.trailTiles.map(t=>{const b=el('button');b.type='button';b.setAttribute('aria-label','Follow pawprint to '+t.name);b.append(el('span','',t.icon),el('small','',t.name));b.onclick=()=>act({type:'trail',tile:t.id},'Good find! Follow the next pawprint.');return b}));
 $('pigHouseFeed').onclick=()=>{pulse('pig-carrot-party');interact('snacks').then(result=>{if(!result?.arrival)say('Crunch crunch! Everyone is sharing the carrots.')})};
 $('pigHousePlay').onclick=()=>{pulse('pig-play-party');interact('playSessions').then(result=>{if(!result?.arrival)say('Popcorn party! Little hops all around the cottage.')})};
 $('pigRenameSave').onclick=async()=>{const s=tracker.read(),result=await act({type:'rename',id:s.world.activeId,name:$('pigRenameInput').value},r=>'Hello, '+nameOf(KedderPig.population(r.state.world),r.state.world.activeId)+'!');if(!result.error){activeInputId='';renderFriends(result.state,true)}};
 $('pigRenameInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('pigRenameSave').click()}});
 $('pigPlanFamily').onclick=()=>act({type:'family',a:$('pigParentA').value,b:$('pigParentB').value},'A little family adventure has begun. Explore, care, or collect six more steps!');
 $('pigSnack').onclick=()=>{interact('snacks');showGreeting('Nom nom! A carrot for me!');const track=home.parentElement,pig=doc.querySelector('.pig-run');if(snackTimer!==null)cancel(snackTimer);track.querySelector('.pig-snack-fx')?.remove();const fx=el('span','pig-snack-fx','🥕');fx.setAttribute('aria-hidden','true');fx.style.setProperty('--snack-x',(Math.min(200,Math.max(10,(pig?.offsetLeft||62)-20)))+'px');track.append(fx);snackTimer=schedule(()=>{fx.remove();snackTimer=null},reduced()?1500:1000)};
 $('journalTab').addEventListener('click',()=>renderJournal(tracker.read()));
 $('journalPeriod').addEventListener('change',()=>renderJournal(tracker.read()));$('journalMonth').addEventListener('change',()=>renderJournal(tracker.read()));
 doc.addEventListener('pig-progress-updated',e=>{const result=e.detail;render(result.state);handleArrival(result)});
 renderJournal(tracker.read());
 return {open,close,render}
}
return {mount,makePigSvg};
});
