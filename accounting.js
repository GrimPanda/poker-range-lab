/* Round contributions and call prices. Unknown inputs remain unknown. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderAccounting=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const positive=v=>v!==''&&v!=null&&Number.isFinite(Number(v))&&Number(v)>0?Number(v):null;
function forcedContribution({street,seat,blind}){
 if(street>0)return 0;
 if(!Number.isInteger(seat)||seat<0||seat>8)return null;
 if(seat!==7&&seat!==8)return 0;
 const bb=positive(blind);
 if(bb===null)return null;
 return seat===7?bb/2:bb;
}
function forcedCall({street,history,blind,contribution}){
 if(street!==0||!['blinds','limp'].includes(history))return 0;
 const bb=positive(blind);
 if(bb===null||contribution===null)return null;
 return Math.max(0,bb-contribution);
}
function migrate({contributionMode,callMode,hasRecordedAction,street,ended,locked,paid,cost,pastIncomplete}){
 const recorded=Boolean(hasRecordedAction??(street>0||locked||ended));
 return {contributionMode:['auto','manual','recorded','recorded-unknown'].includes(contributionMode)?contributionMode:recorded?'recorded':paid>0?'manual':'auto',callMode:['auto','manual'].includes(callMode)?callMode:cost>0?'manual':'auto',hasRecordedAction:recorded,pastIncomplete:Boolean(pastIncomplete)};
}
return {forcedContribution,forcedCall,migrate};
});
