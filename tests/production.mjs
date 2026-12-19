import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readPlan,projectFor,missingParts,durationCheck} from '../core/production.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {bake} from '../core/bake.mjs';
import {validate} from '../core/validate.mjs';
import {buildSrt} from '../core/srt.mjs';
const row={id:'G01-Long',title:'Demo',duration:'6–8 phút',lines:[{visual:'Cửa',title:'1',text:'The door opens.'}]};
assert.throws(()=>readPlan({version:1,items:[row,row]}));
assert.equal(durationCheck(row,360),'Đúng khoảng thời lượng');
assert.equal(missingParts(projectFor(row)).length,1);
assert.equal(missingParts(projectFor({...row,id:'G01-S1',lines:[{visual:'a',text:''}]})).length,2);
const read=f=>JSON.parse(readFileSync(f));
const assets=read('core/assets.json');
const rows=readPlan(process.argv[2]?read(process.argv[2]):{version:1,items:[row]});
const ids=new Set();let total=0;
for(const r of rows){
 const ep=normalizeEpisode(projectFor(r),assets);
 const copy=JSON.parse(JSON.stringify(ep));
 const tl=bake(copy);
 assert.ok(tl.frames>0&&buildSrt(tl).length);
 assert.ok(!ids.has(ep.meta.episode_id));ids.add(ep.meta.episode_id);
 if(r.project){
  assert.equal(missingParts(ep).length,0);
  console.log(r.id,validate(ep,tl).filter(g=>g.s==='FAIL'),durationCheck(r,tl.frames/tl.fps));
 }else assert.ok(missingParts(ep).length);
 total+=tl.beats.length;
}
console.log('Projects',ids.size,'beats',total);
