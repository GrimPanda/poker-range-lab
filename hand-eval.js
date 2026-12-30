/* Deterministic best-five evaluator shared by equity and next-card teaching. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderHandEval=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ranks='23456789TJQKA',suits='♠♥♣♦',deck=Array.from({length:52},(_,i)=>i),names=['High card','One pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
const encode=c=>typeof c==='string'&&c.length===2&&ranks.includes(c[0])&&suits.includes(c[1])?ranks.indexOf(c[0])*4+suits.indexOf(c[1]):-1;
const pack=(cat,rs)=>rs.concat([0,0,0,0,0]).slice(0,5).reduce((v,r)=>v*15+r,cat);
function straight(rs){const s=new Set(rs);if(s.has(14))s.add(1);for(let r=14;r>=5;r--)if([0,1,2,3,4].every(d=>s.has(r-d)))return r;return 0}
function score(cs){const counts=Array(15).fill(0),by=[[],[],[],[]];for(const c of cs){const r=(c>>2)+2;counts[r]++;by[c%4].push(r)}const rs=Array.from({length:13},(_,i)=>14-i).filter(r=>counts[r]);const flush=by.find(a=>a.length>=5);if(flush){const sf=straight(flush);if(sf)return pack(8,[sf])}const quad=rs.find(r=>counts[r]===4);if(quad)return pack(7,[quad,rs.find(r=>r!==quad)]);const trip=rs.find(r=>counts[r]>=3),pair=rs.find(r=>r!==trip&&counts[r]>=2);if(trip&&pair)return pack(6,[trip,pair]);if(flush)return pack(5,flush.sort((a,b)=>b-a));const st=straight(rs);if(st)return pack(4,[st]);if(trip)return pack(3,[trip,...rs.filter(r=>r!==trip).slice(0,2)]);const ps=rs.filter(r=>counts[r]>=2);if(ps.length>=2)return pack(2,[...ps.slice(0,2),rs.find(r=>!ps.slice(0,2).includes(r))]);if(ps.length)return pack(1,[ps[0],...rs.filter(r=>r!==ps[0]).slice(0,3)]);return pack(0,rs)}

const rankIndex=n=>n>>2,suitIndex=n=>n%4,cardText=n=>ranks[rankIndex(n)].replace('T','10')+suits[suitIndex(n)];
const rankText=n=>({10:'10',11:'J',12:'Q',13:'K',14:'A'})[n]||String(n);
const rankWord=n=>({2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine',10:'ten',11:'jack',12:'queen',13:'king',14:'ace'})[n]||String(n);
const suitWord=['spade','heart','club','diamond'];
const category=n=>Math.floor(n/15**5),high=n=>Math.floor(n/15**4)%15,second=n=>Math.floor(n/15**3)%15;
const join=items=>items.length<=1?items.join(''):items.length===2?items.join(' or '):items.slice(0,-1).join(', ')+', or '+items.at(-1);
function flushSuit(cards){return [0,1,2,3].find(s=>cards.filter(n=>suitIndex(n)===s).length>=5)}
function target(cat,value,cards){
 const h=high(value),s=second(value),suit=suitWord[flushSuit(cards)];
 if(cat===4)return h===5?'an ace-to-five straight':(h===8||h===14?'an ':'a ')+rankWord(h)+'-high straight';
 if(cat===5)return 'a '+suit+' flush';
 if(cat===6)return 'a full house (three '+rankText(h)+'s and two '+rankText(s)+'s)';
 if(cat===7)return 'four '+rankText(h)+'s';
 return h===5?'an ace-to-five '+suit+' straight flush':(h===8||h===14?'an ':'a ')+rankWord(h)+'-high '+suit+' straight flush';
}
function cardPhrase(cards,available){
 const byRank=new Map(),bySuit=new Map();
 for(const c of cards){const r=rankIndex(c),s=suitIndex(c);if(!byRank.has(r))byRank.set(r,[]);if(!bySuit.has(s))bySuit.set(s,[]);byRank.get(r).push(c);bySuit.get(s).push(c)}
 if([...byRank.values()].every(cs=>cs.length===4))return {phrase:'any '+join([...byRank.keys()].sort((a,b)=>a-b).map(r=>ranks[r].replace('T','10'))),any:true};
 if(bySuit.size===1){const [s,cs]=[...bySuit][0];if(cs.length===available.filter(c=>suitIndex(c)===s).length&&cs.length>=3)return {phrase:'any remaining '+suitWord[s],any:true}}
 const chunks=[];
 for(const [r,cs] of [...byRank].sort((a,b)=>a[0]-b[0])){
  const rank=ranks[r].replace('T','10'),remaining=available.filter(c=>rankIndex(c)===r).length;
  if(cs.length===4)chunks.push('any '+rank);
  else if(cs.length>1&&cs.length===remaining)chunks.push('the remaining '+rank+'s');
  else chunks.push(...cs.map(cardText));
 }
 if(chunks.length>5&&bySuit.size===1){const [s]=[...bySuit.keys()];return {phrase:cards.length+' '+suitWord[s]+'s (see exact cards)',any:false}}
 return {phrase:join(chunks),any:false};
}
function personalImprovement(value,boardValue){
 if(boardValue===null)return true;
 const cat=category(value);
 if(value<=boardValue)return false;
 // A higher kicker does not turn four of a kind on the board into personal quads.
 if(cat===7&&category(boardValue)===7&&high(value)===high(boardValue))return false;
 return true;
}
function boardInfo(cards){
 const b=Array.isArray(cards)?cards.slice(0,5):[],count=b.filter(Boolean).length;let prefix=0;while(prefix<5&&b[prefix])prefix++;
 const valid=(count===0||[3,4,5].includes(count))&&prefix===count&&b.filter(Boolean).every(v=>encode(v)>=0)&&new Set(b.filter(Boolean)).size===count;
 return {count,prefix,valid,street:prefix>=3?prefix-2:0,issue:valid?'':prefix<3?'flop':prefix===3?'turn':'cards'};
}
function analyze(cards){
 if(!Array.isArray(cards)||cards.length!==7)return null;
 const hero=cards.slice(5).map(encode),info=boardInfo(cards),boardCount=info.count;
 if(hero.some(c=>c<0)||!info.valid||boardCount===0)return null;
 const board=cards.slice(0,boardCount).map(encode),used=[...hero,...board];
 if(used.some(c=>c<0)||new Set(used).size!==used.length)return null;
 const current=score(used),curCat=category(current);
 const result={current:names[curCat],street:boardCount===3?'turn':boardCount===4?'river':null,groups:[],summaries:[],total:0};
 if(boardCount===5)return result;
 const available=deck.filter(c=>!used.includes(c)),groups=new Map();
 for(const next of available){
  const full=[...used,next],future=score(full),cat=category(future);
  if(cat<4||future<=current)continue;
  // Show completions, plus a genuinely higher straight/straight flush/full house.
  // Do not label kicker improvements to an already-made flush/quads as a draw.
  if(cat===curCat&&![4,6,8].includes(cat))continue;
  const finalBoard=[...board,next],boardValue=finalBoard.length===5?score(finalBoard):null;
  if(!personalImprovement(future,boardValue))continue;
  const label=target(cat,future,full),key=cat+'|'+label,entry=groups.get(key)||{category:cat,target:label,cards:[]};
  entry.cards.push(next);groups.set(key,entry);
 }
 const entries=[...groups.values()].sort((a,b)=>b.category-a.category||a.cards[0]-b.cards[0]);
 result.groups=entries.map(g=>({...g,cards:g.cards.map(cardText)}));
 result.total=entries.reduce((n,g)=>n+g.cards.length,0);
 const categories=[...new Set(entries.map(g=>g.category))];
 for(const cat of categories){
  const same=entries.filter(g=>g.category===cat),hits=same.flatMap(g=>g.cards).sort((a,b)=>a-b),targetText=same.length===1?same[0].target:({4:'a straight',5:'a flush',6:'a full house',7:'four of a kind',8:'a straight flush'})[cat];
  const kind=cat===curCat?'Stronger '+names[cat].toLowerCase():({4:'Straight draw',5:'Flush draw',6:'Full house draw',7:'Four of a kind draw',8:'Straight flush draw'})[cat];
  const p=cardPhrase(hits,available);
  result.summaries.push(kind+' — '+(p.any?p.phrase+' makes '+targetText:'look for '+p.phrase+' to make '+targetText)+'.');
 }
 return result;
}
return {ranks,suits,deck,names,encode,score,category,analyze,boardInfo};
});
