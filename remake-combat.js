'use strict';
const SPRITE_POS={dummy:'0% 0%',ram:'50% 0%',moss:'100% 0%',cloud:'0% 100%',sail:'50% 100%',alan:'100% 100%'};
const visibleChoices=n=>n.choices.filter(c=>!c.once||!s.history.some(h=>h.to===c.to));
function combatSprite(id,name,role){const box=el('div','','combatUnit '+role);const art=el('div','','combatSprite');art.style.backgroundPosition=SPRITE_POS[ENEMIES[id]?.sprite||id];art.setAttribute('role','img');art.setAttribute('aria-label',name);box.append(art,el('div',name,'combatName'));return box}
function combatDuel(b,f){const d=el('div','','combatDuel');const team=el('div','','combatTeam');team.append(combatSprite('alan','アラン','heroUnit'));const allies=el('div','','combatAllies'),roles=partyRoles(b.id);allies.append(allyPortrait('milea','ミレア',roles.milea?'援護':'見守り'),allyPortrait('lumiel','リュミエル',roles.lumiel?'援護':'指導'));team.append(allies);d.append(combatSprite(b.id,f.name,'foeUnit'),el('span','VS','combatVS'),team);if(b.phase==='win')d.className+=' duelWin';if(b.phase==='lose')d.className+=' duelLose';return d}
function combatAction(fn,kind){const before=s.battle&&copy(s.battle),oldLevel=lv();fn();save(true);render(false);const after=s.battle;if(!before||!after||before.id!==after.id||kind==='retry'||kind==='next')return;
const duel=$('battlePanel').querySelector('.combatDuel');if(!duel)return;playCombatFX(kind,before,after,oldLevel);const foe=duel.querySelector('.foeUnit'),hero=duel.querySelector('.heroUnit');
const enemyDamage=Math.max(0,before.hp-after.hp),playerDamage=Math.max(0,before.playerHp-after.playerHp),healed=Math.max(0,after.playerHp-before.playerHp);
const flash=(unit,label,cls)=>{const t=el('span',label,'combatFloat '+cls);unit.append(t);unit.classList.add('unitHit')};
if(enemyDamage){(kind==='ward'?duel.querySelector('.allyLumiel')||hero:hero).classList.add('heroStrike');flash(foe,'−'+enemyDamage,after.interrupted?'weakFloat':'damageFloat');duel.append(el('span',after.interrupted?'WEAK!':'✦','combatImpact '+(kind==='fire'?'fireImpact':kind==='wind'?'windImpact':'')));}
else if(playerDamage){foe.classList.add('foeStrike');flash(hero,'−'+playerDamage,'damageFloat');}
else if(healed){flash(hero,'+'+healed,'healFloat');}
else if(kind==='guard'||kind==='support'){if(kind==='support'){const a=duel.querySelector('.allyMilea');if(a)a.classList.add('allyActive')}hero.classList.add('unitGuard');flash(hero,kind==='guard'?'GUARD':'SUPPORT','guardFloat')}
else if(kind==='enemy'&&before.interrupted){flash(foe,'BREAK','weakFloat')}
if(after.log.some(t=>t.includes('ミレアの援護'))){const a=duel.querySelector('.allyMilea');if(a)a.classList.add('allyActive')}if(after.log.some(t=>t.includes('リュミエルの援護'))){const a=duel.querySelector('.allyLumiel');if(a)a.classList.add('allyActive')}
}
function scoutBonus(id){const clues={...EXTRA_SCOUT,ram:'風角ヒツジの踏み込みを観察',moss:'守り木の苔の位置を把握',cloud:'守護鳥の風向きを観察'};return !!clues[id]&&s.clues.includes(clues[id])}

function enemyCondition(b,f){if(b.phase==='win')return '相手は戦いを終えた。';if(b.phase==='lose')return '相手はまだ動ける様子だ。';const r=b.hp/f.hp;return r>.72?'敵はまだ余裕がありそうだ。':r>.38?'敵の動きが少し鈍くなってきた。':r>.13?'敵はかなり消耗している。':'敵はかろうじて立っている。'}

function partyRoles(id){return {milea:id!=='dummy',lumiel:!['dummy','sail','knight'].includes(id)}}
function partyOpening(id){const p=partyRoles(id);return p.lumiel?'ミレアとリュミエルが援護についた！':p.milea?'ミレアが援護。先生は試験を見守る。':'二人は見守り。アラン一人で腕を試す訓練だ。'}
function partyFollowup(b,f,kind){const p=partyRoles(b.id);if(!p.milea||kind==='burst')return;
if(b.turn%3===2&&kind!=='support'){const d=3+Math.floor(lv()/2);b.hp=Math.max(0,b.hp-d);b.log.push('ミレアの援護！　合図に合わせて追撃 '+d+' ダメージ。');}
if(b.hp>0&&p.lumiel&&b.turn%3===0&&kind!=='ward'){const d=5+Math.floor(lv()/2);b.hp=Math.max(0,b.hp-d);b.log.push('リュミエルの援護！　風の一撃 '+d+' ダメージ。');}
}
function allyPortrait(id,name,state){const a=el('div','','allyCard '+(id==='milea'?'allyMilea':'allyLumiel'));const p=el('div','','allyFace '+id);p.setAttribute('role','img');p.setAttribute('aria-label',name);const v=ensureParty(s.battle)[id];a.append(p,el('span',name,'allyName'),el('small',v?'HP '+v.hp+'/'+partyMax(id)+' MP '+v.mp+'/'+partyMana(id):state,'allyState'));return a}
