'use strict';
const VERSION='0.9.2', KEY='pz-remake-v1', ZKEY='project-zero-real-v1';
const SKILLS=['風刃','火花','測量支援','星脈調律'];
const $=id=>document.getElementById(id), copy=x=>JSON.parse(JSON.stringify(x));
const fresh=()=>({version:1,node:'intro',visited:['home'],lamps:[],skills:[],items:[],clues:[],bond:0,xp:0,gear:'工房の工具',tonic:3,battle:null,wins:[],history:[],finished:false});
let s=fresh(), replay=false, savedMain=null, lastUpdate=VERSION, checking=false;
const lv=()=>1+Math.floor(s.xp/100), hpMax=()=>42+(lv()-1)*9, mpMax=()=>12+(lv()-1)*2;
const add=(arr,v)=>{if(!arr.includes(v))arr.push(v)};
const ints=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const strings=(a,max=100)=>Array.isArray(a)&&a.length<=max&&a.every(v=>typeof v==='string'&&v.length<=180);
function validate(x){
if(!x||x.version!==1||!Object.hasOwn(STORY,x.node)||!strings(x.visited)||!x.visited.every(v=>PLACES.some(p=>p.id===v))||!strings(x.lamps)||!x.lamps.every(v=>['hill','forest','peak'].includes(v))||!strings(x.skills)||!x.skills.every(v=>SKILLS.includes(v))||!strings(x.items)||!strings(x.clues)||!strings(x.wins)||!x.wins.every(v=>Object.hasOwn(ENEMIES,v))||!ints(x.bond,0,1000)||!ints(x.xp,0,10000)||!ints(x.tonic,0,1000)||!['工房の工具','旅人の短剣','調律の短剣'].includes(x.gear)||!Array.isArray(x.history)||x.history.length>2000||!x.history.every(h=>h&&Object.hasOwn(STORY,h.from)&&Object.hasOwn(STORY,h.to))||typeof x.finished!=='boolean')return false;
if(x.battle){const b=x.battle;if(!Object.hasOwn(ENEMIES,b.id)||x.node!=='battle_'+b.id||!ints(b.hp,0,ENEMIES[b.id].hp)||!ints(b.playerHp,0,42+Math.floor(x.xp/100)*9)||!ints(b.mp,0,12+Math.floor(x.xp/100)*2)||!ints(b.turn,1,10000)||!ints(b.charge,0,100)||!ints(b.expose,0,3)||typeof b.guarding!=='boolean'||typeof b.interrupted!=='boolean'||(b.zeroUsed!==undefined&&typeof b.zeroUsed!=='boolean')||!['player','enemy','win','lose'].includes(b.phase)||!strings(b.log,20))return false;}
return !x.node.startsWith('battle_')||!!x.battle;
}
function readSave(){try{const raw=localStorage.getItem(KEY);if(raw){const x=JSON.parse(raw);if(validate(x))s=x;else status('セーブが読み取れません。元データは保持しています。')}}catch(e){status('保存領域を利用できません。')}}
function status(t){$('msg').textContent=t;const notice=$('appNotice');notice.textContent=t;notice.hidden=!t;}
function save(quiet=false){if(replay){if(!quiet)status('回想は本編に保存されません。');return true}try{if(!activeSlot)return true;localStorage.setItem(SLOT_PREFIX+activeSlot,JSON.stringify(s));if(!quiet)status('端末に保存しました。');$('saveState').textContent='自動セーブ済み';return true}catch(e){$('saveState').textContent='保存失敗';status('保存できません。バックアップをご利用ください。');return false}}
function effect(e){if(!e)return;if(e.visit)add(s.visited,e.visit);if(e.lamp)add(s.lamps,e.lamp);if(e.skill)add(s.skills,e.skill);if(e.item)add(s.items,e.item);if(e.clue)add(s.clues,e.clue);if(e.bond)s.bond+=e.bond;if(e.tonic)s.tonic+=e.tonic;if(e.gear)s.gear=e.gear;if(e.battle)startBattle(e.battle)}
function go(c){const from=s.node;effect(c.effect);s.node=c.to;s.history.push({from,to:c.to});if(s.node==='ending')s.finished=true;save(true);render();$('story').scrollTop=0;$('battlePanel').scrollTop=0;updateReadHint()}
function startBattle(id){const f=ENEMIES[id];s.battle={id,hp:f.hp,playerHp:hpMax(),mp:mpMax(),turn:1,charge:0,expose:0,guarding:false,interrupted:false,phase:'player',zeroUsed:false,log:['戦闘開始！　相手の次の行動を確認しよう。',partyOpening(id)]};if(scoutBonus(id)){s.battle.expose=2;s.battle.log.push('事前調査の成果！　最初の2回の攻撃が強化される。')}}
function plan(){const b=s.battle;return ENEMIES[b.id].pattern[(b.turn-1)%ENEMIES[b.id].pattern.length]}
const heavy=p=>p.includes('猛攻')||['大振り','大突進','嵐の急降下','流星砲'].includes(p);
const shield=p=>p.includes('盾');
function victory(){const b=s.battle;b.phase='win';if(!s.wins.includes(b.id)){add(s.wins,b.id);const old=lv();s.xp+=ENEMIES[b.id].xp;b.log.push('冒険EXP +'+ENEMIES[b.id].xp);if(lv()>old)b.log.push('LEVEL UP！　Lv.'+lv());}b.log.push('勝利！');}
function act(kind){const b=s.battle;if(!b||b.phase!=='player')return false;const f=ENEMIES[b.id],base=9+lv()*2+(s.gear==='調律の短剣'?3:0)+zeroPower().attack;let d=0,weak=false,log='';
b.guarding=false;b.interrupted=false;
if(kind==='attack'){d=base;log='アランの通常攻撃。'}
else if(kind==='guard'){b.guarding=true;b.mp=Math.min(mpMax(),b.mp+3+zeroPower().mp);log='防御姿勢。MPを最大'+(3+zeroPower().mp)+'回復した。'}
else if(kind==='heal'){if(!s.tonic||b.playerHp===hpMax())return false;s.tonic--;const h=b.playerHp;b.playerHp=Math.min(hpMax(),b.playerHp+32);log='回復薬を使った。HP +'+(b.playerHp-h);}
else if(kind==='wind'||kind==='fire'){const skill=kind==='wind'?'風刃':'火花',attr=kind==='wind'?'風':'火';if(!s.skills.includes(skill)||b.mp<3)return false;b.mp-=3;weak=attr===f.weak;d=base+6;log=skill+'を放つ。';if(weak){d=Math.floor(d*1.65);b.interrupted=!(f.resist&&heavy(plan()));log+=b.interrupted?' WEAK！　敵の行動を中断する。':' WEAK！　ただし大技の構えは崩れない！';}}
else if(kind==='support'){if(!ensureParty(b).milea?.hp||!s.skills.includes('測量支援')||b.mp<2)return false;b.mp-=2;b.guarding=true;b.expose=2;log='ミレア「そこ、次の攻撃が通るよ！」 次の2回の攻撃を強化し、防御する。'}
else if(kind==='ward'){if(!ensureParty(b).lumiel?.hp||b.mp<3)return false;b.mp-=3;b.guarding=true;d=6+lv();log='リュミエル「風の壁を張るよ！」 風で攻撃しながら、このターン防御する。';}
else if(kind==='star'){if(!zeroPower().star||b.zeroUsed||b.playerHp===hpMax())return false;b.zeroUsed=true;b.guarding=true;const old=b.playerHp;b.playerHp=Math.min(hpMax(),b.playerHp+Math.ceil(hpMax()*.35));log='意志の技・星の護り！　HP +'+(b.playerHp-old)+'、このターン防御。';}
else if(kind==='burst'){if(!s.skills.includes('星脈調律')||b.charge<100)return false;b.charge=0;d=base*3+14+zeroPower().burst;b.interrupted=true;log='三人の連携技・星脈調律！'}
else return false;
b.log=[log];if(d){if(b.expose){d+=7;b.expose--;}if(shield(plan())&&!b.interrupted){d=Math.ceil(d*.55);b.log.push('相手の盾がダメージを軽減した。')}b.hp=Math.max(0,b.hp-d);b.log.push(f.name+' に '+d+' ダメージ。')}
if(kind!=='burst')b.charge=Math.min(100,b.charge+(weak?35:25));

if(b.hp===0)victory();else b.phase='enemy';return true;
}
function enemyTurn(){const b=s.battle;if(!b||b.phase!=='enemy')return false;const f=ENEMIES[b.id],p=plan();if(b.interrupted)b.log=[p+' は中断された！'];else if(shield(p)||p==='休憩')b.log=[f.name+' は '+p+'。攻撃はなかった。'];else{let d=f.atk+(heavy(p)?8:0);if(b.guarding)d=Math.ceil(d*.3);d=Math.max(1,d-zeroPower().defense);b.playerHp=Math.max(0,b.playerHp-d);b.log=[f.name+' の '+p+'！','アランに '+d+' ダメージ。'+(b.guarding?'（防御軽減）':'')];}
if(!b.playerHp){b.phase='lose';b.log.push('一度退いて立て直そう。経験値や進行は失われません。')}else{b.turn++;b.phase='player'}return true;}
function retry(){const id=s.battle.id;s.tonic=Math.max(s.tonic,3);startBattle(id)}
function nextBattle(){const b=s.battle;if(!b||b.phase!=='win')return;s.battle=null;go({to:AFTER[b.id]})}
function el(tag,t='',cls=''){const e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e}
function button(label,fn,cls='action'){const e=el('button',label,cls);e.type='button';e.onclick=fn;return e}
function meter(title,value,max,cls=''){const d=el('div','','meter '+cls),r=el('div',title+'　'+value+' / '+max,'meterText'),p=el('progress');p.max=max;p.value=value;d.append(r,p);return d}
function renderBattle(){const b=s.battle,f=ENEMIES[b.id],panel=$('battlePanel');ensureParty(b);panel.hidden=false;panel.replaceChildren();panel.append(el('div','BATTLE　／　TURN '+b.turn,'eyebrow'),el('h2',f.name),el('p','弱点：'+f.weak+'　｜　予告：'+plan(),'enemyPlan'),el('p',enemyCondition(b,f),'enemyCondition'),meter('アラン HP',b.playerHp,hpMax()),meter('MP',b.mp,mpMax(),'mana'),meter('連携ゲージ',b.charge,100,'charge'),el('p',f.hint,'hint'));panel.append(combatDuel(b,f));const bonus=zeroPower();if(bonus.attack||bonus.mp||bonus.star||bonus.defense||bonus.burst)panel.append(el('p','✦ 意志の加護　'+zeroPowerLabels(bonus).join(' ／ '),'zeroBattleBonus'));const log=el('div','','battleLog');for(const t of b.log)log.append(el('p',t));panel.append(log);
const dest=$('choices');const addAction=(t,fn,kind)=>dest.append(button(t,()=>combatAction(fn,kind)));
if(b.phase==='enemy')addAction('▶ 相手の行動を見る',partyEnemy,'enemy');
else if(b.phase==='win')addAction('勝利！　先に進む',nextBattle,'next');
else if(b.phase==='lose')addAction('もう一度挑戦する',retry,'retry');
else{
partyControls(dest,b);addAction('通常攻撃',()=>act('attack'),'attack');addAction('防御・MP回復',()=>act('guard'),'guard');
if(s.skills.includes('風刃')&&b.mp>=3)addAction('風刃　MP 3',()=>act('wind'),'wind');
if(s.skills.includes('火花')&&b.mp>=3)addAction('火花　MP 3',()=>act('fire'),'fire');
if(ensureParty(b).milea?.hp&&s.skills.includes('測量支援')&&b.mp>=2)addAction('ミレア：測量支援　MP 2',()=>act('support'),'support');
if(ensureParty(b).lumiel?.hp&&b.mp>=3)addAction('リュミエル：風の壁　MP 3',()=>act('ward'),'ward');
if(zeroPower().star&&!b.zeroUsed&&b.playerHp<hpMax())addAction('✦ 星の護り（戦闘中1回）',()=>act('star'),'star');
if(s.tonic&&b.playerHp<hpMax())addAction('回復薬　残り '+s.tonic,()=>act('heal'),'heal');
if(s.skills.includes('星脈調律')&&b.charge>=100)addAction('連携技・星脈調律',()=>act('burst'),'burst');
}}
function renderMap(){const current=STORY[s.node].place;const idx=PLACES.findIndex(p=>p.id===current),target=PLACES[Math.min(idx+1,PLACES.length-1)];
for(const p of PLACES){const node=$('pin_'+p.id);node.setAttribute('class','pin '+(p.id===current?'current':s.visited.includes(p.id)?'visited':'future'));const title=$('map_'+p.id);title.textContent=p.name+(p.id===current?'（現在地）':s.visited.includes(p.id)?'（訪問済）':'');}
for(let i=0;i<PLACES.length-1;i++)$('road'+i).setAttribute('class',s.visited.includes(PLACES[i+1].id)?'road explored':'road');
$('mapRoute').textContent='現在地：'+PLACES[idx].name+'　／　'+(idx>=5?(s.node==='grand_end'?'第二の冒険クリア':idx===PLACES.length-1?'天空港の任務': '次の寄港地：'+target.name):current==='port'?(s.finished?'次の冒険：星帆船へ':'星灯祭'):s.lamps.includes(current)||current==='home'?'次の目的地：'+target.name:'この地域の街道標を修復する');
}
function renderArt(n){const p=PLACES.find(x=>x.id===n.place), art=n.art||p.art, image=$('sceneImage');image.setAttribute('href',art[0]==='bright'?'project-zero-remake-art.webp?v=051':art[0]==='journey'?'project-zero-journey.webp?v=041':'project-zero-art.webp?v=030');$('sceneArt').setAttribute('viewBox',art[0]!=='old'?((art[1]%3)*512)+' '+(Math.floor(art[1]/3)*512)+' 512 512':(art[1]*512)+' 0 512 509');const who=n.speaker,port=who==='エドガー'?0:who==='ミレア'?1:who==='リュミエル'?2:-1;$('portrait').hidden=port<0;if(port>=0)$('portraitArt').setAttribute('viewBox',(port*512)+' 509 512 515');$('place').textContent=p.name}
function render(){const n=STORY[s.node];$('chapter').textContent=CHAPTERS[n.ch];const goal=n.id==='grand_end'?['第二の冒険クリア！','正式な船員となり、仲間と新たな旅を約束した。']:n.ch>=5?GOALS[n.ch]:s.finished?['第一の冒険クリア！','星帆船に乗り、夢への最初の一歩を達成した。']:n.id==='battle_sail'||n.id==='final_ready'||n.id==='captain'?['見習い船員の最終試験','三つの証を届け、星帆船に乗る資格を得よう。']:n.id==='sail_after'||n.id==='celebrate'?['憧れの星帆船に乗る','合格おめでとう。仲間と祭りを楽しみ、空へ出発しよう。']:n.place==='hill'&&s.lamps.includes('hill')?['鈴鳴の森へ向かう','第一の街道標は修復済み。次の灯を目指そう。']:n.place==='forest'&&s.lamps.includes('forest')?['雲見峠へ向かう','第二の街道標は修復済み。最後の灯を目指そう。']:n.place==='peak'&&s.lamps.includes('peak')?GOALS[4]:GOALS[n.ch];$('goalTitle').textContent=goal[0];$('goalText').textContent=goal[1];$('lampCount').textContent=n.ch>=5?'第二の冒険　'+Math.max(0,s.visited.length-5)+' / 6 地域':'街道標 '+s.lamps.length+' / 3';$('level').textContent='Lv.'+lv()+'　EXP '+s.xp;$('replayFlag').hidden=!replay;$('speaker').textContent=n.speaker;$('story').replaceChildren();$('choices').replaceChildren();$('battlePanel').hidden=true;renderArt(n);renderMap();
if(n.id.startsWith('battle_')){renderBattle()}else{for(const line of n.text.split('\n'))$('story').append(guideParagraph(line));const choices=visibleChoices(n);choices.forEach((c,i)=>$('choices').append(button((choices.length===1?'次へ　':(i+1)+'　')+c.label,()=>go(c),c.optional?'action optionalAction':'action')));if(n.id==='ending'||n.id==='grand_end'){$('choices').append(el('p',(n.id==='ending'?'第一の冒険クリア！':'第二の冒険クリア！')+'　Lv.'+lv()+' ／ 戦闘 '+s.wins.length+' 勝','clear'));$('choices').append(button('冒険の記録を見る',()=>{switchTab('menu');$('journal').open=true;$('journal').scrollIntoView({block:'start'})}));}}
$('journalBody').replaceChildren(el('p','仲間：アラン・ミレア・リュミエル'),el('p','ミレアとの絆　'+s.bond),el('p','装備：'+s.gear),el('p','習得：'+(s.skills.join(' ／ ')||'まだなし')),el('p','所持品：'+(s.items.join(' ／ ')||'まだなし')),el('p','旅の記録：'+(s.clues.join(' ／ ')||'まだなし')));$('replay').disabled=replay;$('backup').disabled=replay;$('restore').disabled=replay;renderRewards();renderGuide();updateViewport();sceneChanged(n);}
function getZero(){try{const z=JSON.parse(localStorage.getItem(ZKEY));if(z&&z.version===1&&Number.isFinite(z.crystals)&&z.crystals>=0&&Number.isFinite(z.confirmedMs)&&z.confirmedMs>=0)return z}catch(e){}return {crystals:0,confirmedMs:0}}
function zeroPower(){const n=getZero().crystals;return {attack:n>=1?2:0,mp:n>=3?2:0,star:n>=7,defense:n>=14?3:0,burst:n>=30?25:0}}
function zeroPowerLabels(p){return [p.attack?'攻撃力 +'+p.attack:'',p.mp?'防御時MP +'+p.mp:'',p.star?'星の護り':'',p.defense?'被ダメージ −'+p.defense:'',p.burst?'奥義威力 +'+p.burst:''].filter(Boolean)}
const ZERO_PERKS={1:'すべての攻撃の基礎威力 +2（常時）',3:'防御時のMP回復量 +2（合計5）',7:'専用技「星の護り」：戦闘ごとに1回、最大HPの35%回復し防御',14:'敵から受けるダメージ −3（最低1）',30:'連携技・星脈調律の威力 +25'};
const REWARDS=[
[1,'ミレアの旅のしおり','「一日分の一歩だね。地図帳に星の印をつけておくよ！」','✦'],
[3,'風麦のごちそう','「今日は私がパンを焼いたの。……ちょっと焦げてるけど、おいしいはず！」','☀'],
[7,'星風のマント','リュミエル「七日分の積み重ね。風を受ける旅人にぴったりのマントね」','❈'],
[14,'雲海の記念写真','三人で雲海を見た記念。あのときの風まで思い出せそうだ。','◇'],
[30,'星帆船の記念章','アラン「一か月分の歩みは、誰にも奪えない。次の旅も、自分で選ぼう」','✧']];
function renderRewards(){const z=getZero(),dest=$('rewardBody');dest.replaceChildren(el('p','意志の結晶　'+Math.floor(z.crystals)+' 個　／　確認済み禁煙 '+Math.floor(z.confirmedMs/86400000)+' 日分','rewardTotal'));for(const [n,title,txt,icon] of REWARDS){const unlocked=z.crystals>=n,d=el('div','','reward '+(unlocked?'unlocked':''));d.append(el('strong',icon+'　'+title+'　'+(unlocked?'獲得済み':'結晶 '+n+' 個で解放')),el('p',unlocked?txt:'あと '+Math.max(0,n-z.crystals)+' 個。現実の禁煙報告で獲得できます。'),el('p','戦闘効果：'+ZERO_PERKS[n],'perkEffect'));dest.append(d)}$('crystalTop').textContent='✦ 結晶 '+Math.floor(z.crystals);dest.append(el('p','結晶は消費しません。獲得した能力・記念品は再喫煙で失われません。禁煙報告なしでも本編をクリアできます。','hint'))}
function urge(){const d=$('urgeBox');d.hidden=false;d.replaceChildren(el('h3','今の一歩を守る'),el('p','まずタバコや喫煙場所から距離を取り、水を飲もう。深呼吸して、数分だけ別の行動を選ぶ。欲求は強さが変わるので、落ち着くまで待って大丈夫。'),el('p','ミレア「急がなくていいよ。今できることから、一緒に進もう」'));d.append(button('現実の行動を選べたら記録する',()=>{if(!confirm('今、実際に喫煙欲求を乗り越え、吸わずに別の行動を取れましたか？'))return;try{const k='pz-urge-v1',n=Number(localStorage.getItem(k)||0);localStorage.setItem(k,String((Number.isFinite(n)?n:0)+1));d.replaceChildren(el('p','対処行動を記録しました。これは禁煙時間や結晶には加算しません。'),button('閉じる',()=>d.hidden=true))}catch(e){d.append(el('p','端末に記録できませんでした。'))}}),button('閉じる',()=>d.hidden=true));d.scrollIntoView({block:'nearest'})}
function backup(){if(replay)return;const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));a.href=u;a.download='project-zero-remake-save.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);status('冒険セーブを書き出しました。禁煙記録は別管理です。')}
async function restore(file){if(replay||!file)return;try{const x=JSON.parse(await file.text());if(!validate(x))throw Error();if(confirm('リメイク版の冒険セーブを置き換えますか？')){const old=s;s=copy(x);if(!save()){s=old;return}render();switchTab('adventure');$('story').scrollTop=0;updateReadHint()}}catch(e){status('リメイク版のセーブファイルを選んでください。')}}
function startReplay(){if(replay||!save(true))return;savedMain=copy(s);s=fresh();replay=true;render();switchTab('adventure');$('story').scrollTop=0;updateReadHint()}
function stopReplay(){if(!replay)return;s=savedMain;savedMain=null;replay=false;save(true);render();switchTab('adventure');$('story').scrollTop=0;updateReadHint()}
function newer(a,b){const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false}
async function checkUpdate(manual=false){if(checking)return;checking=true;try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error();const x=await r.json();if(!/^\d+\.\d+\.\d+$/.test(x.version))throw Error();lastUpdate=x.version;$('updateBanner').hidden=!newer(lastUpdate,VERSION);$('updateText').textContent='Ver.'+lastUpdate+' が公開されています';if(manual)status('公開バージョン：'+lastUpdate)}catch(e){if(manual)status('最新版を確認できませんでした。')}finally{checking=false}}
function reloadPage(){if(replay){if(!confirm('回想を終了して更新しますか？'))return;stopReplay()}if(!save(true))return;const u=new URL(location.href);u.searchParams.set('v',lastUpdate);u.searchParams.set('r',Date.now());location.replace(u.href)}
function init(){$('save').onclick=()=>save();$('backup').onclick=backup;$('restore').onclick=()=>$('file').click();$('file').onchange=async()=>{await restore($('file').files[0]);$('file').value=''};$('replay').onclick=startReplay;$('exitReplay').onclick=stopReplay;$('checkUpdate').onclick=()=>checkUpdate(true);$('reload').onclick=reloadPage;$('applyUpdate').onclick=reloadPage;$('urge').onclick=urge;$('guideOpen').onclick=()=>openGuide();render();initZero();$('zeroPanel').addEventListener('click',()=>setTimeout(renderRewards,0));document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkUpdate();renderRewards()}});window.addEventListener('pageshow',()=>{checkUpdate();renderRewards()});checkUpdate()}
