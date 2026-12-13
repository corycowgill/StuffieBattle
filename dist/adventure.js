export const GEMS=['#ff7aac','#fff69a','#74ffdf','#bc99ff'];
// Hero effects follow the moving character. Every ultimate recharges at wave start.
export const HEROES=[
  {id:'bear',name:'Poppy Bear',color:'#ff956d',power:'Bear Hug',
    defend:'Nearby foes take 15% more damage. Hug takes 30% of their health.',
    attack:'Friends take 15% less damage. Hug heals 30% of their health.'},
  {id:'bunny',name:'Clover Bunny',color:'#91e89b',power:'Big Hop',
    defend:'Nearby foes move 15% slower. Hop pushes them back.',
    attack:'Friends move 15% faster. Hop carries them forward.'},
  {id:'fox',name:'Fizz Fox',color:'#ffd050',power:'Time Warp',
    defend:'Nearby defenders reload 15% faster. Warp doubles their speed for 4s.',
    attack:'Nearby defenders reload 15% slower. Warp stops them for 4s.'}
];
export const EVOLUTIONS=[
  [{name:'Confetti',detail:'Splash radius 65 → 105',splash:105},{name:'Meteor',detail:'50% more damage',damage:1.5}],
  [{name:'Eagle Eye',detail:'100 more range',reach:100},{name:'Boss Hunter',detail:'Double damage to bosses',boss:2}],
  [{name:'Snowstorm',detail:'Chill radius 65 → 115',chill:115},{name:'Permafrost',detail:'Chill lasts 5 seconds',duration:5}],
  [{name:'Turbo',detail:'Reload 50% faster',rate:1.5},{name:'Twin Stitch',detail:'Fire at two targets',count:2}]
];
export function towerStats(t,def){
  const path=EVOLUTIONS[t.type][t.branch];
  return {
    damage:def.damage*1.6**(t.level-1)*(path?.damage??1),
    range:def.range+(t.level-1)*18+(path?.reach??0),
    interval:def.rate/(1+(t.level-1)*.18)/(path?.rate??1),
    splash:path?.splash??def.splash,chill:path?.chill??65,
    duration:path?.duration??2,boss:path?.boss??1,count:path?.count??1
  };
}
export function createHero(id){
  const choice=HEROES.find(h=>h.id===id);
  if(!choice)return null;
  return {...choice,x:300,y:330,tx:300,ty:330,radius:165,used:false,warp:0};
}
export function nearby(hero,unit){
  return !!hero&&Math.hypot(hero.x-unit.x,hero.y-unit.y)<=hero.radius;
}
export function advanceHero(hero,dt){
  const dx=hero.tx-hero.x,dy=hero.ty-hero.y;
  const distance=Math.hypot(dx,dy);
  hero.moving=distance>1;
  if(!distance)return;
  const step=Math.min(1,dt*420/distance);
  hero.x+=step*dx;
  hero.y+=step*dy;
}
