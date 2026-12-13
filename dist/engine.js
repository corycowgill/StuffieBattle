import {createHero,nearby,advanceHero,towerStats} from './adventure.js';
export const TYPES=[{name:'Button Blaster',short:'BLASTER',role:'Splash damage',cost:100,range:170,damage:26,rate:1.15,color:'#ed9b5f',splash:65},{name:'Bunny Ranger',short:'RANGER',role:'Long range',cost:125,range:240,damage:32,rate:.85,color:'#8bc47b'},{name:'Frost Flipper',short:'FROST',role:'Chills enemies',cost:150,range:145,damage:8,rate:.75,color:'#95e1ef',slow:true},{name:'Stitch Engineer',short:'ENGINEER',role:'Rapid fire',cost:175,range:155,damage:11,rate:.19,color:'#ffd477'}];
export const PATH=[[72,254],[113,267],[159,274],[205,311],[256,350],[449,354],[485,344],[529,293],[572,244],[602,240],[724,241],[766,270],[822,337],[869,370],[1009,373],[1045,351],[1075,298],[1107,245],[1150,219],[1154,173]];
export const PADS=[[205,210],[355,270],[410,455],[555,380],[675,155],[715,365],[900,275],[950,465],[1165,335],[1130,435]];
function level(name,terrain,lane,tiles,path,pads,signature,bosses){
  const lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]));
  const total=lengths.reduce((a,b)=>a+b,0);
  function position(distance){
    let d=Math.max(0,distance);
    for(let i=0;i<lengths.length;i++){
      if(d<=lengths[i]){
        const [x,y]=path[i],t=d/lengths[i];
        return {x:x+(path[i+1][0]-x)*t,y:y+(path[i+1][1]-y)*t};
      }
      d-=lengths[i];
    }
    const [x,y]=path.at(-1);
    return {x,y};
  }
  return {name,terrain,lane,tiles,path,pads,signature,bosses,lengths,total,position};
}
export const LEVELS=[
  level('Buttonwood Meadow','Rolling bends · Mixed waves','#eac77b',['#a3bc80','#8eac73','#98b57a'],
    PATH,PADS,null,['brute','blob','ace','sour','baron']),
  level('Peppermint Pass','Central bends · Mint Twist packs','#fff1dd',['#a6d9cf','#75b7b6','#93cace'],
    [[72,254],[205,254],[270,210],[420,210],[484,259],[485,374],[536,419],[728,419],[792,369],[800,242],[850,200],[987,200],[1055,263],[1110,263],[1154,219],[1154,173]],
    [[185,358],[340,310],[413,413],[595,311],[587,205],[715,302],[913,303],[845,450],[1065,373],[1165,362]],
    'mint',['blob','baron','brute','ace','sour']),
  level('Honeycomb Hollow','Long straights · Spree Runner rushes','#ffde99',['#ddb471','#ca925a','#e6c187'],
    [[72,254],[169,254],[241,380],[302,409],[490,409],[554,355],[628,211],[684,188],[831,188],[915,315],[980,350],[1068,350],[1154,238],[1154,173]],
    [[160,397],[335,302],[446,298],[633,372],[516,184],[749,282],[858,400],[981,248],[1065,460],[1190,328]],
    'spree',['ace','sour','baron','blob','brute']),
  level('Plumdrop Peaks','Switchbacks · Frost-proof Ember waves','#f8cdbc',['#bea7df','#9783bf','#ac98d1'],
    [[72,254],[156,254],[279,405],[346,405],[480,211],[546,211],[689,406],[765,406],[906,231],[964,231],[1043,337],[1101,337],[1154,250],[1154,173]],
    [[156,397],[309,267],[431,434],[532,352],[674,232],[747,276],[918,363],[1030,453],[1061,198],[1190,408]],
    'ember',['sour','brute','blob','baron','ace'])
];
export const {lengths:LENGTHS,total:TOTAL,position}=LEVELS[0];
export const RAIDERS = {
  dust: {short:'Dust', role:'Cheap swarm', cost:10, hp:45, speed:48, reward:10},
  sock: {short:'Sock', role:'Fast runner', cost:18, hp:62, speed:72, reward:13},
  shell: {short:'Shell', hits:[.35,1.6,1,1], role:'Splash guard', cost:24, hp:115, speed:40, reward:19},
  ember: {short:'Ember', hits:[1.5,1,1,1], role:'Frost proof', cost:20, hp:74, speed:60, reward:16},
  spree:{short:'Spree',name:'Spree Runner',role:'Fastest runner. Fragile against splash.',cost:22,hp:46,speed:91,reward:14,color:'#ff69ac',hits:[1.6,1,1,1]},
  mint:{short:'Mint',name:'Mint Twist',role:'Resists Rangers. Weak to rapid fire.',cost:26,hp:92,speed:53,reward:17,color:'#53d5bd',hits:[1,.5,1,1.6]},
  blob:{short:'Blob',name:'Gummy Blob',role:'Regrows 2% health per second unless chilled.',cost:85,hp:285,speed:32,reward:50,color:'#ee7398',boss:true},
  ace:{short:'Ace',name:'Airplane Ace',role:'Flies through splash. Rangers deal double damage.',cost:95,hp:165,speed:78,reward:54,color:'#78bcf0',boss:true,hits:[0,2,1,1]},
  baron:{short:'Baron',name:'Candy Baron',role:'Gives nearby allies 25% damage protection. Vulnerable to Rangers.',cost:100,hp:295,speed:45,reward:60,color:'#bc83ed',boss:true,hits:[1,1.5,1,1]},
  sour:{short:'Sour',name:'Sour Gum Monster',role:'Moves 50% faster below half health. Weak to splash.',cost:90,hp:275,speed:44,reward:55,color:'#adce39',boss:true,hits:[1.5,1,1,1]},
  brute:{short:'Brute',name:'Patchwork Brute',role:'Most health. Slowest boss on the road.',cost:110,hp:420,speed:30,reward:65,color:'#bd7959',boss:true}
};
export const PICKS = ['dust','sock','shell','ember'];
export const SPECIALS=['blob','ace','baron','sour','brute','spree','mint'];
const roster=[...PICKS,...SPECIALS];
const bossWaves=[5,7,10,12,15];
const difficultyScale = {easy:.78, medium:1, hard:1.25};

