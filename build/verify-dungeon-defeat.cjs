const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
const globalModules=process.platform==='win32'?path.join(process.env.APPDATA,'npm/node_modules'):path.resolve(path.dirname(process.execPath),'../lib/node_modules');
const {RunnerV3,AMFlowClientManager}=require(path.join(globalModules,'@akashic/akashic-cli/node_modules/@akashic/akashic-cli-serve/node_modules/@akashic/headless-driver'));
const root=path.resolve(process.argv[2]||'dist/output_dungeon_converter'),base=url.pathToFileURL(root+path.sep).href;
const manager=new AMFlowClientManager(),id='effekseer-api-check',flow=manager.createAMFlow(id),token=manager.createPlayToken(id,{writeTick:true,readTick:true,subscribeTick:true,sendEvent:true,subscribeEvent:true,maxEventPriority:3,writeStorage:true,readStorage:true});
const runner=new RunnerV3({contentUrl:base,assetBaseUrl:base,configurationUrl:base+'game.json',playId:id,playToken:token,runnerId:id,amflow:flow,executionMode:'active',trusted:false,loopMode:'realtime',renderingMode:'none',gameArgs:{},loadFileHandler:(location,encoding,callback)=>fs.readFile(location.startsWith('file:')?url.fileURLToPath(location):location,encoding==='utf8'?'utf8':undefined,callback)});
const errors=[];runner.errorTrigger.add(e=>errors.push(String(e.stack||e)));
(async()=>{try{
 const game=await runner.start({paused:true});await runner.advanceUntil(()=>!!game.assets.index,30000);
 const r=game._moduleManager._require('./script/tkool/index.js'),catchException=r.SceneManager.catchException;
 r.SceneManager.catchException=function(e){errors.push(String(e.stack||e));return catchException.call(this,e);};
 await runner.advanceUntil(()=>r.SceneManager._scene?.constructor.name==='Scene_Rogue'&&r.SceneManager._sceneStarted&&r.SceneManager._scene.run.phase==='playing',30000);
 const scene=r.SceneManager._scene;assert.ok(r.Graphics.effekseer);assert.ok(r.EffectManager._preloads.size>0);assert.equal(r.EffectManager.isReady(),true);
 const preloadedContexts=r.EffectManager._contexts.size,name=r.$dataAnimations.find(a=>a?.effectName).effectName;
 scene.playStandardEffect(name,game.width/2,game.height/2,scene.worldSprite,55);assert.equal(scene.lastStandardEffect,name);assert.ok(scene.standardEffects.length);
 for(let i=0;i<5;i++)await runner.step();assert.equal(scene.standardEffects[0].sprite._started,true);assert.equal(scene.standardEffects[0].sprite.targetPosition().x,game.width/2);
 for(let i=0;i<50;i++)await runner.step();assert.equal(scene.standardEffects.length,0);assert.equal(r.EffectManager._activePlaybacks.size,0);assert.ok(r.EffectManager._idlePlaybacks.length<=4);assert.equal(r.SceneManager._stopped,false);assert.deepEqual(errors,[]);
 const enemy=scene.run.current().enemies.find(e=>e.alive);assert.ok(enemy,'actual floor enemy');
 const image=r.ImageManager.loadEnemy(enemy.art);await runner.advanceUntil(()=>image.isReady()&&image.width>0,30000);
 scene.enemyRects[enemy.id]={x:game.width/2,y:game.height/2,w:100,h:100,spriteW:100,spriteH:100};
 scene.run.kill(enemy,false);assert.equal(enemy.alive,false);assert.ok(scene.run.defeatEvents.some(e=>e.enemyId===enemy.id));
 scene.prepareDefeatEffects();const ghost=scene.defeatGhosts.find(e=>e.enemyId===enemy.id);assert.ok(ghost,'defeat ghost created');
 assert.ok(scene.children.indexOf(ghost.sprite)<scene.children.indexOf(scene.hudSprite));assert.ok(scene.children.indexOf(ghost.sprite)>=0);
 assert.equal(ghost.sprite.pixiEntity.parent,scene.scene);assert.ok(scene.scene.children.indexOf(ghost.sprite.pixiEntity)<scene.scene.children.indexOf(scene.hudSprite.pixiEntity));
 scene.playStandardEffect(name,ghost.sprite.x,ghost.sprite.y,ghost.sprite,55);
 for(let i=0;i<90;i++)await runner.step();
 assert.equal(scene.defeatGhosts.some(e=>e===ghost),false);assert.equal(scene.children.includes(ghost.sprite),false);assert.equal(scene.scene.children.includes(ghost.sprite.pixiEntity),false);
 assert.equal(r.SceneManager._stopped,false);assert.deepEqual(errors,[]);
 console.log('Actual dungeon enemy kill: defeat ghost inserted below HUD, effect playback, animation/ghost cleanup and continued gameplay passed.');
 console.log('Actual dungeon: preload, readiness, Graphics.effekseer capability, playback, animation cleanup and headless gameplay passed.');
}finally{runner.stop();manager.deleteAMFlowStore(id);}})().catch(e=>{console.error(e);process.exitCode=1;});


