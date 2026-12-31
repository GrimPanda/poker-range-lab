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
function inferHistory({street,boardValid=true,seat,blind,contribution,cost,pot,table,hasRecordedAction=false}){
 // A first decision at the standard blind price may be an unopened pot.
 // A real entered pot equal to both ordinary blinds is stronger evidence than seating alone.
 const unopened=(bb,own)=>{
  if(hasRecordedAction||bb===null||own===null||!Number.isInteger(seat)||seat<0||seat>8)return false;
  const expected=forcedContribution({street:0,seat,blind:bb});
  if(expected===null||Math.abs(own-expected)>0.005)return false;
  const total=positive(pot),first=Number.isInteger(table)&&table>=2&&table<=9&&seat===9-table;
  return total===null?first:Math.abs(total-bb*1.5)<=0.005;
 };
 if(!boardValid||cost===''||cost==null||!Number.isFinite(Number(cost))||Number(cost)<0)return 'unknown';
 const a=Number(cost),bb=positive(blind),own=contribution;
 if(street>0)return a>0?'bet':'check';
 if(a===0)return seat===8&&unopened(bb,own)&&Math.abs(own-bb)<=0.005?'blinds':'preflop-free';
 if(bb!==null&&(a>bb+0.005||(own!==null&&a+own>bb+0.005)))return 'raise';
 if(bb!==null&&own!==null&&Math.abs(a+own-bb)<=0.005)return unopened(bb,own)?'blinds':'blind-price';
 return 'facing-price';
}
function historyCompatible(manual,inferred,seat){
 if(manual===inferred)return true;
 if(inferred==='raise')return manual==='reraise';
 if(inferred==='blinds')return manual==='limp';
 if(inferred==='blind-price')return ['blinds','limp'].includes(manual);
 if(inferred==='preflop-free')return seat===8&&['blinds','limp'].includes(manual);
 if(inferred==='facing-price')return ['blinds','limp','raise','reraise'].includes(manual);
 return false;
}
function migrate({contributionMode,callMode,historyMode,history,hasRecordedAction,street,ended,locked,paid,cost,pastIncomplete}){
 const recorded=Boolean(hasRecordedAction??(street>0||locked||ended));
 return {contributionMode:['auto','manual','recorded','recorded-unknown'].includes(contributionMode)?contributionMode:recorded?'recorded':paid>0?'manual':'auto',callMode:['auto','manual'].includes(callMode)?callMode:cost>0?'manual':'auto',historyMode:['auto','manual'].includes(historyMode)?historyMode:history&&history!=='unknown'?'manual':'auto',hasRecordedAction:recorded,pastIncomplete:Boolean(pastIncomplete)};
}
// The remaining stack is an explicitly entered personal balance, never the pot or effective stack.
function allInAction({remaining,cost,street,priceKnown}){
 if(!priceKnown||remaining===''||remaining==null||cost===''||cost==null)return null;
 const n=Number(remaining),due=Number(cost);if(!Number.isFinite(n)||n<=0||!Number.isFinite(due)||due<0)return null;
 const name=due>0?(n<=due?'Call':'Raise'):street===0?'Raise':'Bet';
 return {name,n,allIn:true,shortCall:due>n};
}
return {forcedContribution,forcedCall,inferHistory,historyCompatible,migrate,allInAction};
});
