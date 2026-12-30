/* Versioned local storage; legacy keys retained for recovery; journal stays in its existing canonical v1 key. */
function createKedderStorage(getStorage,onIssues=()=>{}){
  const version=2,journalKey='kedder-journal-v1';
  const groups={
    hand:['range-lab-v1','range-active-opponents','range-selected-hand','range-exact-cards','range-calculator-settings','kedder-history','kedder-posted','kedder-bigBlindSize','kedder-effectiveStack','kedder-learning-seat','kedder-hand-tracker'],
    settings:['range-style-level','range-user-defaults','range-villain','kedder-mode'],
    layout:['kedder-layout','kedder-layout-default'],
    pet:['kedder-pig-count','kedder-pig-messages','kedder-show-pig','kedder-pig-progress-v1','kedder-pig-chapter-backup-v1','kedder-pig-chapter-recovery-v1']
  };
  const keyToGroup=new Map(Object.entries(groups).flatMap(([group,keys])=>keys.map(key=>[key,group])));
  const groupOf=key=>keyToGroup.get(key)||(key.startsWith('range-expanded-')?'layout':null);
  const diskKey=group=>'kedder-state-v2-'+group;
  const cache=new Map(),overlay=new Map(),issues=new Map();
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  let journalSeen=undefined;
  function err(kind,message){const e=new Error(message);e.kind=kind;return e}
  function report(key,e){
    issues.set(key,e?.kind||'unavailable');
    try{onIssues([...issues].map(([key,kind])=>({key,kind})))}catch{}
  }
  function clearIssue(key){
    if(issues.delete(key))try{onIssues([...issues].map(([key,kind])=>({key,kind})))}catch{}
  }
  function storage(){const s=getStorage();if(!s)throw err('unavailable','Browser storage unavailable');return s}
  function inspectGroup(s,group){
    const raw=s.getItem(diskKey(group)),prev=cache.get(group);
    if(raw===null){cache.delete(group);return null}
    if(prev?.raw===raw)return prev.values;
    let doc;try{doc=JSON.parse(raw)}catch{throw err('corrupt','Saved state is unreadable; original kept')}
    if(!doc||doc.version!==version||!doc.values||typeof doc.values!=='object'||Array.isArray(doc.values)||!Object.values(doc.values).every(v=>typeof v==='string'))throw err('corrupt','Unknown saved-state format; original kept');
    const values=Object.assign(Object.create(null),doc.values);
    cache.set(group,{raw,values});return values;
  }
  function legacyValues(s,group){
    const values=Object.create(null),keys=[...groups[group]];
    if(group==='layout')for(let i=0;i<s.length;i++){const k=s.key(i);if(k?.startsWith('range-expanded-'))keys.push(k)}
    for(const key of keys){const raw=s.getItem(key);if(raw!==null)values[key]=raw}
    return values;
  }
  function validJournal(raw){
    if(raw===null)return;
    let d;try{d=JSON.parse(raw)}catch{throw err('corrupt','Journal could not be decoded; original kept')}
    if(!d||!Array.isArray(d.hands)||!d.hands.every(h=>h&&typeof h==='object'&&Array.isArray(h.actions)&&h.actions.every(a=>a&&typeof a==='object')))throw err('corrupt','Journal structure is invalid; original kept');
  }
  function read(key){
    const s=storage(),group=groupOf(key);
    if(group){
      const values=inspectGroup(s,group);
      return values===null?s.getItem(key):own(values,key)?values[key]:null;
    }
    const raw=s.getItem(key);
    if(key===journalKey){validJournal(raw);journalSeen=raw}
    return raw;
  }
  function getItem(key){
    key=String(key);
    if(overlay.has(key))return overlay.get(key);
    try{const raw=read(key);clearIssue(key);return raw}catch(e){report(key,e);throw e}
  }
  function write(key,value){
    const s=storage(),group=groupOf(key);
    if(group){
      const current=inspectGroup(s,group),values=Object.assign(Object.create(null),current??legacyValues(s,group));
      if(current!==null&&((value===null&&!own(values,key))||(value!==null&&values[key]===value)))return;
      if(value===null)delete values[key];else values[key]=value;
      const raw=JSON.stringify({version,values});
      s.setItem(diskKey(group),raw);
      cache.set(group,{raw,values});
      return;
    }
    const old=s.getItem(key);
    if(key===journalKey){
      validJournal(old);
      if(value===null)throw err('protected','The journal cannot be removed by the state adapter');
      validJournal(value);
      if(journalSeen===undefined&&old!==null&&old!==value)throw err('conflict','Existing journal has not been read; export before refreshing');
      if(journalSeen!==undefined&&old!==journalSeen&&old!==value)throw err('conflict','Journal changed in another tab; export before refreshing');
    }
    if(old!==value){if(value===null)s.removeItem(key);else s.setItem(key,value)}
    if(key===journalKey)journalSeen=value;
  }
  function change(key,value){
    key=String(key);
    try{write(key,value);overlay.delete(key);clearIssue(key)}
    catch(e){overlay.set(key,value);report(key,e);throw e}
  }
  // Count and milestone data are written as one pet-state document, not two separate commits.
  function setPetProgress(progress,count){
    const updates={'kedder-pig-progress-v1':String(progress),'kedder-pig-count':String(count)};
    try{const s=storage(),group='pet',current=inspectGroup(s,group),values=Object.assign(Object.create(null),current??legacyValues(s,group));
      for(const [key,value] of Object.entries(updates))values[key]=value;
      const raw=JSON.stringify({version,values});if(cache.get(group)?.raw!==raw)s.setItem(diskKey(group),raw);cache.set(group,{raw,values});
      for(const key of Object.keys(updates)){overlay.delete(key);clearIssue(key)}
    }catch(e){for(const [key,value] of Object.entries(updates))overlay.set(key,value);report('kedder-pig-progress-v1',e);throw e}
  }
  // Archive and replace a cottage chapter in a single pet-group write; no temporary overlay if the backup cannot be saved.
  function replacePetChapter(progress,count,archive,archiveKey='kedder-pig-chapter-backup-v1'){
    if(!['kedder-pig-chapter-backup-v1','kedder-pig-chapter-recovery-v1'].includes(archiveKey))throw Error('Invalid cottage archive key');
    try{const s=storage(),group='pet',current=inspectGroup(s,group),values=Object.assign(Object.create(null),current??legacyValues(s,group));if(!own(values,archiveKey))values[archiveKey]=String(archive);values['kedder-pig-progress-v1']=String(progress);values['kedder-pig-count']=String(count);const raw=JSON.stringify({version,values});s.setItem(diskKey(group),raw);cache.set(group,{raw,values});for(const key of [archiveKey,'kedder-pig-progress-v1','kedder-pig-count']){overlay.delete(key);clearIssue(key)}}catch(e){report('kedder-pig-progress-v1',e);throw e}
  }
  return Object.freeze({
    version,getItem,setPetProgress,replacePetChapter,
    setItem:(key,value)=>change(key,String(value)),removeItem:key=>change(key,null),
    hasIssue:key=>issues.has(key),
    getIssues:()=>[...issues].map(([key,kind])=>({key,kind}))
  });
}
function showKedderStorageIssues(issues){
  const id='kedderStorageWarning',existing=document.getElementById(id);
  if(!issues.length){if(existing)existing.hidden=true;return}
  const box=existing||document.createElement('p');box.id=id;box.hidden=false;box.setAttribute('role','alert');box.className='beginner-note';
  const kinds=issues.map(x=>x.kind);
  box.textContent=kinds.includes('corrupt')?'Saved data could not be read. Its original copy has been kept. Changes may only last until refresh. Do not clear site data.':
    kinds.includes('conflict')?'Your journal changed in another tab. This tab has not overwritten it. Export your current journal before refreshing.':
    'Browser storage is unavailable or full. Some changes are temporary. Export your journal before refreshing.';
  if(!existing){const main=document.querySelector('main');if(main)main.prepend(box);else document.body.prepend(box)}
}
if(typeof module==='object'&&module.exports)module.exports={createKedderStorage};
else globalThis.KedderStorage=createKedderStorage(()=>globalThis.localStorage,showKedderStorageIssues);