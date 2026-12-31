'use strict';
const assert=require('node:assert/strict'),M=require('../pig-room-mesh.js'),R=require('../pig-room3d.js');
const world={jobs:{inventory:{flax:7,wood:0,stone:4,flower:1,twine:2,lumber:1,polishedStone:3,driedFlowers:5}}},plan={room:'workshop',items:{},residents:[],theme:{}};
const sc=M.build(plan,{world},{walk:true}),before=JSON.stringify(world),w=420,h=420,c={mode:'walk',eye:[-1.8,1.08,1.18],center:[-1.8,.42,-.43],fov:Math.PI/2.5,near:.035};
const p=M.mul(M.perspective(c.fov,w/h,c.near),M.view(c.eye,c.center));
const t=sc.targets.find(t=>t.id==='material:flax'),pt=M.project(p,t.p,w,h);
const hit=M.rayMaterialHit(sc,c,w,h,pt.x,pt.y);assert(hit&&hit.id==='material:flax',hit?.id);
assert.equal(M.rayMaterialHit(sc,c,w,h,0,0),null);assert.equal(JSON.stringify(world),before);assert.equal(R.materialDetails(world,'flax').count,7);assert.equal(R.materialDetails(world,'wood').count,0);assert.equal(R.materialDetails(world,'twine').cushion,true);assert.equal(R.materialDetails(world,'polishedStone').cushion,false);assert.equal(R.materialDetails(world,'bogus'),null);console.log('PASS actual crate ray selection, canonical counts and contextual resource routes, no model mutation');
