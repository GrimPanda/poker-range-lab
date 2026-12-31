'use strict';
const assert=require('node:assert/strict'),M=require('../pig-garden-mesh.js'),G=require('../pig-garden.js'),R=require('../pig-room-mesh.js'),W=require('../pig-garden-walk.js');
const g=G.seed(),before=JSON.stringify(g),walk={x:0,z:145,yaw:0,pitch:-32,zoom:1,heading:Math.PI/2,pig:{adult:true,variant:'original'}},scene=M.build(g,{walk}),again=M.build(g,{walk});
assert.deepEqual(again,scene,'environment art deterministic, rerender not randomized');
assert.equal(JSON.stringify(g),before);
assert.deepEqual(scene.targets.map(t=>[t.index,t.x,t.z,t.wx,t.wz]),[[0,-1.55,0,.49,.55],[1,0,0,.49,.55],[2,1.55,0,.49,.55]]);
assert.equal(W.canWalk(0,145),true);assert.equal(W.canWalk(0,0),false);assert(W.route({x:0,z:145},{x:0,z:-145}));
const hills=scene.pieces.filter(q=>q.mesh==='sphere'&&q.model[13]===Math.fround(-.38));assert.equal(hills.length,12);for(const h of hills){const m=h.model;assert(m[13]-Math.abs(m[5])<0);assert(Math.hypot(m[12],m[14])>=7.5);assert(m[13]+Math.abs(m[5])<1.5)}
const slopes=scene.pieces.filter(q=>q.mesh==='cube'&&Math.abs(q.model[1])>.2&&Math.abs(q.model[12]-5.75)<.6&&Math.abs(q.model[14]-4.85)<1);assert(slopes.length>=2,'real diagonal roof planes');
const camera=M.camera(scene,360/530,walk);assert.equal(camera.eye[1],1.98);assert(Math.abs(camera.eye[2]-4.5)<1e-6);
const src={sphere:R.sphere(8,12),cube:R.cube(),cylinder:R.cylinder(12)},batch=R.batchOpaque(scene.pieces,src),tris=batch.reduce((n,b)=>n+b.indices.length/3,0);assert(batch.every(b=>b.indices.every(i=>i<b.verts.length/6)));assert(batch.length<=80&&tris<=55000);
console.log('PASS deterministic landscaped garden, rooted broad hills, actual pitched roof, canonical selection/nav/camera preserved, '+batch.length+' draw calls / '+tris+' triangles empty walk');
