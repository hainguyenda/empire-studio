// Free English voices through the Microsoft Edge read-aloud service (msedge-tts). No API key.
// POST { text, voice, rate } -> audio/mpeg
const VOICES = new Set([
  'en-US-ChristopherNeural', 'en-US-AndrewMultilingualNeural', 'en-US-BrianMultilingualNeural', 'en-US-GuyNeural', 'en-US-EricNeural', 'en-US-RogerNeural', 'en-US-SteffanNeural',
  'en-GB-RyanNeural', 'en-GB-ThomasNeural', 'en-AU-WilliamNeural', 'en-US-AriaNeural', 'en-US-JennyNeural', 'en-US-EmmaMultilingualNeural', 'en-GB-SoniaNeural',
]);
const hits = new Map();   // light rate limit: 300 requests / 10 min per IP

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const origin = req.headers.origin || req.headers.referer || '', host = req.headers.host || '';
  if (origin && host && !origin.includes(host)) return res.status(403).json({ error: 'Chỉ dùng từ trang app' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x', now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (h.length > 300) return res.status(429).json({ error: 'Gọi quá nhiều, chờ vài phút rồi thử lại' }); h.push(now); hits.set(ip, h);
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const text = String(body.text || '').trim(), voice = VOICES.has(body.voice) ? body.voice : 'en-US-ChristopherNeural';
  const rate = Math.min(1.5, Math.max(0.5, Number(body.rate) || 1)), pct = Math.round((rate - 1) * 100);
  if (!text) return res.status(400).json({ error: 'Thiếu text' });
  if (text.length > 3000) return res.status(400).json({ error: 'Text quá dài (tối đa 3000 ký tự)' });
  try {
    const mod = await import('msedge-tts'), tts = new mod.MsEdgeTTS();
    await tts.setMetadata(voice, mod.OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const r = tts.toStream(text, { rate: `${pct >= 0 ? '+' : ''}${pct}%` }), stream = r && r.audioStream ? r.audioStream : r, chunks = [];
    await new Promise((ok, fail) => {
      const timer = setTimeout(() => fail(new Error('Hết thời gian chờ dịch vụ giọng Edge')), 45000);
      stream.on('data', c => c && chunks.push(Buffer.from(c)));
      stream.on('end', () => { clearTimeout(timer); ok(); }); stream.on('close', () => { clearTimeout(timer); ok(); });
      stream.on('error', e => { clearTimeout(timer); fail(e instanceof Error ? e : new Error(String(e))); });
    });
    try { tts.close && tts.close(); } catch (e) {}
    const audio = Buffer.concat(chunks);
    if (audio.length < 1000) throw new Error('Dịch vụ giọng Edge trả về âm thanh rỗng');
    res.setHeader('Content-Type', 'audio/mpeg'); res.setHeader('Cache-Control', 'no-store'); return res.status(200).send(audio);
  } catch (e) { return res.status(502).json({ error: 'Không tạo được giọng Edge: ' + (e && e.message || e) }); }
}
