import {GEMS} from './adventure.js';
import {towerStats} from './adventure.js';
import {LEVELS,TYPES,PICKS,RAIDERS} from './engine.js';

const colors={bear:'#ff956d',bunny:'#91e89b',owl:'#b2a0ef',fox:'#ffa252',cat:'#fc95ba',panda:'#fff6dc',honey:'#ffba4d',dust:'#bc94dc',sock:'#f2cb77',shell:'#63c9bc',ember:'#f48b57',brute:'#bd7959'};
const ink='#304c43';
function disc(c,x,y,r,fill,stroke=ink,width=3){
  c.beginPath();
  c.arc(x,y,r,0,2*Math.PI);
  c.fillStyle=fill;
  c.fill();
  c.strokeStyle=stroke;
  c.lineWidth=width;
  c.stroke();
}
function pal(c,x,y,r,color,kind){
  c.save();
  c.translate(x,y);
  c.scale(r/30,r/30);
  disc(c,2,6,31,'#28483844','transparent');
  if(kind==='ace'){
    c.fillStyle='#f6dc91';
    c.fillRect(-56,-8,112,15);
    disc(c,0,0,35,'#527899');
  }
  if(kind==='blob'){
    for(const x of [-20,0,20])disc(c,x,17,16,color);
  }
  if(kind==='sour'||kind==='baron'){
    c.fillStyle=kind==='baron'?'#f8bd3a':'#68943d';
    c.beginPath();c.moveTo(-22,-16);
    for(let i=0;i<5;i++)c.lineTo(-24+i*12,i%2?-30:-46);
    c.lineTo(22,-16);c.fill();c.stroke();
  }
  if(kind==='mint'||kind==='spree'){
    for(const side of [-1,1]){
      c.fillStyle=color;c.beginPath();c.moveTo(20*side,0);
      c.lineTo(41*side,-15);c.lineTo(41*side,15);c.fill();c.stroke();
    }
  }
  if(!RAIDERS[kind]?.color||kind==='brute')for(const side of [-1,1]){
    if(kind==='fox'||kind==='cat'){
      c.fillStyle=color;
      c.beginPath();c.moveTo(side*6,-23);c.lineTo(side*28,-40);
      c.lineTo(side*27,-9);c.closePath();c.fill();c.stroke();
    }else if(kind==='panda')disc(c,side*23,-21,12,ink);
    else if(kind==='dust'||kind==='bunny'||kind===1){
      c.save();
      c.translate(16*side,-26);
      c.rotate(.3*side);
      c.scale(.65,1.6);
      disc(c,0,-5,12,color);
      c.restore();
    }else disc(c,side*21,-20,11,color);
  }
  disc(c,0,0,30,color);
  c.setLineDash([3,4]);
  disc(c,0,0,25,'transparent','#fff4ceaa',1.5);
  c.setLineDash([]);
  for(const side of [-1,1]){
    if(kind==='owl')disc(c,side*12,-4,12,'#fff4d5','#854580',2);
    if(kind==='panda')disc(c,side*12,-4,10,'#506174',ink,1);
    if(kind==='fox')disc(c,side*14,9,10,'#fff4d5','transparent');
    if(kind==='cat')for(const y of [2,8]){
      c.beginPath();c.moveTo(side*19,y);c.lineTo(side*36,y+(y-5));c.stroke();
    }
    disc(c,side*11,-4,5,ink);
    disc(c,side*11-1,-6,1.8,'white','transparent');
    disc(c,side*16,6,4,'#e6776a','transparent');
  }
  disc(c,0,8,8,'#ffebc4','transparent');
  disc(c,0,5,3,ink,'transparent');
  if(kind==='ace'){
    disc(c,0,15,5,'#ff785c');
    c.fillStyle=ink;c.fillRect(-21,13,42,4);
  }
  if(kind==='owl'||kind==='cat'){
    c.fillStyle='#ffdf68';
    c.font='bold 19px sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText('★',0,-19);
  }
  if(kind==='sock'){
    c.fillStyle='#df6558';
    c.beginPath();c.moveTo(-24,-18);c.quadraticCurveTo(-8,-51,23,-36);
    c.lineTo(17,-16);c.closePath();c.fill();c.stroke();
    c.fillStyle='#fff1d1';c.fillRect(-24,-23,46,8);c.strokeRect(-24,-23,46,8);
    disc(c,24,-35,7,'#fff1d1');
  }
  if(kind==='brute'){
    c.fillStyle='#844c42';c.fillRect(-15,-26,25,12);
    c.fillStyle='#ffe8be';c.font='bold 13px sans-serif';c.textAlign='center';
    c.textBaseline='middle';c.fillText('××',-3,-20);
    for(const side of [-1,1])disc(c,side*11,-4,3,'#eab85b','transparent');
  }
  if(kind==='shell'){
    c.strokeStyle='#164e50';c.lineWidth=6;
    c.beginPath();c.arc(0,0,27,Math.PI,2*Math.PI);c.stroke();
    c.strokeStyle='#ffd273';c.lineWidth=4;
    c.beginPath();c.moveTo(-29,-14);c.lineTo(29,-14);c.stroke();
  }
  if(kind==='ember'){
    c.fillStyle='#ffd467';
    c.beginPath();c.moveTo(-14,-19);c.lineTo(-10,-38);c.lineTo(0,-29);
    c.lineTo(10,-44);c.lineTo(14,-19);c.closePath();c.fill();c.stroke();
  }
  if(kind==='honey'){
    c.fillStyle='#df614c';
    c.beginPath();c.moveTo(-18,24);c.lineTo(18,36);c.lineTo(18,24);c.lineTo(-18,36);c.fill();
    disc(c,0,30,5,'#e55541');
  }
  if(kind==='baron')disc(c,11,-4,9,'transparent','#ffe476',2);
  if(kind==='sour')for(const x of [-10,10])disc(c,x,11,3,'white','transparent');
  c.restore();
}
export function candyIcon(kind){
  const icon=document.createElement('canvas');
  icon.width=icon.height=136;
  pal(icon.getContext('2d'),68,76,35,RAIDERS[kind]?.color||colors[kind],kind);
  return icon;
}
export function portraits(container,attack){
  container.querySelectorAll('.portrait').forEach((slot,i)=>{
    const icon=document.createElement('canvas');
    icon.width=icon.height=150;
    slot.append(icon);
    pal(icon.getContext('2d'),75,88,48,attack?colors[PICKS[i]]:TYPES[i].color,attack?PICKS[i]:i);
  });
}
export function meadow(canvas,map=LEVELS[0]){
  canvas.width=1980;
  canvas.height=930;
  const c=canvas.getContext('2d');
  c.scale(1.5,1.5);
  c.textAlign='center';
  c.textBaseline='middle';
  const field=document.createElement('canvas');
  field.width=canvas.width;
  field.height=canvas.height;
  const bg=field.getContext('2d');
  bg.scale(1.5,1.5);
  bg.fillStyle=map.tiles[0];
  bg.fillRect(0,0,1320,620);
  for(let i=0;i<480;i++){
    const x=i*347%1320,y=i*i*31%619;
    disc(bg,x,y,2+i%4,i%5?map.tiles[1]:'#fff1ae','transparent');
  }
  for(let i=0;i<65;i++){
    const x=i*83%1320,y=i%2?560+i*37%76:i*37%72;
    disc(bg,x,y,45,'#497e60','#37684e');
    disc(bg,x-8,y-10,34,'#639664','transparent');
  }
  bg.lineJoin=bg.lineCap='round';
  bg.beginPath();
  for(const [x,y] of map.path)bg.lineTo(x,y);
  for(const [width,color] of [[82,'#799b65'],[73,'#ca9867'],[64,map.lane],[3,'#fff3cc']]){
    if(width===3)bg.setLineDash([10,12]);
    bg.strokeStyle=color;
    bg.lineWidth=width;
    bg.stroke();
  }
  bg.setLineDash([]);
  bg.fillStyle='#fff0c7';
  bg.fillRect(1110,110,88,68);
  bg.fillStyle='#b85042';
  bg.beginPath();
  bg.moveTo(1094,117);bg.lineTo(1154,63);bg.lineTo(1214,117);bg.fill();
  bg.font='bold 40px sans-serif';
  bg.fillText('♥',1137,161);
  function draw(game,{inspected,selected,hover}){
    c.drawImage(field,0,0,1320,620);
    if(game.star){
      const {x,y}=map.position(game.star.distance);
      const color=game.star.cooldown?'#fff7cd':'#ffcb36';
      disc(c,x,y,game.starRadius,'#ffe5593d','#70552c',7);
      disc(c,x,y,game.starRadius,'transparent',color,4);
      c.font='bold 44px sans-serif';
      c.strokeStyle='#684422';c.lineWidth=6;
      c.strokeText('★',x,y-52);
      c.fillStyle=color;c.fillText('★',x,y-52);
    }
    const focus=inspected||(!game.attacking&&selected>=0&&hover>=0?{type:selected,pad:hover,level:1}:null);
    if(focus)disc(c,...map.pads[focus.pad],towerStats(focus,TYPES[focus.type]).range,'#ffffed33','#fff6cf');
    c.font='bold 32px sans-serif';
    if(!game.attacking)map.pads.forEach(([x,y],i)=>{
      disc(c,x,y,34,i===hover?'#fff7d7':'#ead399','#886e4a');
      c.fillStyle=ink;c.fillText('+',x,y);
    });
    for(const t of game.towers){
      if(t.branch!=null)disc(c,t.x,t.y,40,t.branch?'#ec78ed':'#58ffff');
      pal(c,t.x,t.y,33,TYPES[t.type].color,t.type);
      c.fillStyle='#fff5c0';c.fillText('•'.repeat(t.level),t.x,t.y+35);
    }
    if(game.hero){
      const h=game.hero;
      disc(c,h.x,h.y,h.radius,h.color+'22',h.warp>0?'#fff':h.color,5);
      if(h.moving)disc(c,h.tx,h.ty,10,'#ffda44');
      pal(c,h.x,h.y,32,h.color,h.id);
      if(h.prism)GEMS.forEach((color,i)=>disc(c,h.x+(i-1.5)*18,h.y-43+Math.abs(i-1.5)*5,7,color));
      disc(c,h.x,h.y-52,13,'#ffda44');
      c.fillStyle=ink;c.font='bold 18px sans-serif';c.fillText('★',h.x,h.y-52);
    }
    for(const e of game.enemies){
      const r=e.boss?31:18;
      pal(c,e.x,e.y,r,e.flash?'white':(RAIDERS[e.kind].color||colors[e.kind]),e.kind);
      c.fillStyle=ink;c.fillRect(e.x-r,e.y-2*r,2*r,6);
      c.fillStyle=e.slow?'#80f3ff':'#ff8474';c.fillRect(e.x-r,e.y-2*r,2*r*e.hp/e.max,6);
    }
    for(const s of game.shots)disc(c,s.x,s.y,7,s.color);
    for(const e of game.effects){
      c.globalAlpha=e.life/e.max;
      disc(c,e.x,e.y,e.size*(1-c.globalAlpha),'transparent',e.color,6);
    }
    c.globalAlpha=1;
  }
  draw.pickTower=()=>null;
  draw.point=e=>{
    const b=canvas.getBoundingClientRect();
    return {x:(e.clientX-b.left)*1320/b.width,y:(e.clientY-b.top)*620/b.height};
  };
  draw.project=(x,y)=>{
    const b=canvas.getBoundingClientRect();
    return {x:b.left+x*b.width/1320,y:b.top+y*b.height/620};
  };
  return draw;
}
