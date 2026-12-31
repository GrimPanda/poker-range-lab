/* Wheekwood: lightweight procedural true WebGL room meshes; no third-party runtime. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KedderRoomMesh=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const TAU=Math.PI*2,PI=Math.PI,rad=d=>d*PI/180,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function mul(a,b){const c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[4*j+i]+=a[k*4+i]*b[4*j+k];return c}
const I=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function trs(x,y,z,sx,sy,sz,angle=0){const m=I(),c=Math.cos(angle),s=Math.sin(angle);m[0]=sx*c;m[2]=-sx*s;m[5]=sy;m[8]=sz*s;m[10]=sz*c;m[12]=x;m[13]=y;m[14]=z;return m}
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function view(eye,target){const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function perspective(fov,aspect,n=.1,f=50){const t=1/Math.tan(fov*.5);return new Float32Array([t/aspect,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function project(m,p,w,h){const a=[...p,1],v=[0,0,0,0];for(let i=0;i<4;i++)for(let k=0;k<4;k++)v[i]+=m[k*4+i]*a[k];if(v[3]<=0)return null;return{x:(v[0]/v[3]+1)*w/2,y:(1-v[1]/v[3])*h/2,depth:v[2]/v[3]}}
function color(v){if(Array.isArray(v))return v;const s=String(v||'').match(/^#([0-9a-f]{6}|[0-9a-f]{3})$/i);if(!s)return [.72,.62,.48,1];const h=s[1].length===3?s[1].split('').map(x=>x+x).join(''):s[1];return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).concat(1)}
function sphere(rows=12,cols=18){const verts=[],indices=[];for(let i=0;i<=rows;i++){const t=i*PI/rows;for(let j=0;j<=cols;j++){const a=j*TAU/cols,v=[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)];verts.push(...v,...v)}}for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const k=i*(cols+1)+j,n=k+cols+1;indices.push(k,n,k+1,k+1,n,n+1)}return{verts:new Float32Array(verts),indices:new Uint16Array(indices)}}
function cube(){const verts=[],indices=[];const faces=[[[0,0,1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[0,0,-1],[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,0,0],[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,0,0],[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[0,1,0],[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[0,-1,0],[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]];for(const [n,...points] of faces){const i=verts.length/6;for(const p of points)verts.push(...p,...n);indices.push(i,i+1,i+2,i,i+2,i+3)}return{verts:new Float32Array(verts),indices:new Uint16Array(indices)}}
function cylinder(n=18){const verts=[],indices=[];for(let i=0;i<=n;i++){const a=i*TAU/n,x=Math.cos(a),z=Math.sin(a);verts.push(x,-1,z,x,0,z,x,1,z,x,0,z);if(i<n){const k=2*i;indices.push(k,k+1,k+2,k+1,k+3,k+2)}}for(const y of [-1,1]){const k=verts.length/6;verts.push(0,y,0,0,y,0);for(let i=0;i<=n;i++){const a=i*TAU/n;verts.push(Math.cos(a),y,Math.sin(a),0,y,0);if(i<n)indices.push(k,k+1+i,k+2+i)}}return{verts:new Float32Array(verts),indices:new Uint16Array(indices)}}
const COATS={original:['#bb8051','#fff1d8','#e5ac80','#a86f55'],cinnamon:['#bb713e','#f9ce91','#db9860','#995b40'],snowdrop:['#f1efdf','#cfced1','#fff7e9','#c5a6a1'],pepper:['#514e52','#eee6d0','#8c8387','#655052'],honey:['#daa158','#fff0ac','#efc982','#ac834b'],party:['#d3a190','#fff0f3','#ffdfc3','#ad7b65']};
function build(plan,state={},motion={}){const pieces=[],targets=[];const add=(mesh,c,x,y,z,sx,sy,sz,angle=0)=>pieces.push({mesh,color:color(c),model:trs(x,y,z,sx,sy,sz,angle)}),box=(...a)=>add('cube',...a),ball=(...a)=>add('sphere',...a),tube=(...a)=>add('cylinder',...a),target=(id,label,x,y,z,r=.28)=>targets.push({id,label,p:[x,y,z],r});
 const room=plan?.room||'hay',wall=typeof plan?.paper==='string'&&plan.paper.startsWith('#')?plan.paper:room==='workshop'?'#e0cfaa':room==='nursery'?'#f6d7ce':'#eedab6',accent=plan?.theme?.accent||'#ac8052';
 box('#c28e5c',0,-.14,0,2.7,.14,2.05);
 for(let i=0;i<10;i++){box(i%2?'#c89b6d':'#d2a373',-2.43+i*.54,.006,0,.26,.015,2.03);for(let k=0;k<3;k++)box('#936c47',-2.43+i*.54,.022,-1.7+k*1.3+(i%2)*.4,.25,.004,.007)}
 box(wall,0,1.26,-2.04,2.7,1.26,.055);box(wall,-2.69,1.26,-.95,.055,1.26,1.10);
 box(accent,0,.14,-1.97,2.67,.13,.04);box(accent,-2.62,.14,-.95,.04,.13,1.05);box('#a7774b',0,2.49,-1.96,2.7,.04,.08);
 const doors=Array.isArray(plan?.doors)?plan.doors.map((d,i)=>[d.id,plan.doors.length===1?-1.9:i===0?-1.9:1.9]):room==='hay'?[['nursery',-1.85],['workshop',1.85]]:room==='nursery'?[['hay',-1.85],['workshop',1.85]]:[['hay',-1.85],['nursery',1.85]];
 for(const [id,x] of doors){box('#855b3f',x,.73,-1.92,.46,.74,.10);box('#a97a50',x,.73,-1.79,.39,.66,.08);box('#c39a68',x,.76,-1.70,.29,.48,.015);ball('#f3ca83',x+.26,.69,-1.66,.055,.055,.035);target('door:'+id,'Visit '+({hay:'Main room',nursery:'Nursery',workshop:'Workshop'}[id]),x,1.0,-1.62,.42)}
 function rug(x,z,sx,sz,c){tube(c,x,.04,z,sx,.025,sz);tube('#e9c79a',x,.066,z,sx*.86,.007,sz*.84);tube(c,x,.074,z,sx*.8,.006,sz*.78)}
 function shadow(x,z,sx,sz){tube([.25,.17,.11,.23],x,.031,z,sx,.006,sz)}
 function shelf(x,y,z,width){box('#8c5e3b',x,y,z,width,.065,.29);for(const v of [-width*.85,width*.85])box('#986c45',x+v,y-.36,z,.065,.36,.24)}
 function pot(x,y,z){tube('#ad7657',x,y+.10,z,.15,.13,.15);for(let i=0;i<6;i++){const a=i*TAU/6;ball('#6d9960',x+Math.cos(a)*.1,y+.28,z+Math.sin(a)*.1,.06,.17,.05);ball(i%2?'#f5c563':'#f3a7b1',x+Math.cos(a)*.11,y+.43,z+Math.sin(a)*.1,.065,.055,.065)}}
 if(room==='workshop'){
  rug(0,.6,1.6,.8,'#8f9f7a');
  // Real raised workbench, apron, legs and tool rail.
  box('#b68250',0,.83,-.55,.95,.09,.46);box('#825735',0,.68,-.55,.88,.08,.39);for(const x of [-.77,.77])for(const z of [-.83,-.23])box('#825936',x,.34,z,.095,.34,.095);
  box('#e4c08c',-.1,.94,-.53,.51,.018,.29);box('#6e8c91',-.1,.963,-.53,.45,.012,.23);
  for(let i=0;i<4;i++)box('#dae6ce',-.33+i*.15,.978,-.53,.006,.004,.2);
  box('#8d5d38',.45,1.02,-.70,.22,.06,.06);ball('#73827e',.65,1.04,-.70,.09,.085,.08);
  target('blueprint:cushion','Woven cushion blueprint',-.1,1.05,-.4,.39);target('jobs:workshop','Workshop jobs',.83,.98,-.65,.24);
  const inv=state?.world?.jobs?.inventory||state?.jobs?.inventory||plan?.inventory||{};
  shelf(-1.62,.54,-.72,.55);shelf(-1.62,1.22,-.72,.55);shelf(1.64,.54,-.72,.55);shelf(1.64,1.22,-.72,.55);
  for(const [id,x,y,z] of [['flax',-1.87,.62,-.61],['wood',-1.4,.62,-.60],['stone',-1.87,1.30,-.61],['flower',-1.4,1.30,-.61],['twine',1.37,.62,-.61],['lumber',1.89,.62,-.61],['polishedStone',1.37,1.30,-.61],['driedFlowers',1.89,1.30,-.61]]){
   box('#b28b61',x,y+.015,z,.21,.05,.24);
   if(id==='flax'||id==='flower'||id==='driedFlowers'){for(let i=0;i<5;i++){const dx=(i-2)*.055;box('#8e9c62',x+dx,y+.18,z,.013,.15,.015);ball(id==='flax'?'#ceb479':id==='flower'?'#e79ba1':'#c59a78',x+dx,y+.33,z,.045,.066,.045)}}
   else if(id==='wood'||id==='lumber'){for(let i=0;i<3;i++)box(id==='wood'?'#8b6545':'#d3a473',x,y+.10+i*.085,z,.17,.04,.17)}
   else if(id==='twine'){tube('#b67647',x,y+.17,z,.105,.125,.105);for(let i=0;i<5;i++)tube('#eac88b',x,y+.075+i*.04,z,.12,.01,.12)}
   else for(let i=0;i<3;i++)ball(id==='stone'?'#9eaa9e':'#8fbec0',x+(i-1)*.10,y+.09,z+(i%2)*.065,.085,.07,.085);
   target('material:'+id,id+' '+(Number(inv[id])||0),x,y+.37,z,.19)
  }
 }else if(room==='nursery'){
  rug(0,.2,1.6,1.08,'#d5a3ac');for(const x of [-1.5,1.5]){box('#b38054',x,.22,-.5,.52,.14,.43);box('#f0dfca',x,.38,-.5,.47,.07,.39);ball('#e2abb5',x,.47,-.71,.38,.09,.13)}pot(0,.03,-1.4);target('jobs:nursery','Nursery training',0,.33,-.96,.35)
 }else{
  rug(0,.22,1.7,1.15,plan?.theme?.rug||'#bfa16e');box('#b58252',0,.22,-1.15,.79,.15,.33);box('#eee0bd',0,.4,-1.15,.73,.075,.29);for(const x of [-.54,.54])ball('#dba19b',x,.52,-1.22,.22,.14,.18);pot(-2.0,.01,.55);pot(2.01,.01,.55)
 }
 if(plan?.items?.toys){const d=plan.items.toys,name=d.name||'';if(/cushion/i.test(name)){shadow(-.9,.93,.5,.35);ball('#cc879b',-.9,.19,.93,.46,.14,.32);ball('#e6b8c0',-.9,.275,.93,.39,.045,.27)}else{tube('#c29162',-.9,.14,.93,.36,.12,.25);ball('#daaa7b',-.9,.28,.93,.27,.12,.20)}}
 if(plan?.items?.posters){box('#976b42',0,1.78,-1.95,.39,.42,.065);box('#efe3be',0,1.78,-1.87,.32,.34,.025);ball('#c28c86',0,1.79,-1.83,.13,.13,.025)}
 if(plan?.items?.curtains){for(const x of [-.47,.47])box('#cfa5a0',x,1.85,-1.87,.15,.42,.055)}
 // A window provides a light source and silhouette, all actual 3D boxes.
 box('#996b41',0,1.82,-1.97,.55,.36,.055);box('#b3d5d4',0,1.82,-1.90,.47,.28,.015);box('#e8e0bd',0,1.82,-1.87,.018,.28,.018);box('#e8e0bd',0,1.82,-1.85,.47,.018,.018);
 const residents=(plan?.residents||[]).slice(0,8);
 for(let i=0;i<residents.length;i++){
  const r=residents[i],task=state?.world?.jobs?.tasks?.[r.id]||state?.jobs?.tasks?.[r.id],working=room==='workshop'&&task?.kind==='crafter',phase=motion.reduced?0:Math.sin((motion.at||0)/200+i),pos=plan?.residentPositions?.[r.id],x=pos?pos.x/100:working?-.12:-1.65+(i%4)*1.10,z=pos?pos.z/100:working?.04:.3+Math.floor(i/4)*.85,k=r.adult?.92:.64,angle=working?PI*.5+phase*.10:pos?({rear:PI/2,front:-PI/2,left:PI,right:0}[pos.facing]||0):rad((i%3-1)*25),coat=COATS[r.variant]||COATS.original;
  const local=(px,py,pz)=>[x+k*(px*Math.cos(angle)+pz*Math.sin(angle)),k*py,z+k*(-px*Math.sin(angle)+pz*Math.cos(angle))];
  function part(c,px,py,pz,sx,sy,sz){const q=local(px,py,pz);ball(c,...q,sx*k,sy*k,sz*k,angle)}
  shadow(x,z,.51*k,.33*k);part(coat[0],-.12,.31,0,.51,.31,.32);part(coat[1],-.28,.32,-.22,.29,.22,.14);part(coat[1],-.3,.32,.22,.29,.22,.14);part(coat[2],.30,.32,0,.30,.26,.29);part(coat[2],.48,.22,0,.17,.15,.20);
  for(const side of [-1,1]){part(coat[3],.17,.53,side*.23,.105,.125,.06);part('#e1a3a4',.20,.54,side*.265,.052,.073,.025);part('#2c2524',.43,.39,side*.23,.048,.057,.043);part('#fff7e8',.451,.411,side*.244,.016,.018,.016);part(coat[2],-.30,.09,side*.18,.15,.065,.11);part(coat[2],.29,.085,side*.18,.14,.065,.1)}
  part('#b47c82',.61,.27,0,.055,.05,.067);part('#8d5959',.59,.20,0,.03,.016,.055);
  if(r.variant==='party'){part('#eabf71',-.02,.67,0,.12,.15,.12);part('#e7aab0',-.02,.82,0,.055,.055,.055)}
  target('resident:'+r.id,r.name,x,.42*k,z,.38*k)
 }
 return{pieces,targets}
}
function mount({canvas,onPick=()=>{},onTargets=()=>{},onLost=()=>{},reduced=()=>false}){
 const gl=canvas?.getContext?.('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});if(!gl)return null;
 const vert='attribute vec3 aPos;attribute vec3 aNormal;uniform mat4 uM,uVP;varying vec3 vN;varying vec3 vP;void main(){vec4 p=uM*vec4(aPos,1.);vP=p.xyz;vec3 s=vec3(length(uM[0].xyz),length(uM[1].xyz),length(uM[2].xyz));vN=normalize(mat3(uM)*(aNormal/(s*s)));gl_Position=uVP*p;}';
 const frag='precision mediump float;uniform vec4 uColor;varying vec3 vN;varying vec3 vP;void main(){vec3 n=normalize(vN);float key=max(0.,dot(n,normalize(vec3(-.45,.85,.55))));float fill=max(0.,dot(n,normalize(vec3(.65,.35,-.2))));float ao=.85+.15*clamp(vP.y,0.,1.);vec3 c=uColor.rgb*(.57+.42*key+.13*fill)*ao;gl_FragColor=vec4(c,uColor.a);}';
 function shader(t,s){const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q}
 let program;try{program=gl.createProgram();const a=shader(gl.VERTEX_SHADER,vert),b=shader(gl.FRAGMENT_SHADER,frag);gl.attachShader(program,a);gl.attachShader(program,b);gl.linkProgram(program);gl.deleteShader(a);gl.deleteShader(b);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))}catch(e){return null}
 const attr={pos:gl.getAttribLocation(program,'aPos'),normal:gl.getAttribLocation(program,'aNormal')},uni={m:gl.getUniformLocation(program,'uM'),vp:gl.getUniformLocation(program,'uVP'),c:gl.getUniformLocation(program,'uColor')};
 const gpu={};for(const [name,mesh] of Object.entries({sphere:sphere(),cube:cube(),cylinder:cylinder()})){const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,mesh.verts,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);gpu[name]={vb,ib,n:mesh.indices.length}}
 let alive=true,last=null,hit=[],press=null;const lost=e=>{e.preventDefault();alive=false;onTargets([]);canvas.dataset.meshLost='true';onLost()};canvas.addEventListener('webglcontextlost',lost);
 function render(plan,camera={},state={}){if(!alive)return false;last=[plan,camera,state];const cssW=canvas.clientWidth||320,cssH=canvas.clientHeight||280,dpr=Math.min(1.6,globalThis.devicePixelRatio||1);const width=Math.max(1,Math.round(cssW*dpr)),height=Math.max(1,Math.round(cssH*dpr));if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
 const yaw=rad(Number(camera.yaw)||0),pitch=rad(clamp(Math.abs(Number(camera.pitch)||18)+10,19,55)),distance=8.6*Math.max(1,1/(width/height)*1.03)/clamp(Number(camera.zoom)||1,.65,1.5),follow=camera.follow||null,center=follow?[follow.x/100,.45,follow.z/100]:[0,.64,0],d=follow?distance*.58:distance,eye=[center[0]+Math.sin(yaw)*d*Math.cos(pitch),center[1]+Math.sin(pitch)*d,center[2]+Math.cos(yaw)*d*Math.cos(pitch)],vp=mul(perspective(rad(47),width/height),view(eye,center)),scene=build(plan,state,{at:Date.now(),reduced:reduced()});
 gl.viewport(0,0,width,height);gl.clearColor(.88,.82,.71,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);gl.uniformMatrix4fv(uni.vp,false,vp);gl.enableVertexAttribArray(attr.pos);gl.enableVertexAttribArray(attr.normal);
 let prev=null;for(const p of [...scene.pieces.filter(p=>p.color[3]>=1),...scene.pieces.filter(p=>p.color[3]<1)]){if(prev!==p.mesh){const b=gpu[p.mesh];gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.vertexAttribPointer(attr.pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(attr.normal,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);prev=p.mesh}gl.depthMask(p.color[3]>=1);gl.uniformMatrix4fv(uni.m,false,p.model);gl.uniform4fv(uni.c,p.color);gl.drawElements(gl.TRIANGLES,gpu[p.mesh].n,gl.UNSIGNED_SHORT,0)}
 gl.depthMask(true);hit=scene.targets.map(t=>{const p=project(vp,t.p,cssW,cssH),edge=project(vp,[t.p[0]+t.r,t.p[1],t.p[2]],cssW,cssH);return p?{...t,...p,radius:Math.max(21,edge?Math.hypot(p.x-edge.x,p.y-edge.y):22)}:null}).filter(p=>p&&p.x>=0&&p.x<=cssW&&p.y>=0&&p.y<=cssH);onTargets(hit.map(({id,label,x,y,radius,depth})=>({id,label,x,y,radius,depth})));return true
 }
 function resize(){if(last)return render(...last);return false}
 function down(e){press={id:e.pointerId,x:e.clientX,y:e.clientY}}function up(e){if(!press||press.id!==e.pointerId)return;const p=press;press=null;if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>9)return;const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const best=hit.filter(t=>Math.hypot(x-t.x,y-t.y)<=t.radius).sort((a,b)=>Math.hypot(x-a.x,y-a.y)/a.radius-Math.hypot(x-b.x,y-b.y)/b.radius||a.depth-b.depth)[0];if(best)onPick(best.id,best)}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up);const cancel=()=>{press=null};canvas.addEventListener('pointercancel',cancel);
 function destroy(){alive=false;canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);for(const b of Object.values(gpu)){gl.deleteBuffer(b.vb);gl.deleteBuffer(b.ib)}gl.deleteProgram(program);onTargets([])}
 return {render,resize,destroy,targets:()=>hit.slice()}
}
return{mount,build,sphere,cube,cylinder,mul,trs,perspective,view,project};
});