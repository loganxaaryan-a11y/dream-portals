// Run the entire ordered programme with a virtual audio graph and instant clock.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NIGHT_WINDOWS, PORTALS } from '../js/portals.js';
import { DreamAudioEngine } from '../js/audio-engine.js';
import { isPortalLocked } from '../js/membership.js';

assert.equal(PORTALS.length,13);
assert.equal(new Set(PORTALS.map(p=>p.id)).size,13);
assert.equal(NIGHT_WINDOWS.length,3);

const clips = [
  'departure_1', ...Array.from({length:14},(_,i)=>'drift_'+String(i+1).padStart(2,'0')),
  'lucid_seed_1',
];
const effects = ['room','cue_1','cue_2','cue_3'];
const param = () => ({value:0, cancelScheduledValues(){}, setValueAtTime(){}, linearRampToValueAtTime(){}});
function virtualPlayer(world) {
  const engine = new DreamAudioEngine();
  const started = [];
  const node = () => ({
    gain:param(),frequency:param(),connect(dest){return dest},disconnect(){},stop(){},
    start() {
      started.push(this.buffer.key);
      if (!this.loop) queueMicrotask(()=>this.onended?.());
    },
  });
  Object.assign(engine, {
    audioCtx:{currentTime:0,createGain:node,createBufferSource:node,createBiquadFilter:node},
    isPlaying:true, sessionKind:'portal', activePortalId:world.id, activeSoundscapeId:world.id,
    bedFilter:node(),bedHighpass:node(),bedMidFilter:node(),voicePresence:node(),
    prefetchClip(){}, waitSeconds:async()=>true,
    _loadClipBuffer:async path=>({key:path.split('/').pop().replace('.mp3',''),duration:10}),
  });
  return {engine,started};
}

for (const world of NIGHT_WINDOWS) {
  assert(!isPortalLocked(world.id));
  assert.equal(world.driftCount,14);
  assert.equal(world.driftPool,14);
  assert.equal(fs.readFileSync('tools/worlds/'+world.id+'.txt','utf8').trim().split('\n\n').length,16);
  for (const key of clips.concat(effects)) {
    assert(fs.statSync(world.audioDir+'/'+key+'.mp3').size>10000);
  }
  const {engine,started} = virtualPlayer(world);
  let faded = false;
  engine._fadeOutSoundscape = () => { faded=true; };
  engine._startSoundscape(world.id,engine.sessionToken);
  await engine._runPortalSequence(world,{},engine.sessionToken);
  const expected=['room',...clips.flatMap((key,i)=>{
    const cue={0:'cue_1',5:'cue_2',10:'cue_3'}[i];
    return cue ? [key,cue] : [key];
  })];
  assert.deepEqual(started,expected);
  assert(faded);
  // With an explicit timer, allow the room to continue after the final line.
  engine.sleepTimerMinutes=30;
  faded=false;
  await engine._runPortalSequence(world,{},engine.sessionToken);
  assert(!faded);
  const ambient=virtualPlayer(world);
  const schedule=[];
  ambient.engine.schedule = (fn,delay,token,group)=>schedule.push({fn,delay,group});
  ambient.engine._startSoundscape(world.id,0,null,true);
  await ambient.engine.roomReady;
  assert.deepEqual(ambient.started,['room']);
  for (const num of [1,2,3,1]) {
    const entry=schedule.shift();
    assert.equal(entry.group,'soundscape');
    await entry.fn();
    assert.equal(ambient.started.at(-1),'cue_'+num);
    assert(schedule[0].delay>=64000 && schedule[0].delay<=113000);
  }
  ambient.engine._teardownSoundscape();
  assert.equal(ambient.engine.soundscapeSources.length,0);
  const pending=virtualPlayer(world);
  pending.engine._startSoundscape(world.id,0,null,true);
  pending.engine._teardownSoundscape();
  await pending.engine.roomReady;
  assert.deepEqual(pending.started,[]);
}
console.log('All three stories, stereo cues, timer handoff, sounds only and switching during load passed.');
