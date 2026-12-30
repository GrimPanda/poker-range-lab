const POS=['UTG','UTG+1','MP','Lojack','Hijack','Cutoff','Button','Small Blind','Big Blind'];
const RANKS='AKQJT98765432';
const additions=[
'AA KK QQ JJ TT 99 88 77 66 AKs AQs AJs ATs A5s KQs KJs QJs JTs T9s AKo AQo',
'55 A9s KTs QTs 98s AJo',
'44 A8s A4s J9s 87s KQo',
'33 A7s A3s K9s Q9s T8s 76s ATo KJo',
'22 A6s A2s K8s J8s 97s 65s QJo KTo',
'K7s K6s Q8s Q7s J7s T7s 86s 75s 54s A9o A8o QTo JTo',
'K5s K4s K3s K2s Q6s Q5s Q4s J6s T6s 96s 85s 74s 64s 53s 43s A7o A6o A5o A4o A3o A2o K9o K8o Q9o J9o T9o 98o 87o'];
const tokens=s=>s.trim().split(/\s+/).filter(Boolean);
const opens=additions.map((_,i)=>new Set(additions.slice(0,i+1).flatMap(tokens)));
const sb=new Set([...opens[5],...tokens('K5s K4s K3s K2s Q6s J6s 96s 85s 64s 53s A7o A6o A5o A4o K9o Q9o J9o T9o')]);
const defenseAdd=[
'AA KK QQ JJ TT 99 88 77 66 55 44 33 22 AKs AQs AJs ATs A9s A8s A5s A4s KQs KJs KTs QJs QTs JTs T9s 98s 87s 76s AKo AQo AJo KQo',
'A7s A6s A3s A2s K9s J9s 65s',
'K8s Q9s T8s 54s ATo KJo',
'K7s Q8s J8s 97s 86s QJo',
'K6s K5s Q7s T7s 75s 64s A9o KTo QTo JTo',
'K4s K3s K2s Q6s Q5s J7s J6s 96s 85s 74s 53s 43s A8o A7o A6o A5o K9o Q9o J9o T9o 98o',
'Q4s Q3s Q2s J5s J4s T6s T5s 95s 84s 73s 63s 52s 42s 32s A4o A3o A2o K8o K7o Q8o J8o T8o 97o 87o 76o'];
const defenses=defenseAdd.map((_,i)=>new Set(defenseAdd.slice(0,i+1).flatMap(tokens)));
const sbDefense=new Set([...defenses[6],...tokens('K6o K5o Q7o J7o 86o 65o T7o 94s 83s 62s')]);
const handAt=(r,c)=>r===c?RANKS[r]+RANKS[c]:r<c?RANKS[r]+RANKS[c]+'s':RANKS[c]+RANKS[r]+'o';
const combos=h=>h.length===2?6:h.endsWith('s')?4:12;
const rangeFor=(p,o)=>p===8?(o===7?sbDefense:defenses[o]):p===7?sb:opens[p];