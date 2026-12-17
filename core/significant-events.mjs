// Beat-level story changes. A camera move, expression or generated punch is never evidence.
import {TRANSFERS} from './world-blocking.mjs';

export const SIGNIFICANT_EVENT_KINDS = ['time','decision','transfer','evacuation','warning','outcome'];
const legacyScenes = new Set(['king_meme_closeup','empire_map','stats_dashboard']);
const label = v => typeof v === 'string' ? v.trim().toLowerCase() : '';
const concrete = v => typeof v === 'boolean' || Number.isFinite(v) || (typeof v === 'string' && v.trim().length > 0);
const legacyEvent = b => b.stats_delta || b.office_metaphor || legacyScenes.has(b.scene) ||
  (b.events||[]).some(e => e.event === 'stamp');

export function narrativeEventKind(beat){
 const input=beat.narrativeEvent ?? beat.params?.narrativeEvent;
 return label(typeof input==='object'&&input!==null ? input.kind??input.type : input);
}

export function explicitEventEvidence(beat){
 const input=beat.narrativeEvent ?? beat.params?.narrativeEvent;
 if(!input||typeof input!=='object'||!SIGNIFICANT_EVENT_KINDS.includes(narrativeEventKind(beat)))return null;
 const hasFrom='before' in input||'from' in input,hasTo='after' in input||'to' in input;
 const before=input.before??input.from,after=input.after??input.to;
 if(hasFrom||hasTo){
   if(!concrete(before)||!concrete(after)||Object.is(before,after)||
      (typeof before==='string'&&typeof after==='string'&&label(before)===label(after)))return null;
   return typeof input.evidence==='string'&&input.evidence.trim()||`${before} → ${after}`;
 }
 if(typeof input.evidence==='string'&&input.evidence.trim())return input.evidence.trim();
 return null;
}

export function timerResetReason(beat){
 const input=beat.narrativeEvent ?? beat.params?.narrativeEvent;
 const reason = [beat.survival?.timeResetReason,beat.continuity?.timeResetReason,beat.params?.timeResetReason,
   ...(narrativeEventKind(beat)==='time'&&input&&typeof input==='object'?[input.reason,input.evidence]:[])]
   .find(v=>typeof v==='string'&&v.trim());
 return reason?.trim()||null;
}

function renderEvidence(beat,kind){
 const p=beat.params||{}, k=p.blocking, before=beat.survivalFrame?.before?.stats?.time, after=beat.survivalFrame?.after?.stats?.time;
 if(kind==='time'&&Number.isFinite(before)&&Number.isFinite(after)&&before!==after&&(after<before||timerResetReason(beat)))return `time ${before} → ${after}`;
 const transfer=Object.hasOwn(TRANSFERS,k)&&p.object==='letter'&&label(p.visitorName);
 const taken=transfer&&(!beat.blockingFrame||['returned','accepted'].includes(beat.blockingFrame.result));
 if(kind==='transfer'&&taken)return k;
 if(kind==='decision'&&k==='choose_crowd')return k;
 if(kind==='evacuation'&&k==='clear_street')return k;
 if(kind==='warning'&&k==='flip_letter'&&p.object==='letter'&&label(p.noteLine))return k;
 if(kind==='outcome'&&k==='accept_letter'&&taken)return k;
 return null;
}

// Bare labels require matching state or blocking; fully authored facts may be represented by evidence
// or a before/after transition (e.g. dialogue that genuinely changes the mission).
export function classifySignificantEvent(beat,{legacy=true}={}){
 const kind=narrativeEventKind(beat);
 if(SIGNIFICANT_EVENT_KINDS.includes(kind)){
   const before=beat.survivalFrame?.before?.stats?.time, after=beat.survivalFrame?.after?.stats?.time;
   if(kind==='time'&&after>before&&!timerResetReason(beat))return null;
   const event=beat.narrativeEvent??beat.params?.narrativeEvent;
   const suppliedPair=event&&typeof event==='object'&&['before','after','from','to'].some(k=>Object.hasOwn(event,k));
   const explicit=explicitEventEvidence(beat);
   if(suppliedPair&&!explicit)return null;
   const evidenced=renderEvidence(beat,kind);
   if(kind==='transfer'&&beat.params?.blocking&&!evidenced)return null;
   if(explicit||evidenced)return {kind,evidence:explicit||evidenced};
 }
 if(legacy&&legacyEvent(beat))return {kind:'legacy',evidence:'historic quality gate'};
 return null;
}

export function longestEventGap(timeline){
 const {beats,fps,frames}=timeline;
 let previous=0,from=-1,to=-1,largest=0,last=-1;
 const record=(frame,i)=>{
   if(frame-previous>largest){largest=frame-previous;from=last;to=i;}
   previous=frame;last=i;
 };
 beats.forEach((beat,i)=>{if(classifySignificantEvent(beat))record(beat.f0,i);});
 record(frames,beats.length);
 return {seconds:largest/fps,frames:largest,from,to,i:Math.max(0,Math.min(from+1,beats.length-1)),
   status:largest<=25*fps?'PASS':largest<=32*fps?'WARN':'FAIL'};
}
