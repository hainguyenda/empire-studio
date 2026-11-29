// node pipeline/chars_test.mjs episodes/ep01/episode.json out.png  -> every cast member in 4 views + a few faces
import fs from 'fs';
import { makeCast, charSvg } from '../engine/characters.mjs';
import { launch } from './pw.mjs';
const ep = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = process.argv[3];
makeCast(ep.cast);
const who = Object.keys(ep.cast), views = ['front', '34', 'side', 'back'], faces = (process.argv[4] || 'terrified,sus,troll,proud').split(',');
const tw = 200, th = 375; let h = '', y = 0;
for (const w of who) {
  const cells = [...views.map(v => [w, { view: v }, v]), ...faces.map(f => [w, { face: f }, f])];
  if (ep.cast[w].outfit_alt) cells.push([w + '@alt', {}, 'alt outfit']);
  cells.forEach(([k, st, lab], i) => {
    let svg; try { svg = charSvg(k, st); } catch (e) { console.log(w, lab, e.message); svg = '<svg xmlns="http://www.w3.org/2000/svg"/>'; }
    h += `<div style="position:absolute;left:${i * tw}px;top:${y}px;width:${tw}px;height:${th}px;background:#fff;border:1px solid #ccd"><img width="${tw}" height="${th}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}"><div style="position:absolute;left:4px;top:2px;font:12px sans-serif">${w} · ${lab}</div></div>`;
  });
  y += th + 4;
}
const b = await launch(), pg = await b.newPage({ viewport: { width: tw * 9, height: y } });
await pg.setContent(`<body style="margin:0;background:#dde">${h}</body>`); await pg.waitForTimeout(300);
await pg.screenshot({ path: out }); await b.close(); console.log('wrote', out);
