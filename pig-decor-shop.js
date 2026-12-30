/* Reusable cottage designs, earned with fictional cozy coins. No real money or poker linkage. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderDecorShop=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const categories={wallpaper:{name:'Wallpaper',icon:'▧'},curtains:{name:'Curtains',icon:'▥'},toys:{name:'Toys',icon:'🧸'},posters:{name:'Posters',icon:'✦'}};
const list=[
 ['wallpaper','gingham','Peach gingham',3,'▧','repeating-linear-gradient(0deg,#fff1ce88 0 8px,#e9b89988 8px 16px),repeating-linear-gradient(90deg,#fff1ce 0 8px,#e9b899 8px 16px)'],
 ['wallpaper','willow','Willow stripes',3,'▥','repeating-linear-gradient(90deg,#dce9ad 0 10px,#bfd39e 10px 16px)'],
 ['wallpaper','daisies','Daisy dots',4,'🌼','radial-gradient(circle,#e5bd63 1.6px,transparent 2px) 0 0/12px 12px,#faeac3'],
 ['wallpaper','lilac','Lavender mist',4,'💜','linear-gradient(135deg,#f0e3f6 0 50%,#d9c9e8 50%) 0 0/20px 20px'],
 ['wallpaper','brook','Pebble blue',4,'💧','repeating-linear-gradient(135deg,#dcf0ef 0 10px,#c3dfe2 10px 20px)'],
 ['wallpaper','moon','Moonlit stars',5,'🌙','radial-gradient(circle,#f7f0d2 1.5px,transparent 2px) 0 0/14px 14px,#b6bcdc'],
 ['wallpaper','cocoa','Cocoa stripes',3,'🤎','repeating-linear-gradient(90deg,#f0d7b3 0 12px,#deba94 12px 18px)'],
 ['curtains','rose','Rose curtains',2,'▥','linear-gradient(90deg,#c87e8b 0 30%,#edacb5 30% 65%,#d58c98 65%)'],
 ['curtains','fern','Fern curtains',2,'▥','linear-gradient(90deg,#73975e 0 30%,#adcd8c 30% 65%,#91b37a 65%)'],
 ['curtains','sky','Sky-blue drapes',2,'▥','linear-gradient(90deg,#649db6 0 30%,#afd8e8 30% 65%,#8cb8d3 65%)'],
 ['curtains','lace','Cream lace',3,'▥','radial-gradient(circle,#cba97c 1px,transparent 1.5px) 0 0/5px 5px,#fff4d6'],
 ['curtains','gold','Honey drapes',3,'▥','linear-gradient(90deg,#ca984c 0 30%,#efd38b 30% 65%,#e0b76c 65%)'],
 ['curtains','plaid','Berry plaid',3,'▧','repeating-linear-gradient(0deg,#f6d8d888 0 4px,#b9789488 4px 8px),repeating-linear-gradient(90deg,#f6d8d8 0 4px,#b97894 4px 8px)'],
 ['toys','carrot-plush','Carrot plush',2,'🥕','#f2d39d'],
 ['toys','teddy','Tiny teddy',3,'🧸','#e8c5a0'],
 ['toys','ball','Sunshine ball',2,'🟡','#fff1b5'],
 ['toys','train','Toy train',4,'🚂','#c9dbbd'],
 ['toys','tunnel','Log tunnel',3,'🪵','#e6c19d'],
 ['toys','balloon','Floating balloon',3,'🎈','#f3c4cd'],
 ['toys','book','Storybook pile',4,'📚','#dbd1ed'],
 ['toys','bell','Little bell',2,'🔔','#f1d5a1'],
 ['posters','moon','Sleepy moon print',2,'🌙','#d8cde7'],
 ['posters','sun','Morning sun print',2,'☀️','#f9e4ae'],
 ['posters','tulip','Tulip watercolor',3,'🌷','#ecd1c7'],
 ['posters','paw','Tiny paw portrait',2,'🐾','#e6d7b9'],
 ['posters','mountain','Meadow landscape',4,'🏞️','#c9dfcf'],
 ['posters','rainbow','Rainbow postcard',3,'🌈','#ead2c6'],
 ['posters','star','Starry wish print',3,'⭐','#d6d6eb'],
 ['posters','berry','Berry picnic print',2,'🍓','#efd0d2']
];
const catalog=Object.fromEntries(list.map(([category,id,name,price,icon,pattern])=>[category+'-'+id,{id:category+'-'+id,category,name,price,icon,pattern}]));
const rooms=['hay','play','snack','nap'],integer=n=>Number.isSafeInteger(n)&&n>=0;
function seed(){return{coins:0,earned:0,spent:0,owned:[],placements:Object.fromEntries(rooms.map(r=>[r,{}]))}}
function valid(s){return !!s&&integer(s.coins)&&integer(s.earned)&&integer(s.spent)&&s.coins===s.earned-s.spent&&Array.isArray(s.owned)&&new Set(s.owned).size===s.owned.length&&s.owned.every(id=>catalog[id])&&s.placements&&rooms.every(room=>s.placements[room]&&Object.entries(s.placements[room]).every(([cat,id])=>categories[cat]&&catalog[id]?.category===cat&&s.owned.includes(id)))}
function earn(s,coins){return integer(coins)&&coins>0?{...s,coins:s.coins+coins,earned:s.earned+coins}:s}
function evolve(s,a){
 let next=s,error=null,message='',changed=false;
 if(a.type==='shop-buy'){
  const item=catalog[a.id];if(!item)error='Choose a design from the cottage shop.';
  else if(s.owned.includes(item.id))error='You already own that design.';
  else if(s.coins<item.price)error='Earn a few more cozy coins by exploring, harvesting or finishing a trail.';
  else{next={...s,coins:s.coins-item.price,spent:s.spent+item.price,owned:[...s.owned,item.id]};changed=true;message='You unlocked '+item.name+'. Place it in any cottage room!'}
 }else if(a.type==='shop-place'){
  const item=catalog[a.id];if(!rooms.includes(a.room)||!item||!s.owned.includes(item.id))error='Choose a room and a design you own.';
  else if(s.placements[a.room][item.category]!==item.id){next={...s,placements:{...s.placements,[a.room]:{...s.placements[a.room],[item.category]:item.id}}};changed=true;message=item.name+' is now in that cottage room.'}
 }else if(a.type==='shop-clear'){
  if(!rooms.includes(a.room)||!categories[a.category])error='Choose a room and type of decoration.';
  else if(s.placements[a.room][a.category]){const p={...s.placements[a.room]};delete p[a.category];next={...s,placements:{...s.placements,[a.room]:p}};changed=true;message='The design is back in your collection. You still own it.'}
 }else error='Choose a cottage shop activity.';
 return{shop:next,error,message,changed};
}
return{categories,catalog,rooms,seed,valid,earn,evolve};
});
