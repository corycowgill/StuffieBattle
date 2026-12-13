import test from 'node:test';import assert from 'node:assert/strict';import {Game,TOTAL,position,PATH,LEVELS,PICKS} from './dist/engine.js';
test('building, duplicate pads, upgrade and selling',()=>{let g=new Game();assert.equal(g.build(0,0),true);assert.equal(g.money,250);assert.equal(g.build(1,0),false);let t=g.towers[0];assert.equal(g.upgrade(t),true);assert.equal(g.money,175);assert.equal(t.level,2);assert.equal(g.sell(t),true);assert.equal(g.money,297);assert.equal(g.towers.length,0);assert.equal(g.build(9,0),false);});
test('path reaches town hall',()=>assert.deepEqual(position(TOTAL+100),{x:PATH.at(-1)[0],y:PATH.at(-1)[1]}));
test('undefended enemies cause game loss',()=>{let g=new Game();for(let w=0;w<5&&g.state!=='lost';w++){g.next();for(let i=0;i<20000&&g.active;i++)g.update(.05);}assert.equal(g.state,'lost');assert.equal(g.lives,0);assert.equal(g.next(),false);});
test('upgraded defenders complete all fifteen waves',()=>{let g=new Game();g.money=100000;for(let i=0;i<10;i++){g.build(i===3||i===6?2:i%4,i);let t=g.towers.at(-1);g.upgrade(t);g.upgrade(t);}for(let wave=0;wave<15;wave++){assert.equal(g.next(),true);assert.equal(g.next(),false);for(let i=0;i<30000&&g.active;i++)g.update(.04);assert.equal(g.active,false);}assert.equal(g.state,'won');assert.ok(g.kills>200);assert.ok(g.lives>0);assert.equal(g.next(),false);});
test('frost slows enemies and upgrades stop at level three',()=>{let g=new Game();g.money=1000;g.build(2,0);let t=g.towers[0];g.upgrade(t);g.upgrade(t);let money=g.money;assert.equal(g.upgrade(t),false);assert.equal(g.money,money);g.next();let slowed=false;for(let i=0;i<1500;i++){g.update(.03);if(g.enemies.some(e=>e.slow>0))slowed=true;}assert.ok(slowed);});
test('a strategy funded entirely by earned buttons can win',()=>{let g=new Game();g.build(0,0);g.build(1,1);g.build(0,3);for(let w=0;w<15;w++){for(let i of [0,1,3]){let t=g.towers.find(t=>t.pad===i);if(t)g.upgrade(t);}for(let[type,pad]of [[2,5],[3,6],[0,7],[1,8],[2,9],[3,4],[0,2]])g.build(type,pad);for(let t of g.towers)g.upgrade(t);assert.ok(g.money>=0);assert.equal(g.next(),true);for(let i=0;i<20000&&g.active;i++)g.update(.04);g.events=[];}assert.equal(g.state,'won');assert.equal(g.lives,20);});
test('build pads stay clear of the road centerline',()=>{
  function distance(point,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(point[0]-a[0]-t*dx,point[1]-a[1]-t*dy);}
  for(const {path:PATH,pads:PADS} of LEVELS)for(const pad of PADS){assert.ok(pad[0]>45&&pad[0]<1275&&pad[1]>140&&pad[1]<485);assert.ok(Math.min(...PATH.slice(1).map((b,i)=>distance(pad,PATH[i],b)))>70);}
});

function playWave(game){
  assert.equal(game.next(),true);
  for(let i=0;i<5000&&game.active;i++)game.update(.04);
  assert.equal(game.active,false);
}

test('attack queue spends and refunds in order and locks on launch',()=>{
  const g=new Game('attack');
  assert.equal(g.next(),false);
  assert.equal(g.build(0,0),false);
  assert.equal(g.sell(g.towers[0]),false);
  assert.equal(g.upgrade(g.towers[0]),false);
  assert.equal(g.recruit('brute'),false);
  for(const kind of ['shell','sock','dust'])assert.ok(g.recruit(kind));
  assert.ok(g.undo());
  assert.deepEqual(g.queue,['shell','sock']);
  assert.equal(g.money,58);
  assert.ok(g.next());
  assert.equal(g.undo(),false);
  assert.equal(g.recruit('dust'),false);
  g.update(.25);
  assert.equal(g.enemies[0].kind,'shell');
});

