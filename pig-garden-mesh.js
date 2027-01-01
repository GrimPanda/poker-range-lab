/* Wheekwood garden: original lightweight low-poly farm scene, no external assets. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./pig-room-mesh.js'),require('./pig-garden.js'));else root.KedderGardenMesh=factory(root.KedderRoomMesh,root.KedderGarden)})(typeof globalThis!=='undefined'?globalThis:this,function(M,G){
'use strict';
const PI=Math.PI,TAU=PI*2,rad=d=>d*PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const names={carrot:'Carrots',clover:'Clover',daisy:'Daisies'},col=h=>{const s=h.replace('#','');return[parseInt(s.slice(0,2),16)/255,parseInt(s.slice(2,4),16)/255,parseInt(s.slice(4,6),16)/255,1]};
const bounds=Object.freeze({minX:-450,maxX:450,minZ:-430,maxZ:430}),plots=Object.freeze([-155,0,155].map((x,index)=>Object.freeze({index,x,z:0,wx:56,wz:63})));
function layout(n,walk=false){if(walk&&n===3)return plots.map(b=>({index:b.index,x:b.x/100,z:0,wx:.49,wz:.55}));const cols=Math.max(1,Math.ceil(Math.sqrt(n))),rows=Math.ceil(n/cols),out=[];for(let r=0,k=0;r<rows;r++){const count=Math.min(cols,n-k);for(let c=0;c<count;c++,k++)out.push({index:k,x:(c-(count-1)/2)*1.94,z:(r-(rows-1)/2)*1.63,wx:.78,wz:.59})}return out}
function plotState(p,prepared){if(!p)return{kind:prepared?'prepared':'empty',progress:0,watered:false,label:prepared?'Soil prepared':'Empty soil'};const q=G.plotProgress(p),progress=q.total?clamp(q.grown/q.total,0,1):0,kind=!p.watered?'seed':q.ready?'ripe':progress<.25?'sprout':progress<.70?'leaf':'maturing';return{kind,progress,watered:!!p.watered,crop:p.crop,label:(names[p.crop]||p.crop)+' · '+(!p.watered?'Needs water':q.ready?'Ready to harvest':q.grown+'/'+q.total)}}
function build(garden,{selectedPlot=-1,walk=null}={}){const plots=Array.isArray(garden?.plots)?garden.plots:[],beds=layout(plots.length,!!walk),pieces=[],targets=[];
const add=(mesh,c,x,y,z,sx,sy,sz,angle=0)=>pieces.push({mesh,color:col(c),model:M.trs(x,y,z,sx,sy,sz,angle)}),box=(...a)=>add('cube',...a),ball=(...a)=>add('sphere',...a),tube=(...a)=>add('cylinder',...a);
const extent=Math.max(walk?4.50:2.15,...beds.map(b=>Math.abs(b.x)+1.12)),depth=Math.max(walk?4.30:3.25,...beds.map(b=>Math.abs(b.z)+.84));
// The near ground remains truly flat for the established movement/crop geometry.
// A quiet sage palette, subtle broken-up patches and worn cream paths create visual depth.
box('#6d904a',0,-.17,0,extent+.46,.16,depth+.38);box(walk?'#86b060':'#92b86b',0,-.028,0,extent+.40,.025,depth+.32);
const rnd=i=>{const q=Math.sin(i*127.1+39.7)*43758.5453;return q-Math.floor(q)},grass=walk?['#7ca45a','#96bd70','#8eb768']:['#88af63','#9dc377','#95bc6e'];
for(let i=0;i<22;i++){const x=(rnd(i*5)-.5)*(extent*1.90),z=(rnd(i*5+1)-.5)*(depth*1.90);tube(grass[i%3],x,.003+i%3*.001,z,(walk?.44:.23)+rnd(i*5+2)*(walk?.52:.28),.003,(walk?.23:.13)+rnd(i*5+3)*(walk?.33:.15),rnd(i*5+4)*TAU)}
if(!walk)for(let i=0;i<7;i++)tube(i%2?'#c9b38e':'#e1d0aa',0,.027,-depth+.25+i*(depth*2-.5)/6,.19,.027,.15);
// Warm cedar boundary. Back/side rails and capped pale posts frame, never block, the beds.
const timber='#b98557',rail='#e5c398',cap='#d6ad78';
function fencePost(x,z,y=.28,h=.28){box(timber,x,y,z,.055,h,.055);box(cap,x,y+h+.013,z,.07,.018,.07)}
if(walk){
 // A low, continuous timber/stone edge at the actual playable boundary; the old
 // internal rail and gate fence are gone, leaving a wide uninterrupted meadow.
 for(const side of [-1,1]){box('#977c5b',side*(extent+.065),.018,0,.040,.018,depth+.045);box('#977c5b',0,.018,side*(depth+.065),extent+.045,.018,.040);box('#7ca45a',side*(extent-.17),.003,0,.10,.003,depth-.10);box('#7ca45a',0,.004,side*(depth-.17),extent-.10,.003,.10);box('#bca984',side*extent,.035,0,.045,.035,depth);box('#bca984',0,.035,side*depth,extent,.035,.045);for(let i=0;i<5;i++){const z=-depth+i*(depth*2/4);box('#d6c3a0',side*extent,.075,z,.073,.075,.073)}for(let i=1;i<4;i++)box('#d6c3a0',-extent+i*(extent*2/4),.075,side*depth,.073,.075,.073);for(let i=0;i<12;i++){const z=-depth+.31+i*(depth*2-.62)/11,x=-extent+.32+i*(extent*2-.64)/11,col=i%3?'#d6c3a0':'#e5c398';box(col,side*extent,.059,z,.052,.022,.27+rnd(i+210)*.046);box(col,x,.060,side*depth,.26+rnd(i+220)*.045,.022,.052)}}
}else{for(const side of [-1,1]){for(let i=0;i<5;i++){const z=-depth+i*.43;fencePost(side*(extent+.10),z)}box(rail,side*(extent+.1),.32,-depth+.86,.035,.046,.90);box(timber,side*(extent+.1),.16,-depth+.86,.030,.032,.90)}for(let i=0;i<9;i++)fencePost(-extent+i*(extent*2/8),-depth);box(rail,0,.37,-depth,extent,.055,.045);box(cap,0,.18,-depth,extent,.045,.045)}
function tree(x,z,far=false){const dark='#5f8f55',mid='#79a864',light='#94bb70';if(!far)tube('#80a45d',x+.15,.011,z+.12,.49,.005,.34);tube('#926c45',x,.37,z,.103,.37,.098);ball(dark,x,.91,z,.40,.45,.36);ball(mid,x-.17,1.08,z+.10,.29,.33,.29);ball(light,x+.17,1.14,z+.02,.25,.27,.27);if(!far)ball(mid,x+.08,.88,z+.23,.32,.27,.24)}
tree(walk?-4.95:-extent-.07,walk?-4.45:-depth+.09);tree(walk?4.95:extent+.08,walk?-4.45:-depth+.12);
function flowers(x,z,blossom='#f6e6ad',n=4){tube('#80a45d',x,.007,z,.24,.004,.18);for(let i=0;i<n;i++){const a=i*2.39996,dx=Math.cos(a)*(.07+.07*rnd(i+11)),dz=Math.sin(a)*(.09+.05*rnd(i+27)),height=.15+.06*rnd(i+23);box('#638b48',x+dx,height*.50,z+dz,.012,height*.5,.012);ball(blossom,x+dx,height,z+dz,.058,.038,.056);ball('#e2b65b',x+dx,height+.029,z+dz,.024,.014,.024)}}
flowers(-extent-.09,.75);flowers(extent+.12,.45,'#e6a5ac');
if(walk){
 // Distant land is an unbroken meadow, with broad, overlapping hills whose bases
 // penetrate the ground rather than floating like individual boulders. All slopes are
 // beyond the navigable rectangle and behind the existing tree/cottage footprints.
 // The nearest scenery is beyond the maximum camera sweep: corner radius 6.23
 // plus maximum 4.70 boom. Keep hills entirely outside that circle so they can
 // never fill the view from behind the explorer at the playable boundary.
 box('#85a963',0,-.20,0,24,.15,24);box('#91b873',0,-.035,0,24,.025,24);
 for(let i=0;i<3;i++){const a=(i+.3)*TAU/3,x=Math.cos(a)*21.0,z=Math.sin(a)*21.0;ball(i%2?'#769b83':'#86a88b',x,-.45,z,5.0,3.1+(i%3)*.26,4.2,a)}
 for(let i=0;i<12;i++){const a=i*TAU/12,x=Math.cos(a)*(14.7+(i%3)*.8),z=Math.sin(a)*(14.7+(i%2)*.8);ball(i%2?'#719d66':'#85ad70',x,-.38,z,3.4,1.50+(i%4)*.10,2.9,a)}
 // Warm dirt lanes gently blend into grass, with irregular flagstone texture.
 for(const z of [-1.19,1.19]){box('#c7b28c',0,.015,z,2.52,.018,.235);for(let i=0;i<13;i++){const x=-2.38+i*.39,zz=z+(rnd(i+31)-.5)*.10;tube(i%3===0?'#d7c29c':'#e2d0ac',x,.037,zz,.14+rnd(i+45)*.036,.012,.102+rnd(i+57)*.022,rnd(i+19)*.6);if(i%3===0)tube('#c7b28c',x,.012,z+(i%2?.225:-.225),.18,.012,.06)}}
 box('#c7b28c',0,.013,-1.87,.22,.014,.68);for(let i=0;i<5;i++)tube('#e2d0ac',0,.029,-1.36-i*.23,.125,.010,.095,rnd(i+121));for(const side of [-1,1]){box('#c7b28c',side*3.35,.011,0,.165,.013,1.36);for(let i=0;i<5;i++)tube('#d7c29c',side*3.35,.024,-1.02+i*.52,.106,.009,.15,rnd(i+129))}
 for(const x of [-.775,.775]){box('#c7b28c',x,.015,0,.16,.017,1.20);for(let i=0;i<6;i++)tube(i%2?'#e2d0ac':'#d7c29c',x+(rnd(i+80)-.5)*.045,.034,-1+i*.4,.092,.012,.12,rnd(i+90)*.7)}
 // Join the existing lanes into an inviting route. All verge, path and paving
 // meshes remain flat, and deliberately avoid the solid planter footprints.
 box('#c7b28c',0,.013,1.70,.21,.014,.42);for(let i=0;i<3;i++)tube('#e2d0ac',0,.029,1.48+i*.24,.13,.010,.095,rnd(i+260));
 tube('#c7b28c',0,.013,-2.42,.30,.012,.15);tube('#e2d0ac',0,.030,-2.42,.15,.012,.11);
 for(const side of [-1,1])for(const z of [-1.19,1.19]){box('#c7b28c',side*2.93,.012,z,.42,.012,.20);for(let i=0;i<2;i++)tube('#d7c29c',side*(2.66+i*.37),.028,z+(i-.5)*.04,.125,.010,.102,rnd(i+265));tube('#c7b28c',side*3.35,.012,z,.22,.012,.20)}
 // Low irregular grass clusters hug the outer walks instead of filling the meadow
 // with tall harvest-like props.
 for(const [i,[x,z]] of [[-3.9,-2.5],[-3.85,2.65],[3.85,-2.5],[3.95,2.7],[-2.0,3.55],[2.0,3.55],[-2.85,-3.56],[2.85,-3.56]].entries()){tube(grass[i%3],x,.010,z,.43,.003,.24,rnd(i+280));if(i%2===0)tube(grass[(i+1)%3],x+.26,.011,z-.14,.25,.003,.14,rnd(i+290))}
 for(let i=0;i<11;i++){const a=i*TAU/11,x=Math.cos(a)*(7.0+(i%2)*.7),z=Math.sin(a)*(7.0+(i%3)*.5);tree(x,z,true)}
 // Landscaped flower borders; deliberately decorative and outside the walkable plots.
 const blooms=['#f6e6ad','#e6a5ac','#c9b4df'];
 for(const [i,[x,z]] of [[-4.30,-1.40],[-4.32,.05],[-3.85,3.91],[4.32,-1.20],[4.35,.92],[3.91,4.0],[-1.65,-4.14],[.0,-4.18],[1.65,-4.12]].entries())flowers(x,z,blooms[i%3],3)
 for(let i=0;i<12;i++){const a=i*TAU/12,x=Math.cos(a)*5.25,z=Math.sin(a)*5.20;if(Math.abs(x)<4.40&&Math.abs(z)<4.20)continue;for(let j=0;j<3;j++)ball(j%2?'#94bb70':'#79a864',x+(j-1)*.05,.065+(j%2)*.035,z,.024,.085,.032,j*.5)}
 // Home waypoint stays at the existing explicit interaction center (0,206). A
 // flat stone motif replaces the old gate posts so it cannot obstruct walking.
 tube('#e1d0aa',0,.022,2.06,.43,.018,.34);box('#b98557',0,.045,2.06,.13,.009,.13);box('#e7c49c',0,.056,2.06,.095,.008,.095);box('#936c47',0,.067,2.12,.041,.006,.043);for(const side of [-1,1])box('#9b7956',side*.075,.065,1.98,.075,.007,.025,side*.45);
 // A tiny Tudor-cozy cottage, pitched roof rather than floating stepped blocks.
 // Same footprint as the old landmark; the camera-boom clearance stays authoritative.
 const hx=5.75,hz=4.85;
 tube('#80a45d',hx+.10,.01,hz+.15,1.16,.005,.83);
 box('#aa8867',hx,.08,hz,1.04,.08,.76);box('#ead7b1',hx,.73,hz,1.01,.62,.73);
 for(const side of [-1,1]){box('#976d4d',hx+side*.97,.735,hz,.045,.62,.755);box('#976d4d',hx+side*.49,.82,hz-.735,.025,.50,.022)}
 box('#976d4d',hx,1.34,hz-.74,1.01,.045,.035);for(const side of [-1,1])for(let i=0;i<5;i++)box('#ead7b1',hx,1.37+i*.09,hz+side*.72,.84-i*.16,.055,.034);
 // Backing gable and sloping roof planes, authored using real rotated box matrices.
 function slope(c,x,y,z,sx,sy,sz,ang){box(c,x,y,z,sx,sy,sz);const m=pieces.at(-1).model;m[0]=sx*Math.cos(ang);m[1]=sx*Math.sin(ang);m[4]=-sy*Math.sin(ang);m[5]=sy*Math.cos(ang)}
 for(const side of [-1,1]){slope('#b47e5e',hx+side*.49,1.55,hz,.65,.075,.85,-side*.49);slope('#976d4d',hx+side*.49,1.53,hz-.835,.65,.075,.035,-side*.49);slope('#c99873',hx+side*.49,1.615,hz-.82,.64,.015,.028,-side*.49)}
 box('#976d4d',hx,1.87,hz,.09,.065,.86);box('#aa8867',hx+.63,1.69,hz+.31,.11,.23,.11);box('#976d4d',hx+.63,1.91,hz+.31,.15,.055,.15);
 box('#855e42',hx-.13,.38,hz-.747,.22,.34,.045);ball('#855e42',hx-.13,.70,hz-.747,.22,.15,.045);box('#c18c65',hx-.13,.40,hz-.80,.17,.30,.022);for(let k=0;k<3;k++)box('#976d4d',hx-.23+k*.10,.40,hz-.83,.007,.27,.012);ball('#f4d594',hx-.02,.40,hz-.84,.03,.03,.025);
 box('#835e46',hx+.55,.83,hz-.765,.28,.25,.035);box('#9ed0cf',hx+.55,.83,hz-.805,.22,.19,.015);box('#f1d7a3',hx+.55,.83,hz-.83,.02,.19,.015);box('#f1d7a3',hx+.55,.83,hz-.83,.22,.02,.015);box('#c99873',hx+.55,.565,hz-.84,.31,.03,.075);
 for(let i=0;i<8;i++)tube(i%2?'#d7c29c':'#e2d0ac',i*.58,.018,2.34+i*.20,.18,.012,.13,rnd(i+40));
 // A resting bench and lavender-like planting beyond the playable boundary.
 box('#bb8c56',-5.15,.26,1.65,.38,.05,.20);box('#d6ad78',-5.15,.43,1.47,.38,.10,.035);for(const x of [-5.41,-4.89])box('#956b43',x,.12,1.65,.055,.12,.17);
}

// The physical seed patch sits inside the meadow, surrounded by a larger
// low wildflower clearing. Approach from the front at z=-2.45, or either side.
const forageZ=-2.91,forageTarget={id:'seed-patch',x:0,z:forageZ,wx:.54,wz:.28,p:[0,.74,forageZ],label:'Find seeds'};
tube('#81aa5f',0,.006,forageZ,1.09,.010,.60);tube('#a7c87a',0,.017,forageZ,.88,.006,.47);if(walk){tube('#c7b28c',0,.026,forageZ+.38,.36,.010,.11);for(const side of [-1,1])tube('#d7c29c',side*.235,.034,forageZ+.38,.094,.009,.075)}
for(const side of [-1,1])for(let i=0;i<3;i++){const xx=side*(.67+i*.105),zz=forageZ-.14+i*.10;box('#648b4e',xx,.09,zz,.010,.09,.010);ball(['#f6e6ad','#e6a5ac','#c9b4df'][i],xx,.18,zz,.071,.039,.060);ball('#e2b65b',xx,.209,zz,.024,.015,.025)}
box('#b98557',0,.145,forageZ,.51,.11,.25);box('#e5c398',0,.265,forageZ,.54,.035,.28);box('#96724c',0,.305,forageZ,.435,.012,.19);
for(const side of [-1,1])for(let i=0;i<3;i++){const x=side*(.22+i*.073),z=forageZ+(i%2?.085:-.075);box('#638b48',x,.38,z,.012,.08,.012);ball(['#f6e6ad','#e6a5ac','#c9b4df'][i],x,.46,z,.050,.034,.048);ball('#e2b65b',x,.486,z,.019,.015,.019)}
box('#e4bf7a',-.07,.35,forageZ+.08,.105,.035,.085);box('#81a35c',-.07,.391,forageZ+.08,.072,.009,.058);tube('#b48a4f',.12,.354,forageZ+.08,.095,.04,.082);tube('#e5c398',.12,.40,forageZ+.08,.105,.011,.09);
for(const [i,x] of [-.38,.36].entries()){const by=.89+i*.09,bz=forageZ-.055;ball('#a98245',x,by,bz,.017,.016,.060);for(const side of [-1,1])ball(i?'#e6a5ac':'#f6e6ad',x+side*.071,by+.016,bz,.070,.019,.063,side*.20)}
box('#b98557',0,.29,forageZ+.27,.018,.26,.016);box('#e5c398',0,.54,forageZ+.28,.194,.080,.020);box('#977c5b',0,.54,forageZ+.306,.018,.046,.008);for(const side of [-1,1]){ball('#f6e6ad',side*.063,.555,forageZ+.307,.052,.031,.008);ball('#e6a5ac',side*.055,.518,forageZ+.308,.043,.026,.008)}

function wateringCan(x,z){const c='#7fb5b3';tube(c,x,.18,z,.17,.16,.15);tube('#c0d7c5',x,.35,z,.10,.035,.09);for(let i=0;i<8;i++){const a=PI*i/7;ball('#6c9796',x-.10+Math.cos(a)*.12,.22+Math.sin(a)*.16,z,.023,.023,.024)}for(let i=0;i<5;i++)box(c,x+.15+i*.05,.20+i*.028,z,.035,.028,.035);ball('#a2c7bf',x+.39,.34,z,.058,.042,.055)}
const propX=walk?extent+.42:extent-.20,propZ=walk?depth+.48:depth-.22;wateringCan(walk?-extent-.60:-extent+.13,propZ);box('#a87c50',propX,.045,propZ,.24,.045,.23);for(let i=0;i<3;i++)box('#b68a59',propX-.12+i*.12,.18,propZ,.045,.14,.23);box('#c39760',propX,.33,propZ,.27,.035,.23);
for(const b of beds){const {index,x,z}=b,wx=walk?.78:b.wx,wz=walk?.59:b.wz,begin=pieces.length,p=plots[index],v=plotState(p,!!garden.prepared?.[index]),selected=index===selectedPlot,soil=v.watered?'#614534':v.kind==='empty'?'#96724c':'#a37348';
 // Planter, chamfer-like stacked cedar frame and visible prepared rows.
 tube('#80a45d',x+.03,.032,z+.035,wx+.10,.007,wz+.10);box('#8d623d',x,.08,z,wx+.045,.083,wz+.045);box(soil,x,.18,z,wx-.055,.045,wz-.055);
 for(const side of [-1,1]){box(selected?'#e4b95c':'#bd8a50',x,.16,z+side*wz,wx+.055,.085,.055);box(selected?'#e4b95c':'#bd8a50',x+side*wx,.16,z,.055,.085,wz);box('#d8a96e',x,.255,z+side*wz,wx+.065,.015,.066);box('#d8a96e',x+side*wx,.255,z,.065,.015,wz);for(const sx of [-1,1])box('#976941',x+sx*wx,.155,z+side*wz,.075,.145,.075)}
 if(v.kind==='empty'){for(let k=0;k<6;k++)ball(k%2?'#b18c63':'#8c6847',x+(k%3-1)*.36,.225,z+(k<3?-.24:.24),.07,.035,.045)}
 else for(let row=0;row<3;row++){const zz=z+(row-1)*.32;box(v.watered?'#78513c':'#c08b56',x,.23,zz,.67,.034,.085);box(v.watered?'#51392c':'#795135',x,.241,zz+.11,.64,.012,.022);if(v.kind==='prepared')for(let k=0;k<3;k++)ball('#d3a66e',x+(k-1)*.38,.265,zz,.045,.018,.02)}
 if(v.watered){for(let k=0;k<4;k++)ball('#8e6c56',x+(k%2-.5)*.65,.266,z+(k<2?-.31:.02),.09,.009,.025)}
 if(p){const scale=v.kind==='seed'?.12:.25+.75*v.progress;
  for(let r=0;r<2;r++)for(let c=0;c<3;c++){const xx=x+(c-1)*.40,zz=z+(r-.5)*.52;
   if(v.kind==='seed'){ball('#725136',xx,.265,zz,.081,.016,.062);ball('#f1d293',xx,.285,zz,.041,.025,.032);continue}
   if(v.crop==='carrot'){if(v.progress>=.5){ball('#ed9553',xx,.27+.03*scale,zz,.08*scale,.07*scale,.075*scale);if(v.kind==='ripe')ball('#f2aa5e',xx,.32,zz,.093,.085,.085)}
    for(let k=0;k<4;k++){const a=k*TAU/4;ball(k%2?'#76a54c':'#91b957',xx+Math.cos(a)*.055*scale,.265+.19*scale,zz+Math.sin(a)*.055*scale,.036*scale,.19*scale,.045*scale,a)}}
   else if(v.crop==='clover'){for(let k=0;k<3;k++){const a=k*TAU/3;ball(k%2?'#76a94f':'#9ac16d',xx+Math.cos(a)*.105*scale,.28+.10*scale,zz+Math.sin(a)*.105*scale,.09*scale,.035*scale,.07*scale,a)}if(v.kind==='ripe')ball('#e0a5b9',xx,.42,zz,.055,.055,.055)}
   else{box('#729b51',xx,.27+.14*scale,zz,.014,.14*scale,.014);ball('#8cb65b',xx+.065*scale,.31,zz,.08*scale,.023,.038*scale);if(v.progress>=.5){for(let k=0;k<6;k++){const a=k*TAU/6;ball('#fff4d7',xx+Math.cos(a)*.075*scale,.27+.28*scale,zz+Math.sin(a)*.075*scale,.049*scale,.022,.039*scale,a)}ball('#edbd55',xx,.30+.28*scale,zz,.043*scale,.03,.043*scale)}}
  }
 }
 // Small carved sign and sandstone path lip. Selected planter border alone indicates selection.
 box('#ad7c47',x,.30,z+wz+.04,.018,.085,.018);box('#edd4a3',x,.37,z+wz+.035,.20,.065,.025);for(let j=0;j<=index;j++)box('#977c5b',x+(j-index/2)*.070,.37,z+wz+.064,.019,.030,.006);
 if(walk){const sx=b.wx/wx,sz=b.wz/wz;for(let i=begin;i<pieces.length;i++){const m=pieces[i].model;for(const j of [0,4,8])m[j]*=sx;for(const j of [2,6,10])m[j]*=sz;m[12]=x+(m[12]-x)*sx;m[14]=z+(m[14]-z)*sz}}
 targets.push({...b,p:[x,.42,z+b.wz+.04],label:'Bed '+(index+1)+' · '+v.label,kind:v.kind,crop:v.crop||null,selected});
}
return{pieces,targets,extent,depth,forageTarget}}
// Keep the longer camera boom out of the tall decorative cottage and tree canopies.
 // The garden's floor, fences and beds are below the eye; movement bounds are unchanged.
function gardenBoom(x,z,a,desired){const blockers=[{x:5.75,z:4.85,w:1.24,d:.95},{x:-4.95,z:-4.45,w:.46,d:.43},{x:4.95,z:-4.45,w:.46,d:.43}];for(let i=0;i<11;i++){const t=i*TAU/11;blockers.push({x:Math.cos(t)*(7.0+(i%2)*.7),z:Math.sin(t)*(7.0+(i%3)*.5),w:.49,d:.46})}let safe=0;for(let d=.08;d<=desired+.04;d+=.08){const q=Math.min(d,desired),px=x+Math.sin(a)*q,pz=z+Math.cos(a)*q;if(blockers.some(b=>Math.abs(px-b.x)<b.w&&Math.abs(pz-b.z)<b.d))return Math.max(.30,safe-.08);safe=q}return desired}
function camera(scene,aspect,walk=null){if(walk){const x=clamp((Number(walk.x)||0)/100,bounds.minX/100,bounds.maxX/100),z=clamp((Number(walk.z)||0)/100,bounds.minZ/100,bounds.maxZ/100),a=-rad(Number(walk.yaw)||0),zoom=clamp(Number(walk.zoom)||1,.65,1.5),desired=3.05/zoom,height=clamp(1.98+(Math.abs(Number(walk.pitch)||32)-32)*.042,1.05,2.65),dist=gardenBoom(x,z,a,desired);return{eye:[x+Math.sin(a)*dist,height,z+Math.cos(a)*dist],center:[x-Math.sin(a)*.78,.24,z-Math.cos(a)*.78],fov:rad(aspect<.8?82:74),near:.035,far:38,mode:'walk'}}const size=Math.max(scene.extent,scene.depth),center=[0,.07,0],d=(size+1.2)*2.55*Math.max(1,.91/aspect),yaw=rad(13),pitch=rad(61);return{eye:[Math.sin(yaw)*Math.cos(pitch)*d,Math.sin(pitch)*d,Math.cos(yaw)*Math.cos(pitch)*d],center,fov:rad(42),near:.1}}
function smoothOutdoorCamera(previous,next,dt=33,gesture=false){if(!previous||previous.mode!=='walk'||next.mode!=='walk'||gesture||Math.hypot(...next.eye.map((v,i)=>v-previous.eye[i]))>.75)return next;const a=1-Math.exp(-clamp(dt,12,110)/62),lerp=(p,q)=>q.map((v,i)=>p[i]+(v-p[i])*a);return{...next,eye:lerp(previous.eye,next.eye),center:lerp(previous.center,next.center)}}
function projectTargets(scene,cam,w,h){const vp=M.mul(M.perspective(cam.fov,w/h,cam.near,cam.far||50),M.view(cam.eye,cam.center));return scene.targets.map(t=>{const p=M.project(vp,t.p,w,h),projectBox=(wx,wz,heights)=>{const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].flatMap(([dx,dz])=>heights.map(y=>M.project(vp,[t.x+dx*wx,y,t.z+dz*wz],w,h))).filter(Boolean),xx=corners.map(c=>c.x),yy=corners.map(c=>c.y);return corners.length?{left:Math.min(...xx),right:Math.max(...xx),top:Math.min(...yy),bottom:Math.max(...yy)}:null},bounds=projectBox(t.wx+.06,t.wz+.065,[.12,.45]),toolBounds=projectBox(t.wx+.25,t.wz+.18,[.12,1.40]);return p&&bounds&&(cam.mode!=='walk'||p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h)?{...t,x:p.x,y:p.y,radius:cam.mode==='walk'?Math.min(33,Math.max(21,(bounds.right-bounds.left)/2)):Math.max(21,(bounds.right-bounds.left)/2),depth:p.depth,bounds,toolBounds}:null}).filter(Boolean)}
// Ephemeral miniature tools, anchored to the selected canonical bed. Time is
// normalized by action duration, not the game clock, and never changes garden state.
const FX_DURATION=Object.freeze({prep:3600,plant:3050,water:3200,tend:1350,harvest:2850}),seenFxObjects=new WeakSet();
function effectDuration(kind){return Object.prototype.hasOwnProperty.call(FX_DURATION,kind)?FX_DURATION[kind]:0}
function tendMilestone(effect){const a=effect?.growthBefore,b=effect?.growthAfter;if(effect?.kind!=='tend'||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>100||b<=a||b-a>2)return 0;return [25,50,75,100].find(n=>a<n&&b>=n)||0}
function coalesceTend(active,incoming,at){return !!active&&active.effect.kind==='tend'&&incoming.kind==='tend'&&active.effect.index===incoming.index&&active.effect.crop===incoming.crop&&!tendMilestone(incoming)&&at>=active.started&&at-active.started<effectDuration('tend')}
function plantSeedCount(effect){return effect?.kind==='plant'&&effect.delta===1&&Object.prototype.hasOwnProperty.call(G.plants,effect.crop)?1:0}
function harvestYield(effect){const count=G.plants[effect?.crop]?.yield;return effect?.kind==='harvest'&&Number.isSafeInteger(effect.delta)&&effect.delta===count?Math.min(2,count):0}
function effectPieces(scene,effect,progress=.5){const bed=scene?.targets?.find(t=>t.index===effect?.index);if(!bed||!effectDuration(effect.kind)||effect.kind==='plant'&&!plantSeedCount(effect)||!Number.isFinite(progress)||progress<0||progress>=1)return[];const {x,z,wx}=bed,p=[],k=Math.min(1,wx/.68),u=clamp(progress,0,1),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},enter=ease(u/.19),leave=ease((u-.78)/.22),lift=(1-enter+leave)*.18;
 function add(mesh,c,dx,y,dz,sx,sy,sz,a=0,roll=0){const m=M.trs(x+dx*k,y,z+dz*k,sx*k,sy*k,sz*k,a);if(roll){const c=Math.cos(roll),s=Math.sin(roll);for(const i of [0,4,8]){const q=m[i],r=m[i+1];m[i]=q*c-r*s;m[i+1]=q*s+r*c}}p.push({mesh,color:col(c),model:m})}
 const box=(...a)=>add('cube',...a),ball=(...a)=>add('sphere',...a),tube=(...a)=>add('cylinder',...a);
 // Pivot a complete tool (including spout and handle), not just one body mesh.
 function tool(dx,y,dz,roll){const c=Math.cos(roll),s=Math.sin(roll),point=(a,b,d=0)=>[dx+a*c-b*s,y+(a*s+b*c)*k,dz+d];return{point,part(mesh,color,a,b,d,sx,sy,sz,localRoll=0){add(mesh,color,...point(a,b,d),sx,sy,sz,0,roll+localRoll)}}}
 const dust=(dx,dz,t,i)=>ball(i%2?'#b68251':'#e0ad75',dx+t*(i%2?.10:-.10),.29+.18*Math.sin(t*PI),dz+(i%3-1)*.075,.033*(1-.3*t),.025,.030);
 if(effect.kind==='prep'){
  // Four deliberate, overlapping soil strokes. Each lowers, pulls through one
  // row, then lifts and returns to the next row; the last one lifts clear.
  const q=clamp((u-.08)/.82,0,.999999)*4,row=Math.min(3,Math.floor(q)),phase=q-row,lower=ease(phase/.22),pull=ease((phase-.22)/.48),raise=ease((phase-.70)/.30),contact=lower*(1-raise),lane=-.35+row*.235,nextLane=Math.min(.355,lane+.235);
  const hx=.40-.80*pull+.80*raise,zLane=lane+(nextLane-lane)*raise,y=.54-.22*contact+.15*(1-ease(u/.08))+.25*ease((u-.90)/.10),roll=.34-.80*pull+.80*raise,t=tool(hx,y,zLane,roll);
  t.part('cube','#ac794b',.06,.32,0,.024,.34,.024,-.20);t.part('cube','#8a948c',-.07,-.06,0,.115,.034,.095);t.part('cube','#b4baba',-.07,-.095,0,.125,.015,.10);
  // Settled crumbs at previous passes and brief loose flecks from the active blade.
  for(let j=0;j<row;j++){const z=-.35+j*.235;ball('#b68251',-.42,.280,z-.033,.044,.017,.035);ball('#e0ad75',-.24,.285,z+.046,.035,.021,.028)}
  if(phase>.20&&phase<.80&&u<.90)for(let i=0;i<7;i++){const t=((phase-.20)*2.0+i*.13)%1;dust(hx-.08,zLane,t,i)}
  if(u>=.90){ball('#b68251',-.42,.280,lane-.033,.044,.017,.035);ball('#e0ad75',-.24,.285,lane+.046,.035,.021,.028)}
 }else if(effect.kind==='plant'){
  // One saved inventory seed unit is already planted. The small seed trail is
  // representative of that one sowing, never additional spent inventory.
  function pose(v){const approach=ease(v/.19),tip=ease((v-.20)/.19)*(1-ease((v-.72)/.19)),sweep=ease((v-.30)/.43),exit=ease((v-.88)/.12);return tool(-.59+.24*approach+.62*sweep+.16*exit,.78-.16*approach+.19*exit,-.20+.35*sweep,-1.87*tip)}
  const t=pose(u),crop=effect.crop,paper=crop==='carrot'?'#edc58a':crop==='clover'?'#cbdca0':'#f4dfad',label=crop==='carrot'?'#d28c50':crop==='clover'?'#83ad64':'#e0b65d',tip=ease((u-.20)/.19)*(1-ease((u-.72)/.19));
  t.part('cube',paper,0,0,0,.145,.18,.045);t.part('cube',label,0,-.006,.048,.112,.098,.009);
  t.part('cube','#f9e7bd',0,.174,0,.145,.014,.048);t.part('cube','#8c704b',0,.193,0,.105,.008,.033);
  t.part('cube','#c9a16c',0,-.176,0,.135,.012,.044);
  // A tiny visibly opening fold follows the packet's actual tilt.
  t.part('cube','#fff0ce',.075+.018*tip,.193+.025*tip,0,.072,.012,.048,-.19-.36*tip);
  if(crop==='carrot'){t.part('sphere','#e99143',0,-.028,.067,.035,.064,.010,-.18);t.part('sphere','#7daa53',-.022,.039,.067,.024,.038,.010,.45);t.part('sphere','#537c43',.025,.042,.067,.023,.036,.010,-.40)}
  else if(crop==='clover'){t.part('cube','#587b43',0,-.06,.064,.008,.044,.007,.12);for(let i=0;i<3;i++){const a=i*TAU/3;t.part('sphere','#e0edb4',Math.cos(a)*.043,.015+Math.sin(a)*.041,.067,.032,.029,.010,a)}}
  else{for(let i=0;i<5;i++){const a=i*TAU/5;t.part('sphere','#fff5d5',Math.cos(a)*.040,.012+Math.sin(a)*.039,.066,.025,.026,.009,a)}t.part('sphere','#b88331',0,.012,.069,.024,.025,.010)}
  // Each fleck originates at the mouth's release pose, curves through actual
  // air, and contacts its soil row; after it settles the static seed bed remains.
  for(let i=0;i<5;i++){const start=.29+i*.075,end=start+.21;if(u<start||u>end+.08)continue;const q=clamp((u-start)/(end-start),0,1),mouth=pose(start).point(.045,.20,0),tx=-.40+i*.20,tz=i%2===0?-.16:.15,land=(u-end)/.08,dx=mouth[0]+(tx-mouth[0])*q,dy=mouth[1]+(.269-mouth[1])*q*q,dz=mouth[2]+(tz-mouth[2])*q;
   if(q<1)ball('#e7c58a',dx,dy,dz,.026,.019,.020);else if(land<1){const n=ease(land);ball('#d6ab72',tx,.271+.04*Math.sin(n*PI),tz,.025*(1-.55*n),.014*(1-.55*n),.020*(1-.55*n))}
  }
 
 }else if(effect.kind==='water'){
  // Lift the can, gently tilt it, pour across the bed, then straighten and
  // lift clear. Droplets trace from the actual moving spout into the soil.
  const raise=ease(u/.20),pour=ease((u-.18)/.17)*(1-ease((u-.69)/.20)),exit=ease((u-.78)/.22),cx=-.43+.26*ease((u-.30)/.39),cy=.43+.30*raise+.26*exit,t=tool(cx,cy,.015,-.80*pour);
  t.part('cylinder','#7db4b6',0,0,0,.155,.145,.13);t.part('cylinder','#bed5ca',0,.15,0,.10,.027,.09);t.part('cylinder','#537b7c',0,.18,0,.072,.010,.065);
  for(let i=0;i<6;i++){const a=i*PI/5;t.part('sphere','#5f9697',-.15-Math.sin(a)*.12,-.01+Math.cos(a)*.13,0,.025,.025,.027)}
  t.part('cylinder','#77acac',.27,.065,0,.047,.149,.046,-1.08);t.part('sphere','#b7d3ca',.40,.14,0,.065,.045,.060);
  if(u>.26&&u<.83){const nozzle=t.point(.43,.14,0),stream=ease((u-.26)/.07)*(1-ease((u-.74)/.09)),n=Math.round(10*stream),aim=-.04+.30*ease((u-.30)/.42);for(let i=0;i<n;i++){const q=(u*14.4+i*.117)%1,tx=aim+(i%4-1.5)*.084,tz=(i%3-1)*.19;ball(i%2?'#a3dbef':'#74b9d7',nozzle[0]+(tx-nozzle[0])*q,nozzle[1]+(.28-nozzle[1])*q*q,nozzle[2]+(tz-nozzle[2])*q,.020,.033-.008*q,.021)}
   // Tiny impact droplets are visible only during the sustained, successful pour.
   if(u>.34&&u<.77)for(let i=0;i<3;i++){const s=(u*7.8+i*.31)%1;ball('#bce3eb',aim+(i-1)*.11,.280+.06*Math.sin(s*PI),(i%2?.12:-.12)+(s-.5)*.085,.023*(1-.35*s),.013,.023)}}
 }else if(effect.kind==='tend'){
  // A real three-tined hand cultivator sweeps two short lanes beside the plants.
  // Every confirmed receipt remains cosmetic; crop height comes only from saved growth.
  const q=clamp((u-.09)/.79,0,.999999)*2,row=Math.floor(q),phase=q-row,contact=ease(phase/.20)*(1-ease((phase-.67)/.28)),pull=ease((phase-.20)/.47),reset=ease((phase-.68)/.32),hx=.31-.62*pull+.62*reset,hy=.47-.13*contact+.19*(1-ease(u/.12))+.20*ease((u-.88)/.12),lane=(row===0?-.34:.34),roll=.26-.74*pull+.74*reset,t=tool(hx,hy,lane,roll);
  t.part('cylinder','#af7b49',.11,.27,0,.029,.26,.029,-.27);
  t.part('cylinder','#d7aa70',.15,.45,0,.047,.087,.043,-.27);
  t.part('cube','#899895',-.035,-.01,0,.098,.023,.135);
  for(let j=-1;j<=1;j++){t.part('cube','#a6b2ad',-.105,-.052,j*.105,.025,.075,.018,-.25);t.part('cube','#788885',-.128,-.111,j*.105,.035,.026,.018,-.55)}
  if(contact>.22&&u<.88)for(let i=0;i<4;i++){const f=(phase*2.2+i*.23)%1,dx=hx-.12+(i%2?.10:-.10)*f;ball(i%2?'#d9c694':'#a2b976',dx,.29+.085*Math.sin(f*PI),lane+(i-1.5)*.07,.025,.018,.023)}
  const milestone=tendMilestone(effect);
  if(milestone&&u>.19&&u<.96){const burst=ease((u-.19)/.54),ring=.18+.35*burst,rise=.16+.32*Math.sin(u*PI),gold=milestone===100?'#ffdf78':'#f0d8a1';for(let i=0;i<6;i++){const a=i*TAU/6+u*.45,dx=Math.cos(a)*ring,dz=Math.sin(a)*ring*.70;ball(i%2?'#99c973':gold,dx,.30+rise+(i%2)*.055,dz,.041,.018,.027,a);box(gold,dx,.39+rise,dz,.009,.025,.009);if(milestone===100)box('#fff0a4',dx,.39+rise,dz,.025,.009,.009)}}

 }else{
  // The emptied garden bed is canonical immediately. These two crop tokens
  // merely show the already-saved harvest moving into a woven basket.
  const count=harvestYield(effect),approach=ease(u/.19),exit=ease((u-.76)/.24),settle=Math.sin(clamp((u-.64)/.18,0,1)*PI)*.035,bx=.68-.32*approach+.22*exit,by=.42-.09*approach+.27*exit-settle,bz=.18+.09*exit,t=tool(bx,by,bz,.10*(1-approach)-.12*exit);
  t.part('cylinder','#b48a4f',0,0,0,.25,.095,.18);t.part('cylinder','#e4bd80',0,.105,0,.275,.026,.20);t.part('cylinder','#795437',0,.132,0,.22,.008,.15);
  t.part('cylinder','#d5a566',0,-.05,0,.247,.016,.181);t.part('cylinder','#d9ae72',0,.027,0,.252,.014,.182);
  for(let i=0;i<7;i++){const a=i*PI/6;t.part('sphere','#c99d5a',Math.cos(a)*.255,.15+Math.sin(a)*.26,0,.026,.027,.027)}
  function produce(cx,cy,cz,angle){const f=tool(cx,cy,cz,angle),crop=effect.crop;
   if(crop==='carrot'){
    f.part('sphere','#e58d47',0,-.025,0,.066,.108,.060);f.part('sphere','#f2aa5e',0,.015,0,.059,.064,.052);
    f.part('sphere','#84b65e',-.032,.105,0,.031,.081,.027,.40);f.part('sphere','#6b9a4b',.033,.108,0,.029,.082,.026,-.38)
   }else if(crop==='clover'){
    f.part('cylinder','#5c9147',0,-.016,0,.014,.067,.013);for(let j=0;j<3;j++){const a=j*TAU/3;f.part('sphere',j%2?'#83b660':'#9ec976',Math.cos(a)*.053,.056,Math.sin(a)*.052,.057,.027,.050)}
   }else if(crop==='daisy'){
    f.part('cylinder','#6b9c50',0,-.047,0,.012,.086,.012);f.part('sphere','#89b15f',-.040,-.008,0,.039,.018,.023);
    for(let j=0;j<5;j++){const a=j*TAU/5;f.part('sphere','#fff1d0',Math.cos(a)*.050,.055,Math.sin(a)*.050,.039,.022,.036)}f.part('sphere','#ebbd52',0,.064,0,.034,.025,.034)
   }
  }
  for(let i=0;i<count;i++){
   const start=.19+i*.24,end=start+.235,travel=ease((u-start)/(end-start)),anticipate=ease((u-start+.070)/.070)*(1-travel),fromX=-.43+i*.38,fromZ=i===0?-.16:.03,fromY=.32,at=t.point((i===0?-.09:.09),.235,(i===0?-.025:.025));
   const cx=fromX+(at[0]-fromX)*travel+.015*Math.sin(u*TAU*9)*anticipate,cy=fromY+(at[1]-fromY)*travel+.36*Math.sin(travel*PI),cz=fromZ+(at[2]-fromZ)*travel;
   produce(cx,cy,cz,(1-travel)*.10*Math.sin(u*TAU*6)+Math.sin(travel*PI)*(i===0?-.34:.32));
  }
  if(count&&u>.65&&u<.97){const q=ease((u-.65)/.32);for(let i=0;i<4;i++){const a=i*TAU/4+.3,dx=bx+Math.cos(a)*(.16+.22*q),dz=bz+Math.sin(a)*(.11+.13*q);ball(i%2?'#a5c675':'#f4da92',dx,.44+.26*Math.sin(q*PI)+.12*exit,dz,.022,.025,.019)}}

 }
 return p
}
// Foraging visuals use the current saved action's elapsed phase, never infer reward.
function foragePieces(scene,visual,reduced=false){const t=scene?.forageTarget;if(!t||!visual)return[];const p=[],progress=clamp(Number(visual.progress)||0,0,1),add=(mesh,c,x,y,z,sx,sy,sz,a=0)=>p.push({mesh,color:col(c),model:M.trs(t.x+x,y,t.z+z,sx,sy,sz,a)}),ball=(...a)=>add('sphere',...a),box=(...a)=>add('cube',...a),tube=(...a)=>add('cylinder',...a);
 if((visual.active||visual.idle)&&!reduced){const idle=!!visual.idle,u=idle?(Number(visual.phase)||0):progress;for(let i=0;i<(idle?4:3);i++){const q=u*TAU*(idle?.19:1.65)+i*TAU/(idle?4:3),x=Math.cos(q)*(.38+i*.045),z=Math.sin(q)*.25,y=.77+Math.sin(q*2)*.11+i*.055,flap=.032+.038*Math.abs(Math.sin(u*TAU*(idle?7:16)+i));ball('#936d4d',x,y,z,.012,.012,.044);for(const side of [-1,1])ball(['#f6e6ad','#e6a5ac','#c9b4df','#e2b65b'][i%4],x+side*.054,y+flap*.42,z,.061,flap,.056,side*.2)}
 if(!idle)for(let i=0;i<5;i++){const q=(u*5+i*.2)%1,a=q*TAU+i*1.1;ball(i%2?'#f6e6ad':'#94bb70',Math.cos(a)*.27,.37+Math.sin(q*PI)*.20,Math.sin(a)*.15,.024,.018,.024,a)}
 }else if(visual.result){const u=reduced?1:clamp(Number(visual.resultProgress)||0,0,1),y=.39+.29*Math.sin(u*PI*.65);if(visual.result==='seed'){box('#e4bf7a',0,y,0,.13,.16,.044);box('#81a35c',0,y-.015,.05,.089,.07,.008);ball('#f6e6ad',0,y,.062,.035,.032,.008)}else if(visual.result==='dirt'){ball('#a7754c',0,y,0,.14,.087,.12);ball('#b98557',-.06,y+.03,.05,.071,.061,.062)}}
 return p}
function screenRay(cam,w,h,x,y){const norm=a=>{const q=Math.hypot(...a)||1;return a.map(v=>v/q)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],f=norm(cam.center.map((v,i)=>v-cam.eye[i])),r=norm(cross(f,[0,1,0])),u=cross(r,f),k=Math.tan(cam.fov/2);return norm(f.map((v,i)=>v+r[i]*(2*x/w-1)*k*w/h+u[i]*(1-2*y/h)*k))}
function rayBed(scene,cam,w,h,x,y){const d=screenRay(cam,w,h,x,y);let best=null;for(const b of scene.targets){const lo=[b.x-b.wx-.045,0,b.z-b.wz-.045],hi=[b.x+b.wx+.045,.53,b.z+b.wz+.045];let a=cam.near,c=100;for(let j=0;j<3;j++){if(Math.abs(d[j])<1e-7){if(cam.eye[j]<lo[j]||cam.eye[j]>hi[j]){a=Infinity;break}continue}let m=(lo[j]-cam.eye[j])/d[j],n=(hi[j]-cam.eye[j])/d[j];if(m>n)[m,n]=[n,m];a=Math.max(a,m);c=Math.min(c,n)}if(a<=c&&(!best||a<best.t))best={index:b.index,t:a}}return best?.index??null}
function projectForage(scene,cam,w,h){const t=scene?.forageTarget;if(!t)return null;const vp=M.mul(M.perspective(cam.fov,w/h,cam.near,cam.far||50),M.view(cam.eye,cam.center)),p=M.project(vp,t.p,w,h);return p&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h?{...t,...p,radius:24}:null}
function rayForage(scene,cam,w,h,x,y){const b=scene?.forageTarget;if(!b||rayBed(scene,cam,w,h,x,y)!==null)return false;const d=screenRay(cam,w,h,x,y),lo=[b.x-b.wx,0,b.z-b.wz],hi=[b.x+b.wx,.80,b.z+b.wz];let a=cam.near,c=100;for(let j=0;j<3;j++){if(Math.abs(d[j])<1e-7){if(cam.eye[j]<lo[j]||cam.eye[j]>hi[j])return false;continue}let m=(lo[j]-cam.eye[j])/d[j],n=(hi[j]-cam.eye[j])/d[j];if(m>n)[m,n]=[n,m];a=Math.max(a,m);c=Math.min(c,n)}return a<=c}
function rayGround(scene,cam,w,h,x,y){if(cam.mode!=='walk'||rayBed(scene,cam,w,h,x,y)!==null||rayForage(scene,cam,w,h,x,y))return null;const d=screenRay(cam,w,h,x,y);if(d[1]>=-.0001)return null;const t=(.045-cam.eye[1])/d[1];if(t<cam.near)return null;const X=Math.round((cam.eye[0]+d[0]*t)*100),Z=Math.round((cam.eye[2]+d[2]*t)*100);return X>=bounds.minX&&X<=bounds.maxX&&Z>=bounds.minZ&&Z<=bounds.maxZ?{x:X,z:Z}:null}
const COATS={original:['#bb8051','#fff1d8','#e5ac80','#a86f55'],cinnamon:['#bb713e','#f9ce91','#db9860','#995b40'],snowdrop:['#f1efdf','#cfced1','#fff7e9','#c5a6a1'],pepper:['#514e52','#eee6d0','#8c8387','#655052'],honey:['#daa158','#fff0ac','#efc982','#ac834b'],party:['#d3a190','#fff0f3','#ffdfc3','#ad7b65']};
function avatarPieces(walk,at=0,reduced=false,animateIdle=false){if(!walk?.pig)return[];const p=walk.pig,k=p.adult===false?.44:.65,x=walk.x/100,z=walk.z/100,heading=Number(walk.heading)||0,gait=M.gaitPose(walk,k,reduced),idle=M.idlePose(walk,at,p.id,reduced||!animateIdle),coat=COATS[p.variant]||COATS.original,pieces=[],add=(mesh,c,X,Y,Z,sx,sy,sz,a=0)=>pieces.push({mesh,color:col(c),model:M.trs(X,Y,Z,sx,sy,sz,a)}),part=(c,px,py,pz,sx,sy,sz,paw=false)=>{const chest=!paw&&px<.1&&py<.55&&sx>.15,eye=c==='#2c2524'||c==='#fff7e8';if(eye){py=.39+(py-.39)*idle.eye;sy*=idle.eye}add('sphere',c,x+k*(px*Math.cos(heading)+pz*Math.sin(heading)),.03+k*(py+(paw?0:gait.bob)+(paw||px<.15?0:idle.head)),z+k*(-px*Math.sin(heading)+pz*Math.cos(heading)),k*sx,k*sy*(chest?idle.chest:1),k*sz*(chest?idle.width:1),heading)};
 add('cylinder','#789c65',x,.045,z,.55*k,.008,.36*k,heading);part(coat[0],-.12,.31,0,.51,.31,.32);for(const side of [-1,1]){part(coat[1],-.29,.32,side*.22,.29,.22,.14);part(coat[3],.17,.53,side*.23,.105,.125,.06);part('#e1a3a4',.20,.54,side*.265,.052,.073,.025);part('#2c2524',.43,.39,side*.23,.048,.057,.043);part('#fff7e8',.451,.411,side*.244,.016,.018,.016);const back=gait.paw(false,side),front=gait.paw(true,side);part(coat[3],-.30+back.x,.09+back.lift,side*.20,.15,.075,.115,true);part(coat[3],.29+front.x,.085+front.lift,side*.20,.14,.075,.11,true)}
 part(coat[2],.30,.32,0,.30,.26,.29);part(coat[2],.48,.22,0,.17,.15,.20);part('#b47c82',.61,.27,0,.055,.05,.067);part('#8d5959',.59,.20,0,.03,.016,.055);
 if(walk.destination&&Number.isFinite(walk.destination.x)&&Number.isFinite(walk.destination.z)){const dx=walk.destination.x/100,dz=walk.destination.z/100;if(Math.abs(dx)<=4.36&&Math.abs(dz)<=4.16&&!(Math.abs(walk.destination.x)<68&&Math.abs(walk.destination.z+291)<42)&&!plots.some(b=>Math.abs(walk.destination.x-b.x)<b.wx+14&&Math.abs(walk.destination.z-b.z)<b.wz+14)){add('cylinder','#f5e2a2',dx,.048,dz,.185,.009,.185);add('cylinder','#7dbba3',dx,.061,dz,.128,.008,.128);for(let i=0;i<12;i++){const a=i*TAU/12;add('sphere','#fff5d2',dx+Math.cos(a)*.18,.079,dz+Math.sin(a)*.18,.034,.017,.034)}}}return pieces}
function mount({canvas,onPick=()=>{},onForagePick=()=>{},onForageTarget=()=>{},onGround=()=>{},onTargets=()=>{},onLost=()=>{},reduced=()=>false,canPick=()=>true,now=()=>Date.now(),schedule=(fn,ms)=>setTimeout(fn,ms),cancelSchedule=id=>clearTimeout(id)}){if(!M||!G)return null;const gl=canvas?.getContext?.('webgl',{alpha:false,antialias:true});if(!gl)return null;
 const vs='attribute vec3 aPos;attribute vec3 aNormal;uniform mat4 uVP;uniform mat4 uModel;varying vec3 vN;varying vec3 vP;void main(){vec4 p=uModel*vec4(aPos,1.);vP=p.xyz;vN=mat3(uModel)*aNormal;gl_Position=uVP*p;}';
 const fs='precision mediump float;uniform vec4 uColor;uniform vec3 uEye;uniform float uFog;varying vec3 vN;varying vec3 vP;void main(){vec3 n=normalize(vN);float sun=max(0.,dot(n,normalize(vec3(-.42,.9,.35))));float fill=max(0.,dot(n,normalize(vec3(.55,.5,-.2))));float grain=sin(vP.x*13.+vP.z*9.)*.013*step(.90,n.y)*step(vP.y,.08);vec3 warmth=mix(vec3(.92,.98,1.04),vec3(1.07,1.025,.94),sun);vec3 c=uColor.rgb*(.62+.38*sun+.09*fill+grain)*warmth;float mist=smoothstep(6.,15.,distance(vP,uEye))*uFog;gl_FragColor=vec4(mix(c,vec3(.70,.82,.79),mist*.66),1.);}';
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 let program;try{program=gl.createProgram();const a=shader(gl.VERTEX_SHADER,vs),b=shader(gl.FRAGMENT_SHADER,fs);gl.attachShader(program,a);gl.attachShader(program,b);gl.linkProgram(program);gl.deleteShader(a);gl.deleteShader(b);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))}catch{return null}
 const aPos=gl.getAttribLocation(program,'aPos'),aNormal=gl.getAttribLocation(program,'aNormal'),uVP=gl.getUniformLocation(program,'uVP'),uColor=gl.getUniformLocation(program,'uColor'),uModel=gl.getUniformLocation(program,'uModel'),uEye=gl.getUniformLocation(program,'uEye'),uFog=gl.getUniformLocation(program,'uFog'),identity=M.trs(0,0,0,1,1,1),source={sphere:M.sphere(8,12),cube:M.cube(),cylinder:M.cylinder(12)};
 let buffers=[],fxTimer=null,fxActive=null,seenEffect=0,scene=null,key='',last=null,lastDraw=0,alive=true,hit=[],press=null,viewNow=null,dynamic={},lastCam=null,lastCameraTime=0,lastCameraKey='',targetCam=null,visibleForage=false,idleAvatar=false;
 function clearFx(){if(fxTimer!==null){cancelSchedule(fxTimer);fxTimer=null}fxActive=null}
 function scheduleFx(){if(!fxActive||fxTimer!==null||!alive)return;fxTimer=schedule(()=>{fxTimer=null;if(!alive||!fxActive)return;if(reduced()||canvas.isConnected===false||canvas.clientWidth<=0||canvas.clientHeight<=0){clearFx();if(reduced()&&last&&canvas.isConnected!==false&&canvas.clientWidth>0&&canvas.clientHeight>0)render(...last);return}if(now()-lastDraw<25){scheduleFx();return}if(last)render(...last)},33)}
 function transient(effect){const serial=effect?.serial;if(!Number.isSafeInteger(serial)||serial<=seenEffect)return;seenEffect=serial;if(!effectDuration(effect.kind)||effect.kind==='plant'&&!plantSeedCount(effect)||!scene.targets.some(t=>t.index===effect.index)||seenFxObjects.has(effect))return;seenFxObjects.add(effect);const at=now();if(!reduced()&&coalesceTend(fxActive,effect,at))return;clearFx();if(!reduced())fxActive={effect:{...effect},started:at}}
 function activePieces(){if(!fxActive)return[];if(reduced()){clearFx();return[]}const p=(now()-fxActive.started)/effectDuration(fxActive.effect.kind);if(p>=1){clearFx();return[]}scheduleFx();return effectPieces(scene,fxActive.effect,Math.max(0,p))}
 function clear(){for(const b of buffers){gl.deleteBuffer(b.vb);gl.deleteBuffer(b.ib)}buffers=[]}
 function drawDynamic(pieces){for(const p of pieces){let b=dynamic[p.mesh];if(!b){const m=source[p.mesh],vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,m.verts,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW);b=dynamic[p.mesh]={vb,ib,count:m.indices.length}}gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aNormal,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);gl.uniformMatrix4fv(uModel,false,p.model);gl.uniform4fv(uColor,p.color);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0)}}

 function render(garden,options={}){if(!alive)return false;const g=garden?.world?.garden||garden?.garden||garden;if(!Array.isArray(g?.plots))return false;last=[g,options];const k=JSON.stringify([g.plots,g.prepared,options.selectedPlot,!!options.walk]);if(key!==k||!scene){key=k;clear();scene=build(g,options);for(const m of M.batchOpaque(scene.pieces,source)){const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,m.verts,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW);buffers.push({vb,ib,count:m.indices.length,color:m.color})}}
 transient(options.effect);const w=canvas.clientWidth||320,h=canvas.clientHeight||270,dpr=Math.min(1.5,globalThis.devicePixelRatio||1);const dw=Math.round(w*dpr),dh=Math.round(h*dpr);if(canvas.width!==dw)canvas.width=dw;if(canvas.height!==dh)canvas.height=dh;const at=now(),raw=camera(scene,w/h,options.walk),ck=raw.mode+'|'+(options.walk?.pig?.id||''),cam=reduced()||ck!==lastCameraKey?smoothOutdoorCamera(null,raw):smoothOutdoorCamera(lastCam,raw,at-lastCameraTime,options.gesture);lastCam=cam;targetCam=raw;lastCameraTime=at;lastCameraKey=ck;const vp=M.mul(M.perspective(cam.fov,w/h,cam.near,cam.far||50),M.view(cam.eye,cam.center));gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(...(options.walk?[.72,.85,.86,1]:[.83,.9,.71,1]));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(program);gl.uniformMatrix4fv(uVP,false,vp);gl.uniformMatrix4fv(uModel,false,identity);gl.uniform3fv(uEye,cam.eye);gl.uniform1f(uFog,options.walk?1:0);gl.enableVertexAttribArray(aPos);gl.enableVertexAttribArray(aNormal);for(const b of buffers){gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aNormal,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);gl.uniform4fv(uColor,b.color);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0)}idleAvatar=!!options.walk?.pig&&!options.walk?.moving&&!(Number(options.walk?.gaitWeight)>0);if(options.walk)drawDynamic(avatarPieces(options.walk,at,reduced(),true));drawDynamic(activePieces());const projectedForage=projectForage(scene,cam,w,h);visibleForage=!!projectedForage;if(projectedForage)drawDynamic(foragePieces(scene,options.forage||(options.walk?{idle:true,phase:now()/1000}:null),reduced()));lastDraw=now();viewNow={scene,cam,w,h};hit=projectTargets(scene,cam,w,h);onTargets(hit.map(({index,x,y,label,radius,kind,selected,bounds,toolBounds})=>({index,x,y,label,radius,kind,selected,bounds,toolBounds})));onForageTarget(projectedForage);return true}
 function pick(x,y){if(viewNow?.cam.mode==='walk')return rayBed(viewNow.scene,viewNow.cam,viewNow.w,viewNow.h,x,y);const a=hit.filter(t=>x>=t.bounds.left&&x<=t.bounds.right&&y>=t.bounds.top&&y<=t.bounds.bottom).sort((a,b)=>a.depth-b.depth||Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];return a?.index??null}
 const active=new Set();let multi=false;function down(e){active.add(e.pointerId);if(active.size>1||e.isPrimary===false){multi=true;press=null;return}press=canPick()?{id:e.pointerId,x:e.clientX,y:e.clientY}:null}function up(e){active.delete(e.pointerId);if(multi){if(!active.size)multi=false;press=null;return}if(!press||press.id!==e.pointerId)return;const p=press;press=null;if(!canPick()||Math.hypot(p.x-e.clientX,p.y-e.clientY)>9)return;const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,i=pick(x,y);if(i!==null)onPick(i);else if(viewNow){if(rayForage(viewNow.scene,viewNow.cam,viewNow.w,viewNow.h,x,y)){onForagePick();return}const q=rayGround(viewNow.scene,viewNow.cam,viewNow.w,viewNow.h,x,y);if(q)onGround(q)}}function cancel(e){press=null;if(e?.pointerId===undefined)active.clear();else active.delete(e.pointerId);if(!active.size)multi=false}function lost(e){e.preventDefault();alive=false;clearFx();onTargets([]);onForageTarget(null);onLost()}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('webglcontextlost',lost);const doc=canvas.ownerDocument,outside=e=>{if(e.target!==canvas)cancel(e)};doc?.addEventListener?.('pointerup',outside,true);doc?.addEventListener?.('pointercancel',outside,true);
 function destroy(){alive=false;clearFx();clear();for(const b of Object.values(dynamic)){gl.deleteBuffer(b.vb);gl.deleteBuffer(b.ib)}dynamic={};doc?.removeEventListener?.('pointerup',outside,true);doc?.removeEventListener?.('pointercancel',outside,true);gl.deleteProgram(program);for(const [t,fn] of [['pointerdown',down],['pointerup',up],['pointercancel',cancel],['webglcontextlost',lost]])canvas.removeEventListener(t,fn);onTargets([]);onForageTarget(null)}
 return{render,activeEffect:()=>fxActive&&!reduced()&&now()-fxActive.started<effectDuration(fxActive.effect.kind)?{index:fxActive.effect.index,kind:fxActive.effect.kind,serial:fxActive.effect.serial}:null,needsFrame:()=>alive&&!reduced()&&lastCam?.mode==='walk'&&(((visibleForage||idleAvatar)&&canvas.isConnected!==false&&!canvas.hidden&&!canvas.ownerDocument?.hidden&&now()-lastDraw>=125)||(targetCam&&Math.max(...['eye','center'].map(k=>Math.hypot(...targetCam[k].map((v,i)=>v-lastCam[k][i]))))>.006)),resize:()=>last?render(...last):false,destroy,targets:()=>hit.slice(),pick}
}
return{mount,layout,plotState,build,camera,projectTargets,effectPieces,effectDuration,plantSeedCount,harvestYield,tendMilestone,coalesceTend,bounds,plots,avatarPieces,rayBed,rayGround,rayForage,projectForage,foragePieces,smoothOutdoorCamera,gardenBoom};
});