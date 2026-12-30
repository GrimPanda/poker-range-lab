/* Single, side-effect-free coaching decision model. Browser and Node tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderCoach=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const PRE=['blinds','limp','raise','reraise','blind-price','facing-price','preflop-free'];
const FACING=['raise','reraise','bet','limp','blind-price','facing-price'];
const HISTORY_HELP={
 unknown:'Tell us what happened before you act. A pot containing blinds is not necessarily a raised pot.',
 blinds:'Blinds are compulsory bets. Matching the big blind is limping; raising is opening.',
 limp:'A limp means someone matched the big blind without raising. Limps change what a raise means.',
 raise:'A raise increases the price to stay in the hand. Calling a raise is different from opening.',
 reraise:'A re-raise increases an earlier raise. It can suggest stronger hands, but is not proof.',
 check:'Checking means passing without betting when nothing is owed.',
 bet:'After the flop, compare your hand, board, price and opponent tendencies.',
 'blind-price':'The current call price matches the big blind. This does not tell us whether someone already limped.',
 'facing-price':'The entered extra amount is known, but the earlier betting history cannot be determined from that amount alone.',
 'preflop-free':'You entered zero because the game lets you check. Raising depends on the situation and the game’s available actions.'
};
const num=v=>Math.max(0,Number(v)||0);
// A forced big blind can be owed even though nobody raised. Keep the
// unopened-pot history distinct from voluntary raises/bets.
function showCallAmount(history,board,position,cost){
 return FACING.includes(history)||(history==='blinds'&&!board&&(position!==8||num(cost)>0));
}
function money(n,units){return units==='BB'?Number(n.toFixed(2))+' BB':'$'+Number(n.toFixed(2))}
function evaluate(c){
 const v=c.history||'unknown',board=c.board||0,learning=c.mode!=='pro',position=c.position,band=c.band;
 const pot=num(c.pot),cost=num(c.cost),paid=num(c.paid),blind=num(c.blind),stack=num(c.stack),unit=c.unit;
 const common={historyHelp:HISTORY_HELP[v]||HISTORY_HELP.unknown,reference:v==='blinds'&&!board&&position!==8&&band?({play:'Consider opening raise',caution:'Borderline opening hand',fold:'Outside opening range'})[band]:'Starting-hand reference only'};
 function decision(title,reason,confidence='caution',action=null,amount=null){
  return {...common,title,reason:reason+(paid>0&&confidence!=='input'&&confidence!=='finished'?' You already posted '+money(paid,unit)+' this round; do not add it again.':''),confidence,action,amount};
 }
 const input=(t,r)=>decision(t,r,'input');
 if(c.ended)return decision('Hand finished',c.result?'Result recorded. Start a new hand when ready.':'You folded. Start a new hand when ready.','finished');
 if(learning&&!c.exact)return input('Enter your two cards','Choose the rank and suit of each card so we can identify your hand.');
 if(learning&&!c.seatChosen)return input('Choose your seat position','Your position affects which hands are worth playing.');
 if(c.boardIssue==='recorded')return input('Complete or restore the community cards','The tracked betting round is ahead of the entered cards. Restore the missing cards before recording another action; the journal has not been changed.');
 if(c.boardIssue)return input(c.boardIssue==='turn'?'Enter the missing turn card':c.boardIssue==='cards'?'Check the community cards':'Complete the flop cards',c.boardIssue==='turn'?'The river is still in its own slot. Fill the turn before evaluating this hand.':'Enter the three flop cards in order, without duplicates. Keep later cards in their own slots.');
 if(v==='unknown')return input(learning?'Tell us what the other players did':'Choose what happened first',board?'If you can stay in without paying, choose the check option. If you must pay to stay in, choose the bet option.':'If nobody voluntarily paid, choose starting blinds. If someone matched the big blind, choose matched. If someone increased the price, choose raised.');
 if(board>0&&![3,4,5].includes(board))return input('Enter all three first community cards','The first three cards are dealt together. Enter all of them before choosing what to do.');
 if(board>0&&PRE.includes(v))return input('Choose what happened after the community cards appeared','Choose whether you can check for free or must pay to stay in.');
 if(!board&&['check','bet'].includes(v))return input('Enter the community cards or choose a before-flop option','If the game shows community cards, enter them above. Otherwise choose a before-flop option.');
 if(v==='blinds'&&position===8){
  if(cost>0)return input('Check the amount owed','Starting blinds alone should not require the big blind to add more. Verify the betting history.');
  return decision('Check if nothing is owed','You already posted the big blind. If nobody raised, you may check for free. If everyone folded, the hand is over.','standard','Check',0);
 }
 if(v==='blinds'&&band==='play'&&position!==8){
  if(learning&&position===7&&paid<=0)return input('Enter your posted small blind','Enter your own chips that count toward the current bet; this lets us calculate how much extra you need to call or raise.');
  const b=blind||(cost>0?cost+paid:0);
  if(!b)return input('Enter the big blind or amount to call','If only blinds are posted, enter the big blind amount or the additional chips you owe to match it.');
  if(blind>0&&cost>0&&Math.abs(cost-Math.max(0,blind-paid))>0.005)return input('Check the amount owed','With only the starting blinds, the additional amount to call should be '+money(Math.max(0,blind-paid),unit)+'. Check the big blind, your posted chips and whether someone raised.');
  const target=b*(position===7?3:2.5),extra=target-paid;
  if(stack>0&&(stack/b<20||extra>stack))return decision('Short stack — review before raising','A standard opening size may commit too much of your remaining stack. Short-stack strategy requires a different range.');
  if(extra<=0)return decision('Review the posted amount','Your chips already posted meet the illustrative opening size. Recheck the betting history.');
  return decision('Raise by adding '+money(extra,unit)+' (your total: '+money(target,unit)+')','Add '+money(extra,unit)+' now. The current pot would become '+money(pot+extra,unit)+' before anyone responds. Your hand is in the opening range for this seat. Use the raise sizes available in your game.','standard','Raise',extra);
 }
 if(v==='blinds'&&band==='fold')return decision('Usually fold rather than enter','This starting hand is outside the illustrative opening range for this position.','standard','Fold',0);
 if(v==='blinds'&&band==='caution')return decision('Borderline starting hand','The starting-hand reference is marginal; position, opponents and stack sizes matter.');
 if(v==='blinds')return input('Choose a starting hand','Select your cards before evaluating an opening range.');
 if(v==='preflop-free')return decision('You can check for free','You entered zero extra chips. Check if the game offers it; raising depends on the table and your cards. The app cannot determine prior action from zero alone.');
 if(v==='blind-price')return decision('The price is the big blind','The entered amount plus your already-posted chips matches the big blind. Call, raise or fold may be available, but we cannot tell whether somebody limped. Use the betting-history correction if you know only the starting blinds are in the pot.');
 if(v==='limp'&&position===8&&cost===0)return decision('Check for free','If nobody raised, you can see the flop without adding chips, or consider raising a strong hand.','standard','Check',0);
 if(v==='check')return decision('You can check for free','You owe nothing. Checking is available. Whether a bet is worthwhile depends on the strength of your hand, the board and your opponents. A draw alone does not make betting the better choice.');
 if(v==='limp')return decision('Consider folding, limping or raising','A limper has entered voluntarily. The unopened-pot chart is background only; position and opponents matter.');
 if(['raise','reraise','bet','facing-price'].includes(v)){
  if(!pot||!cost)return input('Enter the pot and extra amount to call','We need both amounts to compare the price of staying in.');
  if(stack>0&&cost>stack)return input('Check the amount and effective stack','The call exceeds your entered effective stack. Recheck the amounts and any side pots.');
  if(!c.exact||!Number.isFinite(c.equity)||(!learning&&c.calculatorAction!=='call'))return input('Evaluate the price of calling','Enter exact pocket cards and the extra amount owed, then estimate the share of the pot needed to call.');
  const required=100*cost/(pot+cost),gap=c.equity-required;
  const caveat=' This is an estimate; future bets and opponents’ actual cards can change the decision.';
  if(Math.abs(gap)<=3)return decision('Close decision — be cautious','Your estimated share of the pot and the immediate call price are close.'+caveat);
  if(gap>0)return decision('Consider calling','Your estimated share of the pot is greater than the immediate price of calling.'+caveat,'caution','Call',cost);
  return decision('Consider folding','The price of calling is high compared with your estimated share of the pot.'+caveat,'caution','Fold',0);
 }
 return input('Choose the betting history','Tell us what happened before deciding.');
}
/* Contextual actual-action choices, not a claim about the game’s exact raise rules. */
function actionContext(c){
 if(c.ended||c.boardIssue)return{actions:[],quickCall:false,kind:'blocked'};
 const h=c.history||'unknown',board=Number(c.board)||0,cost=num(c.cost),stack=num(c.stack),canRaise=!stack||stack>cost;
 if(board>0&&h==='check')return{actions:['Check','Bet','Fold'],quickCall:false,kind:'free-postflop'};
 if(!board&&cost===0&&(h==='preflop-free'||['blinds','limp'].includes(h)&&c.seatChosen&&c.position===8))return{actions:['Check','Raise','Fold'],quickCall:false,kind:'free-big-blind'};
 if((!board&&['blinds','limp','raise','reraise','blind-price','facing-price'].includes(h)||board>0&&h==='bet')&&cost>0)return{actions:['Call',...(canRaise?['Raise']:[]),'Fold'],quickCall:!stack||stack>=cost,kind:'facing'};
 if(!board&&['blinds','limp','raise','reraise','blind-price','facing-price'].includes(h)||board>0&&h==='bet')return{actions:['Fold'],quickCall:false,kind:'price-missing'};
 return{actions:['Fold'],quickCall:false,kind:'unknown'};
}
function compare(decision,actual){if(!decision?.action)return'unspecified';return decision.action===actual.name&&Math.abs(decision.amount-actual.n)<0.005?'followed':'different'}
return {evaluate,compare,money,showCallAmount,actionContext,PRE,FACING,HISTORY_HELP};
});