test('harder modes strengthen the opposition on either side',()=>{
  for(const team of ['attack','defend']){
    const units=['easy','medium','hard'].map(level=>{
      const g=new Game(team,level);
      if(g.attacking)g.recruit('dust');
      g.next();
      g.update(.25);
      return g.enemies[0];
    });
    if(team==='attack')units.reverse();
    for(const key of ['speed','max'])assert.ok(units[0][key]<units[1][key]&&units[1][key]<units[2][key]);
  }
});

test('mixed waves can capture town on every difficulty',()=>{
  for(const level of ['easy','medium','hard']){
    const g=new Game('attack',level);
    while(g.state==='ready'&&g.wave<15){
      assert.equal(g.money,100+10*g.wave);
      const order=['dust','sock','shell','ember'];
      while(g.recruit(order[g.queue.length%4])){}
      playWave(g);
    }
    assert.equal(g.state,'won');
    assert.equal(g.lives,0);
    assert.equal(g.next(),false);
  }
});

test('attackers lose if town survives wave 15',()=>{
  const g=new Game('attack');
  for(let i=0;i<15;i++){
    g.recruit('dust');
    playWave(g);
  }
  assert.equal(g.state,'lost');
  assert.ok(g.lives>0);
});

test('Shell resists splash and fears Rangers, Ember ignores chill and fears splash',()=>{
  function hit(kind,type){
    const g=new Game();
    g.next();
    g.spawnEnemy(kind);
    const target=g.enemies[0];
    g.shots.push({target,type,x:target.x,y:target.y,speed:490,damage:10});
    g.update(.01);
    return {damage:target.max-target.hp,slow:target.slow};
  }
  assert.equal(hit('shell',0).damage,3.5);
  assert.equal(hit('shell',1).damage,16);
  assert.equal(hit('ember',0).damage,15);
  assert.equal(hit('ember',2).slow,0);
  assert.equal(hit('shell',2).slow,2);
});

test('fallback meadow loads without browser globals',async()=>{
  const {meadow}=await import('./dist/meadow.js');
  assert.equal(typeof meadow,'function');
});

test('preview matches deployment including the free Brute, repeat only buys player picks',()=>{
  for(const team of ['attack','defend']){
    const g=new Game(team);
    g.wave=4;
    if(g.attacking){
      for(const kind of ['sock','shell','ember'])g.recruit(kind);
      assert.ok(g.undo(1));
      assert.equal(g.money,62);
      assert.deepEqual(g.queue,['sock','ember']);
    }
    const preview=g.preview();
    assert.ok(preview.includes('brute'));
    assert.ok(g.next());
    assert.deepEqual(g.queue,preview);
    if(g.attacking){
      while(g.active)g.update(.04);
      assert.ok(g.repeat());
      assert.deepEqual(g.queue,['sock','ember']);
      assert.equal(g.money,112);
      assert.equal(g.repeat(),false);
    }
  }
});

test('Hard counters a strict majority for one wave only',()=>{
  const g=new Game('attack','hard');
  for(const kind of ['dust','sock','dust'])g.recruit(kind);
  playWave(g);
  assert.equal(g.counter,'dust');
  const unit={kind:'dust',hp:50};
  g.damage(unit,10);
  assert.equal(unit.hp,34);
  g.recruit('shell');
  g.recruit('dust');
  playWave(g);
  assert.equal(g.counter,null);
});

function liveWave(team){
  const g=new Game(team);
  if(g.attacking)g.recruit('sock');
  assert.equal(g.activate(0),false);
  g.next();
  assert.equal(g.activate(1),false);
  g.update(.21);
  return g;
}

test('Sprint lasts three game seconds and the shared charge resets next wave',()=>{
  const g=liveWave('attack');
  const runner=g.enemies[0];
  g.towers=[];
  const start=runner.d;
  assert.equal(g.activate(0),true);
  assert.equal(g.activate(1),false);
  for(let i=0;i<60;i++)g.update(.05);
  assert.ok(Math.abs(runner.d-start-runner.speed*4.5)<1e-6);
  assert.equal(g.powerTime,0);
  assert.equal(g.activate(1),false);
  for(let i=0;i<1000&&g.active;i++)g.update(.05);
  assert.equal(g.state,'ready');
  g.recruit('sock');
  g.next();
  g.update(.21);
  assert.equal(g.activate(1),true);
});

test('Shield reduces damage by 40 percent and expires',()=>{
  const g=liveWave('attack');
  const runner=g.enemies[0];
  g.towers=[];
  assert.ok(g.activate(1));
  g.damage(runner,10);
  assert.equal(runner.hp,runner.max-6);
  for(let i=0;i<80;i++)g.update(.05);
  g.damage(runner,10);
  assert.equal(runner.hp,runner.max-16);
});

