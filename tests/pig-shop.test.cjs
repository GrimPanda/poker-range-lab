'use strict';
const assert=require('node:assert/strict'),Shop=require('../pig-decor-shop.js');
assert(Object.keys(Shop.catalog).length>=28);for(const cat of Object.keys(Shop.categories)){assert(Object.values(Shop.catalog).filter(v=>v.category===cat).length>=6)}
let s=Shop.seed();assert(Shop.valid(s));let r=Shop.evolve(s,{type:'shop-buy',id:'wallpaper-gingham'});assert(r.error);assert.equal(r.shop.coins,0);
s=Shop.earn(s,10);r=Shop.evolve(s,{type:'shop-buy',id:'wallpaper-gingham'});assert(r.changed);assert.equal(r.shop.coins,7);assert.equal(r.shop.spent,3);s=r.shop;assert(Shop.valid(s));
r=Shop.evolve(s,{type:'shop-buy',id:'wallpaper-gingham'});assert(r.error);assert.equal(r.shop.coins,7);
r=Shop.evolve(s,{type:'shop-place',id:'toys-teddy',room:'hay'});assert(r.error);
r=Shop.evolve(s,{type:'shop-place',id:'wallpaper-gingham',room:'hay'});assert(r.changed);s=r.shop;assert.equal(s.placements.hay.wallpaper,'wallpaper-gingham');
r=Shop.evolve(s,{type:'shop-place',id:'wallpaper-gingham',room:'play'});s=r.shop;assert.equal(s.placements.play.wallpaper,'wallpaper-gingham');assert.equal(s.coins,7);
r=Shop.evolve(s,{type:'shop-clear',room:'hay',category:'wallpaper'});s=r.shop;assert(!s.placements.hay.wallpaper);assert(s.owned.includes('wallpaper-gingham'));assert.equal(s.placements.play.wallpaper,'wallpaper-gingham');assert(Shop.valid(s));
console.log('PASS: generous catalog, no purchase without earned coins, exact debit, no double spend, reusable design placement/removal per room.');
