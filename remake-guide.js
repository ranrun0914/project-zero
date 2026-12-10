'use strict';
// Read-only companion to the story. No writes to adventure or cessation saves.
const GUIDE=[
['terms','sail','星帆船','星明かりを帆に集め、風を乗り継いで空を旅する船。アランは七歳の頃から乗ることに憧れている。',()=>true],
['terms','festival','星灯祭','星帆船の見習い船員を募集する祭り。',()=>seen('arrival')],
['terms','magic','魔力','魔法や魔法を使った機械を動かす力。船の修理では、魔力が届いていても機械の故障によって動かないことがある。',()=>seen('dock')],
['terms','navigator','先導魔術師','星帆船の運航に関わる魔術師。リュミエルは風魔法を得意とし、機械修理は苦手。',()=>seen('repair_ok')],
['terms','trial','見習い船員','星帆船で働くための見習い。今回の選考では三つの街道標の点検・修復と、星灯祭への到着が求められる。',()=>seen('offer')],
['terms','waymark','街道標','旅人や船の安全を支える道しるべ。今回の試験では風麦の丘・鈴鳴の森・雲見峠の三か所を巡る。',()=>seen('offer')],
['terms','beast','魔獣','旅の途中で遭遇することがある生き物。必ずしも悪意があるわけではなく、相手の動きを見て対応する。',()=>seen('offer')],
['terms','surveyor','測量士','土地や道の形、位置関係などを調べ、地図に記録する職人。ミレアが目指す仕事。',()=>seen('offer_detail')||seen('promise')],
['terms','stone','魔石','魔力を利用する設備に使われる石。風麦の丘の街道標は風を受けて小さな魔石を充電する。',()=>seen('hill_inspect')],
['terms','bellfruit','鈴の実','鈴鳴の森で風に揺れると鈴のような音を鳴らす木の実。お茶にも使われる。',()=>seen('forest_arrive')],
['terms','tuner','調律盤','街道標の働きを整えるための部品。雲見峠では調律盤が外れてしまい、設備が停止している。',()=>seen('peak_tower')],
['people','alan','アラン','19歳。修理工房で働く青年。工具の扱いに自信があり、幼い頃から空の旅に憧れている。',()=>true],
['people','milea','ミレア','19歳。アランの幼馴染。明るく行動的で、二人の旅を地図帳に記録していく。',()=>seen('arrival')],
['people','lumiel','リュミエル',()=>seen('promise')?'24歳。星帆船の先導魔術師。風魔法を得意とし、アランたちの試験に同行する。':'星帆船の先導魔術師。風魔法が得意。翼の修理を通してアランたちと知り合った。',()=>seen('repair_ok')],
['people','edgar','エドガー','アランの父で修理師。工房を任せて旅を送り出し、工具箱と短剣を渡してくれる。',()=>seen('father')],
['people','shopkeeper','森の店主','鈴鳴の森の売店を営む人物。森の守り木を気にかけている。',()=>seen('tea')||seen('forest_direct')],
['people','captain','星帆船の船長','見習い船員の選考を担当する人物。三つの証と最終試験を確認する。',()=>seen('captain')],
['places','home','リーヴェ港','アランの故郷。修理工房があり、星帆船や旅人が集まる港。',()=>true],
['places','hill','風麦の丘',()=>s.visited.includes('hill')?'風車が並ぶ黄金色の麦畑。風を利用する第一の街道標がある。':'第一の街道標がある、次の旅の目的地。',()=>seen('offer')],
['places','forest','鈴鳴の森',()=>s.visited.includes('forest')?'鈴の実が風に鳴る森。木の根を通して魔力を流す第二の街道標がある。':'第二の街道標がある森。',()=>seen('offer')],
['places','peak','雲見峠',()=>s.visited.includes('peak')?'雲海を望む山の観測所。空の風向きを知らせる第三の街道標がある。':'第三の街道標がある峠。',()=>seen('offer')],
['places','port','星灯の港',()=>s.visited.includes('port')?'色とりどりの旗や屋台が並ぶ祭りの港。星帆船の船員試験の目的地。':'星灯祭が開かれる最終目的地。',()=>seen('offer')],
['skills','wind','風刃','風属性の魔法。消費MP3。風に弱い相手に大きなダメージを与える。強敵の大技は通常の弱点攻撃で中断できない場合がある。',()=>s.skills.includes('風刃')||seen('lesson_success')],
['skills','support','測量支援','ミレアが敵の動きと地形を読み、攻撃の機会を知らせる。消費MP2。次の2回の攻撃を強化し、そのターンは防御する。',()=>s.skills.includes('測量支援')||seen('dummy_after')],
['skills','fire','火花','火属性の魔法。消費MP3。火に弱い相手の行動を中断できる。必要な部分だけに熱を集中させるための練習をした技。',()=>s.skills.includes('火花')],
['skills','burst','星脈調律','三人で魔力を合わせる連携技。連携ゲージ100で使用でき、大きなダメージを与え敵の行動を中断する。',()=>s.skills.includes('星脈調律')||seen('peak_plan')],
['skills','guard','防御・MP回復','相手から受けるダメージを軽減し、MPを3回復する。強い攻撃が予告されたターンなどで有効。',()=>seen('battle_dummy')],
['skills','mp','MP','魔法や支援を使うための資源。技ごとに消費量があり、防御によって回復できる。',()=>seen('lesson_success')],
['skills','hp','HP','戦闘中の体力。0になると撤退するが、経験値や物語進行を失わずに再挑戦できる。',()=>seen('battle_dummy')],
['skills','weak','属性弱点','敵の苦手な属性。弱点を突くとダメージが増え、そのターンの相手の行動を中断できる。',()=>seen('lesson_success')],
...Object.entries(ENEMIES).map(([id,f])=>['enemies',id,f.name,()=>({dummy:'魔法と防御を試すための訓練用の人形。',ram:'風麦の丘の街道に迷い込んだヒツジ。畑やヒツジを傷つけず道を開くのが目的。',moss:'黒い苔が魔力を吸い、暴れている森の守り木。苔を取り除くのが目的。',cloud:'雲見峠で巣を守る鳥。落ち着かせ、調律盤を修理するのが目的。',sail:'見習い船員の最終試験に使われる装置。',gull:'帆に集まる虫を追う空鳥。',crab:'食べ物に引き寄せられる大きなヤドカリ。',vine:'魔力を吸って伸びすぎた蔓の怪物。',knight:'騎士の動きを再現する試験装置。',storm:'天空港の灯を守る古い機械。'}[id]+' 弱点：'+f.weak+'。'+f.hint),()=>seen('battle_'+id)])
];
const GROUPS=[['terms','用語辞典'],['people','人物図鑑'],['places','地域図鑑'],['skills','魔法・戦闘の手引き'],['enemies','魔獣・対戦相手図鑑']];
for(const p of PLACES.slice(5))GUIDE.push(['places',p.id,p.name,p.desc,()=>s.visited.includes(p.id)]);
GUIDE.push(['terms','starfestival','星渡り祭','天空港で航路の灯をともして船を迎える祭り。',()=>seen('voyage_deck')],['terms','watergate','水門','運河の水量を調整する大きな扉。',()=>seen('water_delivery')],['terms','greenhouse','温室','植物を寒さから守るガラスの建物。',()=>seen('garden_delivery')],['skills','zeroPower','意志の加護','現実の禁煙報告で獲得した意志の結晶に応じて、攻撃や防御などが強化される。詳しくは禁煙タブ。',()=>getZero().crystals>=1]);
GUIDE.push(['skills','party','仲間の援護','実戦ではミレアが合図で追撃を助け、リュミエルが風で援護する。三ターン周期の追加攻撃に加え、風の壁はMP3で敵に小ダメージを与えながら防御する。訓練では二人が見守り、船員試験では先生は戦わない。仲間は個別HPではなく、アランを中心にした共闘方式。',()=>seen('battle_dummy')]);
function seen(id){return s.node===id||s.history.some(h=>h.from===id||h.to===id)}
function availableGuide(){return GUIDE.filter(g=>g[4]())}
function guideDescription(g){return typeof g[3]==='function'?g[3]():g[3]}
function recapLines(){
const lines=['アランは幼い頃から空を飛ぶ星帆船に憧れている。'];
if(seen('arrival'))lines.push('ミレアと星帆船を見に港へ向かった。');
if(s.clues.includes('星帆船の翼を修理した'))lines.push('工具の腕を生かし、星帆船の翼を修理した。');
if(seen('repair_ok'))lines.push('先導魔術師リュミエルと出会った。');
if(seen('offer'))lines.push('見習い船員になるには、三つの街道標を点検・修復し、星灯祭へ向かう必要がある。');
if(s.clues.includes('星帆船の見習い試験に挑戦'))lines.push('アランは試験に挑むと決めた。');
if(seen('father'))lines.push('父エドガーに旅の報告をした。');
if(s.visited.includes('hill'))lines.push('風麦の丘に到着。停止した街道標と迷い込んだヒツジの問題を調べる。');
if(s.skills.includes('風刃'))lines.push('リュミエルの指導で風刃を習得した。');
if(s.wins.includes('ram'))lines.push('風角ヒツジとの戦いを乗り越えた。');
if(s.lamps.includes('hill'))lines.push('第一の街道標を修復し、風麦の証を得た。');
if(s.visited.includes('forest'))lines.push('鈴鳴の森に到着。森の守り木と街道標の問題に向き合う。');
if(s.skills.includes('火花'))lines.push('火の制御を練習し、火花を習得した。');
if(s.lamps.includes('forest'))lines.push('第二の街道標を修復し、鈴鳴の証を得た。');
if(s.visited.includes('peak'))lines.push('雲見峠に到着。雲海を眺め、最後の街道標を目指す。');
if(s.skills.includes('星脈調律'))lines.push('三人で連携技・星脈調律を習得した。');
if(s.lamps.includes('peak'))lines.push('第三の街道標を修復し、雲見の証を得た。');
if(s.visited.includes('port'))lines.push('星灯祭が開かれる星灯の港に到着した。');
if(s.wins.includes('sail'))lines.push('最終試験に勝利した。');
if(s.clues.includes('見習い船員に合格'))lines.push('見習い船員に合格し、星帆船の切符を受け取った。');
if(s.finished)lines.push('星帆船に乗り、第一の冒険を終えた。');
if(seen('voyage_deck'))lines.push('船長から天空港まで物資を運ぶ依頼を受けた。');
if(s.wins.includes('gull'))lines.push('空鳥から帆を守った。');
if(s.clues.includes('水鏡の街の水門を修理した'))lines.push('水鏡の街の水門を修理した。');
if(s.wins.includes('crab'))lines.push('虹の珊瑚礁で積み荷を守った。');
if(s.clues.includes('花冠島の温室を救った'))lines.push('花冠島の温室を救った。');
if(s.wins.includes('knight'))lines.push('風の城塞の試験に合格した。');
if(s.clues.includes('天空港の灯を修復した'))lines.push('天空港の灯をともした。');
if(s.node==='grand_end')lines.push('正式な船員となり、第二の冒険を完遂した。');
return lines;
}
function openGuide(key){switchTab('guide');renderGuide();const d=$('guideDetails');d.open=true;const target=key&&$('guide_'+key);if(target){target.scrollIntoView({block:'center'});if(target.focus)target.focus({preventScroll:true})}else d.scrollIntoView({block:'start'});}
function renderGuide(){const root=$('guideBody'),list=availableGuide();root.replaceChildren();const head=el('section','','guideRecap');head.append(el('h3','現在の冒険目的'),el('strong',$('goalTitle').textContent),el('p',$('goalText').textContent),el('p',$('mapRoute').textContent));root.append(head);
const recap=el('section','','guideRecap');recap.append(el('h3','これまでのあらすじ'));const ol=el('ol');recapLines().forEach(t=>ol.append(el('li',t)));recap.append(ol);root.append(recap);
for(const [group,title] of GROUPS){const entries=list.filter(g=>g[0]===group);if(!entries.length)continue;const sec=el('section','','guideGroup');sec.append(el('h3',title+'（'+entries.length+'）'));for(const g of entries){const row=el('div','','guideEntry');row.id='guide_'+g[1];row.tabIndex=-1;row.append(el('strong',g[2]),el('p',guideDescription(g)));sec.append(row)}root.append(sec)}
root.append(button('物語に戻る',()=>switchTab('adventure'),'guideBack'));
$('guideCount').textContent=list.length+'件';
}
function guideParagraph(line){
const p=el('p'),terms=availableGuide().slice().sort((a,b)=>b[2].length-a[2].length);
let rest=line;
while(rest.length){let found=null,pos=Infinity;for(const g of terms){const i=rest.indexOf(g[2]);if(i>=0&&i<pos){found=g;pos=i}}if(!found){p.append(document.createTextNode(rest));break}if(pos)p.append(document.createTextNode(rest.slice(0,pos)));const b=button(found[2],()=>openGuide(found[1]),'guideTerm');b.setAttribute('aria-label',found[2]+'の解説を見る');p.append(b);rest=rest.slice(pos+found[2].length)}
return p;
}