const powers={
  attack:[
    {id:'rush',name:'Sprint',duration:3,color:'#ffda72',detail:'Move 50% faster'},
    {id:'guard',name:'Shield',duration:4,color:'#81f1c9',detail:'Take 40% less damage'}
  ],
  defend:[
    {id:'rapid',name:'Rapid fire',duration:4,color:'#ffb777',detail:'Towers reload 60% faster'},
    {id:'snare',name:'Deep chill',duration:3,color:'#97edff',detail:'Slow all but Ember by 70%'}
  ]
};

export const BUDDIES=[
  {wave:1,label:'Team boost',choices:[
    {id:'owl',name:'Tick Tock Owl',attack:'Powers last 2 seconds longer.',defend:'Powers last 2 seconds longer.'},
    {id:'fox',name:'Dash Fox',attack:'Everyone runs 6% faster.',defend:'All defenders reload 8% faster.'}
  ]},
  {wave:5,label:'Specialty',choices:[
    {id:'panda',name:'Pip Panda',attack:'Bosses get 15% more health.',defend:'Deal 20% more damage to bosses.'},
    {id:'cat',name:'Sprinkle Cat',attack:'Regular attackers get 10% more health.',defend:'Deal 12% more damage to regular attackers.'}
  ]}
];

export const MODES={
  campaign:{name:'Campaign',waves:15,hearts:20,secondBuddy:5},
  quick:{name:'Quick Play',waves:5,hearts:10,secondBuddy:3}
};

