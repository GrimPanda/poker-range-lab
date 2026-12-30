/* The guinea pig's collection: known delivery totals, milestones, varieties and real interactions. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./pig-garden.js'),require('./pig-decor-shop.js'));else root.KedderPig=factory(root.KedderGarden,root.KedderDecorShop)})(typeof globalThis!=='undefined'?globalThis:this,function(Garden,Shop){
'use strict';
const KEY='kedder-pig-progress-v1',COUNT='kedder-pig-count',VERSION=1,LIMIT=1000;
const varieties={
 original:{name:'Original fluff',icon:'🐹',description:'Warm caramel and cream'},
 cinnamon:{name:'Cinnamon swirl',icon:'🤎',description:'A little spice and extra fluff'},
 snowdrop:{name:'Snowdrop',icon:'🤍',description:'A cloud of white fleece'},
 pepper:{name:'Pepper puff',icon:'🩶',description:'Charcoal with a bright patch'},
 honey:{name:'Honey biscuit',icon:'💛',description:'Golden honey-colored fur'},
 party:{name:'Party pig',icon:'🎉',description:'Dressed for a milestone'}
};
const kinds=['pets','houseVisits','snacks','scares','surprises','residentGreetings','playSessions','nurseryVisits'];
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const legacyCount=v=>Math.max(0,Math.min(999,Math.trunc(Number(v)||0)));
const timestamp=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const rooms={hay:{name:'Hay lounge',icon:'🌾',activity:'A cozy pile of fresh hay'},play:{name:'Play tunnel',icon:'⭐',activity:'A secret wooden tunnel'},snack:{name:'Snack nook',icon:'🥕',activity:'Crunchy carrots and leafy greens'},nap:{name:'Nap nook',icon:'🌙',activity:'Warm blankets and little pillows'}};
const baseResidents=[
 ['maple','Maple','original','Curious','hay'],['biscuit','Biscuit','honey','Gentle','hay'],['clover','Clover','snowdrop','Dreamy','hay'],['nutmeg','Nutmeg','cinnamon','Brave','hay'],['pepper','Pepper','pepper','Mischievous','hay'],
 ['wiggles','Wiggles','original','Playful','play'],['bean','Bean','pepper','Curious','play'],['pudding','Pudding','honey','Gentle','play'],['twinkle','Twinkle','snowdrop','Brave','play'],['pretzel','Pretzel','cinnamon','Playful','play'],
 ['carrot','Carrot','honey','Curious','snack'],['toffee','Toffee','cinnamon','Dreamy','snack'],['olive','Olive','pepper','Gentle','snack'],['marshmallow','Marshmallow','snowdrop','Playful','snack'],['chestnut','Chestnut','original','Mischievous','snack'],
 ['moon','Moon','snowdrop','Dreamy','nap'],['button','Button','original','Gentle','nap'],['hazel','Hazel','cinnamon','Curious','nap'],['inky','Inky','pepper','Dreamy','nap'],['sunny','Sunny','honey','Brave','nap']
].map(([id,name,variant,trait,room])=>({id,name,variant,trait,room,parents:[],generation:0,grownAt:0}));
const traits=['Curious','Gentle','Dreamy','Brave','Playful','Mischievous'];
const treasures=[{id:'moon-pebble',name:'Moon pebble',icon:'🌙'},{id:'golden-clover',name:'Golden clover',icon:'🍀'},{id:'ribbon',name:'Tiny ribbon',icon:'🎀'},{id:'acorn',name:'Pocket acorn',icon:'🌰'},{id:'lantern',name:'Firefly lantern',icon:'🏮'},{id:'dewdrop',name:'Dewdrop gem',icon:'💎'}];
const trailTiles=[{id:'clover',name:'clover',icon:'🍀'},{id:'mushroom',name:'mushroom',icon:'🍄'},{id:'bell',name:'bell',icon:'🔔'},{id:'log',name:'little log',icon:'🪵'}];
const decorations={classic:{name:'Original cottage',stars:0,icon:'🏡'},lantern:{name:'Lantern evening',stars:2,icon:'🏮'},garden:{name:'Flower festival',stars:4,icon:'🌸'},starlight:{name:'Starlight sleepover',stars:6,icon:'🌙'}};
function trailPath(w){const n=w.trail.completed%trailTiles.length;return [trailTiles[n].id,trailTiles[(n+2)%4].id,trailTiles[(n+1)%4].id]}
function seedWorld(){return {step:0,activeId:'maple',room:'hay',names:{},homes:{},visits:{},care:{snack:0,play:0,hello:0},careByResident:{},stars:0,decor:'classic',trail:{cursor:0,completed:0,treasures:[]},children:[],pending:null,collectorId:null,collectorCounts:{},garden:Garden.seed(),shop:Shop.seed()};}
function population(w){return [...baseResidents,...w.children].map(r=>({...r,name:w.names[r.id]||r.name,room:w.homes[r.id]||r.room,adult:r.grownAt<=w.step}))}
function validWorld(w){
 if(!w||!integer(w.step)||!rooms[w.room]||!w.names||typeof w.names!=='object'||Array.isArray(w.names)||!Object.values(w.names).every(v=>typeof v==='string'&&v.trim()&&v.length<=24)||!w.homes||!Object.values(w.homes).every(room=>rooms[room])||!w.visits||!Object.entries(w.visits).every(([k,v])=>rooms[k]&&integer(v))||!w.care||!['snack','play','hello'].every(k=>integer(w.care[k]))||!w.careByResident||typeof w.careByResident!=='object'||Array.isArray(w.careByResident)||!integer(w.stars)||!decorations[w.decor]||decorations[w.decor].stars>w.stars||!w.trail||!integer(w.trail.cursor)||w.trail.cursor>2||!integer(w.trail.completed)||!Array.isArray(w.trail.treasures)||!w.trail.treasures.every(id=>treasures.some(t=>t.id===id))||!Garden.valid(w.garden)||!Shop.valid(w.shop)||!Array.isArray(w.children)||!w.children.every(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&varieties[p.variant]&&traits.includes(p.trait)&&rooms[p.room]&&Array.isArray(p.parents)&&p.parents.length===2&&integer(p.generation)&&timestamp(p.bornAt)&&integer(p.grownAt)))return false;
 const pop=population(w),ids=new Set(pop.map(p=>p.id));
 return ids.size===pop.length&&ids.has(w.activeId)&&Object.entries(w.careByResident).every(([id,v])=>ids.has(id)&&v&&['snack','play','hello'].every(k=>integer(v[k]))&&['lastSnack','lastPlay','lastHello'].every(k=>integer(v[k])))&&Object.keys(w.homes).every(id=>ids.has(id))&&(w.collectorId===null||ids.has(w.collectorId))&&w.collectorCounts&&Object.entries(w.collectorCounts).every(([id,count])=>ids.has(id)&&integer(count))&&w.children.every(p=>p.parents.every(id=>ids.has(id)&&id!==p.id))&&(w.pending===null||w.pending&&Array.isArray(w.pending.parents)&&w.pending.parents.length===2&&w.pending.parents[0]!==w.pending.parents[1]&&w.pending.parents.every(id=>ids.has(id))&&integer(w.pending.target)&&w.pending.target>w.step);
}
const cleanName=x=>String(x||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,24);
function ancestors(pop,id,seen=new Set()){if(seen.has(id))return seen;seen.add(id);const r=pop.find(p=>p.id===id);for(const parent of r?.parents||[])ancestors(pop,parent,seen);return seen}
function canPair(w,a,b){const p=population(w),x=p.find(r=>r.id===a),y=p.find(r=>r.id===b);if(!x||!y||a===b||!x.adult||!y.adult)return false;const other=ancestors(p,b);return ![...ancestors(p,a)].some(id=>other.has(id))}
function hash(s){let h=0;for(const ch of s)h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0;return h}
function aCollectorInvalid(action,pop){return action.id!==null&&!pop.some(p=>p.id===action.id)}
function evolveWorld(w,action,at){
 let n={...w},changed=false,error=null,arrival=null,reward=null,message='',coins=0;const pop=population(w);
 if(typeof action.type==='string'&&action.type.startsWith('garden-')){const g=Garden.evolve(w.garden,action,{step:w.step,at,residents:pop});if(g.changed){n.garden=g.garden;n.step+=g.steps;n.stars+=g.stars;changed=true;message=g.message;coins=({'garden-harvest':2,'garden-forage':1,'garden-craft':3,'garden-gift':1})[action.type]||0;coins+=g.stars&&action.type==='garden-move'?2:0}else error=g.error}
 else if(typeof action.type==='string'&&action.type.startsWith('shop-')){const result=Shop.evolve(w.shop,action);if(result.changed){n.shop=result.shop;changed=true;message=result.message}else error=result.error}
 else switch(action.type){
  case 'deliver':n.step++;n.garden=Garden.advance(w.garden);changed=true;break;
  case 'move':if(!rooms[action.room])error='Choose a room in the cottage.';else if(action.room!==w.room||!w.visits[action.room]){n.room=action.room;n.visits={...w.visits,[action.room]:(w.visits[action.room]||0)+1};if(!w.visits[action.room]){n.stars++;coins+=2}n.step++;changed=true}break;
  case 'select':{const r=pop.find(p=>p.id===action.id);if(!r)error='That friend is not in the cottage.';else if(w.activeId!==r.id){n.activeId=r.id;n.room=r.room;n.visits={...w.visits,[r.room]:(w.visits[r.room]||0)+1};if(!w.visits[r.room]){n.stars++;coins+=2}changed=true}break}
  case 'relocate':{const r=pop.find(p=>p.id===action.id);if(!r||!rooms[action.room])error='Choose a friend and a room.';else if(r.room!==action.room){n.homes={...w.homes,[r.id]:action.room};if(w.activeId===r.id)n.room=action.room;changed=true;message=r.name+' moved into the '+rooms[action.room].name.toLowerCase()+'.'}break}
  case 'collector':if(aCollectorInvalid(action,pop))error='Choose a friend who lives in the cottage.';else if(w.collectorId!==action.id){n.collectorId=action.id;changed=true}break;
  case 'rename':{const r=pop.find(p=>p.id===action.id),name=cleanName(action.name);if(!r||!name)error='Give your friend a short name.';else if(name!==r.name){n.names={...w.names,[r.id]:name};changed=true}break}
  case 'snack':case 'play':case 'hello':{const id=action.id===null?null:action.id||w.activeId;if(id!==null&&!pop.some(p=>p.id===id)){error='Choose a cottage friend.';break}if(action.type==='snack'){const fed=Garden.consumeCarrot(w.garden);if(!fed){error='No carrots in your basket. Grow some in the garden!';break}n.garden=fed}n.care={...w.care,[action.type]:w.care[action.type]+1};if(id!==null){const old=w.careByResident[id]||{snack:0,play:0,hello:0,lastSnack:0,lastPlay:0,lastHello:0},timeKey=({snack:'lastSnack',play:'lastPlay',hello:'lastHello'})[action.type];n.careByResident={...w.careByResident,[id]:{...old,[action.type]:old[action.type]+1,[timeKey]:Math.floor(at)}}}n.step++;changed=true;break;}
  case 'trail':if(w.room!=='play')error='Visit the play tunnel to follow the pawprints.';else if(action.tile!==trailPath(w)[w.trail.cursor])error='Not quite! Follow the next pawprint clue.';else{n.step++;changed=true;if(w.trail.cursor===2){const found=treasures[w.trail.completed%treasures.length];n.trail={cursor:0,completed:w.trail.completed+1,treasures:w.trail.treasures.includes(found.id)?w.trail.treasures:[...w.trail.treasures,found.id]};n.stars++;coins+=3;reward=found}else n.trail={...w.trail,cursor:w.trail.cursor+1}}break;
  case 'decor':if(!decorations[action.id]||decorations[action.id].stars>w.stars)error='Earn more cottage stars to unlock that decoration.';else if(w.decor!==action.id){n.decor=action.id;changed=true}break;
  case 'family':if(w.pending)error='A little one is already on the way.';else if(w.children.length>=80)error='The cottage family is full for now.';else if(!canPair(w,action.a,action.b))error='Choose two different grown friends from separate family lines.';else{n.pending={parents:[action.a,action.b],target:w.step+6};changed=true}break;
  default:error='Choose a cottage activity.';
 }
 if(changed&&n.pending&&n.step>=n.pending.target){
  const parents=n.pending.parents.map(id=>pop.find(p=>p.id===id)),serial=n.children.length+1,v=hash(parents.map(p=>p.id).sort().join('|')+'|'+serial);
  const coatPool=[parents[0].variant,parents[1].variant,'original','cinnamon','snowdrop','pepper','honey'],names=['Pip','Mochi','Poppy','Pebble','Nibbles','Bumble','Lulu','Muffin','Sprout','Dottie','Puff','Miso'];
  const name=names[(serial-1)%names.length]+(serial>names.length?' '+Math.ceil(serial/names.length):'');
  arrival={id:'pup-'+serial,name,variant:coatPool[v%coatPool.length],trait:[parents[0].trait,parents[1].trait,traits[(v>>>3)%traits.length]][(v>>>5)%3],room:'nap',parents:n.pending.parents,generation:1+Math.max(...parents.map(p=>p.generation)),bornAt:at,grownAt:n.step+12};
  n.children=[...w.children,arrival];n.pending=null;n.stars++;
 }
 if(coins>0){n.shop=Shop.earn(n.shop,coins);if(message)message+=' +'+coins+' cozy coins.'}
 return {world:n,changed,error,arrival,reward,message,coins};
}
function goals(w,seen){
 return [{name:'Explore every cozy room',value:Object.keys(w.visits).length,target:4},{name:'Greet five friends',value:Math.min(Object.keys(seen||{}).length,5),target:5},{name:'Share three carrots',value:Math.min(w.care.snack,3),target:3},{name:'Have a playtime party',value:Math.min(w.care.play,1),target:1},{name:'Finish a pawprint trail',value:Math.min(w.trail.completed,1),target:1},{name:'Welcome a little pup',value:Math.min(w.children.length,1),target:1},...Garden.goals(w.garden)].map(g=>({...g,done:g.value>=g.target}))
}
function seed(raw,now,unknown=false){
 const total=legacyCount(raw);
 return {version:VERSION,total,baseline:total,startedAt:now,historicalUnknown:unknown||raw!==null,interactions:Object.fromEntries(kinds.map(k=>[k,0])),variants:{},residents:{},milestones:[],recent:[],world:seedWorld()};
}
function parse(raw){
 try{const d=JSON.parse(raw);if(d?.world&&typeof d.world==='object'){if(!Object.prototype.hasOwnProperty.call(d.world,'garden'))d.world={...d.world,garden:Garden.seed()};else d.world={...d.world,garden:Garden.upgrade(d.world.garden,d.world.step)};if(!Object.prototype.hasOwnProperty.call(d.world,'collectorId'))d.world={...d.world,collectorId:null};if(!Object.prototype.hasOwnProperty.call(d.world,'collectorCounts'))d.world={...d.world,collectorCounts:{}};if(!Object.prototype.hasOwnProperty.call(d.world,'shop'))d.world={...d.world,shop:Shop.seed()};else d.world={...d.world,shop:Shop.upgrade(d.world.shop)};if(!Object.prototype.hasOwnProperty.call(d.world,'homes'))d.world={...d.world,homes:{}};if(!Object.prototype.hasOwnProperty.call(d.world,'careByResident'))d.world={...d.world,careByResident:{}};}if(!d||d.version!==VERSION||!integer(d.total)||!integer(d.baseline)||d.baseline>d.total||!timestamp(d.startedAt)||typeof d.historicalUnknown!=='boolean'||!d.interactions||!kinds.every(k=>integer(d.interactions[k]))||!d.variants||typeof d.variants!=='object'||Array.isArray(d.variants)||!Object.entries(d.variants).every(([k,v])=>varieties[k]&&v&&integer(v.count)&&v.count>0&&timestamp(v.firstSeen))||!d.residents||typeof d.residents!=='object'||Array.isArray(d.residents)||!Object.values(d.residents).every(o=>o&&integer(o.count)&&o.count>0&&timestamp(o.firstSeen))||!Array.isArray(d.milestones)||!d.milestones.every((m,i)=>m&&integer(m.total)&&m.total>0&&m.total%LIMIT===0&&m.total<=d.total&&timestamp(m.at)&&(i===0||d.milestones[i-1].total<m.total))||!validWorld(d.world)||!Array.isArray(d.recent)||!d.recent.every(v=>typeof v==='string'))return null;return d}catch{return null}
}
function variantFor(delivery){
 if(!integer(delivery)||delivery<1)return 'original';
 if(delivery>0&&delivery%LIMIT===0)return 'party';
 if(delivery%137===0)return 'pepper';
 if(delivery%73===0)return 'snowdrop';
 if(delivery%37===0)return 'honey';
 if(delivery%19===0)return 'cinnamon';
 return 'original';
}
function view(state,{corrupt=false}={}){
 return {...state,count:state.total%LIMIT,minimum:state.historicalUnknown||corrupt,corrupt};
}
function createTracker(storage,{now=Date.now,lock=fn=>fn(),nonce=Math.random().toString(36).slice(2)+'-'+Date.now().toString(36)}={}){
 let memory=null,corrupt=false,seq=0;
 function read(){
  try{
   const raw=storage.getItem(KEY),old=storage.getItem(COUNT);
   if(raw!==null){const parsed=parse(raw);if(parsed){memory=parsed;corrupt=false}else{if(!memory)memory=seed(old,now(),true);corrupt=true}}
   else if(!memory)memory=seed(old,now());
  }catch{if(!memory)memory=seed(null,now(),true);corrupt=true}
  return view(memory,{corrupt});
 }
 function persist(d){
  memory=d;
  if(corrupt){try{storage.setItem(COUNT,String(d.total%LIMIT))}catch{}return false} // Preserve the old counter without replacing unreadable progress.
  try{storage.setPetProgress(JSON.stringify(d),String(d.total%LIMIT));return true}catch{return false}
 }
 const mutate=fn=>Promise.resolve(lock(()=>{const s=read();return fn(s)}));
 function deliver(id=nonce+':'+(++seq),variant,collectorId=null){
  return mutate(s=>{
   if(s.recent.includes(id))return {state:s,milestone:null,duplicate:true};
   const {count,minimum,corrupt:_bad,...d}=s,total=d.total+1,at=now(),v=varieties[variant]?variant:variantFor(total),old=d.variants[v];
   const milestone=total%LIMIT===0?{total,at}:null;
   const life=evolveWorld(d.world,{type:'deliver'},at),collector=collectorId&&population(d.world).find(p=>p.id===collectorId);
   const nextWorld=collector?{...life.world,collectorCounts:{...life.world.collectorCounts,[collector.id]:(life.world.collectorCounts[collector.id]||0)+1}}:life.world;
   const next={...d,total,world:nextWorld,variants:{...d.variants,[v]:{count:(old?.count||0)+1,firstSeen:old?.firstSeen??at}},milestones:milestone?[...d.milestones,milestone]:d.milestones,recent:[...d.recent,id].slice(-32)};
   const saved=persist(next);return {state:view(next,{corrupt}),milestone,arrival:life.arrival,duplicate:false,saved};
  })
 }
 function record(kind,resident){
  if(!kinds.includes(kind))return Promise.resolve({state:read(),saved:false});
  return mutate(s=>{const {count,minimum,corrupt:_bad,...d}=s,type=({snacks:'snack',playSessions:'play',residentGreetings:'hello'})[kind],id=resident===null?null:resident||d.world.activeId,life=type?evolveWorld(d.world,{type,id},now()):{world:d.world,arrival:null,changed:true};if(!life.changed)return {state:s,error:life.error,saved:!corrupt};const next={...d,interactions:{...d.interactions,[kind]:d.interactions[kind]+1},world:life.world};if(kind==='residentGreetings'&&id){const old=d.residents[id];next.residents={...d.residents,[id]:{count:(old?.count||0)+1,firstSeen:old?.firstSeen??now()}}}return {state:view(next,{corrupt}),arrival:life.arrival,saved:persist(next)}})
 }
 function worldAct(action){return mutate(s=>{const {count,minimum,corrupt:_bad,...d}=s,life=evolveWorld(d.world,action,now());if(!life.changed)return {state:s,error:life.error,saved:!corrupt};const next={...d,world:life.world};return {state:view(next,{corrupt}),arrival:life.arrival,reward:life.reward,message:life.message,coins:life.coins,saved:persist(next)}})}
 return {read,deliver,record,worldAct,variantFor,nextId:()=>nonce+':'+(++seq)};
}
function createCelebrator({doc,reduce=()=>false,schedule=setTimeout,cancel=clearTimeout}){
 let last=null,layer=null,timer=null;
 function clear(){if(timer!==null)cancel(timer);timer=null;layer?.remove();layer=null}
 function show(milestone,home,minimum=false){
  if(!milestone||!integer(milestone.total)||milestone.total===0||milestone.total%LIMIT!==0||last===milestone.total)return false;
  last=milestone.total;clear();
  const still=reduce(),r=home?.getBoundingClientRect?.(),el=doc.createElement('div');layer=el;
  el.className='pig-celebration'+(still?' pig-celebration-static':'');el.setAttribute('aria-hidden','true');
  const width=doc.defaultView?.innerWidth||1000,height=doc.defaultView?.innerHeight||800;el.style.setProperty('--house-x',Math.max(22,Math.min(width-22,(r?.left||0)+(r?.width||60)/2))+'px');el.style.setProperty('--house-y',Math.max(22,Math.min(height-22,(r?.top||40)+(r?.height||54)/2))+'px');
  const banner=doc.createElement('div');banner.className='pig-celebration-banner';const star=doc.createElement('span');star.textContent='🎉';banner.append(star);
  const title=doc.createElement('strong');title.textContent=milestone.total.toLocaleString()+' '+(minimum?'tracked ':'')+'cards!';banner.append(title);
  const msg=doc.createElement('small');msg.textContent='A tiny wheek, a mighty achievement.';banner.append(msg);el.append(banner);
  if(!still){
   const colors=['#f7d675','#f8a0b6','#89e0c3','#a9c9ff','#f3be83','#cfb6ff'];
   for(let i=0;i<46;i++){const n=doc.createElement('span'),angle=i*2.399963,radius=90+(i%7)*44;n.className='pig-celebration-piece '+(i<30?'pig-confetti':i<40?'pig-firework':'pig-balloon');n.style.setProperty('--dx',Math.round(Math.cos(angle)*radius)+'px');n.style.setProperty('--dy',Math.round(Math.sin(angle)*radius)+'px');n.style.setProperty('--color',colors[i%colors.length]);n.style.setProperty('--turn',(i%2?1:-1)*(140+i*17)+'deg');n.style.setProperty('--delay',((i%8)*.045)+'s');n.style.setProperty('--scatter',((i*37)%96)+'vw');n.style.setProperty('--fall',((i*17)%45+48)+'vh');el.append(n)}
  }
  (doc.querySelector?.('#pigHouseDialog[open]')||doc.body).append(el);
  const live=doc.getElementById('pigMilestoneAnnouncement');if(live)live.textContent='Guinea pig reached '+milestone.total.toLocaleString()+(minimum?' tracked':'')+' cards!';
  timer=schedule(()=>{el.remove();if(layer===el){layer=null;timer=null}},still?2400:3200);
  return true
 }
 return {show,clear};
}
function inPeriod(at,period,month,now=Date.now()){
 const d=new Date(at),n=new Date(now),key=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');
 return period==='all'||(period==='year'?d.getFullYear()===n.getFullYear():key(d)===(period==='custom'?month:key(n)));
}
return {KEY,COUNT,LIMIT,varieties,kinds,rooms,baseResidents,traits,treasures,trailTiles,decorations,trailPath,legacyCount,seed,parse,variantFor,seedWorld,population,canPair,evolveWorld,goals,createTracker,createCelebrator,inPeriod};
});