test('Deep chill skips Ember and cannot be wasted on Ember alone',()=>{
  const g=liveWave('defend');
  g.enemies=[];
  g.spawnEnemy('ember');
  assert.equal(g.activate(1),false);
  g.spawnEnemy('dust');
  assert.ok(g.activate(1));
  g.update(.05);
  const [ember,dust]=g.enemies;
  assert.equal(ember.d,ember.speed*.05);
  assert.equal(dust.d,dust.speed*.3*.05);
});

test('Rapid fire needs a defender and accelerates existing reloads',()=>{
  const g=liveWave('defend');
  assert.equal(g.activate(0),false);
  g.build(1,0);
  g.towers[0].cooldown=1;
  assert.ok(g.activate(0));
  g.update(.05);
  assert.ok(Math.abs(g.towers[0].cooldown-.92)<1e-6);
  assert.equal(g.activate(1),false);
});

test('wave recap distinguishes Brute arrivals from hearts lost',()=>{
  const g=new Game();
  g.next();
  g.queue=[];
  g.spawnEnemy('brute');
  g.enemies[0].d=TOTAL;
  g.update(.04);
  assert.equal(g.arrivals,1);
  assert.equal(g.waveStartHearts-g.lives,3);
  g.next();
  assert.equal(g.arrivals,0);
  assert.equal(g.waveStartHearts,17);
});

test('music layers loop together, build during battle and fade independently of effects',async()=>{
  const {soundtrack,sampleRate}=await import('./dist/music.js');
  const sources=[],levels=[];
  const context={
    currentTime:3,
    createBufferSource(){
      const source={connect:node=>node,start(time){this.startTime=time;}};
      sources.push(source);
      return source;
    },
    createBuffer(channels,length,rate){
      assert.equal(channels,1);
      assert.equal(rate,sampleRate);
      return {copyToChannel(data){assert.equal(data.length,length);this.data=data;}};
    },
    createGain(){
      const changes=[];
      levels.push(changes);
      return {gain:{setTargetAtTime(value){changes.push(value);}},connect(){}};
    }
  };
  const mix=soundtrack(context);
  assert.equal(sources.length,2);
  assert.equal(sources[0].startTime,sources[1].startTime);
  for(const source of sources){
    const samples=source.buffer.data;
    assert.ok(source.loop);
    assert.equal(samples.length,sources[0].buffer.data.length);
    assert.ok(samples.length>sampleRate*20);
    assert.ok(Math.abs(samples[0]-samples.at(-1))<.001);
    const peak=samples.reduce((max,n)=>Math.max(max,Math.abs(n)),0);
    assert.ok(peak>.1&&peak<1);
  }
  mix(true,false);
  mix(true,true);
  mix(true,true);
  mix(false,true);
  const [melody,beat]=levels;
  assert.equal(melody.length,3);
  assert.ok(melody[1]>melody[0]&&melody[0]>0);
  assert.equal(beat[0],0);
  assert.ok(beat[1]>0);
  assert.equal(beat[2],0);
  assert.equal(melody[2],0);
});

test('layered effects render cleanly and leave headroom over battle music',async()=>{
  const {renderCue,shots}=await import('./dist/effects.js');
  const {compose}=await import('./dist/music.js');
  const {melody,rhythm}=compose();
  const mix=melody.map((v,i)=>v*.085+rhythm[i]*.075);
  const {SPECIALS}=await import('./dist/engine.js');
  const names=[...SPECIALS,'select','dust','sock','shell','ember','undo','build','upgrade','sell',
    'wave','boss',...shots,'burst','hit','pop','break','leak','score','rush','guard',
    'rapid','snare','clear','victory','defeat'];
  for(const name of names){
    const data=renderCue(name);
    const peak=data.reduce((max,n)=>Math.max(max,Math.abs(n)),0);
    assert.ok(peak>.005&&peak<.25,name);
    assert.equal(Math.abs(data[0]),0);
    assert.ok(Math.abs(data.at(-1))<.0001);
  }
  const cues=[...shots,'burst','hit','pop','boss','rapid'].map(renderCue);
  for(let start=0;start<220500;start+=2646){
    for(const [n,clip] of cues.entries()){
      if(n>5&&start%26460!==0)continue;
      for(let i=0;i<clip.length;i++)mix[start+i]+=clip[i];
    }
  }
  const peak=mix.reduce((max,n)=>Math.max(max,Math.abs(n)),0);
  assert.ok(peak<.9,'mixed peak '+peak);
});

