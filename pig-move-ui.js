/* A harmless local display preference, independent from cottage/poker save data. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderMoveUI=api.create(root)})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const key='kedder-cottage-movement-ui-v1';
function create(win){
 let enabled=false;
 const listeners=new Set();
 try{enabled=win.localStorage.getItem(key)==='true'}catch{}
 function publish(value){if(enabled===value)return enabled;enabled=value;for(const fn of [...listeners])try{fn(enabled)}catch{}return enabled}
 function set(value){value=value===true;try{win.localStorage.setItem(key,String(value))}catch{}return publish(value)}
 win.addEventListener?.('storage',event=>{if(event.key===key)publish(event.newValue==='true');else if(event.key===null)publish(false)});
 return{get:()=>enabled,set,subscribe(fn){if(typeof fn!=='function')return()=>{};listeners.add(fn);return()=>listeners.delete(fn)}}
}
return{create,key}
});
