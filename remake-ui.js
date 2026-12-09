'use strict';
const TABS=['adventure','map','guide','zero','menu'];
let currentTab='adventure';
function switchTab(name){if(!TABS.includes(name))return false;currentTab=name;for(const t of TABS){$(t+'Pane').hidden=t!==name;$('tab_'+t).setAttribute('aria-selected',String(t===name));}if(name==='map')renderMap();if(name==='zero')renderRewards();if(name==='guide'){$('guideDetails').open=true;}if(name==='adventure')updateReadHint();return true}
function updateReadHint(){const t=$('story');$('readHint').textContent=!s.node.startsWith('battle_')&&t.scrollHeight>t.clientHeight+4&&t.scrollTop+t.clientHeight<t.scrollHeight-4?'会話をスクロール ↓':'';}
function updateViewport(){const battle=s.node.startsWith('battle_');$('adventurePane').classList.toggle('isBattle',battle);$('choiceTitle').textContent=battle?'戦闘コマンド':'行動を選択';$('crystalTop').textContent='✦ 結晶 '+Math.floor(getZero().crystals);updateReadHint();}
function goSection(id){switchTab('zero');const d=$(id);d.open=true;d.scrollIntoView({block:'start'});}
function initUI(){for(const t of TABS)$('tab_'+t).onclick=()=>switchTab(t);$('rewardQuick').onclick=()=>goSection('rewards');$('reportQuick').onclick=()=>goSection('zeroDetails');$('guideOpen').onclick=()=>switchTab('adventure');$('story').addEventListener('scroll',updateReadHint);window.addEventListener('resize',updateReadHint);$('zeroPanel').addEventListener('click',()=>setTimeout(updateViewport,0));switchTab('adventure');updateViewport();}
