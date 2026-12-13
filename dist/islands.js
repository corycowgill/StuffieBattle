import {LEVELS} from './engine.js';

const landmarks=[
  '<path fill="#ffe6a5" d="M-32 9v-44h64V9Z"/><path fill="#e57561" d="M-42-33 0-65l42 32Z"/><path fill="#774945" d="M-9 9v-20a9 9 0 0 1 18 0V9"/>',
  '<path d="M-14 8v-49a20 20 0 0 1 40 0v8" fill="none" stroke="white" stroke-width="19" stroke-linecap="round"/><path d="M-14 8v-49a20 20 0 0 1 40 0v8" stroke-dasharray="9 9" stroke="#ef665e" stroke-width="19" fill="none"/>',
  '<g fill="#fca82a"><rect x="-37" y="-14" width="74" height="24" rx="12"/><rect x="-32" y="-33" width="64" height="22" rx="11"/><rect x="-22" y="-51" width="44" height="20" rx="10"/></g><circle cy="-6" r="12" fill="#684c38"/>',
  '<path fill="#9576c8" d="M-55 8-24-58 0-22 22-75 56 8Z"/><path fill="#fff7e1" d="M10-46 22-75 36-41 23-48 18-39Z"/>'
];
export function drawIslands(container,select){
  const points=[[27,78],[70,58],[30,38],[69,18]];
  container.innerHTML=`<svg viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
    <path d="M108 390 C380 420 335 290 280 290 S10 250 120 190 S390 170 276 90" stroke="#fff2be" fill="none" stroke-dasharray="8 7" stroke-width="5" stroke-linecap="round"/>
    ${Array.from({length:36},(_,i)=>`<path d="M${i*113%378} ${i*193%495} q6 6 12 0t12 0" stroke="#edffea" opacity=".32" stroke-width="3" fill="none"/>`).join('')}
  </svg>`;
  LEVELS.forEach((map,i)=>{
    const button=document.createElement('button');
    button.className='isle';
    button.style.left=points[i][0]+'%';
    button.style.top=points[i][1]+'%';
    button.innerHTML=`<svg viewBox="-100 -80 200 136" aria-hidden="true" stroke="#624d43" stroke-width="3" stroke-linejoin="round">
      <ellipse cy="19" rx="88" ry="35" fill="#17605f" stroke="none" opacity=".4"/>
      <ellipse cy="11" rx="80" ry="33" fill="#c08554"/>
      <ellipse rx="82" ry="32" fill="${map.tiles[0]}" stroke="#fff2b0" stroke-width="7"/>
      <path d="M-56 13Q-3-14 51 14" stroke="${map.lane}" fill="none" stroke-width="9"/>
      ${landmarks[i]}</svg><span>${i+1} · ${map.name}</span>`;
    button.onclick=()=>select(i);
    container.append(button);
  });
}