export class Game{
constructor(team='defend', difficulty='medium',map=LEVELS[0],mode='campaign',options={}){
this.hero=createHero(options.hero);
this.encore=!!options.encore;
this.modeId=mode;
this.mode=MODES[mode];
this.quick=mode==='quick';
this.buddyGroups=[BUDDIES[0],{...BUDDIES[1],wave:this.mode.secondBuddy}];
this.map=map;
this.chapter=LEVELS.indexOf(map);
this.team=team;
this.attacking=team==='attack';
this.star=team==='coop'?{distance:110,cooldown:0,bursts:0,hits:0,bonus:0}:null;
this.buddies=[];
this.powers=(this.attacking?powers.attack:powers.defend).map(p=>({...p}));
this.power=null;
this.powerTime=0;
this.difficulty=difficulty;
this.scale=difficultyScale[difficulty];
this.money=350;this.lives=this.mode.hearts;this.wave=0;this.enemies=[];this.towers=[];this.shots=[];this.effects=[];this.queue=[];this.active=false;this.state='ready';this.kills=0;this.time=0;this.spawn=0;this.events=[];
this.lastOrder=[];
this.defeated=new Set();
this.usedPowers=new Set();
this.counter=null;
if(this.attacking)this.prepareRaid();
}
moveHero(x,y){
  const h=this.hero;
  if(!h||!Number.isFinite(x)||!Number.isFinite(y)||!['playing','ready'].includes(this.state))return false;
  h.tx=Math.max(60,Math.min(1260,x));
  h.ty=Math.max(80,Math.min(540,y));
  return true;
}
heroPower(){
  const h=this.hero;
  if(!h||h.used||!this.active)return false;
  const targets=(h.id==='fox'?this.towers:this.enemies).filter(u=>nearby(h,u)&&(h.id==='fox'||u.hp>0));
  if(!targets.length)return false;
  if(h.id==='bear'&&this.attacking&&targets.every(e=>e.hp===e.max))return false;
  h.used=true;
  if(h.id==='fox')h.warp=4;
  else for(const e of targets){
    if(h.id==='bunny'){
      e.d=Math.max(0,Math.min(this.map.total,e.d+(this.attacking?120:-120)));
      Object.assign(e,this.map.position(e.d));
    }else if(this.attacking)e.hp=Math.min(e.max,e.hp+e.max*.3);
    else this.damage(e,e.max*.3);
  }
  this.effects.push({x:h.x,y:h.y,size:h.radius,max:.6,life:.6,color:h.color});
  return true;
}
evolve(t,branch){
  if(this.attacking||!this.towers.includes(t)||t.level!==3||t.branch!=null||
    ![0,1].includes(branch)||!['ready','playing'].includes(this.state))return false;
  const cost=TYPES[t.type].cost;
  if(this.money<cost)return false;
  this.money-=cost;
  t.spent+=cost;
  t.branch=branch;
  this.effects.push({x:t.x,y:t.y,size:88,max:.65,life:.65,color:TYPES[t.type].color});
  return true;
}
get starRadius(){
  return this.star && this.star.bursts % 4 === 3 ? 126 : 82;
}
moveStar(direction,dt){
  if(!this.star||!['ready','playing'].includes(this.state))return;
  this.star.distance=Math.max(0,Math.min(this.map.total,this.star.distance+direction*dt*330));
}
burstStar(){
  const star=this.star;
  if(!star||!this.active||star.cooldown>0)return false;
  const {x,y}=this.map.position(star.distance),size=this.starRadius;
  const targets=this.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<=size);
  if(!targets.length)return false;
  star.cooldown=1.6;
  star.bursts++;
  star.hits+=targets.length;
  for(const e of targets){
    if(!e.starred){
      e.starred=true;
      this.money+=2;
      star.bonus+=2;
    }
    this.damage(e,e.max * (e.boss ? .06 : .20));
  }
  this.events.push({type:'star',x});
  this.effects.push({x,y,size,color:'#ffe456',max:.45,life:.45});
  return true;
}
chooseBuddy(id){
  const slot=BUDDIES.findIndex(group=>group.choices.some(c=>c.id===id));
  if(slot<0||this.state!=='ready'||this.wave<this.buddyGroups[slot].wave)return false;
  this.buddies[slot]=id;
  const base=this.attacking?powers.attack:powers.defend;
  this.powers.forEach((power,i)=>{
    power.duration=base[i].duration+(this.buddies[0]==='owl'?2:0);
  });
  return true;
}
canActivate(index){
  const choice=this.powers[index];
  if(!Number.isInteger(index)||!choice||!this.active||this.power||!this.enemies.length)return false;
  if(choice.id==='rapid')return this.towers.length>0;
  if(choice.id==='snare')return this.enemies.some(e=>e.kind!=='ember');
  return true;
}
activate(index){
  if(!this.canActivate(index))return false;
  this.power=this.powers[index];
  this.usedPowers.add(this.power.id);
  this.powerTime=this.power.duration;
  const targets=this.power.id==='rapid'?this.towers:this.enemies;
  for(const {x,y,kind} of targets){
    if(this.power.id==='snare'&&kind==='ember')continue;
    this.effects.push({x,y,size:55,life:.55,max:.55,color:this.power.color});
  }
  return true;
}
boosting(id){
  return this.active&&this.powerTime>0&&this.power?.id===id;
}
prepareRaid(){
  // A strict majority gives the town a predictable target for one wave.
  this.counter=this.difficulty==='hard'
    ? roster.find(kind=>this.lastOrder.filter(k=>k===kind).length>this.lastOrder.length/2) ?? null
    : null;
  this.budget=this.money=100+this.wave*(this.quick?25:10);
  const guards=[[1,1],[0,5],[3,6],[2,3],[1,8],[0,0],[3,7],[2,9],[1,4],[0,2]];
  const [type,pad]=guards[this.wave%guards.length];
  if(this.wave<guards.length)this.place(type,pad);
  if(this.wave>=5)this.towers[this.wave-5].level++;
}
recruit(kind){
  if(!this.attacking||this.state!=='ready'||!roster.includes(kind)||this.money<RAIDERS[kind].cost)return false;
  this.queue.push(kind);
  this.money-=RAIDERS[kind].cost;
  return true;
}
undo(index=this.queue.length-1){
  if(!this.attacking||this.state!=='ready'||!Number.isInteger(index)||index<0||index>=this.queue.length)return false;
  const [kind]=this.queue.splice(index,1);
  this.money+=RAIDERS[kind].cost;
  return true;
}
repeat(){
  if(!this.attacking||this.state!=='ready'||this.queue.length||!this.lastOrder.length)return false;
  for(const kind of this.lastOrder)this.recruit(kind);
  return true;
}
build(type,pad){const def=TYPES[type];if(this.attacking||!def||!this.map.pads[pad]||this.towers.some(t=>t.pad===pad)||this.money<def.cost||['won','lost'].includes(this.state))return false;this.money-=def.cost;this.place(type,pad);return true;}
place(type,pad){const def=TYPES[type];this.towers.push({type,pad,x:this.map.pads[pad][0],y:this.map.pads[pad][1],level:1,cooldown:0,spent:def.cost,recoil:0});return true;}
upgradeCost(t){return Math.round(TYPES[t.type].cost*(t.level===1?.75:1.2));}
upgrade(t){if(this.attacking||!this.towers.includes(t)||t.level>=3||this.money<this.upgradeCost(t))return false;let cost=this.upgradeCost(t);this.money-=cost;t.spent+=cost;t.level++;return true;}
sell(t){if(this.attacking||!this.towers.includes(t))return false;this.money+=Math.floor(t.spent*.7);this.towers.splice(this.towers.indexOf(t),1);return true;}
get bonusSlot(){
  return this.attacking&&(this.wave+1)%5===0?Math.min(7,this.queue.length):-1;
}
preview(){
  const round=this.wave+1;
  const wave=this.quick?round*2-1:round;
  const order=this.attacking?[...this.queue]:Array.from({length:7+(this.quick?round:wave)*2},(_,i)=>{
    if(this.map.signature&&wave>=2&&i%6===0)return this.map.signature;
    if(wave>=5&&i%9===5)return 'mint';
    if(wave>=3&&i%8===1)return 'spree';
    if(wave>=6&&i%7===4)return 'ember';
    if(wave>=4&&i%6===3)return 'shell';
    return wave>=3&&i%4===2?'sock':'dust';
  });
  if(this.bonusSlot>=0)order.splice(this.bonusSlot,0,'brute');
  const boss=this.quick
    ? ({3:this.map.bosses[0],5:this.map.bosses[4]})[round]
    : this.map.bosses[bossWaves.indexOf(wave)];
  if(!this.attacking&&boss){
    order[7]=boss;
    if(wave>=[Infinity,15,12,10][this.chapter])order[18]=this.map.bosses[0];
  }
  if(this.encore&&!this.attacking&&round%2===0)order.splice(4,0,this.map.bosses[(round/2-1)%5]);
  return order;
}
next(){
  if(this.state!=='ready'||(this.attacking&&!this.queue.length))return false;
  if(this.attacking)this.lastOrder=[...this.queue];
  this.queue=this.preview();
  this.power=null;
  this.powerTime=0;
  if(this.star)this.star.cooldown=0;
  if(this.hero){this.hero.used=false;this.hero.warp=0;}
  this.waveStartHearts=this.lives;
  this.arrivals=0;
  this.wave++;
  this.active=true;
  this.state='playing';
  this.spawn=.2;
  return true;
}
spawnEnemy(kind){
  const unit=RAIDERS[kind];
  if(unit.boss)this.events.push({type:'boss',kind,x:this.map.path[0][0]});
  const factor=this.attacking?1.32/Math.sqrt(this.scale):this.scale;
  const growth=this.attacking?1.42-.12*this.scale:1.155+.015*this.chapter;
  const multiplier=this.quick?(this.attacking?1.5:growth**3.05):growth;
  let hp=unit.hp*factor*Math.pow(multiplier,this.wave-1);
  let speed=unit.speed*Math.sqrt(factor);
  if(this.attacking){
    if(this.buddies[0]==='fox')speed*=1.06;
    if(this.buddies[1]==='panda'&&unit.boss)hp*=1.15;
    if(this.buddies[1]==='cat'&&!unit.boss)hp*=1.1;
  }
  this.enemies.push({...this.map.position(0),kind,boss:!!unit.boss,hp,max:hp,d:0,speed,
    reward:this.attacking?0:unit.reward,slow:0,flash:0,seed:this.time});
  this.spawn=this.attacking?.48:Math.max(.35,.95-this.wave*(.025+.002*this.chapter));
}
damage(e,n,type){
  if(e.hp<=0)return;
  n*=RAIDERS[e.kind]?.hits?.[type]??1;
  if(!n)return;
  if(type!=null&&this.hero?.id==='bear'&&nearby(this.hero,e))n*=this.attacking?.85:1.15;
  if(!this.attacking){
    if(this.buddies[1]==='panda'&&e.boss)n*=1.2;
    if(this.buddies[1]==='cat'&&!e.boss)n*=1.12;
  }
  if(this.enemies.some(a=>a!==e&&a.kind==='baron'&&a.hp>0&&Math.abs(a.d-e.d)<100))n*=.75;
  if(this.boosting('guard'))n*=.6;
e.hp-=e.kind===this.counter?n*1.6:n;e.flash=.1;if(e.hp<=0){this.money+=e.reward;this.kills++;this.defeated.add(e.kind);this.events.push({type:'pop',kind:e.kind,x:e.x,y:e.y,value:e.reward});this.effects.push({x:e.x,y:e.y,life:.45,max:.45,color:'#ffe0a4',size:30,reward:e.reward});}}
update(dt){if(['won','lost'].includes(this.state))return;this.time+=dt;if(this.hero)advanceHero(this.hero,dt);this.effects.forEach(e=>e.life-=dt);this.effects=this.effects.filter(e=>e.life>0);if(!this.active)return;
if(this.star)this.star.cooldown=Math.max(0,this.star.cooldown-dt);
this.spawn-=dt;if(this.queue.length&&this.spawn<=0){this.spawnEnemy(this.queue.shift());}
for(const e of this.enemies){if(e.hp<=0)continue;e.slow=Math.max(0,e.slow-dt);e.flash=Math.max(0,e.flash-dt);
const chilled=this.boosting('snare')&&e.kind!=='ember';
let pace=chilled?.3:e.slow>0?.45:1;
if(this.hero?.id==='bunny'&&nearby(this.hero,e))pace*=this.attacking?1.15:.85;
if(e.kind==='blob'&&!chilled&&!e.slow)e.hp=Math.min(e.max,e.hp+e.max*.02*dt);
const frenzy=e.kind==='sour'&&e.hp<e.max/2?1.5:1;
e.d+=e.speed*frenzy*pace*(this.boosting('rush')?1.5:1)*dt;
Object.assign(e,this.map.position(e.d));if(e.d>=this.map.total){this.arrivals++;e.hp=0;this.lives-=e.boss?3:1;this.events.push({type:'leak'});}}
this.enemies=this.enemies.filter(e=>e.hp>0);if(this.lives<=0){this.lives=0;this.state=this.attacking?'won':'lost';this.active=false;return;}
const reload=(!this.attacking&&this.buddies[0]==='fox'?1.08:1)*(this.boosting('rapid')?1.6:1);
for(const t of this.towers){
  let speed=reload;
  if(this.encore&&this.attacking)speed*=1.12;
  if(this.hero?.id==='fox'&&nearby(this.hero,t)){
    speed*=this.hero.warp>0?(this.attacking?0:2):(this.attacking?.85:1.15);
  }
  t.cooldown-=dt*speed;
  t.recoil=Math.max(0,t.recoil-dt*4);
  if(!speed||t.cooldown>0)continue;
  const def=TYPES[t.type],stats=towerStats(t,def);
  const targets=this.enemies.filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<stats.range).sort((a,b)=>b.d-a.d);
  if(!targets.length)continue;
  t.cooldown=stats.interval;
  t.recoil=1;
  for(const target of targets.slice(0,stats.count)){
    this.shots.push({...stats,x:t.x,y:t.y,startX:t.x,startY:t.y,target,speed:t.type===1?650:490,
      damage:stats.damage*(target.boss?stats.boss:1),type:t.type,color:def.color});
  }
  this.events.push({type:'shoot',tower:t.type,x:t.x});
}
if(this.hero)this.hero.warp=Math.max(0,this.hero.warp-dt);
for(const s of this.shots){let e=s.target,dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);if(d<s.speed*dt+8){s.hit=true;
if(e.hp>0||TYPES[s.type].splash)this.events.push({type:'impact',tower:s.type,x:e.x});
if(TYPES[s.type].splash){for(const a of this.enemies)if(Math.hypot(a.x-e.x,a.y-e.y)<(s.splash??65))this.damage(a,s.damage,s.type);this.effects.push({x:e.x,y:e.y,life:.3,max:.3,color:'#fbc974',size:s.splash??65});}else if(e.hp>0){this.damage(e,s.damage,s.type);if(s.type===2){for(const a of this.enemies)if(Math.hypot(a.x-e.x,a.y-e.y)<(s.chill??65)&&a.kind!=='ember')a.slow=Math.max(a.slow,s.duration??2);this.effects.push({x:e.x,y:e.y,life:.4,max:.4,color:'#a4efff',size:s.chill??55});}}}else{s.x+=dx/d*s.speed*dt;s.y+=dy/d*s.speed*dt;}}
this.powerTime=this.powerTime<=dt+1e-9?0:this.powerTime-dt;
this.shots=this.shots.filter(s=>!s.hit);this.enemies=this.enemies.filter(e=>e.hp>0);if(!this.queue.length&&!this.enemies.length){this.active=false;this.shots=[];if(this.attacking){
  this.state=this.wave===this.mode.waves?'lost':'ready';
  if(this.state==='ready'){this.prepareRaid();this.events.push({type:'raidEnd',arrivals:this.arrivals});}
  return;
}
let bonus=55+this.wave*7;this.money+=bonus;this.events.push({type:'clear',value:bonus});this.state=this.wave===this.mode.waves?'won':'ready';}}
}