test('effect mixer limits crowded waves, reserves space for powers, and stops on mute',async()=>{
  const {createEffects,shots}=await import('./dist/effects.js');
  const voices=[],pans=[];
  const context={
    currentTime:1,
    createBuffer(){return {copyToChannel(){}};},
    createStereoPanner(){
      const node={pan:{},connect(){}};
      pans.push(node.pan);
      return node;
    },
    createBufferSource(){
      const voice={playbackRate:{},connect:n=>n,start(){voices.push(this);},stop(){this.stopped=true;}};
      return voice;
    }
  };
  const fx=createEffects(context);
  for(const name of [...shots,'hit','pop','burst','hit'])fx.play(name,100);
  assert.equal(voices.length,6);
  assert.ok(pans[0].value<0);
  fx.play('guard',1200);
  assert.equal(voices.length,7);
  assert.ok(pans.at(-1).value>0);
  fx.stop();
  assert.ok(voices.every(v=>v.stopped));
  fx.play('hit');
  fx.play('hit');
  assert.equal(voices.length,8);
  assert.equal(voices[7].buffer,voices[4].buffer);
});

test('paid bosses share the button budget and never refund or repeat the free Brute',()=>{
  const g=new Game('attack');
  assert.ok(g.recruit('baron'));
  assert.equal(g.money,0);
  assert.equal(g.recruit('spree'),false);
  assert.ok(g.undo());
  assert.equal(g.money,100);
  g.wave=4;
  g.money=140;
  assert.ok(g.recruit('brute'));
  assert.ok(g.recruit('mint'));
  assert.equal(g.bonusSlot,2);
  assert.deepEqual(g.preview(),['brute','mint','brute']);
  assert.equal(g.undo(g.bonusSlot),false);
  assert.equal(g.money,4);
  playWave(g);
  assert.ok(g.repeat());
  assert.deepEqual(g.queue,['brute','mint']);
  assert.equal(g.money,14);
});

test('every special appears on defense and can be bought, refunded and launched',async()=>{
  const {SPECIALS,RAIDERS}=await import('./dist/engine.js');
  const defender=new Game(),seen=new Set();
  for(let i=0;i<15;i++){
    defender.wave=i;
    defender.preview().forEach(kind=>seen.add(kind));
  }
  for(const kind of SPECIALS){
    assert.ok(seen.has(kind));
    const g=new Game('attack');
    g.money=150;
    assert.ok(g.recruit(kind));
    assert.equal(g.money,150-RAIDERS[kind].cost);
    assert.ok(g.undo());
    assert.equal(g.money,150);
    g.recruit(kind);
    g.towers=[];
    playWave(g);
    assert.equal(g.lives,RAIDERS[kind].boss?17:19);
  }
});

test('candy abilities have distinct counters',()=>{
  const g=new Game();
  g.next();
  g.queue=[];
  for(const kind of ['blob','sour','ace','baron','mint','spree'])g.spawnEnemy(kind);
  const [blob,sour,ace,baron,mint,spree]=g.enemies;
  g.damage(blob,40);
  assert.equal(blob.hp,blob.max-30);
  baron.d=200;
  g.damage(ace,10,0);
  assert.equal(ace.hp,ace.max);
  g.damage(ace,10,1);
  assert.equal(ace.hp,ace.max-20);
  g.damage(mint,10,1);
  g.damage(mint,10,3);
  assert.equal(mint.hp,mint.max-21);
  g.damage(spree,10,0);
  assert.equal(spree.hp,spree.max-16);
  sour.hp=sour.max*.4;
  g.update(.05);
  assert.ok(blob.hp>blob.max-30);
  assert.equal(sour.d,sour.speed*1.5*.05);
  const before=blob.hp;
  blob.slow=2;
  g.update(.05);
  assert.equal(blob.hp,before);
});

test('each level follows its own road, pads and boss schedule',()=>{
  assert.equal(new Set(LEVELS.map(m=>m.total)).size,LEVELS.length);
  for(const map of LEVELS){
    const g=new Game('defend','medium',map);
    assert.ok(g.build(0,1));
    assert.deepEqual([g.towers[0].x,g.towers[0].y],map.pads[1]);
    assert.equal(map.pads.length,10);
    let d=0;
    for(const [i,[x,y]] of map.path.entries()){
      if(i)d+=map.lengths[i-1];
      const p=map.position(d);
      assert.ok(Math.hypot(p.x-x,p.y-y)<1e-6);
    }
    assert.deepEqual(map.position(map.total+1),{x:1154,y:173});
    g.wave=14;
    const order=g.preview();
    assert.equal(order[7],map.bosses.at(-1));
    if(map.signature){
      assert.equal(order[0],map.signature);
      assert.equal(order[18],map.bosses[0]);
    }
  }
});

