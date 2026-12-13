import {HEROES,EVOLUTIONS,towerStats} from './adventure.js';
import {drawIslands} from './islands.js';
import {stickers,stickerBook,progressKey,hasIslandWin} from './stickers.js';
import {createEffects,shots} from './effects.js';
import {soundtrack} from './music.js';
import {Game,MODES,PICKS,SPECIALS,RAIDERS,TYPES,LEVELS} from './engine.js';import {createRenderer,worldPoint,createModelPreviews} from './render.js';
const $=s=>document.querySelector(s),canvas=$('#game');let draw;
import {meadow,portraits,candyIcon} from './meadow.js';
let game=new Game();
const flat=!canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(flat){
  draw=meadow(canvas);
  $('.camera-tools').hidden=true;
  $('.bottom-note span:last-child').textContent='1–4 select · Space pause · N start wave';
}else draw=createRenderer(canvas);
let selected=-1,inspected=null,paused=false,speed=1,started=false,muted=!enabled("sound"),hover=-1,toastTimer=0,frame=0,last=0,terminal=false,audio;
function enabled(key){
  try{return localStorage.getItem('stuffy.'+key)!=='off';}catch{return true;}
}
let musicOn=enabled('music'),mix,effects;
function unlockAudio(){
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    effects??=createEffects(audio);
    if(musicOn&&!mix)mix=soundtrack(audio);
  }catch{ /* The game also runs without Web Audio. */ }
}
function syncMusic(){
  mix?.(musicOn&&started&&!album.open&&!paused&&!terminal&&!document.hidden,game.active);
}
function audioButton(id,on){
  const button=$('#'+id);
  button.setAttribute('aria-pressed',String(on));
  button.title=(on?'Mute ':'Enable ')+button.getAttribute('aria-label').toLowerCase();
  button.textContent=id==='music'?'♫':on?'🔊':'🔇';
}
function sound(name,x,pitch){
  if(!muted&&!paused&&!document.hidden)effects?.play(name,x,pitch);
}
function battleSound(ev){
  switch(ev.type){
    case 'star': sound('score',ev.x);break;
    case 'shoot': sound(shots[ev.tower],ev.x);break;
    case 'impact': sound(ev.tower===0?'burst':'hit',ev.x);break;
    case 'boss': sound('boss',ev.x);toast(RAIDERS[ev.kind].name+' arrives!');break;
    case 'pop': sound(RAIDERS[ev.kind].boss?'break':'pop',ev.x);break;
    case 'raidEnd': sound(ev.arrivals?'clear':'undo');break;
    case 'leak':
      sound(game.attacking?'score':'leak',1154);
      toast(game.attacking?'Your crew reached Town Hall!':'A guest slipped through! Town hearts lost.');
      break;
    case 'clear':
      if(game.state!=='won')sound('clear');
      toast(`Wave stitched up! +${ev.value} bonus buttons`);
      break;
  }
  if((ev.type==='raidEnd'||ev.type==='clear')&&game.buddyGroups.some(group=>group.wave===game.wave)){
    openBuddies();
  }
}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600);}
function raidUI(){
  const ready=game.state==='ready';
  $('#next').disabled=!ready||!game.queue.length;
  $('#next').textContent=game.active?'ON THE MARCH':'SEND WAVE ➜';
  $('#waveHint').textContent=game.active?(game.queue.length+game.enemies.length)+' remaining':'Wave '+(game.wave+1)+((game.wave+1)%5?'':' + Brute');
  $('#status').textContent=game.active?'Reach Town Hall!':game.wave?recap():'Tap cards to add · Tap lineup to refund';
  $('#undo').disabled=paused||!ready||!game.queue.length;
  $('#repeat').disabled=paused||!ready||!!game.queue.length||!game.lastOrder.length;
  $('#scout').textContent=game.counter
    ? RAIDERS[game.counter].short+' takes 60% extra damage'
    : ready?'Lineup · '+game.queue.length:'On deck';
  const order=$('#order');
  const units=ready?game.preview():game.queue;
  const key=[ready,paused,...units].join('/');
  if(order.dataset.key!==key){
    order.dataset.key=key;
    let index=0;
    order.replaceChildren(...units.map((kind,position)=>{
      const free=ready&&position===game.bonusSlot;
      const editable=ready&&!free&&!paused;
      const chip=document.createElement(editable?'button':'span');
      chip.className='unit '+kind;
      chip.textContent=RAIDERS[kind].short+(free?' · free':editable?' ×':'');
      if(editable){
        const slot=index++;
        chip.setAttribute('aria-label',`Remove ${RAIDERS[kind].short} at position ${slot+1}`);
        chip.onclick=()=>{if(!paused&&game.undo(slot)){sound("undo");updateUI();}};
      }
      return chip;
    }));
    if(!units.length)order.textContent=ready?'Pick attackers below':'All units deployed';
    order.scrollLeft=ready?order.scrollWidth:0;
  }
  document.querySelectorAll('.card').forEach((el,i)=>{
    el.disabled=paused||!ready||game.money<RAIDERS[PICKS[i]].cost;
  });
}
function scoutWave(){
  if(!started||game.attacking)return;
  const ready=game.state==='ready';
  $('#scout').textContent=ready?'Wave '+(game.wave+1):'Remaining';
  const kinds=ready?game.preview():[...game.queue,...game.enemies.map(e=>e.kind)];
  const counts={};
  for(const kind of kinds)counts[kind]=(counts[kind]||0)+1;
  const order=$('#order');
  const key=JSON.stringify(counts);
  if(order.dataset.key===key)return;
  order.dataset.key=key;
  order.replaceChildren(...Object.entries(counts).map(([kind,count])=>{
    const chip=document.createElement('span');
    chip.className='unit '+kind;
    chip.textContent=count+' × '+RAIDERS[kind].short;
    return chip;
  }));
}
function recap(){
  const lost=game.waveStartHearts-game.lives;
  return `Wave ${game.wave} · ${game.arrivals} through · ${lost} ♥ lost`;
}
function usePower(index){
  if(paused||!$('#overlay').hidden||!game.activate(index))return;
  sound(game.power.id);
  toast(game.power.detail+' for '+game.power.duration+' seconds');
  updateUI();
}
const market=$('#market');
function showOffers(){
  $('#wallet').textContent=game.attacking
    ? '✿ '+game.money+' buttons · Tap to recruit · Bosses take 3 ♥'
    : 'Scout their weaknesses · Bosses take 3 ♥';
  $('#offers').replaceChildren(...SPECIALS.map(kind=>{
    const unit=RAIDERS[kind];
    const item=document.createElement(game.attacking?'button':'div');
    item.className='offer';
    if(game.attacking){
      item.disabled=unit.cost>game.money;
      item.onclick=()=>{
        if(game.recruit(kind)){
          sound(kind);
          market.close();
          updateUI();
        }
      };
    }
    item.innerHTML=`<span><small>${unit.boss?'BOSS':'RUNNER'} ${game.attacking?' · ✿ '+unit.cost:''}</small>
      <strong>${unit.name}</strong>${unit.role}</span>`;
    item.prepend(candyIcon(kind));
    return item;
  }));
  market.showModal();
}
$('#shop').onclick=()=>{if(!paused&&game.state==='ready')showOffers();};
$('#done').onclick=()=>market.close();
const buddyBook=$('#buddyBook');
function refreshPowers(){
  game.powers.forEach((power,i)=>{
    const button=$('#power'+i);
    button.textContent=(i?'E':'Q')+' · '+power.name+' · '+power.duration+'s';
    button.title=power.detail+' for '+power.duration+' seconds';
    button.onclick=()=>usePower(i);
  });
}
function buddyStatus(){
  const button=$('#buddies');
  button.hidden=game.state!=='ready'||game.wave<game.buddyGroups[0].wave;
  button.disabled=paused;
  if(button.hidden)return;
  const key=game.wave+':'+game.buddies.join('/');
  if(button.dataset.key===key)return;
  button.dataset.key=key;
  button.replaceChildren('Buddies');
  button.title=game.buddyGroups.flatMap(group=>group.choices).filter(c=>game.buddies.includes(c.id))
    .map(c=>c.name+' · '+(game.attacking?c.attack:c.defend)).join(' / ')||'Pick a buddy';
  for(const id of game.buddies)if(id)button.append(candyIcon(id));
  if(game.buddyGroups.some((group,i)=>game.wave>=group.wave&&!game.buddies[i]))button.append(' +');
}
function openBuddies(){
  if(game.state!=='ready'||paused||buddyBook.open)return;
  const choices=$('#buddyChoices');
  choices.replaceChildren();
  const bossCount=game.preview().filter(kind=>RAIDERS[kind].boss).length;
  $('#buddyHint').textContent=game.attacking
    ? 'Pick a friend to help your whole crew.'
    : 'Wave '+(game.wave+1)+' · '+(bossCount?bossCount+' boss'+(bossCount>1?'es':'')+' coming!':'Regular attackers only.');
  game.buddyGroups.forEach(({wave,label,choices:options},slot)=>{
    const heading=document.createElement('h3');
    if(game.wave<wave){
      heading.textContent='★ Two more friends arrive after wave '+wave;
      choices.append(heading);
      return;
    }
    heading.textContent=label+' · Pick one';
    const row=document.createElement('div');
    row.className='buddyRow';
    for(const option of options){
      const card=document.createElement('button');
      card.setAttribute('aria-pressed',String(game.buddies[slot]===option.id));
      card.innerHTML=`<strong>${option.name}</strong><span>${game.attacking?option.attack:option.defend}</span>`;
      card.prepend(candyIcon(option.id));
      card.onclick=()=>{
        if(game.buddies[slot]===option.id||!game.chooseBuddy(option.id))return;
        for(const sibling of row.children)sibling.setAttribute('aria-pressed',String(sibling===card));
        sound('upgrade');
        celebrate(card);
        refreshPowers();
        buddyStatus();
      };
      row.append(card);
    }
    choices.append(heading,row);
  });
  if(game.buddyGroups.some(group=>group.wave===game.wave)){
    const summary=document.createElement('p');
    summary.textContent=recap();
    choices.append(summary);
  }
  buddyBook.showModal();
  buddyBook.scrollTop=0;
}
$('#buddies').onclick=openBuddies;
$('#buddyDone').onclick=()=>buddyBook.close();

