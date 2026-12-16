// MP4 export in the browser, frame by frame (WebCodecs + mp4-muxer): not real time, no dropped frames, works with the tab in the background.
// Falls back to real-time MediaRecorder when WebCodecs is missing.
const MUXER = '../vendor_lib/mp4-muxer.mjs', SR = 48000;
let yc = null; const yq = [];
const yieldTask = () => new Promise(r => { if (!yc) { yc = new MessageChannel(); yc.port1.onmessage = () => yq.shift()?.(); } yq.push(r); yc.port2.postMessage(0); });

async function videoConfig(w, h, fps, bitrate) {
  for (const codec of ['avc1.640033', 'avc1.640028', 'avc1.4d0033', 'avc1.42e033']) {
    const cfg = { codec, width: w, height: h, framerate: fps, bitrate, latencyMode: 'quality', avc: { format: 'avc' } };
    if ((await VideoEncoder.isConfigSupported(cfg)).supported) return cfg;
  }
  return null;
}

// render(f) draws frame f on canvas. track: AudioBuffer or null. Returns { done: Promise<Blob|null>, stop(), mime }
export function exportVideo({ canvas, render, frames, fps = 30, track = null, bitrate = 10e6, onProgress = () => {} }) {
  let cancelled = false; const stop = () => { cancelled = true; };
  const job = async () => {
    const vcfg = typeof VideoEncoder !== 'undefined' ? await videoConfig(canvas.width, canvas.height, fps, bitrate) : null;
    if (!vcfg || typeof AudioEncoder === 'undefined') return realtime({ canvas, render, frames, fps, track, bitrate, onProgress, isCancelled: () => cancelled });
    const { Muxer, ArrayBufferTarget } = await import(MUXER);
    let acodec = 'aac', acfg = { codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 192000 };
    if (!(await AudioEncoder.isConfigSupported(acfg)).supported) { acodec = 'opus'; acfg = { codec: 'opus', sampleRate: SR, numberOfChannels: 2, bitrate: 192000 }; }
    const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: canvas.width, height: canvas.height, frameRate: fps },
      audio: track ? { codec: acodec, numberOfChannels: 2, sampleRate: SR } : undefined, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    let err = null;
    const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { err = e; } }); venc.configure(vcfg);
    let aenc = null;
    if (track) {
      aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { err = e; } }); aenc.configure(acfg);
      // resample the track to 48 kHz stereo, as long as the video
      const len = Math.ceil(frames / fps * SR);
      let mix = track;
      if (track.sampleRate !== SR) {
        const oc = new OfflineAudioContext(2,len,SR), n = oc.createBufferSource();
        n.buffer = track; n.connect(oc.destination); n.start(0); mix = await oc.startRendering();
      }
      const L = mix.getChannelData(0), R = mix.numberOfChannels>1 ? mix.getChannelData(1) : L;
      for (let s = 0; s < len && !cancelled; s += 1024) {
        const k = Math.min(1024, len - s), data = new Float32Array(k * 2); data.set(L.subarray(s, s + k), 0); data.set(R.subarray(s, s + k), k);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(s / SR * 1e6), data });
        aenc.encode(ad); ad.close(); while (aenc.encodeQueueSize > 48 && !cancelled && !err) await yieldTask(); if (err) throw err;
      }
    }
    const stamp = i => Math.round(i * 1e6 / fps);
    for (let i = 0; i < frames && !cancelled; i++) {
      if (err) throw err;
      render(i);
      const vf = new VideoFrame(canvas, { timestamp: stamp(i), duration: stamp(i+1)-stamp(i) }); venc.encode(vf, { keyFrame: i % (fps * 2) === 0 }); vf.close();
      while (!cancelled && !err && venc.encodeQueueSize > 5) await yieldTask();
      if (i % 5 === 0) { onProgress(i / frames); await yieldTask(); }
    }
    if (cancelled) { venc.close(); aenc && aenc.close(); return null; }
    await venc.flush(); aenc && await aenc.flush(); if (err) throw err;
    venc.close(); aenc?.close(); muxer.finalize(); onProgress(1);
    return new Blob([muxer.target.buffer], { type: 'video/mp4' });
  };
  // a held Web Lock keeps Chrome from freezing the tab while exporting
  const done = navigator.locks ? navigator.locks.request('empire-export', job) : job();
  return { done, stop };
}

async function realtime({ canvas, render, frames, fps, track, bitrate, onProgress, isCancelled }) {
  // old browsers only: this path records the screen live, so the tab must stay visible
  alert('Trình duyệt này không hỗ trợ xuất nhanh. Video sẽ được quay theo thời gian thực: hãy GIỮ tab này trên màn hình đến khi xong (nên cập nhật Chrome/Edge).');
  const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const mime = types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)); if (!mime) throw new Error('Trình duyệt không hỗ trợ xuất video. Hãy dùng Chrome hoặc Edge.');
  const stream = canvas.captureStream(fps), ac = new AudioContext(); let s = null;
  if (track) { s = ac.createBufferSource(); s.buffer = track; const d = ac.createMediaStreamDestination(); s.connect(d); d.stream.getAudioTracks().forEach(t => stream.addTrack(t)); }
  const chunks = [], rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bitrate }); rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const stopped = new Promise(r => rec.onstop = r); render(0); rec.start(1000); await new Promise(r => setTimeout(r, 300));
  const T0 = ac.currentTime + 0.05; s && s.start(T0);
  await new Promise(res => { const loop = () => { const f = Math.floor((ac.currentTime - T0) * fps); if (isCancelled() || f >= frames) return res(); if (f >= 0) { render(f); onProgress(f / frames); } requestAnimationFrame(loop); }; loop(); });
  await new Promise(r => setTimeout(r, 400)); rec.stop(); await stopped; s && s.stop(); ac.close();
  return isCancelled() ? null : new Blob(chunks, { type: mime.split(';')[0] });
}