test('all levels are winnable by both teams on Hard using earned buttons',()=>{
  for(const map of LEVELS)for(const side of ['attack','defend']){
    const g=new Game(side,'hard',map);
    if(!g.attacking){
      g.build(0,0);
      g.build(1,1);
      g.build(0,3);
    }
    for(let i=0;i<15&&g.state==='ready';i++){
      if(g.attacking){
        while(g.recruit(PICKS[g.queue.length%PICKS.length])){}
      }else{
        for(const t of g.towers)g.upgrade(t);
        for(const [type,pad] of [[2,5],[3,6],[0,7],[1,8],[2,9],[3,4],[0,2]])g.build(type,pad);
        for(const t of g.towers)g.upgrade(t);
      }
      assert.ok(g.money>=0);
      playWave(g);
    }
    assert.equal(g.state,'won',map.name+' '+side);
  }
});

import {stickers,stickerBook} from './dist/stickers.js';

test('all twelve stickers can be earned independently on either team',()=>{
  for(const team of ['attack','defend']){
    const book=stickerBook();
    for(const [chapter,map] of LEVELS.entries()){
      const g=new Game(team,'medium',map);
      assert.deepEqual(book.collect(g),[]);
      if(g.attacking){
        const order=[
          ['dust','sock','shell','ember'],
          ['mint','blob','dust'],
          ['sock'],
          ['shell','ember','blob','sour']
        ][chapter];
        g.money=240;
        for(const kind of order)assert.ok(g.recruit(kind));
        assert.deepEqual(book.collect(g),[],'shopping alone should not award stickers');
        g.next();
        g.lives=18;
      }else{
        g.money=1500;
        for(let i=0;i<4;i++){
          g.build(i,i);
          g.upgrade(g.towers[i]);
          g.upgrade(g.towers[i]);
        }
        g.next();
        for(const kind of ['dust','spree','blob']){
          g.spawnEnemy(kind);
          g.damage(g.enemies.at(-1),10000);
        }
      }
      if(chapter===2){
        g.spawnEnemy('dust');
        assert.ok(g.activate(0));
        assert.equal(book.collect(g).length,1);
        g.active=false;
        g.state='ready';
        if(g.attacking)g.recruit('sock');
        assert.ok(g.next());
        g.spawnEnemy('dust');
        assert.ok(g.activate(1));
      }
      book.collect(g);
      assert.ok(book.next(chapter).victory);
      assert.equal(book.owned.size,chapter*3+2);
      g.state='lost';
      assert.deepEqual(book.collect(g),[]);
      g.state='won';
      assert.equal(book.collect(g).length,1);
      assert.deepEqual(book.collect(g),[]);
      assert.equal(book.next(chapter),undefined);
    }
    assert.equal(stickers.length,12);
    assert.ok(book.complete);
  }
});

test('a previous win unlocks the matching trophy and pinned stickers survive reloads',()=>{
  const data=new Map([['stuffy.win.attack.hard.2','1']]);
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const book=stickerBook(storage);
  assert.deepEqual([...book.owned],['ace']);
  assert.equal(book.pin('baron'),false);
  const g=new Game();
  g.build(0,0);
  book.collect(g);
  assert.ok(book.pin('dust'));
  const loaded=stickerBook(storage);
  assert.equal(loaded.favorite,'dust');
  assert.equal(loaded.owned.size,2);
  assert.deepEqual(loaded.collect(g),[]);
});

test('storage errors leave a usable session sticker book',()=>{
  function denied(){throw new Error('storage blocked');}
  const book=stickerBook({getItem:denied,setItem:denied});
  const g=new Game();
  g.build(1,0);
  assert.equal(book.collect(g).length,1);
  assert.equal(book.favorite,'dust');
});

test('buddy slots unlock after waves 1 and 5 and cannot change mid-wave',()=>{
  const g=new Game();
  assert.equal(g.chooseBuddy('owl'),false);
  assert.equal(g.chooseBuddy('dragon'),false);
  playWave(g);
  assert.equal(g.chooseBuddy('panda'),false);
  assert.ok(g.chooseBuddy('owl'));
  assert.ok(g.chooseBuddy('owl'));
  assert.deepEqual(g.powers.map(p=>p.duration),[6,5]);
  assert.deepEqual(new Game().powers.map(p=>p.duration),[4,3]);
  assert.ok(g.next());
  assert.equal(g.chooseBuddy('fox'),false);
  g.update(.25);
  assert.ok(g.activate(1));
  assert.equal(g.powerTime,5);
});

