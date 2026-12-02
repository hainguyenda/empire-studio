// Free English voices through the Microsoft Edge read-aloud service (msedge-tts). No API key.
// POST { text, voice, rate } -> audio/mpeg
// POST { text, voice, rate, tone, expressive: true } -> JSON { parts: [base64 mp3], gaps: [s] }: the line read phrase by phrase,
//   each phrase with its own rate / pitch / volume (core/prosody.mjs); the app joins them. Falls back to one plain read if that fails.
import { plan, prosodyOf, xml } from '../core/prosody.mjs';
const VOICES = new Set([
  'en-US-ChristopherNeural', 'en-US-AndrewMultilingualNeural', 'en-US-BrianMultilingualNeural', 'en-US-GuyNeural', 'en-US-EricNeural', 'en-US-RogerNeural', 'en-US-SteffanNeural',
  'en-GB-RyanNeural', 'en-GB-ThomasNeural', 'en-AU-WilliamNeural', 'en-US-AriaNeural', 'en-US-JennyNeural', 'en-US-EmmaMultilingualNeural', 'en-GB-SoniaNeural',
]);
const PARTNERS = ['https://giong-doc.vercel.app', 'https://giong-doc-kai-nguyen1.vercel.app'];
const hits = new Map();   // light rate limit: 300 requests / 10 min per IP

export default async function handler(req, res) {
  const origin = req.headers.origin || req.headers.referer || '', host = req.headers.host || '';
  // the app itself, plus the sister app "Giọng Đọc" (giong-doc.vercel.app) that offers the same Edge voices
  const partner = PARTNERS.find(o => origin.startsWith(o));
  if (partner) { res.setHeader('Access-Control-Allow-Origin', partner); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); }
  if (req.method === 'OPTIONS') return res.status(partner ? 204 : 403).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (origin && host && !origin.includes(host) && !partner) return res.status(403).json({ error: 'Chỉ dùng từ trang app' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x', now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (h.length > 300) return res.status(429).json({ error: 'Gọi quá nhiều, chờ vài phút rồi thử lại' }); h.push(now); hits.set(ip, h);
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const text = String(body.text || '').trim(), voice = VOICES.has(body.voice) ? body.voice : 'en-US-ChristopherNeural';
  const rate = Math.min(1.5, Math.max(0.5, Number(body.rate) || 1)), pct = Math.round((rate - 1) * 100);
  if (!text) return res.status(400).json({ error: 'Thiếu text' });
  if (text.length > 3000) return res.status(400).json({ error: 'Text quá dài (tối đa 3000 ký tự)' });
  let tts = null;
  try {
    const mod = await import('msedge-tts');
    const open = async () => { try { tts && tts.close && tts.close(); } catch (e) {} tts = new mod.MsEdgeTTS(); await tts.setMetadata(voice, mod.OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3); };
    const read = async (t, prosody, ms = 45000) => {
      const r = tts.toStream(xml(t), prosody), stream = r && r.audioStream ? r.audioStream : r, chunks = [];
      await new Promise((ok, fail) => {
        const timer = setTimeout(() => fail(new Error('Hết thời gian chờ dịch vụ giọng Edge')), ms);
        stream.on('data', c => c && chunks.push(Buffer.from(c)));
        stream.on('end', () => { clearTimeout(timer); ok(); }); stream.on('close', () => { clearTimeout(timer); ok(); });
        stream.on('error', e => { clearTimeout(timer); fail(e instanceof Error ? e : new Error(String(e))); });
      });
      const audio = Buffer.concat(chunks); if (audio.length < 600) throw new Error('Dịch vụ giọng Edge trả về âm thanh rỗng'); return audio;
    };
    await open();
    if (body.expressive) {
      try {
        const ph = plan(text, String(body.tone || 'auto')), parts = [];
        for (const p of ph) parts.push((await read(p.text, prosodyOf(p, rate), 20000)).toString('base64'));
        try { tts.close && tts.close(); } catch (e) {}
        res.setHeader('Cache-Control', 'no-store'); return res.status(200).json({ parts, gaps: ph.map(p => p.gap), phrases: ph.map(p => p.text) });
      } catch (e) { await open(); }   // expressive read refused -> plain read below
    }
    const audio = await read(text, { rate: `${pct >= 0 ? '+' : ''}${pct}%` });
    try { tts.close && tts.close(); } catch (e) {}
    res.setHeader('Content-Type', 'audio/mpeg'); res.setHeader('Cache-Control', 'no-store'); return res.status(200).send(audio);
  } catch (e) { try { tts && tts.close && tts.close(); } catch (er) {} return res.status(502).json({ error: 'Không tạo được giọng Edge: ' + (e && e.message || e) }); }
}
