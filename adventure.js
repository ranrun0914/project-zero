
'use strict';
function installAdventure(){
const chapterNames=['序章　名前のない日々','第一章　世界の広さを知る','第二章　正しさの境界','第三章　交わらない願い','第四章　歴史の裏側','終章　星を継ぐ旅人'];
const chapterBy={};
const N=(id,ch,place,who,story,choices)=>{chapterBy[id]=ch;nodes[id]=()=>[place,who,typeof story==='function'?story():story,typeof choices==='function'?choices():choices]};
const A=(label,next,fn)=>[label,next,fn];
const g=()=>{if(!s.game)s.game={xp:0,hp:36,mp:8,tonic:2,skills:[],gear:'工房の工具',won:[],flags:[],battle:null,ending:null};return s.game};
const flag=x=>g().flags.includes(x);
const mark=x=>{if(!flag(x))g().flags.push(x)};
const skill=x=>{if(!g().skills.includes(x))g().skills.push(x)};
const level=()=>1+Math.floor(g().xp/100);
const maxHP=()=>36+8*(level()-1);
const maxMP=()=>8+2*(level()-1);
const full=()=>{g().hp=maxHP();g().mp=maxMP()};
const note=(x,t)=>{notes[x]=t;add(x)};
const foes={
wolf:{name:'灰角の魔獣',hp:44,atk:8,weak:'風',xp:110,plans:['爪撃','突進','爪撃'],desc:'街道に棲む魔獣。重心が高く、風の魔術に弱い。'},
warden:{name:'封鎖区の守衛機',hp:76,atk:12,weak:'雷',xp:120,plans:['打撃','蓄力砲','障壁'],desc:'古い防衛装置。接合部が露出する瞬間がある。'},
mirror:{name:'白夜の残響',hp:105,atk:15,weak:'風',xp:130,plans:['光刃','白夜波','障壁'],desc:'災害の記録を模倣する魔力の像。'},
star:{name:'七星機関・中央核',hp:158,atk:19,weak:'雷',xp:160,plans:['星の槍','収束砲','障壁','星の槍'],desc:'七都市の魔力を接続する装置。暴走する中央核を止める。'}
};
const battleNext={wolf:'road_after',warden:'archive_inside',mirror:'third_after',star:'final_after'};
function startBattle(id){const f=foes[id];full();g().battle={id,hp:f.hp,turn:1,charge:0,guard:false,expose:0,log:['戦闘開始。敵の予告行動を確認しよう。'],result:null};}
const plan=b=>foes[b.id].plans[(b.turn-1)%foes[b.id].plans.length];
function fight(action){
 const a=g(),b=a.battle,f=foes[b.id];if(b.result)return;
 let damage=0,guard=false,stagger=false;const log=[];
 const base=7+level()*2+(a.gear==='調律剣'?3:0);
 if(action==='attack'){damage=base;log.push('工具で鍛えた手の一撃。');}
 if(action==='guard'){guard=true;a.mp=Math.min(maxMP(),a.mp+2);log.push('防御姿勢。MPを2回復。');}
 if(action==='wind'||action==='thunder'){
 if(a.mp<3)return;a.mp-=3;const attr=action==='wind'?'風':'雷';damage=base+4;
 if(attr===f.weak){damage=Math.floor(damage*1.65);b.expose=2;stagger=true;log.push('WEAK！ '+attr+'属性が弱点を突いた。');}else log.push(attr+'属性の魔術を放った。');
 }
 if(action==='map'){if(a.mp<2)return;a.mp-=2;b.expose=2;guard=true;log.push('ミレアが攻撃経路を読み、次の二撃に隙を作った。');}
 if(action==='heal'){if(a.tonic<1)return;a.tonic--;const old=a.hp;a.hp=Math.min(maxHP(),a.hp+27);log.push('回復薬：HP +'+(a.hp-old));}
 if(action==='burst'){if(b.charge<100)return;b.charge=0;damage=base*3+10;stagger=true;log.push('奥義・星脈調律！ 敵の行動を中断。');}
 if(damage){if(b.expose>0&&action!=='wind'&&action!=='thunder'){damage+=5;b.expose--;}if(plan(b)==='障壁'&&!stagger){damage=Math.ceil(damage*.55);log.push('敵の障壁がダメージを軽減。');}b.hp=Math.max(0,b.hp-damage);log.push(f.name+' に '+damage+' ダメージ。');}
 if(action!=='burst')b.charge=Math.min(100,b.charge+(stagger?35:25));
 if(b.hp===0){b.result='win';if(!a.won.includes(b.id)){a.won.push(b.id);const old=level();a.xp+=f.xp;if(level()>old){full();log.push('LEVEL UP！ Lv.'+level()+' / HP・MP回復。');}log.push('冒険EXP +'+f.xp);}b.log=log;return;}
 const p=plan(b);
 if(stagger)log.push(f.name+' の '+p+' を中断した。');
 else if(p==='障壁')log.push('敵は障壁を展開し、攻撃しなかった。');
 else {const heavy=['突進','蓄力砲','白夜波','収束砲'].includes(p);let d=f.atk+(heavy?7:0);if(guard)d=Math.ceil(d*.3);a.hp=Math.max(0,a.hp-d);log.push('敵の '+p+'：HP −'+d+(guard?'（防御軽減）':''));}
 if(a.hp===0){b.result='lose';log.push('撤退。戦闘開始地点から再挑戦できる。');}else b.turn++;
 b.log=log;
}
function battleOptions(id){const a=g(),b=a.battle;if(!b||b.id!==id)return [A('戦闘開始','battle_'+id,()=>startBattle(id))];if(b.result==='win')return [A('先へ進む',battleNext[id],()=>{a.battle=null})];if(b.result==='lose')return [A('再挑戦する','battle_'+id,()=>{a.tonic=Math.max(a.tonic,2);startBattle(id)})];const opts=[A('通常攻撃','battle_'+id,()=>fight('attack')),A('防御・MP回復','battle_'+id,()=>fight('guard'))];if(a.skills.includes('風刃')&&a.mp>=3)opts.push(A('風刃　MP 3','battle_'+id,()=>fight('wind')));if(a.skills.includes('雷穿')&&a.mp>=3)opts.push(A('雷穿　MP 3','battle_'+id,()=>fight('thunder')));if(a.skills.includes('測量支援')&&a.mp>=2)opts.push(A('ミレア：測量支援　MP 2','battle_'+id,()=>fight('map')));if(a.tonic>0&&a.hp<maxHP())opts.push(A('回復薬　残り '+a.tonic,'battle_'+id,()=>fight('heal')));if(b.charge>=100)opts.push(A('奥義・星脈調律','battle_'+id,()=>fight('burst')));return opts;}
for(const [id,ch,place] of [['wolf',1,'北街道・林'],['warden',2,'封鎖区・記録庫前'],['mirror',3,'白夜の遺跡'],['star',4,'七星機関・中央核']]){
N('battle_'+id,ch,place,'戦闘',()=>{const b=g().battle,f=foes[id];if(!b)return f.desc;if(b.result==='win')return 'VICTORY　'+f.name+'\n'+b.log.join('\n');if(b.result==='lose')return '撤退\n'+b.log.join('\n');return f.name+'　弱点：'+f.weak+'\nTURN '+b.turn+'　次の行動：'+plan(b)+'\n'+b.log.join('\n')},()=>battleOptions(id));}
nodes.end=()=>['市場','','十二回。間違いなく、二度目の正午だった。\n周囲の誰も、気に留めていない。\n隣の女性だけが、方位盤の蓋を強く押さえた。',[A('鐘について尋ねる','bell')]];
N('bell',0,'市場','旅装の女性','「今の鐘を、何回聞いた？」\n俺が二度だと答えると、彼女は息を吐いた。\n「私も。皆には一度しか聞こえていないらしい。……リュミエルよ。魔術師をしている。明日までに、君の工房を訪ねても？」',[
A('父に話を通しておくと答える','night',()=>mark('リュミエルに協力')),A('目的を聞く','bell_why')]);
N('bell_why',0,'市場','リュミエル','「三百年前に止まったはずの装置を調べているの。詳しいことは、証拠が揃うまで言えない」\n彼女は方位盤をしまった。「疑うのは正しいことよ。私もまだ、自分の仮説を疑っているから」',[A('工房の場所を教える','night',()=>mark('リュミエルに質問'))]);
N('night',0,'工房・夕刻','エドガー',()=> '「明日の商隊から、北の観測所に部品を届けてくれと頼まれた」\n父は古びた工具箱を差し出した。'+(has('逆流の仮説')?'「あの灯りの件も、向こうの技師なら分かるかもしれん」':'「あの灯りは、俺がもう一度調べておく」')+'\n「ミレアも商隊に応募したそうだ。護衛はあの魔術師が引き受ける。お前は……行きたいか？」',[
A('自分の目で外を見たい','night_yes',()=>mark('自分で旅を選ぶ')),A('工房が心配だと伝える','night_no')]);
N('night_yes',0,'工房・夕刻','エドガー','「なら行け。帰ってくる場所くらい、俺が守る」\n父の声はいつも通りぶっきらぼうだった。工具箱の底には、俺が幼い頃に折った小さなやすりまで入っていた。',[A('工具箱を受け取る','departure')]);
N('night_no',0,'工房・夕刻','エドガー','「仕事は俺のだ。お前の将来まで俺の仕事にするな」\n父は少し笑った。「納品だけでもいい。帰ってきてから決めろ」',[A('納品の仕事を引き受ける','departure')]);
N('departure',1,'街門・翌朝','ミレア',()=> (flag('自分で旅を選ぶ')?'「自分から来るなんて、珍しいじゃん」':'「仕事でも、一緒に来てくれて嬉しいよ」')+'\n彼女は地図の端に日付を書いた。「今日が、私の最初の一歩。あなたの分も書いとく？」\nリュミエルは護衛証を門番に示した。荷車が、まだ知らない景色へ走り出す。',[
A('地図に自分の印を残す','training',()=>{s.milea++;mark('旅の印')}),A('地図はミレアのものだと返す','departure_reply')]);
N('departure_reply',1,'街門','ミレア','「そっか。じゃあ私が見たものだけ描く」\n少し笑ってから、彼女は鉛筆をもう一本差し出した。「気が変わったら、いつでも貸すよ」',[A('商隊に合流する','training')]);
N('training',1,'北街道・休憩地','リュミエル','「適性が並でも、小さな魔術は扱える。資格が要るのは危険な職務だよ」\nリュミエルは枝を一本立てた。「魔力を力任せに流さず、刻印のように方向を与えてみて。君は修理でそれを知っている」\n何度も失敗し、ようやく枝の葉が風で切れた。',[A('風刃の練習を終える','road_alarm',()=>{skill('風刃');note('風刃','魔力に方向を与える基礎術。MP3。風属性。')})]);
N('road_alarm',1,'北街道・林','ミレア','「待って！ 足跡が……荷車の前に回り込んでる！」\n灰色の角を持つ獣が茂みから現れた。リュミエルは商隊の護衛へ向かい、こちらに叫ぶ。\n「無理に追うな。風で足元を崩して、道を空けて！」',[A('魔獣を迎え撃つ','battle_wolf',()=>startBattle('wolf'))]);
N('road_after',1,'北街道・林','ミレア','「……立てる？ もう、格好つけて倒れないでよ」\n彼女は震える手で傷を拭いた。獣の足跡は、山から逃げ出すように続いている。\n「襲いたかったんじゃなくて、何かから逃げてたのかも」',[A('足跡を地図に記録する','observatory',()=>{skill('測量支援');note('獣の逃走経路','魔獣は北の観測所から離れる方角へ逃げていた。')})]);
N('observatory',1,'北の観測所','リュミエル','観測所の職員は、今日は一日じゅう魔導灯が逆流すると話した。\n「七国家は暦の元年に協定を結んだ。互いの魔力網を管理し、災害を防ぐためにね」\n彼女は壁の七つの紋章を指さした。「でも暦117年、七日間夜が来なかった。白夜災害。公には自然現象だったことになっている」',[A('記録を詳しく調べる','observation'),A('まず町の灯りを直す','repair_town')]);
N('observation',1,'北の観測所','','古い観測紙には、白夜の前日に二度記録された正午の印があった。\n三百年前の前兆と、昨日の鐘が同じ。方位盤の針は、山の向こうの封鎖区を指している。',[A('記録を写す','repair_town',()=>note('白夜の前兆','暦117年の災害前日にも正午が二度観測された。'))]);
N('repair_town',1,'北の観測所','リュミエル','「街の灯りを直すなら、流れを切る技術が要る。雷は魔導機器の流路に干渉できる」\n君の導線の知識を借りて、雷穿を練習する。今度は枝ではなく、廃材の刻印を狙う。\n練習が終わる頃、役人が封鎖区への立入許可を持って現れた。',[A('雷穿を習得し、許可を受け取る','border',()=>{skill('雷穿');g().tonic+=2;g().gear='調律剣';note('雷穿','刻印の接合部を狙う雷属性術。MP3。')})]);
N('border',2,'封鎖区・検問所','監察官','「災害記録庫は立入禁止だ。だが異常が増えたため、技師の調査を許可する」\n監察官はミレアの地図を取り上げようとした。「資格のない者がこの先の地図を公表してはならん。避難路を誤れば人が死ぬ」\nミレアは鉛筆を握りしめた。',[A('安全確認を条件に地図の返却を求める','border_yes',()=>{s.milea++;mark('公開交渉')}),A('規則に従い、記録を預ける','border_no',()=>mark('規則優先'))]);
N('border_yes',2,'封鎖区・検問所','監察官','「……責任を負えるか？ なら職員と照合した記録に限り返す」\nミレアは頭を下げた。「勝手に地図を出さない。だから、見たものを記録することは許して」\n監察官は地図を返した。',[A('封鎖区へ入る','archive_gate')]);
N('border_no',2,'封鎖区・検問所','ミレア','「分かってる。危ない地図を配るつもりはないよ」\n彼女は地図を渡した。歩き出してから、小さく言った。「でも、誰が安全を決めるのかは、知りたいな」',[A('封鎖区へ入る','archive_gate')]);
N('archive_gate',2,'封鎖区・記録庫前','リュミエル','石扉の前で、三百年前の守衛機が動き出した。認証板には逆向きの刻印。\n「登録された資格証を読めなくなってる。壊すのではなく、制御部の魔力を止める。君なら狙えるはず」',[A('守衛機を停止させる','battle_warden',()=>startBattle('warden'))]);
N('archive_inside',2,'封鎖区・記録庫','','守衛機の奥には、七つの都市へ伸びる線が刻まれた地図があった。\n中央に刻まれた文字は「七星機関」。七国家の魔力網の負荷を平準化する装置だ。暦117年、中央機関の逆流で太陽光を模した魔術が暴走した。\n事故報告書には、七国家の署名が並んでいた。',[A('事故報告書を読む','report'),A('避難地図を探す','evacmap')]);
N('report',2,'封鎖区・記録庫','','報告書には、設備の停止命令を出せば全都市の照明と暖房が同時に失われるとある。\n事故当時、技師たちは止めるか運転を続けるかで割れ、決断が遅れた。七日目に非常遮断を実行した。\n公表された史料からは、機関の存在だけが消されていた。',[A('避難地図も探す','evacmap',()=>note('白夜事故報告書','中央機関の逆流と停止判断の遅れが災害の原因。'))]);
N('evacmap',2,'封鎖区・記録庫','ミレア','「これ……記録されてない村がある」\n当時の避難地図には、都市の外の集落が描かれていなかった。資格のない測量士の記録は採用されず、救援が届かなかった村があった。\n「だから私は地図を作りたいんだ。誰かの都合で、そこに住む人を消したくない」',[A('一緒に地図を写す','archive_exit',()=>{s.milea++;note('地図の空白','資格制度によって採用されなかった集落の記録。')}),A('先に今の異常を止めようと伝える','archive_reply')]);
N('archive_reply',2,'封鎖区・記録庫','ミレア','「……そうだね。今も同じことが起こるかもしれない」\n彼女は地図を畳んだ。「でも帰ったら、必ずここに戻るから」',[A('記録庫を出る','archive_exit')]);
N('archive_exit',2,'封鎖区・夕刻','リュミエル','「七星機関は完全に止まっていなかった。各都市が予備回路として残していたのね」\n彼女は方位盤の針を追った。「あれは星の位置を基準に、七つの回路を調律するための道具。逆向きの刻印は非常時の逆流を示す警告だった」\n西の空が、日没を迎えても明るい。',[A('白夜の遺跡へ向かう','third_camp',()=>note('七星機関','七都市の魔力網を繋ぐ装置。方位盤は調律器。'))]);
N('third_camp',3,'白夜の遺跡・野営地','リュミエル','「私は七星機関の調査を命じられた魔術師。所属を隠したのは、監視されていたから」\n彼女は方位盤を焚き火のそばに置いた。「中央機関を止めれば、今夜は寒い地域で暖房が失われる。動かせば白夜が広がる」\nミレアは地図を広げた。「なら、別々に止める方法を探そう。村の避難路も描く」',[A('二人と別案を探す','third_plan',()=>mark('分散停止')),A('即時停止も選択肢だと伝える','third_reply')]);
N('third_reply',3,'白夜の遺跡・野営地','リュミエル','「その判断も間違いじゃない。誰かを守るために、別の誰かを危険に晒すことになる」\n彼女は俺の工具箱を見た。「それでも、選択肢を増やす努力はできる。まず調べよう」',[A('遺跡の構造を調べる','third_plan')]);
N('third_plan',3,'白夜の遺跡','','石床の七つの溝は、工房の魔導灯と同じ構造だった。\n魔力を送る側と受ける側。中央だけを切らず、各都市の流路を一つずつ独立させれば、逆流だけを止められるかもしれない。\nだが遺跡の記録装置が、過去の災害の魔力を再現し始めた。',[A('記録装置を鎮める','battle_mirror',()=>{g().tonic+=2;startBattle('mirror')})]);
N('third_after',3,'白夜の遺跡','ミレア','「見て。七つの溝の先に、古い道がある」\n彼女が描き直した地図と、方位盤の示す角度が一致した。\nリュミエルが笑った。「私の魔術だけじゃ見つからなかった。地図と修理の知識が必要だったのね」',[A('七星機関への道を確認する','final_gate',()=>{note('分散調律の方法','中央を切断せず、七都市の流路を独立させる。');g().tonic+=2})]);
N('final_gate',4,'七星機関・入口','監察官','「中央を切れ。これ以上の白夜は許されない」\n追いついた監察官は、夜が来ない街の報告書を握っていた。リュミエルは分散調律の案を説明する。\n「失敗すれば、全都市が危険に晒されるぞ」\n俺は父の言葉を思い出した。直すな。まず、何が壊れたか考えろ。',[A('分散調律を提案し、七都市への連絡を頼む','final_accept',()=>mark('都市協力')),A('避難を先に進め、非常停止を準備する','final_safe',()=>mark('避難優先'))]);
N('final_accept',4,'七星機関・入口','監察官','「……分かった。各都市に切替準備を伝える。失敗したときは私が停止命令を出す」\n彼はミレアに地図を返した。「避難路も頼む。私の地図では足りない」',[A('中央核へ向かう','final_battle')]);
N('final_safe',4,'七星機関・入口','監察官','「その判断なら協力できる。まず住民を逃がす」\nミレアは地図を差し出した。「この村にも連絡して。地図に載っていなかった人たちだから」\n監察官は頷いた。',[A('中央核へ向かう','final_battle')]);
N('final_battle',4,'七星機関・中央核','リュミエル','七つの光が交錯し、中央核が守衛機のように動き出す。\n「私が流路を支える。ミレアが切替の順序を読む。君は逆流を止めて」\n工房の小さな灯りから始まった仕事が、七つの都市の灯りへ繋がっている。',[A('中央核を停止させる','battle_star',()=>startBattle('star'))]);
N('final_after',4,'七星機関・中央核','','核の光が弱まった。七つの流路を独立させるには、最後の切替が必要だ。\n方位盤が指す星の方向へ、刻印を一つずつ戻す。リュミエルが魔力を支え、ミレアが地図を読み上げる。\n最後の回路は、今も白夜を支えている。',[A('七つの回路を独立させる','ending_split',()=>{g().ending='星を継ぐ旅人';mark('分散調律成功')}),A('非常遮断を選び、まず災害を終わらせる','ending_stop',()=>{g().ending='夜を取り戻す者';mark('非常遮断')})]);
N('ending_split',5,'七星機関・夜明け前','ミレア','最後の光が消え、頭上に星が現れた。都市からの連絡は、照明と暖房が独立した回路で動いていると告げた。\n「……夜だ」\nミレアは泣きながら笑った。「地図に書けないくらい、きれい」',[A('星空を見上げる','homecoming')]);
N('ending_stop',5,'七星機関・夜明け前','リュミエル','中央の光が落ち、星空が戻った。七都市の予備魔力は失われたが、避難と代替設備の準備が進んでいる。\n「これで終わりじゃない。復旧する責任も、私たちにある」\nミレアは地図を広げた。「じゃあ、復旧する場所を一つずつ書こう」',[A('星空を見上げる','homecoming')]);
N('homecoming',5,'工房・数週間後','エドガー',()=> '「遅かったな」\n父は俺の工具箱を開き、傷だらけのやすりを見て笑った。\n'+(flag('分散調律成功')?'七国家は独立回路の管理と事故記録の公開を協議している。':'七国家は予備設備の復旧と事故記録の公開を協議している。')+' 適性制度はすぐには変わらない。それでも、資格だけでは見えない仕事があることを、今度は証拠とともに話せる。',[A('ミレアに会いに行く','farewell')]);
N('farewell',5,'街門','ミレア',()=> '「推薦、もらえたよ」\n彼女は地図を見せた。空白だった村が、一つずつ描き込まれている。'+(flag('旅の印')?'最初の日に俺が残した印もあった。':'端には旅の初日の日付が残っていた。')+'\n「次は私の仕事として旅に出る。あなたは？」',[A('自分の工房を持つため、各地を巡る','credits',()=>mark('職人の道')),A('工房に戻り、ここから世界を変える','credits',()=>mark('故郷の道'))]);
N('credits',5,'街門・朝','',()=> '俺は十二歳の検査で、並と判定された。\nそれは俺の能力を測った結果であって、俺の人生の答えではなかった。\n'+(flag('職人の道')?'工具箱を肩に、新しい街道へ踏み出す。':'工房の扉を開け、今日も一つの灯りを直す。')+'\n星は昼間にもある。見えないからといって、そこにないわけじゃない。\n—— 星を継ぐ旅人　完 ——\n獲得称号：'+g().ending+'\n冒険Lv.'+level()+'　総EXP '+g().xp,[]);
Object.assign(notes,{'獣の逃走経路':'魔獣は北の観測所から離れる方向へ逃げた。','白夜の前兆':'暦117年にも正午が二度記録された。','白夜事故報告書':'逆流と停止判断の遅れが白夜災害を引き起こした。','地図の空白':'当時の救援地図から集落が漏れていた。','七星機関':'七都市の魔力網を接続する装置。','分散調律の方法':'各都市の流路を独立させて逆流を止める。'});
loreEntries.push(['七国家協定','暦元年に七国家が結んだ、魔力網の管理と災害防止の協定。',()=>chapterBy[s.node]>=1],['白夜災害','暦117年に七日間夜が来なかった災害。',()=>chapterBy[s.node]>=1],['七星機関','七都市の魔力網を繋ぎ、負荷を平準化する装置。',()=>chapterBy[s.node]>=2]);
function hud(){const a=g();const e=$('adventureHud');const ch=chapterBy[s.node]||0;e.hidden=ch===0&&!a.skills.length;$('chapterTitle').textContent=chapterNames[ch];$('chapterState').textContent=s.node==='credits'?'全編クリア':chapterNames[ch].split('　')[0];$('artNote').textContent=s.node.startsWith('battle_')?'BATTLE':ch===5?'EPILOGUE':'CHAPTER 0'+ch;
const meter=(name,v,m)=>'<div class="meter"><span>'+name+' '+v+' / '+m+'</span><progress value="'+v+'" max="'+m+'"></progress></div>';
let html='<div class="hudTop">冒険 Lv.'+level()+'　EXP '+a.xp+'　回復薬 '+a.tonic+'</div>'+meter('HP',a.hp,maxHP())+meter('MP',a.mp,maxMP());if(s.node.startsWith('battle_')&&a.battle){const b=a.battle;html+=meter(foes[b.id].name,b.hp,foes[b.id].hp)+meter('奥義',b.charge,100);}html+='<small>装備：'+a.gear+'　技：'+(a.skills.filter(x=>['風刃','雷穿','測量支援'].includes(x)).join(' / ')||'なし')+'</small>';e.innerHTML=html;if(s.node==='credits')$('choicesLabel').textContent='エンディング';
}
function validateGame(x){if(!x.game)return true;const a=x.game;return Number.isFinite(a.xp)&&a.xp>=0&&Number.isFinite(a.hp)&&a.hp>=0&&Number.isFinite(a.mp)&&a.mp>=0&&Number.isInteger(a.tonic)&&a.tonic>=0&&Array.isArray(a.skills)&&a.skills.every(x=>['風刃','雷穿','測量支援'].includes(x))&&Array.isArray(a.flags)&&a.flags.every(x=>typeof x==='string')&&Array.isArray(a.won)&&a.won.every(x=>Object.hasOwn(foes,x))&&['工房の工具','調律剣'].includes(a.gear)&&(!a.battle||(Object.hasOwn(foes,a.battle.id)&&Number.isFinite(a.battle.hp)&&a.battle.hp>=0&&Number.isInteger(a.battle.turn)&&a.battle.turn>=1&&Number.isFinite(a.battle.charge)&&Array.isArray(a.battle.log)&&[null,'win','lose'].includes(a.battle.result)));}
return {hud,validateGame,chapterBy,g,level,maxHP,maxMP,startBattle,fight,foes,battleOptions};
}