test('attack buddies boost the right units without changing enemy defenders',()=>{
  const g=new Game('attack');
  g.wave=5;
  g.spawnEnemy('dust');
  g.spawnEnemy('brute');
  const [dust,boss]=g.enemies;
  assert.ok(g.chooseBuddy('owl'));
  assert.ok(g.chooseBuddy('fox'));
  assert.equal(g.powers[0].duration,3);
  assert.ok(g.chooseBuddy('panda'));
  g.spawnEnemy('dust');
  g.spawnEnemy('brute');
  assert.equal(g.enemies[2].hp,dust.hp);
  assert.equal(g.enemies[2].speed,dust.speed*1.06);
  assert.equal(g.enemies[3].hp,boss.hp*1.15);
  assert.ok(g.chooseBuddy('cat'));
  g.spawnEnemy('dust');
  g.spawnEnemy('brute');
  assert.equal(g.enemies[4].hp,dust.hp*1.1);
  assert.equal(g.enemies[5].hp,boss.hp);
  g.towers[0].cooldown=1;
  g.recruit('dust');
  g.next();
  g.update(.05);
  assert.equal(g.towers[0].cooldown,.95);
});

test('defense buddies improve reload and specialize damage without bypassing immunities',()=>{
  for(const id of ['panda','cat']){
    const g=new Game();
    g.wave=5;
    g.build(0,0);
    assert.ok(g.chooseBuddy('fox'));
    assert.ok(g.chooseBuddy(id));
    g.next();
    g.towers[0].cooldown=1;
    g.update(.05);
    assert.equal(g.towers[0].cooldown,1-.05*1.08);
    g.spawnEnemy('dust');
    g.spawnEnemy('ace');
    const [dust,ace]=g.enemies;
    g.damage(ace,10,0);
    assert.equal(ace.hp,ace.max);
    g.damage(ace,10,3);
    g.damage(dust,10,3);
    assert.equal(ace.hp,ace.max-(id==='panda'?12:10));
    assert.equal(dust.hp,dust.max-(id==='cat'?11.2:10));
  }
});

test('Quick Play has map-specific bosses, earlier buddies and a five-wave limit',()=>{
  for(const map of LEVELS){
    const g=new Game('defend','medium',map,'quick');
    assert.equal(g.lives,10);
    assert.equal(g.mode.waves,5);
    for(let round=1;round<=5;round++){
      const preview=g.preview();
      if(round===3)assert.equal(preview[7],map.bosses[0]);
      if(round===5)assert.equal(preview[7],map.bosses[4]);
      assert.equal(g.chooseBuddy('panda'),round>=4);
      g.next();
      g.queue=[];
      g.update(.04);
    }
    assert.equal(g.state,'won');
    assert.equal(g.next(),false);
    const attack=new Game('attack','medium',map,'quick');
    for(let i=0;i<5;i++){
      assert.equal(attack.money,100+i*25);
      attack.recruit('dust');
      assert.equal(attack.preview().includes('brute'),i===4);
      playWave(attack);
    }
    assert.equal(attack.state,'lost');
    assert.equal(attack.next(),false);
  }
});

test('Quick Play is winnable with earned buttons on every map, team and difficulty',()=>{
  for(const side of ['attack','defend'])for(const mode of ['easy','medium','hard'])for(const map of LEVELS){
    const g=new Game(side,mode,map,'quick');
    if(!g.attacking){
      g.build(0,0);
      g.build(1,1);
      g.build(0,3);
    }
    for(let round=1;round<=5&&g.state==='ready';round++){
      if(round===2)g.chooseBuddy('fox');
      if(round===4)g.chooseBuddy('cat');
      if(g.attacking){
        while(g.recruit(PICKS[g.queue.length%4])){}
      }else{
        for(const tower of g.towers)g.upgrade(tower);
        for(const [type,pad] of [[2,5],[3,6],[0,7],[1,8],[2,9],[3,4],[0,2]])g.build(type,pad);
      }
      assert.ok(g.next());
      for(let i=0;i<5000&&g.active;i++){
        g.update(.04);
        if(!g.power&&g.enemies.some(e=>e.d>240))g.activate(0);
      }
    }
    assert.equal(g.state,'won',[side,mode,map.name].join(' '));
  }
});

