import {LEVELS,RAIDERS,MODES} from './engine.js';

export function progressKey(mode,team,difficulty,index){
  const prefix=mode==='quick'?'stuffy.quick.win':'stuffy.win';
  return `${prefix}.${team}.${difficulty}.${index}`;
}

export function hasIslandWin(mode,team,difficulty,index,cleared,read){
  const key=progressKey(mode,team,difficulty.toLowerCase(),index);
  if(cleared.has(key))return true;
  try{return read(key)==='1';}catch{return false;}
}

// Each sticker has two ways to earn it. A playthrough only needs one.
const tasks=[
  ['dust','Dust Bunny','Build your first defender.','Send your first wave.',
    g=>g.towers.length>0,g=>g.wave>0],
  ['sock','Sock Scout','Build all 4 kinds of defenders.','Send 4 different kinds in one wave.',
    g=>new Set(g.towers.map(t=>t.type)).size===4,g=>new Set(g.lastOrder).size>=4],
  ['brute','Patchwork Brute'],
  ['mint','Mint Twist','Upgrade a defender.','Send a Mint Twist.',
    g=>g.towers.some(t=>t.level>1),g=>g.lastOrder.includes('mint')],
  ['blob','Gummy Blob','Stop a Gummy Blob.','Send a Gummy Blob and a runner together.',
    g=>g.defeated.has('blob'),g=>g.lastOrder.includes('blob')&&g.lastOrder.some(k=>!RAIDERS[k].boss)],
  ['sour','Sour Gum Monster'],
  ['spree','Spree Runner','Stop 3 runners.','Take 2 town hearts.',
    g=>g.kills>=3,g=>g.mode.hearts-g.lives>=2],
  ['honey','Honey Bear','Use both powers in one game.','Use both powers in one game.',
    g=>g.usedPowers.size===2,g=>g.usedPowers.size===2],
  ['ace','Airplane Ace'],
  ['ember','Ember','Build a Blaster and a Ranger.','Send Ember and Shell together.',
    g=>[0,1].every(i=>g.towers.some(t=>t.type===i)),g=>['ember','shell'].every(k=>g.lastOrder.includes(k))],
  ['shell','Shell','Get 2 defenders to level 3.','Send 2 different paid bosses together.',
    g=>g.towers.filter(t=>t.level===3).length>=2,g=>new Set(g.lastOrder.filter(k=>RAIDERS[k].boss)).size>=2],
  ['baron','Candy Baron']
];
export const stickers=tasks.map(([id,name,defend,attack,checkDefense,checkAttack],i)=>({
  id,name,chapter:Math.floor(i/3),victory:!defend,
  goal(attacking){return (attacking?attack:defend)||'Win this level on either team.';},
  earned(game){
    if(game.chapter!==this.chapter)return false;
    if(this.victory)return game.state==='won';
    return (game.attacking?checkAttack:checkDefense)(game);
  }
}));

export function stickerBook(storage){
  const owned=new Set();
  let favorite;
  function read(key){
    try{return storage?.getItem(key);}catch{return null;}
  }
  function save(key,value){
    try{storage?.setItem(key,value);}catch{ /* Keep the session collection. */ }
  }
  for(const item of stickers){
    const priorWin=item.victory&&['attack','defend','coop'].some(team=>
      ['easy','medium','hard'].some(difficulty=>Object.keys(MODES).some(mode=>
        read(progressKey(mode,team,difficulty,item.chapter))==='1')));
    if(priorWin||read('stuffy.sticker.'+item.id)==='1')owned.add(item.id);
  }
  const saved=read('stuffy.favorite');
  favorite=owned.has(saved)?saved:owned.values().next().value;
  return {
    owned,
    get favorite(){return favorite;},
    pin(id){
      if(!owned.has(id))return false;
      favorite=id;
      save('stuffy.favorite',id);
      return true;
    },
    collect(game){
      const fresh=stickers.filter(item=>!owned.has(item.id)&&item.earned(game));
      for(const item of fresh){
        owned.add(item.id);
        save('stuffy.sticker.'+item.id,'1');
      }
      if(!favorite&&fresh.length)this.pin(fresh[0].id);
      return fresh;
    },
    next(chapter){return stickers.find(item=>item.chapter===chapter&&!owned.has(item.id));},
    get complete(){return owned.size===LEVELS.length*3;}
  };
}
