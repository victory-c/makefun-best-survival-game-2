// SPDX-License-Identifier: MIT
// Run with node tests/simulation.mjs. No dependencies or browser globals.
import assert from 'node:assert/strict';
import {createIsland,nearestResource} from '../game/src/island.js';
import {interact,build,eat,affordable,WARD_COST,TOWER_COST} from '../game/src/crafting.js';
import {updateSurvival,strike,DAY_SECONDS} from '../game/src/survival.js';
import {landHeight,distance} from '../game/src/math.js';
let assertions=0;
function check(name,fn){fn();assertions++;console.log('PASS',name);}
const input={keys:new Set()};
function advance(s,seconds){for(let i=0;i<Math.ceil(seconds*60);i++)updateSurvival(s,input,1/60);}
check('seeded island layout and start are reproducible',()=>{const a=createIsland(),b=createIsland();assert.deepEqual(a,b);assert.ok(a.nodes.length>150);assert.ok(landHeight(a.player.x,a.player.y)>.2);});
check('E gathers from the closest node, never creates a negative node',()=>{const s=createIsland(),n=nearestResource(s);assert.ok(n);const initial=n.amount;interact(s);assert.equal(s.inventory.wood,1);assert.equal(n.amount,initial-1);interact(s);assert.equal(s.inventory.wood,1);});
check('building consumes only its explicit recipe and rejects distant land',()=>{const s=createIsland();s.inventory={wood:4,stone:2,ember:0,food:0};s.selected='fire';assert.equal(build(s,1500,1200),false);assert.equal(s.inventory.wood,4);assert.equal(build(s,1040,900),true);assert.equal(s.inventory.wood,0);assert.equal(s.buildings.length,1);});
check('unaffordable blueprints cannot be built',()=>{const s=createIsland();s.selected='shelter';assert.equal(build(s,1040,900),false);assert.equal(s.buildings.length,0);});
check('food restores hunger and cannot go negative',()=>{const s=createIsland();s.inventory.food=1;s.player.hunger=40;eat(s);assert.equal(s.player.hunger,72);assert.equal(s.inventory.food,0);eat(s);assert.equal(s.inventory.food,0);});
check('night changes cold, tide and threat behavior; pause freezes time',()=>{const s=createIsland();s.started=true;s.time=DAY_SECONDS*.7;s.spawnTimer=0;advance(s,2);assert.ok(s.night>.9);assert.ok(s.tide>.1);assert.ok(s.player.warmth<100);s.paused=true;const before=s.time;advance(s,1);assert.equal(s.time,before);});
check('fire warms, consumes fuel and can be refueled',()=>{const s=createIsland();s.started=true;s.time=150;s.player.warmth=40;const p=s.player;s.buildings.push({x:p.x,y:p.y,type:'fire',fuel:70});advance(s,1);assert.ok(p.warmth>40);assert.ok(s.buildings[0].fuel<70);s.inventory.wood=1;interact(s);assert.equal(s.buildings[0].fuel,100);assert.equal(s.inventory.wood,0);});
check('combat damage, cooldown and enemy drops are real',()=>{const s=createIsland();s.started=true;s.enemies.push({x:s.player.x+40,y:s.player.y,kind:'crawler',hp:20,cooldown:2,phase:0});strike(s);assert.equal(s.stats.kills,1);assert.equal(s.inventory.food,1);const before=s.stats.kills;strike(s);assert.equal(s.stats.kills,before);advance(s,.5);assert.equal(s.enemies.length,0);});
check('ancient wards repel threats',()=>{const s=createIsland();s.started=true;s.time=150;const w=s.wards[0];w.lit=true;s.player.x=w.x;s.player.y=w.y;const e={x:w.x+100,y:w.y,kind:'hushwing',hp:64,phase:0,cooldown:10};s.enemies.push(e);const before=distance(e,w);advance(s,.2);assert.ok(distance(e,w)>before);});
check('the complete ward-to-lighthouse progression wins',()=>{const s=createIsland();s.inventory={wood:100,stone:100,ember:100,food:10};s.player.x=s.tower.x;s.player.y=s.tower.y+65;interact(s);assert.equal(s.won,false);for(const w of s.wards){s.player.x=w.x;s.player.y=w.y;interact(s);assert.equal(w.lit,true);}s.player.x=s.tower.x;s.player.y=s.tower.y+65;interact(s);assert.equal(s.won,true);assert.equal(s.over,true);assert.equal(s.towerLit,true);assert.equal(s.inventory.wood,75);assert.equal(s.inventory.stone,80);assert.equal(s.inventory.ember,90);});
check('death ends the run without a win',()=>{const s=createIsland();s.started=true;s.player.hp=.01;s.player.hunger=0;advance(s,1);assert.equal(s.over,true);assert.equal(s.won,false);});
check('shoreline collision keeps walking on the island',()=>{const s=createIsland();s.started=true;input.keys.add('a');advance(s,15);input.keys.clear();assert.ok(landHeight(s.player.x,s.player.y)>.01);assert.ok(s.player.x>150);});
check('nearby buildings do not steal an exact resource interaction',()=>{const s=createIsland();s.started=true;const n=s.nodes.find(n=>n.type==='stone');s.player.x=n.x;s.player.y=n.y;s.buildings.push({x:n.x+40,y:n.y,type:'fire',fuel:50});s.inventory.wood=10;interact(s);assert.equal(s.inventory.stone,1);assert.equal(s.inventory.wood,10);});
check('holding E after refueling cannot drain the inventory',()=>{const s=createIsland();s.started=true;s.nodes=[];const p=s.player;s.buildings.push({x:p.x,y:p.y,type:'fire',fuel:60});s.inventory.wood=10;input.keys.add('e');input.interact=()=>interact(s);advance(s,2);input.keys.clear();input.interact=null;assert.equal(s.inventory.wood,9);});
check('a new dawn produces one notification, not one each frame',()=>{const s=createIsland();s.started=true;s.time=DAY_SECONDS+.01;advance(s,1);assert.equal(s.events.filter(e=>e.startsWith('Dawn 2.')).length,1);});
console.log(`${assertions} simulation tests passed`);