test('Quick Play shares stickers but tracks wins separately from Campaign',async()=>{
  const {progressKey}=await import('./dist/stickers.js');
  const key=progressKey('quick','attack','medium',2);
  assert.notEqual(key,progressKey('campaign','attack','medium',2));
  const book=stickerBook({getItem:k=>k===key?'1':null});
  assert.deepEqual([...book.owned],['ace']);
  const g=new Game('attack','medium',LEVELS[2],'quick');
  assert.deepEqual(book.collect(g),[]);
  g.lives-=2;
  assert.equal(book.collect(g)[0].id,'spree');
});

test('star stays on the road and is exclusive to local co-op',()=>{
  for(const team of ['attack','defend']){
    const solo=new Game(team);
    solo.moveStar(1,1);
    assert.equal(solo.star,null);
    assert.equal(solo.burstStar(),false);
  }
  for(const map of LEVELS){
    const g=new Game('coop','medium',map);
    assert.equal(g.burstStar(),false);
    g.moveStar(1,10);
    assert.equal(g.star.distance,map.total);
    g.moveStar(-1,10);
    assert.equal(g.star.distance,0);
    g.next();
    assert.equal(g.burstStar(),false);
    assert.equal(g.star.cooldown,0);
    g.update(.21);
    assert.ok(g.burstStar());
    assert.equal(g.money,352);
    assert.equal(g.burstStar(),false);
    g.queue=[];
    for(let i=0;i<41;i++)g.update(.04);
    g.moveStar(1,.25);
    assert.ok(g.burstStar());
    assert.equal(g.star.hits,2);
    assert.equal(g.star.bonus,2);
    assert.equal(g.money,352);
    assert.ok(g.build(0,0));
    assert.equal(g.money,252);
  }
});

test('fourth successful burst reaches farther and only pays once per enemy',()=>{
  const g=new Game('coop');
  g.next();
  g.spawnEnemy('brute');
  g.moveStar(-1,1);
  for(let i=0;i<3;i++){
    assert.ok(g.burstStar());
    g.star.cooldown=0;
  }
  assert.equal(g.enemies[0].hp,g.enemies[0].max*(1-.06*3));
  assert.equal(g.starRadius,126);
  g.moveStar(1,1/3);
  g.spawnEnemy('dust');
  assert.ok(g.burstStar());
  assert.equal(g.star.hits,5);
  assert.equal(g.star.bonus,4);
  assert.equal(g.starRadius,82);
  g.star.cooldown=0;
  assert.equal(g.burstStar(),false);
});

test('co-op can finish each map in both modes with shared buttons on Hard',()=>{
  for(const map of LEVELS)for(const mode of ['campaign','quick']){
    const g=new Game('coop','hard',map,mode);
    g.build(0,0);
    g.build(1,1);
    g.build(0,3);
    for(let round=1;round<=g.mode.waves;round++){
      g.chooseBuddy('fox');
      g.chooseBuddy('cat');
      for(const tower of g.towers)g.upgrade(tower);
      for(const [type,pad] of [[2,5],[3,6],[0,7],[1,8],[2,9],[3,4],[0,2]])g.build(type,pad);
      assert.ok(g.next());
      for(let i=0;i<5000&&g.active;i++){
        g.update(.04);
        g.burstStar();
        if(!g.power&&g.enemies.some(e=>e.d>240))g.activate(0);
      }
    }
    assert.equal(g.state,'won',map.name+' '+mode);
    assert.ok(g.star.hits>0);
    assert.ok(g.star.bonus<=2*g.star.hits);
  }
});

import {TYPES} from './dist/engine.js';
import {towerStats} from './dist/adventure.js';

