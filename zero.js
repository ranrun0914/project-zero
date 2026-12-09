
'use strict';
function initZero(){
const zkey='project-zero-real-v1', root=document.getElementById('zeroPanel'), day=86400000;
const fresh=()=>({version:1,started:null,confirmed:null,confirmedMs:0,bestMs:0,crystals:0,smoked:0,relapses:[],reports:0});
let z=fresh(),warning='';
function valid(x){return x&&x.version===1&&[x.started,x.confirmed].every(v=>v===null||(Number.isFinite(v)&&v>=0))&&[x.confirmedMs,x.bestMs,x.crystals,x.smoked,x.reports].every(v=>Number.isFinite(v)&&v>=0)&&Array.isArray(x.relapses)}
try{const raw=localStorage.getItem(zkey);if(raw){const x=JSON.parse(raw);if(!valid(x))throw Error();z=x;}}catch(e){warning='記録を読み込めませんでした。保存領域を確認してください。'}
function persist(next){try{localStorage.setItem(zkey,JSON.stringify(next));z=next;warning='端末に保存しました。';render()}catch(e){warning='保存できませんでした。記録は更新していません。';render()}}
const copy=()=>JSON.parse(JSON.stringify(z));
function report(at=Date.now()){if(z.started===null||z.confirmed===null||at<z.confirmed)return false;const x=copy();const before=Math.floor(x.confirmedMs/day);x.confirmedMs+=at-x.confirmed;x.confirmed=at;x.bestMs=Math.max(x.bestMs,at-x.started);x.crystals+=Math.max(0,Math.floor(x.confirmedMs/day)-before);x.reports++;persist(x);return true}
function restart(count,at=Date.now()){if(!Number.isInteger(count)||count<1||count>1000||z.started===null||at<z.confirmed)return false;const x=copy();x.relapses.push({at,count});x.smoked+=count;x.started=at;x.confirmed=at;persist(x);return true}
function fmt(ms){const h=Math.floor(Math.max(0,ms)/3600000);return Math.floor(h/24)+'日 '+(h%24)+'時間'}
function el(tag,text,cl){const e=document.createElement(tag);e.textContent=text;if(cl)e.className=cl;return e}
function btn(t,f){const b=el('button',t);b.type='button';b.onclick=f;return b}
function render(){
root.replaceChildren();
root.append(el('p','ここは現実の自己申告専用。冒険EXPとは別で、試遊や戦闘では禁煙報酬は増えません。記録なしでも最後まで遊べます。','zeroText'));
const stats=el('div','','zeroStats');
for(const [t,v] of [['確認済み連続禁煙',z.started===null?'未開始':fmt(z.confirmed-z.started)],['累計確認済み時間',fmt(z.confirmedMs)],['意志の結晶',String(z.crystals)],['推定節約額',Math.floor(z.confirmedMs/day*640).toLocaleString('ja-JP')+'円']]){const d=el('div',t);d.append(el('strong',v));stats.append(d)}root.append(stats);
root.append(el('p','最長確認済み：'+fmt(z.bestMs)+' ／ 記録した再喫煙：'+z.smoked+'本。節約額は1日640円の概算で、実際の購入額ではありません。','zeroText'));
const actions=el('div','','zeroActions');
if(z.started===null)actions.append(btn('現実の禁煙を今から開始',()=>{if(!confirm('今から実際に禁煙を始める場合だけ登録してください。試遊なら登録不要です。'))return;const x=copy();x.started=x.confirmed=Date.now();persist(x)}));
else{
actions.append(btn('前回確認以降、吸っていないと報告',()=>{if(confirm('前回の確認から現在まで、実際に一度も喫煙していませんか？'))report()}));
actions.append(btn('再喫煙を記録し、今から再開',()=>{const raw=prompt('前回の確認以降に吸った実際の本数を入力。記録後、現在時刻から連続禁煙を再開します。');if(raw===null)return;const n=Number(raw);if(!restart(n)){warning='1〜1000の整数で入力してください。';render()}}));
}
root.append(actions);
root.append(el('p','確認済みの禁煙時間が累計24時間増えるごとに結晶1個。再喫煙しても過去の結晶と冒険は失われません。未確認時間は加算しません。端末内の記録で、他端末とは同期されません。','zeroText'));
if(warning)root.append(el('p',warning,'zeroText'));
}
render();
}
