// Buttonwood Waltz — sixteen bars in 3/4. Each slot is an eighth note.
// The first three pitches are the bass and the two notes of the offbeat chord.
const score = [
  [48,64,67, 76,79,84, 0,83,79],
  [43,62,71, 81,79,74, 0, 0,71],
  [45,60,64, 72,76,81, 0,79,76],
  [41,60,69, 77, 0, 0,76,74, 0],
  [48,64,67, 76,79,84, 0,88,86],
  [40,59,67, 83, 0,79,76, 0, 0],
  [38,60,65, 74,77,81, 0,84,81],
  [43,62,71, 79, 0,74, 0, 0,79],
  [41,60,69, 81, 0,84,86,84,81],
  [48,64,67, 79, 0,76, 0,72,76],
  [38,60,65, 77,81,86, 0,84,81],
  [45,60,64, 83,81,76, 0, 0, 0],
  [41,60,69, 77,79,81, 0,84, 0],
  [40,59,67, 83,79,76, 0,79, 0],
  [43,62,71, 74, 0,77,76,74,71],
  [48,64,67, 72, 0, 0, 0, 0, 0]
];

export const sampleRate=22050;
export function compose(){
  const step=Math.round(sampleRate*30/108);
  const melody=new Float32Array(score.length*6*step);
  const rhythm=new Float32Array(melody.length);
  const samples=new Map();
  function note(track,slot,pitch,voice,volume){
    const key=voice+pitch;
    if(!samples.has(key)){
      const length={bell:1.2,bass:.72,pluck:.38,drum:.23,brush:.09}[voice];
      const data=new Float32Array(Math.round(length*sampleRate));
      const frequency=440*2**((pitch-69)/12);
      let seed=819;
      for(let i=0;i<data.length;i++){
        const t=i/sampleRate,phase=2*Math.PI*frequency*t;
        const envelope=Math.min(1,t*120)*Math.exp(-6*t/length)*(1-i/data.length);
        let wave=Math.sin(phase);
        if(voice==='bell')wave+=.35*Math.sin(phase*2.01)+.14*Math.sin(phase*4.08)*Math.exp(-12*t);
        if(voice==='pluck')wave+=.4*Math.sin(phase*2)+.2*Math.sin(phase*3);
        if(voice==='drum')wave=Math.sin(phase+9*(1-Math.exp(-45*t)));
        if(voice==='brush'){
          seed=(seed*16807)%2147483647;
          wave=seed/1073741824-1;
        }
        data[i]=wave*envelope;
      }
      samples.set(key,data);
    }
    const data=samples.get(key),offset=Math.round(slot*step);
    // Wrap the tails so the first downbeat sounds the same on every pass.
    for(let i=0;i<data.length;i++)track[(offset+i)%track.length]+=volume*data[i];
  }
  score.forEach(([root,third,fifth,...tune],bar)=>{
    const start=bar*6;
    note(melody,start,root,'bass',.38);
    for(const beat of [2,4]){
      note(melody,start+beat,third,'pluck',.15);
      note(melody,start+beat+.05,fifth,'pluck',.13);
    }
    tune.forEach((pitch,i)=>{
      if(pitch)note(melody,start+i,pitch,'bell',i%2?.22:.3);
      if(i%2)note(rhythm,start+i,0,'brush',.12);
    });
    note(rhythm,start,35,'drum',.48);
    note(rhythm,start+4,35,'drum',.27);
    note(rhythm,start+2,0,'brush',.24);
    note(rhythm,start+3,root+12,'pluck',.25);
  });
  return {melody,rhythm};
}

export function soundtrack(context){
  const {melody,rhythm}=compose();
  const start=context.currentTime+.06;
  function layer(samples){
    const source=context.createBufferSource();
    source.buffer=context.createBuffer(1,samples.length,sampleRate);
    source.buffer.copyToChannel(samples,0);
    source.loop=true;
    const gain=context.createGain();
    gain.gain.value=0;
    source.connect(gain).connect(context.destination);
    source.start(start);
    return gain.gain;
  }
  const tune=layer(melody),beat=layer(rhythm);
  let previous;
  return (playing,battle)=>{
    const mode=playing?(battle?'battle':'meadow'):'silent';
    if(previous===mode)return;
    previous=mode;
    const fade=playing?.18:.025;
    tune.setTargetAtTime(playing?(battle?.085:.06):0,context.currentTime,fade);
    beat.setTargetAtTime(playing&&battle?.075:0,context.currentTime,fade);
  };
}
