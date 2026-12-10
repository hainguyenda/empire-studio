// node pipeline/text_check.mjs [episode.json] [report.md] [--stress]
// Renders every line of the episode with the app's own player (middle and last frame) and measures every text a scene draws:
//  - off screen, - spilling out of the shape it sits on (sign, bubble, banner, card...), - squashed by a maxWidth,
//  - a big text (stamp, banner, >= 36px) drawn over the head of a main character.
// --stress doubles every text param first (long-text test). Writes the list to the report (empty list = all good).
import fs from 'fs'; import path from 'path'; import { serve, launch, ROOT } from './pw.mjs';
const args = process.argv.slice(2), stress = args.includes('--stress'), pos = args.filter(a => !a.startsWith('--'));
const file = pos[0] || path.join(ROOT, 'episodes/napoleon_1812.json'), out = pos[1] || path.join(ROOT, 'docs/napoleon_text_check.md');
let raw = fs.readFileSync(file, 'utf8');
if (stress) { const d = JSON.parse(raw), KEY = /(_text|title|label|bubble|caption|name|plaque|clause|metric|kpi|banner|subtitle|fine_print|sign|stamp|headline)$/;
  const SKIP = new Set(['who', 'phase', 'enemy_look', 'ally_look', 'weather', 'left', 'right', 'left_who', 'right_who', 'top_who', 'bottom_who', 'bubble_from', 'gift_to', 'mounted', 'enter', 'door', 'light', 'view', 'focus', 'era', 'you_at', 'tail', 'top_tier', 'bottom_tier']);
  const grow = v => (typeof v === 'string' && v.length < 60 && !/^\d+$/.test(v) ? v + ' ' + v : v);
  for (const b of d.beats || []) { const p = b.params || {}; for (const [k, v] of Object.entries(p)) { if (SKIP.has(k)) continue;
    if (typeof v === 'string' && KEY.test(k)) p[k] = grow(v); else if (Array.isArray(v) && ['items', 'chain', 'column'].includes(k)) p[k] = v.map(grow);
    else if (k === 'options' && Array.isArray(v)) v.forEach(o => { if (o && typeof o === 'object') for (const kk of ['label', 'hint']) if (kk in o) o[kk] = grow(o[kk]); }); } }
  raw = JSON.stringify(d); }
