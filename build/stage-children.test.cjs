require('./run-mz-tests.cjs');
const assert=require('node:assert/strict');
const {Stage,Sprite}=require('../src/tkool/index.ts');
function stage(){const s=new Stage();s.scene.insertBefore=function(e,target){if(e.parent)e.parent.remove(e);const i=this.children.indexOf(target);this.children.splice(i<0?this.children.length:i,0,e);e.parent=this;};return s;}
const a=stage(),b=stage(),world=new Sprite(),hud=new Sprite(),ghost=new Sprite();
assert.deepEqual(a.children,[]);assert.equal(a.addChild(world),world);a.addChild(hud);
a.addChildAt(ghost,a.children.indexOf(hud));assert.deepEqual(a.children,[world,ghost,hud]);assert.deepEqual(a.scene.children,[world.pixiEntity,ghost.pixiEntity,hud.pixiEntity,a.touchEntity]);
a.addChildAt(hud,0);assert.deepEqual(a.children,[hud,world,ghost]);assert.deepEqual(a.scene.children,[hud.pixiEntity,world.pixiEntity,ghost.pixiEntity,a.touchEntity]);
assert.throws(()=>a.addChildAt(new Sprite(),-1),RangeError);assert.throws(()=>a.addChildAt(new Sprite(),4),RangeError);
b.addChild(ghost);assert.deepEqual(a.children,[hud,world]);assert.equal(a.scene.children.includes(ghost.pixiEntity),false);assert.deepEqual(b.children,[ghost]);
ghost.destroy();assert.deepEqual(b.children,[]);assert.equal(b.scene.children.includes(ghost.pixiEntity),false);
assert.equal(a.removeChild(world),true);assert.equal(a.removeChild(world),false);assert.deepEqual(a.children,[hud]);assert.equal(a.scene.children.includes(world.pixiEntity),false);
console.log('Stage child list: insertion order, reordering, reparenting, invalid indices, removal and destruction passed.');
