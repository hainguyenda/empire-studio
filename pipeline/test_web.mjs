// node pipeline/test_web.mjs  -> headless smoke test: page loads, voices (mocked /api/tts), preview, short export
import fs from 'fs'; import { serve, launch } from './pw.mjs';
const wav = secs => { const sr = 24000, n = Math.round(sr * secs), b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 9) * 8000 * (0.5 + 0.5 * Math.sin(i / 2400))), 44 + i * 2); return b; };
const { srv, base } = await serve(), b = await launch(), pg = await b.newPage({ viewport: { width: 1500, height: 1000 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
let calls = 0; await pg.route('**/api/tts', async r => { calls++; const { text } = JSON.parse(r.request().postData()); await r.fulfill({ status: 200, contentType: 'audio/wav', body: wav(text.split(' ').length * 0.36) }); });
await pg.goto(base + '/index.html'); await pg.waitForFunction(() => document.querySelectorAll('.card').length > 0, null, { timeout: 30000 });
await pg.waitForTimeout(1500); await pg.screenshot({ path: '/tmp/w1.png' });
console.log('cards', await pg.$$eval('.card', x => x.length), '|', await pg.$eval('#gates-sum', e => e.textContent));
await pg.click('#gen-all'); await pg.waitForFunction(() => /Xong|Lỗi|lỗi/.test(document.getElementById('voice-msg').textContent), null, { timeout: 120000 });
console.log('voice:', await pg.$eval('#voice-msg', e => e.textContent), 'calls', calls, '|', await pg.$eval('#gates-sum', e => e.textContent));
await pg.click('.card[data-i="10"] .go'); await pg.waitForTimeout(500); await pg.screenshot({ path: '/tmp/w2.png' });
// reload: voices restored from IndexedDB?
await pg.reload(); await pg.waitForFunction(() => /nạp lại/.test(document.getElementById('voice-msg').textContent), null, { timeout: 30000 }).catch(() => {});
console.log('after reload:', await pg.$eval('#voice-msg', e => e.textContent));
// paste a chapter
await pg.click('#mode-json'); await pg.fill('#json-in', '```json\n{"chapter":"ch02","title":"Next","beats":[{"scene":"king_meme_closeup","text":"Ninety days later, the spy strikes.","text_vi":"90 ngày sau, gián điệp ra tay.","params":{"bg":"dark","pop_text":"SPY!"},"characters":[{"who":"king","face":"terrified"}],"anchors":[{"at":["spy",1],"event":"stamp"}]}]}\n```');
await pg.click('#json-apply'); console.log('paste:', await pg.$eval('#json-log', e => e.textContent));
// short export: keep 3 beats
await pg.evaluate(() => { const ep = JSON.parse(localStorage.getItem('empire_ep')); ep.beats = ep.beats.slice(0, 3); localStorage.setItem('empire_ep', JSON.stringify(ep)); });
await pg.reload(); await pg.waitForFunction(() => document.querySelectorAll('.card').length === 3); await pg.waitForTimeout(1500);
await pg.click('#exp-go'); await pg.waitForFunction(() => !document.getElementById('exp-link').hidden || /Lỗi/.test(document.getElementById('exp-msg').textContent), null, { timeout: 200000 });
console.log('export:', await pg.$eval('#exp-msg', e => e.textContent), '|', await pg.$eval('#exp-link', e => e.textContent));
const href = await pg.$eval('#exp-link', e => e.href);
if (href.startsWith('blob:')) { const d = await pg.evaluate(async u => { const a = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); }, href); fs.writeFileSync('/tmp/w_export.' + (await pg.$eval('#exp-link', e => e.download.split('.').pop())), Buffer.from(d, 'base64')); }
console.log('errors:', errs.length ? errs.slice(0, 6) : 'none'); await b.close(); srv.close();