const { srv, base } = await serve(), b = await launch(), p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(base + '/index.html'); await p.waitForTimeout(800);
const res = await p.evaluate(async ([raw, only]) => {
    const G = await import('/core/gemini.mjs'), { bake } = await import('/core/bake.mjs'), { createPlayer } = await import('/engine/player.mjs');
    const assets = await (await fetch('/core/assets.json')).json(); const ep = G.normalizeEpisode(JSON.parse(raw), assets); const tl = bake(ep, {});
    const c = document.createElement('canvas'), P = createPlayer(c); await P.load(tl); const main = c.getContext('2d');
    const CP = CanvasRenderingContext2D.prototype; const __fitsNative = !!CP.fillText.__fits; let ops = [], pts = [], rec = false; const W = 1920, H = 1080;
    const T = (ctx, x, y) => { const m = ctx.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
    const add = (ctx, x, y) => pts.push(T(ctx, x, y));
    const bb = P2 => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P2) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
    const wrap = (n, f) => { const o = CP[n]; CP[n] = function (...a) { if (this === main && rec && (globalThis.__EMPIRE_IN_SCENE || n === 'save' || n === 'restore')) f(this, a); return o.apply(this, a); }; };
    let clip = null; const clipStack = []; const isect = (a, b) => { if (!b) return a; const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y), x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h); return { x, y, w: Math.max(0, x1 - x), h: Math.max(0, y1 - y) }; };
    wrap('save', () => clipStack.push(clip)); wrap('restore', () => { clip = clipStack.length ? clipStack.pop() : null; }); wrap('clip', () => { if (pts.length > 2) clip = isect(bb(pts), clip); });
    wrap('beginPath', () => { pts = []; });
    wrap('moveTo', (c, [x, y]) => add(c, x, y)); wrap('lineTo', (c, [x, y]) => add(c, x, y));
    wrap('quadraticCurveTo', (c, a) => { add(c, a[0], a[1]); add(c, a[2], a[3]); }); wrap('bezierCurveTo', (c, a) => { for (let i = 0; i < 6; i += 2) add(c, a[i], a[i + 1]); });
    wrap('arcTo', (c, a) => { add(c, a[0], a[1]); add(c, a[2], a[3]); });
    wrap('arc', (c, [x, y, r]) => { add(c, x - r, y - r); add(c, x + r, y + r); add(c, x - r, y + r); add(c, x + r, y - r); });
    wrap('ellipse', (c, [x, y, rx, ry]) => { const r = Math.max(rx, ry); add(c, x - r, y - r); add(c, x + r, y + r); add(c, x + r, y - r); add(c, x - r, y + r); });
    wrap('rect', (c, [x, y, w, h]) => { add(c, x, y); add(c, x + w, y + h); add(c, x + w, y); add(c, x, y + h); });
    wrap('roundRect', (c, [x, y, w, h]) => { add(c, x, y); add(c, x + w, y + h); add(c, x + w, y); add(c, x, y + h); });
    const solid = c => { const fs = c.fillStyle; if (typeof fs !== 'string') return false; const m = fs.match(/rgba?\(([^)]*)\)/); if (m) { const v = m[1].split(',').map(Number); if (v.length > 3 && v[3] < 0.5) return false; } return c.globalAlpha > 0.3; };   // a see-through or gradient fill is decoration, not a box
    wrap('fill', c => { if (pts.length > 2 && solid(c)) ops.push({ k: 'shape', b: isect(bb(pts), clip) }); });
    wrap('fillRect', (c, [x, y, w, h]) => { if (solid(c)) ops.push({ k: 'shape', b: isect(bb([T(c, x, y), T(c, x + w, y + h), T(c, x + w, y), T(c, x, y + h)]), clip) }); });
    const txt = (c, [s, x, y, mw]) => { s = String(s); if (!s.trim() || c.globalAlpha < 0.3) return; const m = c.measureText(s); let w = m.width, sq = 1; if (mw !== undefined && mw < w) { sq = __fitsNative && w > mw * 1.08 ? 1 : w / mw; w = mw; }
      const al = c.textAlign, x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x;
      const asc = m.actualBoundingBoxAscent, des = m.actualBoundingBoxDescent;
      const box = bb([T(c, x0, y - asc), T(c, x0 + w, y - asc), T(c, x0, y + des), T(c, x0 + w, y + des)]);
      if (box.w < 3 || box.h < 3) return; const last = ops[ops.length - 1]; if (last && last.k === 'text' && last.s === s && Math.abs(last.b.x - box.x) < 2 && Math.abs(last.b.y - box.y) < 2) return;
      ops.push({ k: 'text', s, b: box, font: c.font, sq, px: parseFloat((c.font.match(/(\d+(?:\.\d+)?)px/) || [0, 0])[1]) * Math.hypot(c.getTransform().a, c.getTransform().b) }); };
    wrap('fillText', txt); wrap('strokeText', txt);
    const sf = globalThis.EMPIRE_STAMP_FIX; globalThis.EMPIRE_STAMP_FIX = (ctx, text, ...r) => { if (rec) ops.push({ k: 'stamp', s: String(globalThis.EMPIRE_TEXT_SWAP ? globalThis.EMPIRE_TEXT_SWAP(text) : text) }); return sf(ctx, text, ...r); };
    const hl = globalThis.EMPIRE_HEAD_LOG; globalThis.EMPIRE_HEAD_LOG = (ctx, x, y, R) => { const L = globalThis.EMPIRE_HEADS, n = L ? L.length : 0; hl(ctx, x, y, R); if (rec && L && L.length > n) ops.push({ k: 'head', b: L[L.length - 1] }); };
    const ov = (a, b) => { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return w > 0 && h > 0 ? w * h : 0; };
    const sel = only ? new Set(only.split(',').map(Number)) : null; const out = [];
    tl.beats.forEach((bt, bi) => { if (sel && !sel.has(bi + 1)) return;
      for (const u of [0.5, 0.95]) { ops = []; rec = true; P.render(Math.round(bt.f0 + (bt.f1 - bt.f0) * u)); rec = false;
        ops.forEach((o, i) => { if (o.k !== 'text') return; const t = o.b, issues = [];
          if (t.x < -2 || t.x + t.w > W + 2 || t.y < -2) issues.push('ra ngoài khung hình');
          // container: latest filled shape before it that holds the text's centre
          const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
          if (o.s.trim().length > 2) for (let j = i - 1, n = 0; j >= 0 && n < 500; j--, n++) { const s = ops[j]; if (s.k !== 'shape') continue; const B = s.b;   // its box = latest shape under its centre
            if (cx < B.x || cx > B.x + B.w || cy < B.y || cy > B.y + B.h) continue; if (B.w * B.h > W * H * 0.6 || B.w >= W * 0.95) continue;
            if (B.h < t.h * 0.7 || B.w < t.w * 0.25) continue;
            const over = Math.max(B.x - t.x, t.x + t.w - (B.x + B.w), (B.y - t.y) * 0.66, (t.y + t.h - (B.y + B.h)) * 0.66);
            if (over > 4) issues.push(`tràn khung chứa (${Math.round(over)}px)`); break; }
          if (o.sq > 1.2) issues.push(`chữ bị ép dẹt (${Math.round(o.sq * 100)}%)`);
          const isStamp = ops.slice(Math.max(0, i - 40), i).some(x => x.k === 'stamp' && x.s === o.s), isTop = t.y < 170 && o.px >= 30;
          if (isStamp || isTop) for (let j = 0; j < i; j++) { const h = ops[j]; if (h.k !== 'head') continue; const a = ov(t, h.b); if (a > h.b.w * h.b.h * 0.12) { issues.push('che đầu nhân vật'); break; } }
          if (issues.length) out.push({ beat: bi + 1, scene: bt.scene, u, text: o.s, box: [t.x, t.y, t.w, t.h].map(Math.round), issues: [...new Set(issues)] }); }); } });
    return out; }, [raw, '']);
