// Refresh only runtime/plugin assets; keep the converted game's data and media.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),assert=require('node:assert/strict');
const {inspect,bundleRuntime,writeZip}=require('../skills/convert-tkoolmz-nicolive/scripts/convert.cjs');
const input=path.resolve(process.argv[2]),output=path.resolve(process.argv[3]);
const state=inspect({input,runtime:path.resolve('.')});
assert.deepEqual(state.report.blockers,[]);
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(output,'text/Plugins.json'),'utf8')),state.plugins,'Source plugin configuration changed; perform a fresh conversion instead.');
for(const name of state.dataFiles)assert.deepEqual(fs.readFileSync(path.join(input,'data',name)),fs.readFileSync(path.join(output,'text',name)),name);
const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'mz-runtime-refresh-'));
(async()=>{try{
 const updates=new Map();if(!process.argv.includes('--package-only'))await bundleRuntime(state,scratch,scratch,{'skip-build':true},()=>{},(name,data)=>updates.set(name,data));
 const manifest=JSON.parse(fs.readFileSync(path.join(output,'game.json'),'utf8'));
 for(const [name,data] of updates){
  if(name.endsWith('.js')){new vm.Script('"use strict";\n'+data.toString(),{filename:name});assert.ok(Object.values(manifest.assets).some(a=>a.path===name),'Unregistered script: '+name);}
 }
 for(const [name,data] of updates)fs.writeFileSync(path.join(output,name),data);
 const zip=path.join(scratch,'game.zip');writeZip(output,zip);fs.copyFileSync(zip,output+'.zip');
 const metadataPath=output+'.conversion.json',metadata=JSON.parse(fs.readFileSync(metadataPath,'utf8'));
 const list=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(path.join(dir,e.name)):[path.join(dir,e.name)]),files=list(output);
 Object.assign(metadata,{pluginConversions:state.report.pluginConversions,warnings:state.report.warnings,fileCount:files.length,uncompressedBytes:files.reduce((n,f)=>n+fs.statSync(f).size,0),zipBytes:fs.statSync(output+'.zip').size,verification:'Runtime and generated plugins refreshed. Source data, plugin configuration and media retained; strict syntax verified.'});
 fs.writeFileSync(metadataPath,JSON.stringify(metadata,null,2)+'\n');console.log('Refreshed converted runtime/plugins and ZIP: '+output);
}finally{assert.equal(path.dirname(scratch),fs.realpathSync(os.tmpdir()));assert.ok(path.basename(scratch).startsWith('mz-runtime-refresh-'));fs.rmSync(scratch,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
