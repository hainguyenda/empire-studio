// Several historic scenes use the shared cast, finale and animation hooks.
import './napoleon_pack.mjs';
import {PACKS} from './catalog.mjs';
const owners=new Map(), ready=new Map(), loaded=new Map();
for(const pack of PACKS) for(const sc of pack.scenes) owners.set(sc.id,pack);

function load(pack){
  if(!ready.has(pack)){
    ready.set(pack,pack.load().then(({default:module})=>{
      for(const scene of module.scenes) if(owners.get(scene.id)===pack) loaded.set(scene.id,scene);
    }).catch(e=>{ready.delete(pack);throw e}));
  }
  return ready.get(pack);
}
export async function prepareScenes(beats){
  const packs=new Set();
  for(const {scene} of beats) if(owners.has(scene))packs.add(owners.get(scene));
  await Promise.all([...packs].map(load));
}
export function renderPack(id,...args){
  const scene=loaded.get(id);
  if(!scene)throw Error('Scene not loaded: '+id);
  return scene.render(...args);
}
