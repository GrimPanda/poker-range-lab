'use strict';
const assert=require('node:assert/strict'),M=require('../pig-garden-mesh.js'),G=require('../pig-garden.js'),R=require('../pig-room-mesh.js'),W=require('../pig-garden-walk.js');
const src={sphere:R.sphere(8,12),cube:R.cube(),cylinder:R.cylinder(12)};
const g=G.seed(),walk={x:0,z:145,yaw:0,pitch:-32,zoom:1,heading:Math.PI/2,pig:{id:'a',variant:'cinnamon',adult:true},moving:false};
const ripe={...g,prepared:[true,true,true],plots:['carrot','clover','daisy'].map(crop=>({crop,watered:true,growth:100,plantedAt:1,readyAt:101}))};
const before=JSON.stringify(ripe),counts=[];
for(const [name,state,opts,drawCap,triCap] of [['walk empty',g,{walk},80,55000],['walk ripe',ripe,{walk},95,75000],['overview empty',g,{},65,35000],['overview ripe',ripe,{},80,55000]]){
 const a=M.build(state,opts),b=M.build(state,opts);assert.deepEqual(a,b,'static landscape deterministic');
 assert.equal(a.targets.length,3);assert(a.pieces.every(p=>p.model.length===16&&Array.from(p.model).every(Number.isFinite)&&p.color.length===4&&p.color.every(c=>Number.isFinite(c)&&c>=0&&c<=1)));
 const batch=R.batchOpaque(a.pieces,src),tris=batch.reduce((n,b)=>n+b.indices.length/3,0);assert(batch.length<=drawCap,name+' draw calls '+batch.length);assert(tris<=triCap,name+' triangles '+tris);assert(batch.every(b=>b.indices.every(i=>i<b.verts.length/6)));
 if(opts.walk){assert.deepEqual(a.targets.map(t=>[t.index,Math.round(t.x*100),t.z]),[[0,-155,0],[1,0,0],[2,155,0]]);const width=360,height=530,cam=M.camera(a,width/height,walk),vp=R.mul(R.perspective(cam.fov,width/height,cam.near,cam.far),R.view(cam.eye,cam.center));for(const t of a.targets){const p=R.project(vp,[t.x,.25,t.z],width,height);assert.equal(M.rayBed(a,cam,width,height,p.x,p.y),t.index)}const floor=R.project(vp,[.78,.045,1],width,height),q=M.rayGround(a,cam,width,height,floor.x,floor.y);assert(Math.abs(q.x-78)<=1&&Math.abs(q.z-100)<=1);assert(W.canWalk(q.x,q.z));}
 counts.push(name+': '+batch.length+' batches, '+tris+' triangles');
}
assert.equal(JSON.stringify(ripe),before);assert.deepEqual(M.bounds,{minX:-250,maxX:250,minZ:-220,maxZ:220});assert(W.canWalk(0,145));assert(!W.canWalk(0,0));
console.log('PASS landscape deterministic, finite art, mobile draw/triangle budget incl all ripe crops, unchanged real plot and ground picks/collision: '+counts.join('; '));