function powerUI(){
  buddyStatus();
  $('#shop').hidden=game.state!=='ready';
  $('#shop').disabled=paused;
  $('#shop').textContent=game.attacking?'Bosses +':'Candy guide';
  $('#powers').hidden=!game.active;
  $('#repeat').hidden=$('#undo').hidden=!game.attacking||game.active;
  if(!game.active)return;
  $('#charge').textContent=!game.power?'Pick one':game.powerTime>0
    ? game.power.name+' · '+game.powerTime.toFixed(1)+'s':'Used this wave';
  game.powers.forEach((power,i)=>{
    const button=$('#power'+i);
    button.disabled=paused||!game.canActivate(i);
    button.classList.toggle('running',game.boosting(power.id));
  });
}
function updateUI(){heroUI();refreshInspector();starUI();if(started&&!terminal)collect();syncMusic();powerUI();scoutWave();$('#lives').textContent=game.lives;$('#money').textContent=game.money;$('#wave').textContent=`${game.wave} / ${game.mode.waves}`;if(game.attacking)return raidUI();$('#next').disabled=game.active||['won','lost'].includes(game.state);$('#next').innerHTML=game.active?'WAVE IN PROGRESS':game.wave===0?'START WAVE <span>➜</span>':'NEXT WAVE <span>➜</span>';$('#waveHint').textContent=game.active?`${game.enemies.length+game.queue.length} uninvited guests left`:game.wave===game.mode.waves?'You did it, stitch by stitch!':`Wave ${game.wave+1}${game.preview().some(k=>RAIDERS[k].boss)?' · Boss incoming!':' · Ready when you are'}`;$('#status').textContent=paused?'Take a breather. Your pals will wait.':game.active?'Hold the line, little heroes!':selected>=0?`${TYPES[selected].name}: click a + pad to build.`:game.wave?recap():'A little preparation goes a long way.';document.querySelectorAll('.card').forEach((el,i)=>{el.classList.toggle('selected',selected===i);el.setAttribute('aria-pressed',selected===i);});$('#hint').textContent=selected>=0?TYPES[selected].role+' · click an empty pad':'Pick a pal. Find a perfect spot.';}
function select(i){
  if(paused||!started)return;
  movingHero=false;
  if(game.attacking){
    if(game.recruit(PICKS[i])){sound(PICKS[i]);updateUI();}
    return;
  }
selected=selected===i?-1:i;inspected=null;$('#inspector').hidden=true;sound('select',660,[1,1.125,1.25,1.5][i]);updateUI();}
function cards(){
const units=game.attacking?PICKS.map(k=>RAIDERS[k]):TYPES;
$('#cards').innerHTML=units.map((t,i)=>`<button class="card" data-type="${i}" aria-pressed="false" title="${t.name||t.short}: ${t.role}. Cost ${t.cost} buttons."><span class="key">${i+1}</span><div class="portrait" aria-hidden="true"></div><strong>${t.short}</strong><small>${t.role}</small><span class="price">✿ ${t.cost}</span></button>`).join('');document.querySelectorAll('.card').forEach(el=>el.onclick=()=>select(+el.dataset.type));
if(flat)portraits($('#cards'),game.attacking);
else createModelPreviews($('#cards'),game.attacking?PICKS:null);
}
$('#repeat').onclick=()=>{if(!paused&&game.repeat()){sound("select");updateUI();}};
$('#undo').onclick=()=>{if(!paused&&game.undo()){sound("undo");updateUI();}};
let heroId='bear',movingHero=false,encore=false;
function heroPicker(){
  const box=$('#heroes');
  box.replaceChildren();
  for(const hero of HEROES){
    const option=document.createElement('button');
    option.append(candyIcon(hero.id),hero.name);
    option.setAttribute('aria-pressed',String(heroId===hero.id));
    option.onclick=()=>{heroId=hero.id;heroPicker();};
    box.append(option);
  }
  const h=HEROES.find(entry=>entry.id===heroId);
  $('#heroInfo').textContent=h.power+' · '+h[$('#team').value==='attack'?'attack':'defend'];
}
function heroUI(){
  if(!started)return;
  const h=game.hero;
  $('#moveHero').setAttribute('aria-pressed',String(movingHero));
  $('#moveHero').textContent=movingHero?'Tap a spot · Cancel':'Move '+h.name;
  $('#ultimate').textContent=h.power+(h.used?' ✓':' · F');
  $('#ultimate').disabled=paused||!game.active||h.used;
  $('#heroTip').textContent=movingHero?'Tap anywhere on the field to move.':h.warp>0?'Time Warp · '+Math.ceil(h.warp)+'s':
    h.used?'Recharges next wave':h[game.attacking?'attack':'defend'];
}
$('#moveHero').onclick=()=>{
  if(paused||terminal)return;
  movingHero=!movingHero;
  selected=-1;inspected=null;showInspector();updateUI();
};
function ultimate(){
  if(paused||terminal||!game.active||game.hero.used)return;
  if(!game.heroPower()){
    toast(game.hero.id==='fox'?'Move closer to a defender.':game.attacking&&game.hero.id==='bear'?'Find a hurt friend inside the ring.':'Move closer to the marching crew.');
    return;
  }
  sound('upgrade');toast(game.hero.power+'!');updateUI();
}
$('#ultimate').onclick=ultimate;
function refreshInspector(){
  if(!inspected)return;
  for(const button of document.querySelectorAll('#inspector [data-cost]')){
    button.disabled=paused||game.money<Number(button.dataset.cost);
  }
}
function showInspector(){
  const panel=$('#inspector'),t=inspected;
  panel.hidden=!t;
  if(!t)return;
  const def=TYPES[t.type],stats=towerStats(t,def),branches=EVOLUTIONS[t.type];
  const path=branches[t.branch];
  const options=t.level<3
    ? `<button class="action upgrade" data-cost="${game.upgradeCost(t)}">Upgrade · ✿ ${game.upgradeCost(t)}</button>`
    :path?`<strong>★ ${path.name} · ${path.detail}</strong>`
    :`<b>Evolve · Pick one</b>${branches.map((option,i)=>`<button class="action evolve" data-cost="${def.cost}" data-branch="${i}">${option.name} · ✿ ${def.cost}<small>${option.detail}</small></button>`).join('')}`;
  panel.innerHTML=`<button class="close" aria-label="Close tower details">×</button>
    <h3>${def.name}</h3><small>Level ${t.level} / 3 · ${def.role}</small>
    <p>Damage ${Math.round(stats.damage)} · Range ${stats.range}</p>${options}
    <button class="action sell" data-cost="0">Sell · ✿ ${Math.floor(t.spent*.7)}</button>`;
  panel.querySelector('.close').onclick=()=>{inspected=null;showInspector();};
  for(const el of panel.querySelectorAll('[data-cost]'))el.onclick=()=>{
    if(paused||terminal)return;
    if(el.classList.contains('sell')){
      if(game.sell(t)){inspected=null;sound('sell',t.x);}
    }else if(el.dataset.branch==null?game.upgrade(t):game.evolve(t,+el.dataset.branch)){
      sound('upgrade',t.x);
      toast(t.branch!=null?branches[t.branch].name+' evolved!':t.level===3?'Choose an evolution!':'Defender upgraded!');
    }
    showInspector();updateUI();
  };
  refreshInspector();
}
function coords(e){return flat?draw.point(e):worldPoint(canvas,e);}
function padAt(p){let best=-1,dist=Infinity;game.map.pads.forEach(([x,y],i)=>{let d=Math.hypot(x-p.x,(y-p.y)*1.3);if(d<55&&d<dist){best=i;dist=d;}});return best;}
canvas.addEventListener('pointermove',e=>{hover=padAt(coords(e));canvas.style.cursor=hover>=0?'pointer':'default';});canvas.addEventListener('pointerleave',()=>hover=-1);canvas.addEventListener('click',e=>{if(!started||paused||terminal)return;
const p=coords(e);
if(movingHero||game.attacking){
  game.moveHero(p.x,p.y);
  movingHero=false;updateUI();return;
}
let i=padAt(p),t=draw.pickTower(e)||game.towers.find(t=>t.pad===i);if(t){selected=-1;inspected=t;showInspector();updateUI();return;}if(i<0){if(!inspected&&selected<0)game.moveHero(p.x,p.y);inspected=null;showInspector();return;}if(selected<0){toast('Choose a plush pal below first.');return;}if(game.build(selected,i)){sound('build',game.map.pads[i][0]);toast(`${TYPES[selected].name} reporting for cuddly duty!`);selected=-1;updateUI();}else toast('You need more buttons for that defender.');});
function next(){if(paused){toast('Resume the game to start a wave.');return;}if(started&&game.next()){sound('wave');toast(game.attacking?'Your wave is on the move!':'Wave '+game.wave+' is on the move!');updateUI();}}
$('#next').onclick=next;$('#speed').onclick=()=>{speed=speed===1?2:speed===2?3:1;$('#speed').textContent=speed+'×';};function togglePause(){if(!started||['won','lost'].includes(game.state)||!$('#overlay').hidden)return;paused=!paused;if(!paused)unlockAudio();else effects?.stop();document.querySelector('#field').classList.toggle('paused',paused);$('#pause').textContent=paused?'▶':'Ⅱ';$('#pause').setAttribute('aria-label',paused?'Resume game':'Pause game');updateUI();}$('#pause').onclick=togglePause;
for(const id of ['music','sound']){
  audioButton(id,id==='music'?musicOn:!muted);
  $('#'+id).onclick=()=>{
    if(id==='music')musicOn=!musicOn;
    else {muted=!muted;if(muted)effects?.stop();}
    const on=id==='music'?musicOn:!muted;
    try{localStorage.setItem('stuffy.'+id,on?'on':'off');}catch{}
    audioButton(id,on);
    if(on)unlockAudio();
    syncMusic();
    if(id==='sound'&&on)sound('select');
  };
}

