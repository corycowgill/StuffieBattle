// Original toy instruments. Layers specify start time, length, pitch sweep and level.
const rate=22050;
const tone=(at,length,from,to,level,timbre='wood')=>({at,length,from,to,level,timbre});
const puff=(at,length,level)=>tone(at,length,0,0,level,'felt');
const bell=(pitch,at=0,level=.04)=>tone(at,.46,pitch,pitch,level,'glass');
const chime=(...pitches)=>pitches.map((pitch,i)=>bell(pitch,i*.095));
const tap=(at=0)=>tone(at,.085,520,195,.033);
const thump=at=>[tone(at,.29,158,58,.063),puff(at,.16,.044)];
const cues={
  select:[tap(),bell(784,.018,.022)],
  dust:[puff(0,.14,.04),tone(.01,.15,370,810,.036)],
  sock:[tone(0,.09,430,800,.036),tone(.075,.12,630,1050,.03)],
  shell:[tap(),tap(.085),bell(392,.085,.03)],
  ember:[puff(0,.21,.04),bell(988),bell(1319,.07,.028)],
  blob:[tone(0,.21,170,540,.04),tone(.14,.21,260,680,.033)],
  ace:[puff(0,.39,.05),tone(.02,.35,270,840,.035)],
  baron:[bell(392),bell(494,.09),bell(587,.18)],
  sour:[tone(0,.32,350,88,.048),puff(.09,.21,.043)],
  brute:[...thump(0),tap(.17)],
  mint:[bell(1319),bell(988,.055)],
  spree:[tone(0,.12,540,1080,.029),bell(1568,.06,.021)],
  undo:[tone(0,.13,550,260,.034),puff(.02,.07,.02)],
  build:[puff(0,.19,.04),tap(.03),tap(.12),bell(659,.16)],
  upgrade:[tap(),...chime(523,659,784,1047)],
  sell:[...chime(784,659,523),puff(.11,.13,.03)],
  wave:[...thump(0),...chime(392,523,784)],
  boss:[...thump(0),...thump(.27),tone(.28,.68,147,98,.046)],
  // Four different attack sounds, followed by softer impact sounds.
  blaster:[tone(0,.15,295,76,.036),puff(0,.075,.025)],
  ranger:[tone(0,.115,690,225,.025),puff(.012,.085,.026)],
  frost:[bell(1175,0,.015),bell(1760,.045,.01),puff(0,.16,.014)],
  engineer:[tone(0,.044,810,420,.019),puff(.022,.038,.025)],
  burst:[tone(0,.18,145,61,.029),puff(0,.18,.034)],
  hit:[tone(0,.063,292,170,.019),puff(0,.042,.025)],
  pop:[tone(0,.1,340,980,.028),puff(.028,.092,.024)],
  break:[...thump(0),...chime(392,523,659)],
  leak:[tone(0,.27,390,245,.042),tone(.19,.42,294,147,.038)],
  score:[...chime(659,988),puff(0,.13,.03)],
  rush:[puff(0,.42,.065),tone(0,.37,175,880,.039),bell(1047,.27)],
  guard:[bell(392),bell(587,.05),bell(784,.1),bell(988,.15)],
  rapid:[0,.085,.15,.2,.24].map(at=>tap(at)).concat(bell(784,.28)),
  snare:[puff(0,.56,.05),...chime(1568,1319,1175,784)],
  clear:chime(659,784,1047),
  victory:[...chime(523,659,784,1047,784,1047),bell(659,.475),bell(523,.475)],
  defeat:[...chime(523,494,440,330),tone(.3,.75,220,196,.04)]
};

export function renderCue(name){
  const layers=cues[name];
  const samples=new Float32Array(Math.ceil(rate*Math.max(...layers.map(v=>v.at+v.length))));
  let seed=71;
  for(const {at,length,from,to,level,timbre} of layers){
    let phase=0,noise=0;
    const offset=Math.floor(at*rate);
    for(let i=0;i<Math.floor(length*rate);i++){
      const t=i/rate,u=t/length;
      const envelope=Math.min(1,t/.003)*(1-u)**3;
      phase+=2*Math.PI*(to+(from-to)*(1-u)**3)/rate;
      let wave;
      if(timbre==='felt'){
        seed=seed*16807%2147483647;
        noise=.65*noise+.35*(seed/1073741824-1);
        wave=noise;
      }else if(timbre==='glass'){
        wave=Math.sin(phase)+.28*Math.sin(phase*2.007)+.12*Math.sin(phase*3.94);
      }else{
        wave=Math.sin(phase)+.32*Math.sin(phase*2.7)*(1-u);
      }
      samples[offset+i]+=wave*envelope*level;
    }
  }
  return samples;
}

export const shots=['blaster','ranger','frost','engineer'];
const combat=new Set([...shots,'burst','hit','pop']);
export function createEffects(context){
  const cache=new Map(),last=new Map(),voices=new Set();
  function play(name,x=660,pitch=1){
    const now=context.currentTime;
    const busy=combat.has(name);
    // Use wall-clock audio time even when several simulation ticks share a frame.
    if(!Object.hasOwn(cues,name)||now-(last.get(name)??-Infinity)<(busy?.115:.04))return;
    if(voices.size>=(busy?6:12))return;
    last.set(name,now);
    if(!cache.has(name)){
      const samples=renderCue(name);
      const buffer=context.createBuffer(1,samples.length,rate);
      buffer.copyToChannel(samples,0);
      cache.set(name,buffer);
    }
    const source=context.createBufferSource();
    source.buffer=cache.get(name);
    source.playbackRate.value=pitch*(busy?.95+Math.random()*.1:1);
    if(context.createStereoPanner){
      const pan=context.createStereoPanner();
      pan.pan.value=Math.max(-.65,Math.min(.65,(x-660)/920));
      source.connect(pan).connect(context.destination);
    }else source.connect(context.destination);
    voices.add(source);
    source.onended=()=>voices.delete(source);
    source.start();
  }
  function stop(){
    for(const voice of voices)voice.stop();
    voices.clear();
    last.clear();
  }
  return {play,stop};
}
