// node pipeline/test_web.mjs [voice.wav]  -> smoke test of the web app in headless Chrome: tabs, voice align, preview, a short export
import fs from 'fs'; import { serve, launch } from './pw.mjs';
const { srv, base } = await serve(), b = await launch(), pg = await b.newPage({ viewport: { width: 1400, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
await pg.goto(base + '/index.html'); await pg.waitForFunction(() => document.querySelectorAll('.beat').length > 0, null, { timeout: 30000 });
console.log('beats:', await pg.$$eval('.beat', x => x.length), '| gates:', await pg.$eval('#gates', e => e.innerText.split('\n').slice(-2).join(' ')));
await pg.screenshot({ path: '/tmp/web_script.png' });
if (process.argv[2]) { await pg.click('[data-tab=voice]'); await pg.setInputFiles('#voice-file', process.argv[2]);
  await pg.waitForFunction(() => /Đã khớp|Lỗi/.test(document.getElementById('voice-status').textContent), null, { timeout: 60000 });
  console.log('voice:', await pg.$eval('#voice-status', e => e.textContent)); }
await pg.click('[data-tab=preview]'); await pg.waitForFunction(() => document.querySelectorAll('#board figure').length > 0, null, { timeout: 120000 });
await pg.$eval('#seek', e => { e.value = 900; e.dispatchEvent(new Event('input')); }); await pg.waitForTimeout(300);
await pg.screenshot({ path: '/tmp/web_preview.png' });
// short export: keep only 3 beats
await pg.evaluate(() => { const ep = JSON.parse(localStorage.getItem('empire_ep')); ep.beats = ep.beats.slice(0, 3); localStorage.setItem('empire_ep', JSON.stringify(ep)); });
await pg.reload(); await pg.waitForFunction(() => document.querySelectorAll('.beat').length === 3);
await pg.click('[data-tab=export]'); await pg.click('#exp-go');
await pg.waitForFunction(() => document.getElementById('exp-link').style.display !== 'none' || /không hỗ trợ/.test(document.getElementById('exp-status').textContent), null, { timeout: 120000 });
console.log('export:', await pg.$eval('#exp-status', e => e.textContent), '|', await pg.$eval('#exp-link', e => e.textContent));
const href = await pg.$eval('#exp-link', e => e.href);
if (href && href.startsWith('blob:')) { const data = await pg.evaluate(async u => { const r = await fetch(u); const a = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); }, href);
  fs.writeFileSync('/tmp/web_export.' + (await pg.$eval('#exp-link', e => e.download.split('.').pop())), Buffer.from(data, 'base64')); }
console.log('errors:', errs.length ? errs.slice(0, 5) : 'none');
await b.close(); srv.close();
