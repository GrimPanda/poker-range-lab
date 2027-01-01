/* A state-derived, non-blocking learning path for the new cottage. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderGuide=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const card=(step,title,copy,action,label,extra={})=>({step,title,copy,action,label,...extra});
const titleCase=s=>s[0].toUpperCase()+s.slice(1);
function next(w,pig,shop){
 if(w.chapter!==2)return null;
 const j=w.jobs,g=w.garden,pop=pig.population(w),founders=['maple','biscuit'],unfed=founders.filter(id=>(w.careByResident[id]?.snack||0)<=(w.breedFedUsed[id]||0)),wanderers=pop.filter(p=>p.role==='wanderer'),crafters=pop.filter(p=>p.role==='crafter'),pups=pop.filter(p=>p.parents.length&&!p.role&&!p.adult),name=id=>pop.find(p=>p.id===id)?.name||id;
 function gardenPath(step,crop){
  const label=titleCase(crop),stock=g.inventory[crop],target=crop==='carrot'?unfed.length:1,plots=g.plots,existing=plots.findIndex(p=>p?.crop===crop),empty=plots.findIndex((p,i)=>!p&&g.prepared[i]),blank=empty>=0?empty:plots.findIndex(p=>!p),seed=g.inventory[crop+'Seed'];
  if(existing>=0){const p=plots[existing],extra={plot:existing,crop};if(p.growth>=100&&p.watered)return card(step,'Harvest '+label,'Bed '+(existing+1)+' is ready. Harvest to add the crop to your basket.','garden','Harvest bed '+(existing+1),extra);if(!p.watered)return card(step,'Water '+label,'Bed '+(existing+1)+' has seeds. Water once to start growth.','garden','Water bed '+(existing+1),extra);return card(step,'Tend '+label,'Bed '+(existing+1)+' is '+p.growth+'/100. Tend adds 2 growth per tap; harvest at 100.','garden','Tend bed '+(existing+1),extra)}
  if(!seed)return card(step,'Find '+crop+' seeds','Follow the butterflies to the free seed patch in the Garden. Or tap Seeds to buy a packet with Cottage Coins.','garden','Find seeds',{crop});
  if(blank>=0)return card(step,g.prepared[blank]?'Plant '+label+' seeds':'Prepare a garden bed','You have '+stock+'/'+target+' '+crop+' in the basket. '+(g.prepared[blank]?'Choose the '+crop+' seed and plant it in bed '+(blank+1)+'.':'Prepare bed '+(blank+1)+', then plant '+crop+' seeds.'),'garden','Open bed '+(blank+1),{plot:blank,crop});
  const ready=plots.findIndex(p=>p.watered&&p.growth>=100),i=ready>=0?ready:0,p=plots[i];return card(step,'Make room for '+crop,'All beds are planted. '+(ready>=0?'Harvest the ready crop in bed '+(i+1)+'.':'Finish the crop in bed '+(i+1)+' before planting more.'),'garden','Open bed '+(i+1),{plot:i,crop:p.crop});
 }
 function familyPath(step){
  if(w.pending)return card(step,'A little one is on the way','Play, explore or collect cards. '+Math.max(0,w.pending.target-w.step)+' cottage steps left.','main','Visit Main room');
  if(unfed.length&&g.inventory.carrot<unfed.length)return gardenPath(step,'carrot');
  if(g.inventory.clover<1)return gardenPath(step,'clover');
  if(unfed.length){const id=unfed[0],r=pop.find(p=>p.id===id);return card(step,'Feed '+name(id),'Choose Feed carrot on '+name(id)+'\'s resident card. Each parent needs one carrot for this family.','main','Visit '+name(id),{id,room:r?.room||'hay'})}
  const local=founders.every(id=>pop.find(p=>p.id===id)?.room==='hay');
  return card(step,'Welcome a new family member','Choose two fed, grown friends and give 1 clover to start their family. Six cottage steps later, the pup arrives.','family',local?'Open family nook':'Open Family',{station:local});
 }
 function train(role,step){const p=pups.find(r=>j.training[r.id]?.role===role)||pups.find(r=>!j.training[r.id])||pups[0];if(!p)return familyPath(step);const existing=j.training[p.id],actual=existing?.role||role,label=titleCase(actual),extra={id:p.id,role:actual};
  if(p.room!=='nursery')return card(step,'Move '+p.name+' into Nursery','Take this little pup to the Nursery, then choose their training path.','movePup','Take '+p.name+' to Nursery',extra);
  if(existing)return card(step,'Continue '+p.name+'\'s '+label+' training','Resume the saved activity. '+(actual!==role?'This pup already chose '+label+'. Train a future pup as a '+titleCase(role)+'.':'The last correct step lets them grow up.'),'nursery','Resume training',extra);
  return card(step,'Discover a little talent','Choose '+label+' for '+p.name+' at the training table, then complete the four activities.','nursery','Open training table',extra);
 }
 function expedition(step,route){const routeName=route==='flax'?'Flax meadow':'Forest path',running=wanderers.find(r=>j.tasks[r.id]?.recipe===route),idle=wanderers.find(r=>!r.away&&!j.tasks[r.id]),p=running||idle||wanderers[0],busy=!!j.tasks[p.id]||p.away,extra={id:p.id,route};
  if(busy)return card(step,p.name+' is on an adventure','The expedition board shows the active timer. '+(running?'Supplies arrive only when the trip finishes.':'Wait for this trip to finish before sending another.'),'meadow','View expedition',extra);
  return card(step,'Visit '+routeName,'Choose '+p.name+' and Send on the expedition board. A five-minute trip brings back '+(route==='flax'?'flax':'wood')+'.','meadow','Open expedition board',extra);
 }
 function production(step,product){const raw=product==='twine'?'flax':'wood',label=product==='twine'?'Spin twine':'Cut lumber',here=crafters.filter(r=>r.room==='workshop'),running=here.find(r=>j.tasks[r.id]?.recipe===product),idle=here.find(r=>!r.away&&!j.tasks[r.id]),p=running||idle||here[0];
  if(running)return card(step,p.name+' is making '+product,'The workbench shows the live timer. Finished supplies appear only when the job completes.','workshop','View production',{material:raw});
  if(j.inventory[raw]<2)return expedition(step,raw);
  if(!idle)return card(step,'Your Crafter is busy','Check the live production timer before starting another task.','workshop','View production',{material:'workbench'});
  return card(step,label,'Tap the '+raw+' crate in the Workshop. Use 2 '+raw+' to make 2 '+product+' with '+p.name+'.','workshop','Open '+raw+' station',{material:raw});
 }
 if(!w.children.length)return familyPath(1);
 if(!wanderers.length)return train('wanderer',2);
 if(!(j.completed.flax>0))return expedition(3,'flax');
 if(!(j.completed.wood>0))return expedition(4,'wood');
 if(!crafters.length)return train('crafter',5);
 const crafter=crafters.find(r=>r.room==='workshop');if(!crafter)return card(6,'Move a Crafter to the Workshop','Take '+crafters[0].name+' to the Workshop to use the workbench.','moveCrafter','Move '+crafters[0].name+' to Workshop',{id:crafters[0].id});
 if(!(j.completed.twine>0))return production(7,'twine');
 if(!(j.completed.lumber>0))return production(7,'lumber');
 if(!Object.keys(j.crafted).length){
  if(j.assembly)return card(8,'Finish your saved creation','Continue the existing blueprint at the workbench. Materials are spent only at completion.','workshop','Resume assembly',{recipe:j.assembly.recipe});
  if(j.inventory.twine<2)return production(8,'twine');
  if(j.inventory.lumber<1)return production(8,'lumber');
  return card(8,'Make your first creation','Arrange the two twine and one lumber at the woven cushion blueprint, then finish it.','workshop','Craft a cushion',{recipe:'cushion'});
 }
 const craftedOwned=w.shop.owned.filter(id=>shop.catalog[id]?.craftOnly),placed=Object.values(w.shop.placements).some(p=>Object.values(p).some(id=>craftedOwned.includes(id)));
 if(!craftedOwned.length)return card(9,'Create a room decoration','Utilities help the team. Craft a cushion or another room decoration at the workbench.','workshop','Craft décor',{material:'workbench'});
 if(!placed)return card(9,'Make the Main room your own','Preview your handmade design in Main, choose a spot, then confirm placement.','shop','Preview handmade décor',{id:craftedOwned[0],room:'hay'});
 return card(10,'Your cottage is thriving!','Keep growing your family and workshop. Try the forager satchel and workshop toolkit to improve future jobs.','done','Continue growing');
}
return{next};
});
