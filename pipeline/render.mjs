// node pipeline/render.mjs episodes/ep01 --chapter ch01 [--sheet] [--frames 0,120] [--video] [--workers 3] [--scale 1]
//   --sheet   one frame per beat (2/3 through it) -> out/storyboard_<ch>.jpg contact sheet
//   --frames  stills -> out/stills/f_#####.png
//   --video   whole chapter -> out/chapters/<ch>.mp4 (voice muxed if audio/<ch>_voice.(wav|mp3) exists)
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
import { bake } from './bake.mjs'; import { serve, launch, ROOT } from './pw.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes(k);
const ep = path.resolve(process.argv[2]), ch = arg('--chapter', null), scale = +arg('--scale', 1), workers = +arg('--workers', 3);
const tag = ch || "all", tl = bake(ep, ch), out = path.join(ep, 'out'); fs.mkdirSync(out, { recursive: true });
const { srv, base } = await serve(), browser = await launch();

async function page() {
  const pg = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 200)); });
  pg.on('pageerror', e => console.log('[page error]', e.message));
  await pg.goto(`${base}/engine/stage.html`); await pg.waitForFunction(() => window.ready && window.setup);
  const r = await pg.evaluate(t => window.setup(t), tl); if (r.missing) console.log('missing character images:', r.missing);
  return pg;
}
const grab = (pg, f, q = .9) => pg.evaluate(([f, q, s]) => { window.renderFrame(f); const c = document.getElementById('c');
  if (s === 1) return c.toDataURL('image/jpeg', q); const t = document.createElement('canvas'); t.width = 1920 * s; t.height = 1080 * s; t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', q); }, [f, q, scale]);

if (has('--frames')) {
  const pg = await page(), dir = path.join(out, 'stills'); fs.mkdirSync(dir, { recursive: true });
  for (const f of arg('--frames').split(',').map(Number)) { const d = await grab(pg, f, .95); const p = path.join(dir, `f_${String(f).padStart(5, '0')}.jpg`); fs.writeFileSync(p, Buffer.from(d.split(',')[1], 'base64')); console.log(p); }
}
if (has('--sheet')) {
  const pg = await page(), tiles = [];
  for (const b of tl.beats) { const lastEv = Math.max(...b.events.map(e => e.f), b.f0); const f = Math.min(b.f1 - 2, Math.max(b.f0 + Math.round((b.f1 - b.f0) * .66), lastEv + 12));
    tiles.push({ id: b.id, scene: b.scene, f, img: await grab(pg, f, .8) }); }
  const html = `<body style="margin:0;background:#222;font:16px sans-serif;color:#eee;display:grid;grid-template-columns:repeat(4,480px);gap:6px;padding:6px">${tiles.map(t => `<div><img src="${t.img}" width="480" height="270"><div>${t.id} · ${t.scene} · f${t.f}</div></div>`).join('')}</body>`;
  const sp = await browser.newPage({ viewport: { width: 4 * 486 + 12, height: 400 } }); await sp.setContent(html);
  const p = path.join(out, `storyboard_${ch || 'all'}.jpg`); await sp.screenshot({ path: p, fullPage: true, type: 'jpeg', quality: 85 }); console.log(p);
}
if (has('--video')) {
  const dir = path.join(out, 'chapters'); fs.mkdirSync(dir, { recursive: true });
  const n = Math.max(1, workers), per = Math.ceil(tl.frames / n), t0 = Date.now();
  const parts = await Promise.all([...Array(n)].map(async (_, k) => {
    const a = k * per, b = Math.min(tl.frames, a + per), file = path.join(dir, `${tag}_part${k}.mp4`), pg = await page();
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(tl.fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(tl.fps), file]);
    for (let f = a; f < b; f++) { const d = await grab(pg, f, .92); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (k === 0 && f % 300 === 0) console.log(`frame ${f}/${b} ${((f - a + 1) / ((Date.now() - t0) / 1000)).toFixed(1)} fps per worker`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); return file;
  }));
  const list = path.join(dir, `${tag}_parts.txt`); fs.writeFileSync(list, parts.map(p => `file '${p}'`).join('\n'));
  const silent = path.join(dir, `${tag}_video.mp4`), final = path.join(dir, `${tag}.mp4`);
  await run(['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
  const voice = ['wav', 'mp3'].map(e => path.join(ep, 'audio', `${tag}_voice.${e}`)).find(fs.existsSync);
  if (voice) await run(['-y', '-v', 'error', '-i', silent, '-i', voice, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', final]);
  else fs.copyFileSync(silent, final);
  parts.forEach(p => fs.unlinkSync(p)); fs.unlinkSync(list); fs.unlinkSync(silent);
  console.log(`${final}  ${tl.frames} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s${voice ? ' (with voice)' : ' (no voice yet)'}`);
}
function run(a) { return new Promise((res, rej) => spawn('ffmpeg', a, { stdio: 'inherit' }).on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res())); }
await browser.close(); srv.close();