function adventure(hero,team='defend',encore=false){
  const g=new Game(team,'medium',LEVELS[0],'campaign',{hero,encore});
  if(g.attacking)g.recruit('dust');
  return g;
}
test('hero movement is bounded and works between waves in co-op',()=>{
  const g=adventure('bear','coop');
  assert.ok(!g.moveHero(NaN,45));
  assert.ok(g.moveHero(-1,700));
  g.update(.1);
  assert.ok(Math.abs(Math.hypot(g.hero.x-300,g.hero.y-330)-42)<.001);
  g.update(1);
  assert.deepEqual([g.hero.x,g.hero.y],[60,540]);
  assert.ok(!g.heroPower());
});
test('Bear Hug respects radius, team, health cap and wave recharge',()=>{
  for(const team of ['attack','defend']){
    const g=adventure('bear',team);
    assert.ok(g.next());
    g.update(.2);
    const e=g.enemies[0];
    assert.ok(!g.heroPower());
    Object.assign(g.hero,{x:e.x,y:e.y});
    if(g.attacking)assert.ok(!g.heroPower());
    g.damage(e,10,0);
    assert.ok(Math.abs(e.max-e.hp-(g.attacking?8.5:11.5))<.001);
    const before=e.hp;
    assert.ok(g.heroPower());
    assert.ok(Math.abs(e.hp-(g.attacking?Math.min(e.max,before+.3*e.max):before-.3*e.max))<.001);
    assert.ok(!g.heroPower());
    g.enemies=[];g.queue=[];g.update(.1);
    if(g.attacking)g.recruit('dust');
    assert.ok(g.next());
    assert.equal(g.hero.used,false);
  }
});
test('Big Hop moves units along their route in the correct direction',()=>{
  for(const team of ['defend','attack']){
    const g=adventure('bunny',team);
    g.next();g.update(.2);
    const e=g.enemies[0];
    Object.assign(e,g.map.position(200),{d:200});
    Object.assign(g.hero,{x:e.x,y:e.y});
    assert.ok(g.heroPower());
    assert.equal(e.d,g.attacking?320:80);
    assert.deepEqual({x:e.x,y:e.y},g.map.position(e.d));
  }
});
test('Time Warp accelerates allies and stops opposing defenders',()=>{
  for(const team of ['defend','attack']){
    const g=adventure('fox',team);
    if(!g.attacking)g.build(0,0);
    const t=g.towers[0];
    g.moveHero(t.x,t.y);g.update(3);g.next();
    t.cooldown=1;
    assert.ok(g.heroPower());
    g.update(.1);
    assert.equal(t.cooldown,g.attacking?1:.8);
    assert.equal(g.hero.warp,3.9);
  }
});
test('all eight evolution paths require level three and charge only once',()=>{
  for(const [type,def] of TYPES.entries())for(const branch of [0,1]){
    const g=adventure('bear');
    g.money=2000;g.build(type,0);
    const t=g.towers[0];
    assert.ok(!g.evolve(t,branch));
    g.upgrade(t);g.upgrade(t);
    const base=towerStats(t,def);
    g.money=def.cost-1;
    assert.ok(!g.evolve(t,branch));
    g.money++;
    assert.ok(!g.evolve(t,2));
    assert.ok(g.evolve(t,branch));
    assert.equal(g.money,0);
    assert.notDeepEqual(towerStats(t,def),base);
    g.money=1000;
    assert.ok(!g.evolve(t,1-branch));
    assert.equal(g.money,1000);
  }
});
test('Twin Stitch launches two shots at distinct marching units',()=>{
  const g=adventure('bear');
  g.money=1000;g.build(3,0);
  const t=g.towers[0];
  g.upgrade(t);g.upgrade(t);g.evolve(t,1);
  g.next();g.spawnEnemy('dust');g.spawnEnemy('dust');
  for(const e of g.enemies)e.d=110;
  g.update(.001);
  assert.equal(g.shots.length,2);
  assert.notEqual(g.shots[0].target,g.shots[1].target);
});
test('Encore adds bosses on even defense waves and speeds up town reloads on attack',()=>{
  const g=adventure('fox','defend',true),base=adventure('fox');
  for(let i=0;i<15;i++){
    g.wave=base.wave=i;
    assert.equal(g.preview().length,base.preview().length+i%2);
    if(i%2)assert.ok(g.map.bosses.includes(g.preview()[4]));
  }
  const raid=adventure('bear','attack',true);
  raid.next();raid.towers[0].cooldown=1;raid.update(.1);
  assert.ok(Math.abs(raid.towers[0].cooldown-.888)<.001);
});
test('Encore reads old saves and isolates each mode, team, difficulty and island',async()=>{
  const {hasIslandWin}=await import('./dist/stickers.js');
  const saved=new Set(['stuffy.win.defend.easy.0','stuffy.quick.win.attack.hard.3']);
  const cleared=new Set();
  const unlocked=(...args)=>hasIslandWin(...args,cleared,k=>saved.has(k)?'1':null);
  assert.ok(unlocked('campaign','defend','Easy',0));
  assert.ok(unlocked('quick','attack','Hard',3));
  assert.ok(!unlocked('quick','defend','Easy',0));
  assert.ok(!unlocked('campaign','coop','Easy',0));
  assert.ok(!unlocked('campaign','defend','Medium',0));
  assert.ok(!unlocked('campaign','defend','Easy',1));
  const blocked=()=>{throw Error('storage unavailable');};
  assert.ok(!hasIslandWin('quick','coop','Easy',2,cleared,blocked));
  cleared.add('stuffy.quick.win.coop.easy.2');
  assert.ok(hasIslandWin('quick','coop','Easy',2,cleared,blocked));
});
