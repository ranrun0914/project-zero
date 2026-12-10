'use strict';
const SPRITE_POS={dummy:'0% 0%',ram:'50% 0%',moss:'100% 0%',cloud:'0% 100%',sail:'50% 100%',alan:'100% 100%'};
const visibleChoices=n=>n.choices.filter(c=>!c.once||!s.history.some(h=>h.to===c.to));
function combatSprite(id,name,role){const box=el('div','','combatUnit '+role);const art=el('div','','combatSprite');art.style.backgroundPosition=SPRITE_POS[ENEMIES[id]?.sprite||id];art.setAttribute('role','img');art.setAttribute('aria-label',name);box.append(art,el('div',name,'combatName'));return box}
function combatDuel(b,f){const d=el('div','','combatDuel');d.append(combatSprite(b.id,f.name,'foeUnit'),el('span','VS','combatVS'),combatSprite('alan','アラン','heroUnit'));if(b.phase==='win')d.className+=' duelWin';if(b.phase==='lose')d.className+=' duelLose';return d}
function combatAction(fn,kind){const before=s.battle&&copy(s.battle);fn();save(true);render(false);const after=s.battle;if(!before||!after||before.id!==after.id||kind==='retry'||kind==='next')return;
const duel=$('battlePanel').querySelector('.combatDuel');if(!duel)return;const foe=duel.querySelector('.foeUnit'),hero=duel.querySelector('.heroUnit');
const enemyDamage=Math.max(0,before.hp-after.hp),playerDamage=Math.max(0,before.playerHp-after.playerHp),healed=Math.max(0,after.playerHp-before.playerHp);
const flash=(unit,label,cls)=>{const t=el('span',label,'combatFloat '+cls);unit.append(t);unit.classList.add('unitHit')};
if(enemyDamage){hero.classList.add('heroStrike');flash(foe,'−'+enemyDamage,after.interrupted?'weakFloat':'damageFloat');duel.append(el('span',after.interrupted?'WEAK!':'✦','combatImpact '+(kind==='fire'?'fireImpact':kind==='wind'?'windImpact':'')));}
else if(playerDamage){foe.classList.add('foeStrike');flash(hero,'−'+playerDamage,'damageFloat');}
else if(healed){flash(hero,'+'+healed,'healFloat');}
else if(kind==='guard'||kind==='support'){hero.classList.add('unitGuard');flash(hero,kind==='guard'?'GUARD':'SUPPORT','guardFloat')}
else if(kind==='enemy'&&before.interrupted){flash(foe,'BREAK','weakFloat')}
}
function scoutBonus(id){const clues={...EXTRA_SCOUT,ram:'風角ヒツジの踏み込みを観察',moss:'守り木の苔の位置を把握',cloud:'守護鳥の風向きを観察'};return !!clues[id]&&s.clues.includes(clues[id])}

function enemyCondition(b,f){if(b.phase==='win')return '相手は戦いを終えた。';if(b.phase==='lose')return '相手はまだ動ける様子だ。';const r=b.hp/f.hp;return r>.72?'敵はまだ余裕がありそうだ。':r>.38?'敵の動きが少し鈍くなってきた。':r>.13?'敵はかなり消耗している。':'敵はかろうじて立っている。'}
