// Who says a line (beat.speaker). Lines without a speaker are the narrator, read with the voice picked in panel 3.
// Every other speaker has its own voice; an episode can override it in meta.voices = { soldier: { edge, kokoro } }.
export const SPEAKERS = {
  olaf: {name:'Olaf',vi:'Olaf',edge:'en-GB-RyanNeural',kokoro:'bm_george'},
  bjorn: {name:'Bjorn',vi:'Bjorn',edge:'en-US-EricNeural',kokoro:'am_eric'},
  subutai: {name:'Subutai',vi:'Subutai',edge:'en-US-SteffanNeural',kokoro:'am_onyx'},
  enrico: {name:'Enrico',vi:'Enrico',edge:'en-AU-WilliamNeural',kokoro:'bm_fable'},
  narrator:   { name: 'Narrator',   vi: 'Người kể',   edge: null,                     kokoro: null },
  you:        { name: 'You',        vi: 'Bạn (vua)',  edge: 'en-US-AndrewMultilingualNeural', kokoro: 'am_michael' },
  soldier:    { name: 'Soldier',    vi: 'Lính',       edge: 'en-GB-RyanNeural',        kokoro: 'bm_george' },
  general:    { name: 'General',    vi: 'Tướng',      edge: 'en-US-GuyNeural',         kokoro: 'am_fenrir' },
  chancellor: { name: 'Chancellor', vi: 'Tể tướng',   edge: 'en-US-RogerNeural',       kokoro: 'bm_lewis' },
  envoy:      { name: 'Envoy',      vi: 'Sứ giả',     edge: 'en-AU-WilliamNeural',     kokoro: 'bm_fable' },
  rebel:      { name: 'Rebel',      vi: 'Phản loạn',  edge: 'en-US-EricNeural',        kokoro: 'am_puck' },
  citizen:    { name: 'Citizen',    vi: 'Dân',        edge: 'en-US-BrianMultilingualNeural', kokoro: 'am_puck' },
  queen:      { name: 'Queen',      vi: 'Hoàng hậu',  edge: 'en-GB-SoniaNeural',       kokoro: 'bf_emma' },
  woman:      { name: 'Woman',      vi: 'Phụ nữ',     edge: 'en-US-JennyNeural',       kokoro: 'af_bella' },
};
export const SPEAKER_IDS = Object.keys(SPEAKERS);
export const isDialogue = b => !!(b && b.speaker && b.speaker !== 'narrator' && SPEAKERS[b.speaker]);
// voice id of a line's speaker for an engine ('edge' | 'kokoro'); null = narrator (panel 3 voice)
export function speakerVoice(ep, b, engine) {
  if (!isDialogue(b)) return null;
  const o = (ep && ep.meta && ep.meta.voices && ep.meta.voices[b.speaker]) || {};
  return o[engine] || SPEAKERS[b.speaker][engine];
}
export const speakerName = (ep, id) => (ep && ep.meta && ep.meta.speaker_names && ep.meta.speaker_names[id]) || (SPEAKERS[id] || {}).name || id;