await b.close(); srv.close();
const by = new Map(); for (const r of res) { if (!by.has(r.beat)) by.set(r.beat, []); by.get(r.beat).push(r); }
const ep = JSON.parse(raw), lines = [`# Kiểm tra chữ: ${path.basename(file)}${stress ? ' (thử chữ dài gấp đôi)' : ''}`, '',
  `Chạy: \`node pipeline/text_check.mjs ${path.relative(ROOT, file)}${stress ? ' --stress' : ''}\` — ${ep.beats.length} câu, mỗi câu đo ở khung giữa và khung cuối.`,
  'Đo mọi chuỗi chữ cảnh vẽ: ra ngoài khung hình, tràn khỏi khung chứa (biển, bong bóng, băng rôn, thẻ...), bị ép dẹt, chữ to (dấu, băng chữ) che đầu nhân vật chính.', ''];
if (!by.size) lines.push('**Không còn câu nào tràn hay che.**');
else { lines.push(`**${by.size} câu còn lỗi:**`, '', '| Câu | Cảnh | Chữ | Lỗi |', '|---|---|---|---|');
  for (const [k, v] of by) for (const r of v.filter((r, i, a) => a.findIndex(x => x.text === r.text && x.issues.join() === r.issues.join()) === i)) lines.push(`| ${k} | ${r.scene} | ${r.text.replace(/\|/g, '/').slice(0, 60)} | ${r.issues.join(', ')} |`); }
if (errs.length) lines.push('', 'Lỗi trang: ' + errs.join('; '));
fs.writeFileSync(out, lines.join('\n') + '\n'); console.log(by.size ? `${by.size} beats with problems` : 'clean', '->', path.relative(ROOT, out), errs.length ? errs : '');