let storage;
try{storage=window.localStorage;}catch{}
const book=stickerBook(storage),album=$('#album');
let earnedHere=[],prizeTimer;
function paintBadge(){
  const badge=$('#badge');
  const count=book.owned.size+'/'+stickers.length;
  if($('#collection'))$('#collection').textContent='★ Sticker book · '+count;
  badge.replaceChildren(book.favorite?candyIcon(book.favorite):'★',count);
  badge.title=book.next(game.chapter)?.goal(game.attacking)||'All three stickers collected!';
}
function openBook(){
  const attacking=started?game.attacking:$('#team').value==='attack';
  const chapter=started?game.chapter:$('#level').selectedIndex;
  const pages=$('#pages');
  pages.replaceChildren();
  $('#albumTitle').textContent='My sticker book · '+book.owned.size+'/'+stickers.length;
  $('#bookTip').textContent=(book.complete?'All stickers collected! ':attacking?'Attacker goals. ':'Defender goals. ')+'Tap a sticker you earned to wear it.';
  for(let step=0;step<LEVELS.length;step++){
    const i=(chapter+step)%LEVELS.length;
    const title=document.createElement('h3');
    title.textContent=(i+1)+' · '+LEVELS[i].name;
    const row=document.createElement('div');
    row.className='stickerRow';
    for(const item of stickers.filter(s=>s.chapter===i)){
      const has=book.owned.has(item.id);
      const card=document.createElement('button');
      card.disabled=!has;
      card.setAttribute('aria-pressed',String(book.favorite===item.id));
      card.innerHTML=`<strong>${item.name}</strong><span>${has?(book.favorite===item.id?'★ Wearing':'Pin to badge'):item.goal(attacking)}</span>`;
      card.prepend(candyIcon(item.id));
      card.onclick=()=>{
        if(book.pin(item.id)){
          paintBadge();
          sound('select');
          for(const other of pages.querySelectorAll('button:enabled')){
            other.setAttribute('aria-pressed',String(other===card));
            other.querySelector('span').textContent=other===card?'★ Wearing':'Pin to badge';
          }
        }
      };
      row.append(card);
    }
    pages.append(title,row);
  }
  album.showModal();
  effects?.stop();
  syncMusic();
  album.scrollTop=0;
}
function celebrate(node){
  if(!node.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(let i=0;i<20;i++){
    const piece=document.createElement('i');
    piece.className='sprinkle';
    piece.style.background=['#ffd257','#f68d86','#8ce7da','#c9a3ff'][i%4];
    const angle=i*Math.PI/10;
    node.append(piece);
    const move=piece.animate([
      {transform:'translate(0,0)',opacity:1},
      {transform:`translate(${Math.cos(angle)*115}px,${Math.sin(angle)*85}px) rotate(240deg)`,opacity:1,offset:.55},
      {transform:`translate(${Math.cos(angle)*150}px,${Math.sin(angle)*90+85}px) rotate(480deg)`,opacity:0}
    ],{duration:950,delay:i%4*30});
    move.onfinish=()=>piece.remove();
  }
}
function collect(){
  const fresh=book.collect(game);
  if(!fresh.length)return;
  earnedHere.push(...fresh);
  paintBadge();
  $('.location small').textContent=$('#badge').title;
  if(['won','lost'].includes(game.state))return;
  const prize=$('#prize');
  prize.replaceChildren(...fresh.map(s=>candyIcon(s.id)),'★ '+fresh.map(s=>s.name).join(' + ')+' earned!');
  prize.hidden=false;
  sound('upgrade');
  celebrate(prize);
  clearTimeout(prizeTimer);
  prizeTimer=setTimeout(()=>prize.hidden=true,3000);
}
$('#collection').onclick=openBook;
$('#badge').onclick=openBook;
$('#closeBook').onclick=()=>album.close();
album.onclose=()=>{if(started&&!terminal&&document.hidden&&!paused)togglePause();else syncMusic();};
album.addEventListener('cancel',e=>e.stopPropagation());
paintBadge();

let modeId='campaign';
const cleared=new Set();
function islandWon(i){
  return hasIslandWin(modeId,$('#team').value,$('#difficulty').value,i,cleared,key=>localStorage.getItem(key));
}
drawIslands($('#islands'),i=>{$('#level').selectedIndex=i;previewLevel();});
const treasure=document.createElement('button');
treasure.id='treasure';
$('#islands').append(treasure);
let prism=false;
function paintTreasure(){
  treasure.textContent=prism?'✦ Prism gems ✓':'✧';
  treasure.setAttribute('aria-label',prism?'Remove prism gems':'Discover a hidden treasure');
  treasure.setAttribute('aria-pressed',String(prism));
}
try{prism=localStorage.getItem('stuffy.prism')==='1';}catch{}
paintTreasure();
treasure.onclick=()=>{
  prism=!prism;
  paintTreasure();
  try{localStorage.setItem('stuffy.prism',prism?'1':'0');}catch{}
};
function refreshLevels(){
  const picker=$('#level');
  const index=Math.max(0,picker.selectedIndex);
  picker.replaceChildren(...LEVELS.map((map,i)=>{
    const won=islandWon(i);
    return new Option(`${i+1}. ${map.name}${won?' ✓':''}`,i);
  }));
  picker.selectedIndex=index;
  previewLevel();
}
function previewLevel(){
  const index=$('#level').selectedIndex;
  const map=LEVELS[index];
  document.querySelectorAll('.isle').forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===index));
    button.classList.toggle('won',islandWon(i));
  });
  $('#encore').disabled=!islandWon(index);
  $('#encore').checked=false;
  $('#challenge').textContent=$('#encore').disabled?'Win here to unlock Encore':
    $('#team').value==='attack'?'Encore · Town reloads 12% faster':'Encore · Extra boss every even wave';
  const quick=modeId==='quick';
  const attacking=$('#team').value==='attack';
  $('#terrain').textContent=!quick?map.terrain:attacking?'Final wave · Free Brute':
    'Bosses · '+RAIDERS[map.bosses[0]].short+' & '+RAIDERS[map.bosses[4]].short;
  const goal=book.next($('#level').selectedIndex);
  $('#goal').textContent=goal?'★ '+goal.goal($('#team').value==='attack'):'★ All three stickers collected!';
  const c=$('#route').getContext('2d');
  c.setTransform(300/1320,0,0,126/620,0,0);
  c.fillStyle=map.tiles[1];
  c.fillRect(0,0,1320,620);
  c.beginPath();
  for(const [x,y] of map.path)c.lineTo(x,y);
  c.lineCap=c.lineJoin='round';
  c.strokeStyle=map.lane;
  c.lineWidth=62;
  c.stroke();
  for(const [x,y] of map.pads){
    c.beginPath();c.arc(x,y,30,0,Math.PI*2);c.fillStyle='#244b40';c.fill();
  }
  c.fillStyle='#b65146';
  c.fillRect(1104,84,100,100);
}
$('#level').onchange=previewLevel;
$('#difficulty').onchange=refreshLevels;
function updateSetup(){
  heroPicker();
  refreshLevels();
  const {waves,hearts}=MODES[modeId];
  $('#intro').textContent=$('#team').value==='coop'
    ? `Share ${hearts} hearts for ${waves} waves. P1 builds. P2 steers the star with ← → and holds ↓ to burst. Touch buttons work too!`
    : $('#team').value==='attack'
    ? `Choose your attackers and take all ${hearts} town hearts in ${waves} waves.`
    : `Place defenders and protect ${hearts} town hearts for ${waves} waves.`;
}
const modeButtons=document.querySelectorAll('[data-mode]');
for(const button of modeButtons)button.onclick=()=>{
  modeId=button.dataset.mode;
  for(const option of modeButtons)option.setAttribute('aria-pressed',String(option===button));
  updateSetup();
};
$('#team').onchange=updateSetup;
updateSetup();
try{
  const saved=JSON.parse(sessionStorage.getItem('stuffy.return'));
  sessionStorage.removeItem('stuffy.return');
  if(saved&&LEVELS[saved.index]&&Object.hasOwn(MODES,saved.modeId)){
    if(HEROES.some(h=>h.id===saved.heroId))heroId=saved.heroId;
    $('#level').selectedIndex=saved.index;
    $('#team').value=saved.team;
    $('#difficulty').value=saved.difficulty[0].toUpperCase()+saved.difficulty.slice(1);
    for(const option of modeButtons)if(option.dataset.mode===saved.modeId)option.click();
  }
}catch{ /* The menu also works without session storage. */ }
function startLevel(index,team,difficulty){
  game=new Game(team,difficulty,LEVELS[index],modeId,{hero:heroId,encore});
  game.hero.prism=prism;
  movingHero=false;
  $('#heroBar').hidden=false;
  starInputs.clear();
  $('#duo').hidden=!game.star;
  if(game.star)$('.objective strong').textContent='P1 · Build defenders';
  refreshPowers();
  earnedHere=[];
  $('#prize').hidden=true;
  $('#badge').hidden=false;
  paintBadge();
  if(flat)draw=meadow(canvas,game.map);
  else draw.resetView();
  selected=hover=-1;
  inspected=null;
  showInspector();
  terminal=paused=false;
  speed=1;
  $('#speed').textContent='1×';
  clearTimeout(toastTimer);
  $('#toast').classList.remove('show');
  $('.location span').textContent=(`${game.mode.name} ${index+1} · ${team} · ${difficulty}`).toUpperCase();
  $('.location strong').textContent=game.map.name+(encore?' ★ Encore':'');
  $('.location small').textContent=$('#badge').title;
  $('#overlay').hidden=true;
}
function begin(){
  if(started)return;
  encore=$('#encore').checked;
  startLevel($('#level').selectedIndex,$('#team').value,$('#difficulty').value.toLowerCase());
  $('#lineup').hidden=false;
  $('#undo').hidden=$('#repeat').hidden=!game.attacking;
  if(game.attacking){
    $('.objective strong').textContent='Reach Town Hall';
    $('#hint').textContent=`Take all ${game.mode.hearts} hearts in ${game.mode.waves} waves.`;

    $('#cards').setAttribute('aria-label','Recruit attackers');
    canvas.setAttribute('aria-label','Battlefield. Queue attackers below and send a wave.');
  }
  started=true;
  unlockAudio();
  $('#overlay').hidden=true;
  cards();
  sound('clear');
  toast(game.star?'P1 builds · P2 steers the star along the road':game.attacking?'Choose attackers below. Spend your buttons each wave!':'Build a few pals, then start wave 1.');
  updateUI();
}
$('#play').onclick=begin;
function dialog(html){$('#overlay').innerHTML=`<div class="dialog">${html}</div>`;$('#overlay').hidden=false;}
$('#help').onclick=()=>{if(!started||terminal)return;let wasPaused=paused;paused=true;effects?.stop();syncMusic();dialog(`<h2>Battle guide</h2><p>${game.attacking?
'Tap cards repeatedly to set marching order. Tap a queued unit to refund it. Repeat restores the last lineup when empty. On Hard, any unit making up more than half your picks takes 60% more damage next wave. Spend your budget before sending each wave. Buttons reset and town defenses grow each round. Take all '+game.mode.hearts+' hearts by wave '+game.mode.waves+'.':
'Choose a defender and tap a + pad. Tap a defender to upgrade or sell. Earn buttons for each defeat and keep at least one heart through wave '+game.mode.waves+'.'}</p>
${game.star?'<p>P1 builds and uses powers. P2 holds ← or → to steer along the road. Hold ↓ to burst when enemies enter the ring. Each new enemy hit earns 2 shared buttons. Every fourth burst has a bigger ring!</p>':''}
<p>Tap Move or press M, then tap the field to guide your hero. Use F for a special move once per wave. ${game.hero[game.attacking?'attack':'defend']} ${game.attacking?'':'Tap a level 3 defender to choose one permanent evolution.'}</p>
<p>After waves 1 and ${game.mode.secondBuddy}, pick a buddy. Tap Buddies between waves to switch.</p>
<p>Choose one power per wave once enemies appear. ${game.powers.map((p,i)=>(i?'E':'Q')+' · '+p.name+' — '+p.detail+' for '+p.duration+' seconds.').join(' ')}</p>
<p>Dust is cheap but fragile. Sock runs fast but can be chilled. Shell resists splash but takes extra Ranger damage. Ember ignores chill but takes extra splash damage. Open the candy guide or Bosses + between waves to see special abilities. Bosses take three hearts each. Attackers also get a free Brute every fifth wave.</p>
<button id="closeHelp">GOT IT</button><button id="restart">NEW GAME</button>`);
$('#restart').onclick=()=>location.reload();
$('#closeHelp').onclick=()=>{$('#overlay').hidden=true;paused=wasPaused;syncMusic();};};$('.brand').onclick=e=>{e.preventDefault();$('#help').click();};
document.addEventListener('keydown',e=>{if(!started||market.open||buddyBook.open||album.open||!$('#overlay').hidden)return;if(e.code==='Space'){e.preventDefault();togglePause();}if(e.key==='Escape'){movingHero=false;selected=-1;inspected=null;showInspector();updateUI();}if(/^[1-4]$/.test(e.key))select(+e.key-1);if(e.key.toLowerCase()==='n')next();
if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(e.code==='KeyF')ultimate();
  if(e.code==='KeyM')$('#moveHero').click();
  if(e.code==='KeyQ')usePower(0);
  if(e.code==='KeyE')usePower(1);
}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!paused&&$('#overlay').hidden)togglePause();});
function finish(){
  collect();
  $('#prize').hidden=true;
  terminal=true;
  effects?.stop();
  syncMusic();
  const won=game.state==='won',index=LEVELS.indexOf(game.map);
  const team=game.team;
  if(won){
    cleared.add(progressKey(modeId,team,game.difficulty,index));
    try{localStorage.setItem(progressKey(game.modeId,team,game.difficulty,index),'1');}catch{}
  }
  sound(won?'victory':'defeat');
  const next=won&&index+1<LEVELS.length;
  dialog(`<div class="big-icon">${won?'🏆':'🧸'}</div>
    <strong>${game.mode.name} · ${game.difficulty}</strong><h2>${game.map.name}</h2><p>${won?'Victory!':'Try again'} · ${recap()}<br>${game.lives} town hearts left</p>
    ${game.star?`<p>P1 · ${game.towers.length} defenders guarding town<br>P2 · ${game.star.hits} star hits · ${game.star.bonus} buttons earned</p>`:''}
    <div id="teamPhoto"></div>
    <div id="haul"></div><button id="viewBook">STICKER BOOK</button>
    ${next?`<button id="advance">NEXT LEVEL · ${LEVELS[index+1].name}</button>`:''}
    ${won&&!encore?'<button id="remix">★ PLAY ENCORE</button>':''}
    <button id="replay">REPLAY LEVEL</button>
    <button id="restart">CHOOSE LEVEL</button>`);
  $('#viewBook').onclick=openBook;
  const photo=$('#teamPhoto');
  for(const group of game.buddyGroups){
    const buddy=group.choices.find(c=>game.buddies.includes(c.id));
    if(!buddy)continue;
    const icon=candyIcon(buddy.id);
    icon.setAttribute('aria-label',buddy.name);
    photo.append(icon,buddy.name);
  }
  const haul=$('#haul');
  for(const item of earnedHere){
    const icon=candyIcon(item.id);
    icon.setAttribute('aria-label',item.name);
    icon.title=item.name;
    haul.append(icon);
  }
  const goal=book.next(index);
  if(goal)haul.append('★ '+goal.goal(game.attacking));
  else haul.append('★ All three collected!');
  if(won||earnedHere.length)celebrate(haul);
  if($('#remix'))$('#remix').onclick=()=>{encore=true;playAgain(index);};
  $('#replay').onclick=()=>playAgain(index);
  if(next)$('#advance').onclick=()=>{encore=false;playAgain(index+1);};
  function playAgain(level){
    startLevel(level,team,game.difficulty);
    sound('clear');
    updateUI();
  };
  $('#restart').onclick=()=>{
    try{sessionStorage.setItem('stuffy.return',JSON.stringify({heroId,modeId,team,difficulty:game.difficulty,index}));}catch{}
    location.reload();
  };
}
// Each pointer is independent so steering and building can happen together.
const starInputs=new Map();
function canSteer(){
  return game.star&&started&&!paused&&!terminal&&!market.open&&!buddyBook.open&&!album.open&&$('#overlay').hidden;
}
function steer(key,action){
  if(!canSteer())return;
  starInputs.set(key,action);
  if(action==='ArrowDown')game.burstStar();
  else game.moveStar(action==='ArrowRight'?1:-1,.06);
}
for(const key of document.querySelectorAll('[data-star]')){
  key.onpointerdown=e=>{
    e.preventDefault();
    key.setPointerCapture(e.pointerId);
    steer(e.pointerId,key.dataset.star);
  };
  key.onlostpointercapture=e=>starInputs.delete(e.pointerId);
  key.onclick=e=>{if(e.detail===0){steer('tap',key.dataset.star);starInputs.delete('tap');}};
}
document.addEventListener('keydown',e=>{
  if(!canSteer()||!['ArrowLeft','ArrowRight','ArrowDown'].includes(e.code))return;
  e.preventDefault();
  if(!e.repeat)steer(e.code,e.code);
});
document.addEventListener('keyup',e=>starInputs.delete(e.code));
window.addEventListener('blur',()=>starInputs.clear());
function starTick(dt){
  let direction=0;
  for(const action of starInputs.values()){
    if(action==='ArrowDown')game.burstStar();
    else direction+=action==='ArrowRight'?1:-1;
  }
  game.moveStar(Math.sign(direction),dt);
}
function starUI(){
  const star=game.star;
  if(!star)return;
  const big=game.starRadius>100;
  $('#burst').classList.toggle('big',big);
  $('#burst').textContent=star.cooldown>0?'★ '+star.cooldown.toFixed(1)+'s':big?'↓ Super burst':'↓ Burst';
  $('#starScore').textContent=star.bursts
    ? `${star.hits} hits · +${star.bonus} ✿ · ${big?'Super ready':3-star.bursts%4+' to super'}`
    : 'Hold ← → to steer · Hold ↓ to burst';
}

function loop(ts){let dt=Math.min((ts-last)/1000,.05);last=ts;if(game.star&&!canSteer())starInputs.clear();if(started&&!paused&&!album.open&&$('#overlay').hidden){for(let i=0;i<speed;i++){if(game.star)starTick(dt);game.update(dt);}for(const ev of game.events)battleSound(ev);game.events=[];if(frame%8===0){updateUI();}if(!terminal&&['won','lost'].includes(game.state))finish();}draw(game,{hover,selected,inspected,paused,started});frame++;requestAnimationFrame(loop);}
const playButton=document.querySelector('#play');playButton.disabled=false;
document.querySelector('#orbitLeft').onclick=()=>draw.orbit(-.22);
document.querySelector('#orbitRight').onclick=()=>draw.orbit(.22);
document.querySelector('#resetView').onclick=()=>draw.resetView();
document.querySelector('#zoomIn').onclick=()=>draw.zoom(.15);
document.querySelector('#zoomOut').onclick=()=>draw.zoom(-.15);
updateUI();requestAnimationFrame(loop);window.stuffy={get game(){return game;},select,next,begin,get project(){return draw.project;},get paused(){return paused;}};
