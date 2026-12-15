// Preview clips stay independent of project audio and its IndexedDB cache.
import { VOICES } from './tts.mjs';
import { kokoroVoice, TONE_SPEED } from './voice.mjs';

export function audition(root, apply) {
  const get = id => root.querySelector('#'+id);
  const output = get('clips'), status = get('audition-status'), sample = get('sample-text');
  const button = (label, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ghost'; b.textContent = label; b.onclick = fn;
    return b;
  };
  const list = new Map(VOICES);
  const order = ['am_michael','am_puck','bm_fable','am_fenrir','am_onyx','bm_george','af_heart'];
  for (const [v] of VOICES) if (!order.includes(v)) order.push(v);
  let token = 0, active = false;
  const urls = [];
  function clear() {
    for (const a of output.querySelectorAll('audio')) a.pause();
    for (const url of urls.splice(0)) URL.revokeObjectURL(url);
    output.replaceChildren();
  }
  function lock(flag) {
    active = flag;
    root.querySelectorAll('button:not(#audition-stop), textarea, select').forEach(b => b.disabled = flag);
    get('audition-stop').hidden = !flag;
  }
  get('audition-stop').onclick = () => { token++; status.textContent = 'Dừng sau lần tổng hợp hiện tại…'; };
  async function run(voices) {
    const text = sample.value.trim(), tone = get('sample-tone').value;
    if (!text) { status.textContent = 'Nhập một câu tiếng Anh để nghe thử.'; return; }
    if (active) return;
    clear(); lock(true);
    const id = ++token;
    try {
      for (const v of voices) {
        const name = list.get(v);
        status.textContent = 'Đang tạo mẫu ' + name;
        const bytes = await kokoroVoice(text, v, 1.05 * (TONE_SPEED[tone] || 1),
          msg => { if (token === id) status.textContent = msg; },
          { tone, expressive:true, paced:true });
        if (token !== id) return;
        const row = document.createElement('div'), audio = document.createElement('audio');
        audio.controls = true; audio.style.cssText = 'width:100%;height:34px;margin:6px 0';
        audio.src = URL.createObjectURL(new Blob([bytes], {type:'audio/wav'})); urls.push(audio.src);
        audio.onplay = () => output.querySelectorAll('audio').forEach(a => { if (a!==audio) a.pause(); });
        row.append(name, audio, button('Dùng làm người kể', () => apply(v)));
        output.append(row);
      }
      status.textContent = 'Đã tạo ' + voices.length + ' mẫu. Bấm ▶ để nghe từng giọng.';
    } catch(e) {
      status.textContent = 'Không tạo được mẫu. Kiểm tra kết nối tải Kokoro. ' + e.message;
    } finally {
      if (token !== id) status.textContent = 'Đã dừng.';
      lock(false);
    }
  }
  for (const v of order) get('audition-buttons').append(button(list.get(v).split(' ')[0], () => run([v])));
  get('audition-all').onclick = () => run(order);
  get('audition-three').onclick = () => run(order.slice(0,3));
  get('apply-oot').onclick = () => apply('am_michael');
}
