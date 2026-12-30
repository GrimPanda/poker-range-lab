/* Fictional, local-only learning tokens. No wager or outcome affects the credit. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderPractice=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const MIN_MS=30000,PACKET_SIZE=3,DEFAULT_COST=10,OUTCOMES=['win','loss','split'],ACTIONS=['Fold','Call','Raise','Bet','Check'],CARD=/^[AKQJT98765432][♠♥♣♦]$/,ID=/^[a-z0-9-]{1,100}$/i;
const integer=n=>Number.isSafeInteger(n)&&n>=0;
function seed(since=0){return{coins:0,earned:0,spent:0,cost:DEFAULT_COST,claims:[],since:integer(since)?since:0}}
function upgrade(wallet){return wallet&&!Object.prototype.hasOwnProperty.call(wallet,'since')?{...wallet,since:0}:wallet}
function valid(w){return !!w&&integer(w.since)&&integer(w.coins)&&integer(w.earned)&&integer(w.spent)&&w.coins===w.earned-w.spent&&Number.isInteger(w.cost)&&w.cost>=1&&w.cost<=20&&Array.isArray(w.claims)&&w.earned===w.claims.length&&w.claims.every(c=>c&&typeof c==='object')&&new Set(w.claims.map(c=>c.id)).size===w.claims.length&&w.claims.every((c,i)=>c&&typeof c.id==='string'&&ID.test(c.id)&&integer(c.at)&&(!i||c.at-w.claims[i-1].at>=MIN_MS))}
function holeKey(cards){const hole=Array.isArray(cards)?cards.slice(5,7):[];return hole.length===2&&hole.every(x=>typeof x==='string'&&CARD.test(x))&&hole[0]!==hole[1]?hole.slice().sort().join('|'):null}
function positionOK(p){return typeof p==='string'&&p.length>0&&p.length<40&&p!=='Not selected'}
function inputEvidence(cards,position,at){const hole=holeKey(cards);return hole&&positionOK(position)&&integer(at)?{hole,position,startedAt:at}:null}
function validAction(a){return !!a&&typeof a.id==='string'&&ID.test(a.id)&&integer(a.time)&&ACTIONS.includes(a.action)&&Number.isInteger(a.street)&&a.street>=0&&a.street<=3&&Number.isFinite(a.amount)&&a.amount>=0&&Number.isFinite(a.pot)&&a.pot>=0&&positionOK(a.position)&&(a.action!=='Fold'&&a.action!=='Check'||a.amount===0)}
function qualify(h,at){
 if(!h||typeof h.id!=='string'||!ID.test(h.id)||!Array.isArray(h.actions)||!h.actions.length)return{ok:false,reason:'No actual action was recorded for this hand.'};
 if(!OUTCOMES.includes(h.outcome))return{ok:false,reason:'Save the hand result or a Fold before starting the next hand.'};
 const p=h.practice,first=h.actions[0],last=h.actions.at(-1),hole=typeof p?.hole==='string'?p.hole.split('|'):[];
 if(!p||!integer(p.startedAt)||hole.length!==2||!hole.every(x=>CARD.test(x))||hole[0]===hole[1]||!positionOK(p.position)||p.position!==first.position||p.firstAction!==first.id)return{ok:false,reason:'Enter your two pocket cards and seat before recording your first actual action.'};
 if(!h.actions.every(validAction)||new Set(h.actions.map(x=>x.id)).size!==h.actions.length||!h.actions.some(x=>x.pot>0)||h.actions.some((x,i)=>x.time<p.startedAt||i&&(x.time<h.actions[i-1].time||x.street<h.actions[i-1].street)))return{ok:false,reason:'This hand needs consistent action and pot information to earn a coin.'};
 const terminal=p.terminal;if(!terminal||!['fold','result'].includes(terminal.kind)||terminal.outcome!==h.outcome||!integer(terminal.at)||terminal.at<last.time||terminal.kind==='fold'&&(last.action!=='Fold'||h.outcome!=='loss'))return{ok:false,reason:'Record the final Fold or save the result in the hand tracker, not by editing the journal.'};
 if(!integer(at)||at<terminal.at||at-p.startedAt<MIN_MS)return{ok:false,reason:'Practice hand recorded; no coin because it lasted under 30 seconds.'};
 return{ok:true,reason:'Completed practice hand.'};
}
function award(w,h){const at=h?.practice?.sealedAt;if(!integer(at)||at<=w.since||h?.practice?.startedAt<w.since||!qualify(h,at).ok)return {wallet:w,changed:false,reason:'Hand was not sealed as eligible.'};if(w.claims.some(c=>c.id===h.id))return{wallet:w,changed:false,reason:'This hand was already credited.'};const last=w.claims.at(-1);if(last&&at-last.at<MIN_MS)return{wallet:w,changed:false,reason:'Practice Coins are limited to one per 30 seconds.'};return{wallet:{...w,coins:w.coins+1,earned:w.earned+1,claims:[...w.claims,{id:h.id,at}]},changed:true,reason:'One Practice Coin earned.'}}
function setCost(w,n){n=Number(n);if(!Number.isInteger(n)||n<1||n>20)return {wallet:w,error:'Choose a price from 1 to 20.'};return {wallet:n===w.cost?w:{...w,cost:n},changed:n!==w.cost}}
function spend(w){if(w.coins<w.cost)return {wallet:w,error:'Not enough Practice Coins for this seed packet.'};return{wallet:{...w,coins:w.coins-w.cost,spent:w.spent+w.cost},changed:true}}
return{MIN_MS,PACKET_SIZE,DEFAULT_COST,seed,upgrade,valid,holeKey,inputEvidence,qualify,award,setCost,spend};
});