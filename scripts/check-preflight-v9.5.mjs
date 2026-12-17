import assert from 'node:assert/strict';
import {bake} from '../core/bake.mjs';
import {reviewCut,shotSignature} from '../core/director.mjs';
import {classifySignificantEvent,longestEventGap} from '../core/significant-events.mjs';
import {validate} from '../core/validate.mjs';

const beat=(i,params={},extra={})=>({id:'b'+i,scene:'world_coast_shop',chapter:'ch1',text:'You stay in the shop.',params,...extra});
const ep=beats=>({meta:{fps:30,preflight:'v9.5',story:{protagonist:'the courier'},survival:{stats:{time:{start:0,max:30}}}},beats});
const review=(beats,options)=>{const e=ep(beats);return reviewCut(e,bake(e),options);};
const has=(issues,i,code)=>issues.some(x=>x.i===i&&x.code===code);
const fixture=Array.from({length:24},(_,i)=>beat(i,{location:['diner','repair','street','alarm'][i%4]}));
fixture[2]=beat(2,{blocking:'show_badge',actorName:'You'});
fixture[9]=beat(9,{blocking:'return_letter',actorName:'You',object:'letter',owner:'hero',contactCue:['back',1]},
  {text:'The mechanic pushes the envelope back.',narrativeEvent:'transfer'});
fixture[15]=beat(15,{blocking:'slip_hold',owner:'hero'},{continuity:{visibleProps:['envelope']}});
fixture[19]=beat(19,{blocking:'accept_letter',object:'letter',actorName:'You',visitorName:'Mechanic',owner:'visitor'});
fixture[21]=beat(21,{blocking:'flip_clock',object:'clock'},{narrativeEvent:{kind:'time',before:0,after:30},survival:{delta:{time:30}}});
let issues=review(fixture);
for(const [i,c] of [[2,'blocking-prop'],[9,'actor'],[9,'event-evidence'],[15,'prop'],[19,'owner'],[21,'time-reset']])
 assert.ok(has(issues,i,c),JSON.stringify(issues));
fixture[2].params.object='badge';
fixture[9].params.visitorName='The mechanic';
fixture[15].params.object='letter';
fixture[19].params.owner='hero';
fixture[21].narrativeEvent.reason='The completed shift starts a new timed assignment when the clock is switched.';
issues=review(fixture);
for(const [i,c] of [[2,'blocking-prop'],[9,'actor'],[9,'event-evidence'],[15,'prop'],[19,'owner'],[21,'time-reset']])
 assert.ok(!has(issues,i,c),JSON.stringify(issues));

const reviewState=beats=>reviewCut(ep(beats),{...bake(ep(beats)),beats});
const transfer=beat(0,{blocking:'accept_letter',object:'letter',visitorName:'The mechanic',owner:'hero'},
 {blockingFrame:{before:{owners:{letter:'hero'}},after:{owners:{}},at:.5}});
assert.ok(has(reviewState([transfer]),0,'owner'));
transfer.blockingFrame.after.owners.letter='visitor';
assert.ok(!has(reviewState([transfer]),0,'owner'));
const next=beat(1,{blocking:'run_crowd',object:'letter',owner:'hero'},{blockingFrame:{before:{owners:{letter:'visitor'}},after:{owners:{letter:'visitor'}}}});
assert.ok(has(reviewState([transfer,next]),1,'owner'));
next.params.owner='visitor';
assert.ok(!has(reviewState([transfer,next]),1,'owner'));

const similar=Array.from({length:4},(_,i)=>beat(i,{location:'diner',action:'idle',shot:'medium',prop:'cup'},
 {scene:i%2?'world_coast_shop':'world_coast_street'}));
assert.ok(has(review(similar),3,'repeat'));
assert.equal(shotSignature(similar[0]),shotSignature(similar[1]));
similar[3].continuity={keepShot:true};
assert.ok(!has(review(similar),3,'repeat'));
similar[3].continuity={};
similar[3].params.prop='badge';
assert.ok(!has(review(similar),3,'repeat'));

const footage=beat(0,{shot:'close',action:'gasp'},{events:[{event:'punch',auto:true}]});
assert.equal(classifySignificantEvent(footage),null);
assert.equal(classifySignificantEvent({...transfer,narrativeEvent:'transfer',blockingFrame:{...transfer.blockingFrame,result:null}}),null);
assert.equal(classifySignificantEvent({...transfer,narrativeEvent:'transfer',blockingFrame:{...transfer.blockingFrame,result:'accepted'}})?.kind,'transfer');
assert.equal(classifySignificantEvent({...footage,narrativeEvent:'decision'}),null);
assert.equal(classifySignificantEvent({...footage,narrativeEvent:{kind:'warning',before:'off',after:' OFF '}}),null);
assert.equal(classifySignificantEvent({...footage,narrativeEvent:{kind:'transfer',evidence:'Someone held out a letter.'},
  params:{blocking:'show_badge',object:'badge'}}),null);
for(const kind of ['time','decision','transfer','evacuation','warning','outcome']){
 assert.equal(classifySignificantEvent({...footage,narrativeEvent:{kind,evidence:'The actual situation changed during the depicted beat.'}})?.kind,kind);
}

const event=beat(1,{}, {narrativeEvent:{kind:'warning',before:'quiet',after:'public warning'},f0:40*30,f1:41*30,events:[],after:{}});
const idle={...footage,f0:0,f1:40*30,events:[],after:{}};
const quality=t=>validate(ep(t.beats),t).find(x=>x.id==='Có biến cố ít nhất mỗi 25 giây');
for(const [n,status] of [[25,'PASS'],[26,'WARN'],[32,'WARN'],[33,'FAIL'],[40,'FAIL']]){
 const t={fps:30,frames:(n+1)*30,beats:[idle,{...event,f0:n*30,f1:(n+1)*30}]};
 assert.equal(longestEventGap(t).seconds,n);
 assert.equal(quality(t).s,status);
 assert.equal(has(reviewCut(ep(t.beats),t),0,'event-gap'),n>25);
 assert.equal(longestEventGap({...t,frames:2*n*30}).seconds,n);
}
const idleTimeline={fps:30,frames:1200,beats:[{...idle,id:'idle',f1:600},{...idle,id:'changed',f0:600,f1:1200},
 ]};
assert.equal(quality(idleTimeline).s,'FAIL');
idleTimeline.beats[1]={...idleTimeline.beats[1],narrativeEvent:{kind:'outcome',before:'unresolved task',after:'successful evacuation'}};
assert.equal(quality(idleTimeline).s,'PASS');
assert.ok(!reviewCut(ep(idleTimeline.beats),idleTimeline).some(x=>x.code==='event-gap'));
assert.equal(review([footage],{voiced:new Set()}).find(x=>x.code==='voice').category,'audio');
const suggestion=review([beat(0,{}, {text_vi:'Thợ máy đẩy phong bì lại.',text:'The mechanic pushes the envelope back.'})]).find(x=>x.code==='visual-suggestion');
assert.equal(suggestion.level,'suggestion');
console.log('PASS • V9.5 participant, badge, cue, clock reset, envelope and owner, deliberate reuse, grounded story beats and 25/26/32/33/40-second thresholds');
