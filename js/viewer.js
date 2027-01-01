/* 보면대: 배치 · 넘기기 · 확대 · 필기 */
const V={on:false,list:[],i:0,half:0,set:null,z:1,tx:0,ty:0,els:new Map(),mode:'view',notes:{},hist:[],redo:[],zoomLock:0};
const stage=$('stage'),wrap=$('wrap');
const cur=()=>V.list[V.i],curSc=()=>cur()&&byId(cur().s);
const LAYC=['#1769e0','#0b8a5a','#c2410c','#a21caf'];
async function notesOf(id){return V.notes[id]||(V.notes[id]=(await DB.get('notes',id))||{id,pages:{},layers:[]})}
async function buildList(){V.list=[];const its=V.items=V.set?ordItems(V.set):[{s:V.solo}];
 for(let k=0;k<its.length;k++){const sc=byId(its[k].s);if(!sc)continue;let n=sc.pages;const key=sc.kind==='chord'?(its[k].key||V.keys?.[sc.id]||''):'';if(sc.kind==='chord')n=CH.layout(sc,key||sc.key).length;for(let p=0;p<n;p++)V.list.push({s:sc.id,p,k,n,key})}}
async function openView(o){if(V.on)setMode('view');closePanel();V.set=o.set||null;V.solo=o.score;V.keys=V.keys||{};$('toast').classList.remove('on');V.on=true;V.half=0;V.mode='view';V.hist=[];V.redo=[];await buildList();if(!V.list.length){V.on=false;toast('연주목록에 곡이 없어요');return}
 V.i=Math.max(0,o.k!=null?V.list.findIndex(x=>x.k===o.k):o.i||0);$('home').hidden=true;$('view').hidden=false;$('view').classList.remove('clean');clearEls();resetZ();metHome();if(MT.on)metLoad();bars();await show();lock(1);played();barHide(3500)}
function played(){const t=Date.now(),s=curSc();if(s){s.last=t;DB.put('scores',s)}if(V.set){V.set.last=t;DB.put('sets',V.set)}}
function closeView(){$('ndb')?.remove();$('pedC')?.remove();stage.classList.remove('nd');closePanel();flushMini();finishEdit();stopPlay();setMode('view');metClose();V.on=false;metHome();clearEls();V.fmId=null;saveFlush();$('view').hidden=true;$('home').hidden=false;lock(0);renderList()}
let wl=null;async function lock(on){try{if(on){wl=await navigator.wakeLock.request('screen')}else{wl&&wl.release();wl=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(V.on&&!document.hidden)lock(1)});
function clearEls(){V.els.forEach(dropEl);V.els.clear();wrap.querySelectorAll('.hline').forEach(e=>e.remove())}
function resetZ(){V.z=1;V.tx=0;V.ty=0}
/* 배치에 쓰는 높이: 자판이 올라오거나 글자·도장 줄이 더 생겨도 악보 크기가 그대로이게, 그만큼은 줄지 않은 것으로 침 */
let RH={};function layH(){const ed=V.mode!=='view',k=innerWidth+V.mode,h=stage.clientHeight+(ed?[...$('toolbar').children].slice(1).reduce((s,q)=>s+q.offsetHeight,0):0),a=document.activeElement;
 if(vvOn||h<RH.h&&a&&a.id!=='pedC'&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&matchMedia('(pointer:coarse)').matches)return RH.k===k?RH.h:vvOn?h+innerHeight-$('view').clientHeight:h;
 RH={k,h};return h}
const overH=()=>V.mode!=='view'&&V.md==='one'&&(V.vis||[]).some(e=>e.rect&&e.rect.h>stage.clientHeight+4);
const layMode=()=>{const w=stage.clientWidth,h=layH();if(V.mode==='edit')return w>h?'wide':'one';if(V.mode==='ink'&&V.list.length>1&&(SET.mode==='two'||SET.mode==='auto'&&w>h*1.15))return'one';if(SET.mode==='auto')return w>h*1.15?(V.list.length<2?'wide':'two'):'one';return SET.mode};
const keyOf=x=>`${x.k}|${x.s}|${x.p}|${x.key}`;
function pageEl(x){const k=keyOf(x);let e=V.els.get(k);if(e){V.els.delete(k);V.els.set(k,e);return e}
 const el=document.createElement('div');el.className='page';el.innerHTML='<div class="in"><canvas class="b"></canvas><canvas class="n"></canvas></div>';e={x,el,inn:el.firstChild,b:el.querySelector('.b'),n:el.querySelector('.n'),w:0};el._e=e;wrap.append(el);V.els.set(k,e);return e}
/* 쪽 그리기: 한꺼번에 둘까지만, 나중에 부른 것부터. 이미 지나간 쪽은 그리지 않음(빠르게 넘겨도 메모리가 쌓이지 않게) */
let rOn=0;const rQ=[],rIn=()=>new Promise(r=>{if(rOn<2){rOn++;r()}else rQ.push(r)}),rOut=()=>{const r=rQ.pop();if(r)r();else rOn--};
const rStop=e=>{e.tok=(e.tok||0)+1;e.run=null;try{e.job.task?.cancel()}catch(x){}};
function dropEl(e){e.dead=1;rStop(e);e.w=0;e.el.remove();e.b.width=e.b.height=e.n.width=e.n.height=0}
function trimEls(){const m=4+(V.vis.length>1?1:0);for(const[k,e]of[...V.els]){if(V.els.size<=m)break;if(!V.vis.includes(e)){V.els.delete(k);dropEl(e)}}}
async function render(e,pw){ // pw: 전체 폭(css)
 const sc=byId(e.x.s);if(!sc||e.dead)return;const px=Math.min(V.z>1.05?2600:2200,Math.round(pw*Math.min(2.5,devicePixelRatio||1)*Math.max(1,V.z)));
 if(e.w===px&&!e.dirty){if(V.mode!=='view'&&e.n.width!==px)await drawNotes(e);return}
 if(e.run&&e.rpx===px&&!e.dirty)return e.run;rStop(e);e.dirty=false;e.rpx=px;const p=e.run=draw1(e,sc,px,e.tok,e.job={});p.finally(()=>{if(e.run===p)e.run=null});return p}
async function draw1(e,sc,px,tok,job){await rIn();let c=null;const old=()=>e.dead||e.tok!==tok;
 try{if(old()||!(V.vis||[]).includes(e)&&e.near!==showN)return;const h=await handle(sc,e.x.key),r=h.ratio(e.x.p);if(old())return;c=document.createElement('canvas');c.width=px;c.height=Math.round(px*r);await h.draw(c,e.x.p,px,job);if(old())return;if(SET.night)nightBake(c);c.className='b';e.b.width=e.b.height=0;e.b.replaceWith(c);e.b=c;c=null;e.w=px;e.err=0;await drawNotes(e)}
 catch(err){if(old()||err?.name==='RenderingCancelledException')return;console.warn(err);drop(sc.id);e.w=0;if(!e.err){e.err=1;setTimeout(()=>{if(!e.dead&&V.vis.includes(e))render(e,e.pw)},300)}else if(e.err===1){e.err=2;toast('이 쪽을 그리지 못했어요')}}
 finally{if(c)c.width=c.height=0;rOut()}}
async function cropOf(sc,p){return sc.cut?.[p]?sc.cut[p]:sc.crop?autoCrop(sc,p):{l:0,t:0,r:0,b:0}}
async function autoCrop(sc,p){sc.crops=sc.crops||{};const live=sc.kind==='staff'||sc.kind==='chord';if(sc.crops[p]&&!live)return sc.crops[p];
 try{const h=await handle(sc),w=220,c=document.createElement('canvas');c.width=w;c.height=Math.round(w*h.ratio(p));await h.draw(c,p,w);const d=c.getContext('2d').getImageData(0,0,w,c.height).data,H=c.height;let x0=w,x1=0,y0=H,y1=0;const rows=new Array(H).fill(0),cs=new Array(w).fill(0);
  for(let y=3;y<H-3;y++)for(let x=3;x<w-3;x++){const i=(y*w+x)*4;if(d[i]+d[i+1]+d[i+2]<540){rows[y]++;cs[x]++}}rows.forEach((v,y)=>{if(v>0){y0=Math.min(y0,y);y1=Math.max(y1,y)}});cs.forEach((v,x)=>{if(v>0){x0=Math.min(x0,x);x1=Math.max(x1,x)}});
  const m=.018;const o=x1>x0&&y1>y0?{l:Math.max(0,x0/w-m),t:Math.max(0,y0/H-m),r:Math.max(0,1-x1/w-m),b:Math.max(0,1-y1/H-m)}:{l:0,t:0,r:0,b:0};if(live)return o;sc.crops[p]=o;DB.put('scores',sc);return o}catch(e){return{l:0,t:0,r:0,b:0}}}
const getR=(sc,p)=>sc.kind==='staff'||sc.kind==='chord'||sc.kind==='paper'?1.414:(sc.ratios?.[p]||1.414);
/* 화면 맞춤: 꽉 차게(악보는 다 보이고 흰 여백만 화면 밖으로) · 최대로(가로를 끝까지) · 쪽 전체 */
async function bodyOf(x,sc,r){const c=await autoCrop(sc,x.p),b={l:c.l,t:c.t,r:c.r,b:c.b},n=await notesOf(x.s);for(const L of[n.pages,...n.layers.filter(l=>l.on).map(l=>l.pages)])for(const o of L[x.p]||[]){const[x0,y0,w,h]=boxOf(o),x1=x0+w,y1=y0+h;b.l=Math.min(b.l,x0-.01);b.t=Math.min(b.t,(y0-.01)/r);b.r=Math.min(b.r,.99-x1);b.b=Math.min(b.b,1-(y1+.01)/r)}
 for(const k in b)b[k]=clamp(b[k],0,.45);return b}
const canPan=()=>V.z>1.02||V.mode!=='view'&&V.over||V.md==='wide'||V.over;
let barT;const barHide=ms=>{clearTimeout(barT);barT=setTimeout(()=>{if(!V.on||V.mode!=='view'||document.querySelector('.modal')||$('panel')||($('met')&&!$('met').hidden))return;$('view').classList.add('clean');if(!SET.tipBar){SET.tipBar=1;saveSet();toast('가운데를 누르면 메뉴가 다시 나와요')}},ms)};
let showN=0;async function show(){if(!V.on)return;const my=++showN,W=stage.clientWidth,H=layH(),md=layMode();V.md=md;V.lay=W+'|'+H+'|'+md+'|'+V.mode;V.i=clamp(V.i,0,V.list.length-1);
 const vis=[V.list[V.i]];if(md==='two'&&V.list[V.i+1])vis.push(V.list[V.i+1]);const nx=V.half&&md==='one'?V.list[V.i+1]:null;
 const all=[...vis,...(nx?[nx]:[])],pos=[];for(const x of all){const sc=byId(x.s),tr=sc.crop&&!sc.cut?.[x.p]&&md==='one',c=V.mode==='edit'||tr?{l:0,t:0,r:0,b:0}:await cropOf(sc,x.p),r=getR(sc,x.p);const free=!c.l&&!c.t&&!c.r&&!c.b,ft=tr?'trim':SET.fit||'best';pos.push({x,c,r,bd:md==='one'&&free&&(ft==='best'||tr)?await bodyOf(x,sc,r):null,ft:free||ft==='full'?ft:'page',asp:(r*(1-c.t-c.b))/(1-c.l-c.r)})}
 if(my!==showN)return;const g=md==='two'?10:0,pad=0,cw=md==='two'?(W-g-pad*2)/2:W-pad*2,ch=H-pad*2;
 const size=a=>md==='wide'?[Math.min(W,1500),Math.min(W,1500)*a]:cw*a<=ch?[cw,cw*a]:[ch/a,ch];
 V.els.forEach(e=>{e.el.style.display='none';e.el.classList.remove('halfed')});wrap.querySelectorAll('.hline').forEach(e=>e.remove());
 const jobs=[];let tw=0;V.over=false;const ed=V.mode!=='view',sz=pos.map(q=>{const s=size(q.asp);if(md!=='one'||q.ft==='page')return s;let w=s[0];if(q.ft==='trim'&&!ed){const b=q.bd;w=clamp(Math.min(W/(1-b.l-b.r),H/(q.asp*(1-b.t-b.b))),Math.min(W,s[0]),W*2.2)}else if(q.ft==='full'||(ed&&W<=H*1.15))w=W;else if(q.bd)w=Math.max(w,Math.min(W,H/(q.asp*(1-q.bd.t-q.bd.b))));const h=w*q.asp;if(h>H+4&&(ed||q.ft==='full'))V.over=true;return[w,h]});if(md==='two')tw=sz[0][0]+(sz[1]?g+sz[1][0]:0);
 pos.forEach((q,k)=>{const e=pageEl(q.x),[w,h]=sz[k],half=nx&&k===pos.length-1;let x=md==='two'?(W-tw)/2+(k?sz[0][0]+g:0):w>W+1&&q.bd?clamp(W/2-w*(q.bd.l+1-q.bd.r)/2,W-w,0):(W-w)/2,y=md==='wide'?0:h<=H?(H-h)/2:q.ft==='full'?0:clamp(Math.min(H/2-h*((q.bd?q.bd.t+1-q.bd.b:1)/2)+Math.max(0,h*(1-(q.bd?q.bd.t+q.bd.b:0))-H)/2,0),H-h,0);const pw=w/(1-q.c.l-q.c.r),ph=pw*getR(byId(q.x.s),q.x.p);
  Object.assign(e.el.style,{display:'block',left:x+'px',top:y+'px',width:w+'px',height:h+'px'});Object.assign(e.inn.style,{width:pw+'px',height:ph+'px',left:-q.c.l*pw+'px',top:-q.c.t*ph+'px'});e.rect={x,y,w,h};e.pw=pw;
  if(half){e.el.classList.add('halfed');const l=document.createElement('div');l.className='hline';Object.assign(l.style,{left:x+'px',top:y+h/2-1+'px',width:w+'px'});wrap.append(l)}jobs.push(render(e,pw))});
 stage.classList.toggle('pap',md==='one'&&V.mode==='view');$('view').classList.toggle('dk',!!SET.night);V.vis=pos.map(q=>pageEl(q.x));V.els.forEach(e=>{if(!V.vis.includes(e)&&e.run)rStop(e)});trimEls();if(overH())V.over=true;applyZ();bottom();await Promise.all(jobs);if(my!==showN)return;frame();miniTabs();txSee();
 // 이웃 쪽 미리 그리기
 const step=md==='two'?2:1;for(const j of[V.i+step,V.i+step+(md==='two'?1:0),V.i-1]){const x=V.list[j];if(!x||all.includes(x))continue;const e=pageEl(x);if(e.el.style.display!=='block'){e.el.style.display='none';const pw=V.vis[0].pw;e.near=my;await render(e,pw)}if(my!==showN)return}
 trimEls()}
function applyZ(){const W=stage.clientWidth,H=stage.clientHeight,r=(V.vis||[]).map(e=>e.rect).filter(Boolean);if(r.length){const x0=Math.min(...r.map(a=>a.x)),y0=Math.min(...r.map(a=>a.y)),x1=Math.max(...r.map(a=>a.x+a.w)),y1=Math.max(...r.map(a=>a.y+a.h));
  const lim=(t,a,b,S)=>{const s=(b-a)*V.z;return s<=S?(S-s)/2-a*V.z:clamp(t,S-b*V.z,-a*V.z)};V.tx=lim(V.tx,x0,x1,W);V.ty=lim(V.ty,y0,y1,H);V.ext={y0:y0*V.z+V.ty,y1:y1*V.z+V.ty}}
 wrap.style.setProperty('--iz',1/V.z);wrap.style.transform=`translate(${V.tx}px,${V.ty}px) scale(${V.z})`}
function zoomAt(z,cx,cy){z=clamp(z,1,5);const k=z/V.z;V.tx=cx-(cx-V.tx)*k;V.ty=cy-(cy-V.ty)*k;V.z=z;applyZ()}
let sharpT;const sharpen=()=>{clearTimeout(sharpT);sharpT=setTimeout(()=>(V.vis||[]).forEach(e=>render(e,e.pw)),160)};
function go(d){if(!V.on)return;flushMini();inkSel(null);flushInk();const md=V.md;hideSel();
 if(md==='wide'||(V.over&&V.z<=1.02)){const H=stage.clientHeight,gp=md==='wide'?4:H*.13;{if(d>0&&V.ext.y1>H+gp){V.ty-=H*.8;applyZ();return}if(d<0&&V.ext.y0<-gp){V.ty+=H*.8;applyZ();return}}}
 const n=V.list.length;if(SET.half&&md==='one'&&V.mode==='view'){if(d>0){if(V.half){V.half=0;V.i++}else if(V.i<n-1)V.half=1;else return end(1)}else{if(V.half)V.half=0;else if(V.i>0){V.i--;V.half=0}else return end(-1)}show();return}
 const st=md==='two'?2:1,t=V.i+d*st;if(t>=n)return end(1);if(t<0&&V.i===0)return end(-1);jump(Math.max(0,t),d<0&&md==='wide')}
const end=()=>{};
function jump(i,bottomOf){const o=cur();if(V.mode==='edit'&&V.list[i].s!==o.s)return;metHide();V.i=i;V.half=0;if(V.md!=='wide')V.ty=0;V.tx=0;if(V.md==='wide'&&!V.zoomLock)V.ty=bottomOf?-1e6:0;if(V.mode==='view'){V.z=1;if(!$('view').classList.contains('clean'))barHide(3500)}show();if(cur().k!==o.k){bars();played();metLoad()}}
function song(d){const k=cur().k+d,i=V.list.findIndex(x=>x.k===k);if(i>=0)jump(i)}
/* 위 · 아래 막대 */
const LGB='<button class="vlg" id="vLogo" aria-label="첫 화면으로"><i class="logo"></i></button>';
function bars(){const c=cur(),sc=curSc(),m=V.mode;$('view').classList.toggle('ed',m!=='view');clearTimeout(barT);$('vt').innerHTML=m==='view'?`<button class="ib" id="vBack" aria-label="첫 화면으로">${I('chevron-left')}</button>${LGB}<button class="ib" id="vSets" aria-label="연주목록">${I('playlist')}</button><div class="tt"><b>${esc(sc.title)}</b><small>${esc([V.set?`${V.set.title} · ${c.k+1}번째 곡`:sc.artist,c.key||sc.key,sc.bpm?sc.bpm+' BPM':''].filter(Boolean).join(' · '))}</small></div>
  ${sc.kind==='chord'?`<button class="btn" id="vKey" aria-label="키 바꾸기">${esc(c.key||sc.key)} 키</button>`:''}${sc.kind==='staff'?`<button class="ib" id="vEdit" aria-label="음표 쓰기">${I('music')}</button>`:''}<div class="pgb" id="vPg" hidden></div><button class="ib" id="vPen" aria-label="필기">${I('pencil')}</button><button class="ib" id="vMet" aria-label="메트로놈">${I('metronome')}</button><button class="ib wide" id="vShr" aria-label="공유">${I('share')}</button><button class="ib" id="vMore" aria-label="보기와 더보기">${I('adjustments')}</button>`
 :`<button class="ib" id="uBack" aria-label="첫 화면으로">${I('chevron-left')}</button>${LGB}<div class="tt"><b>${m==='ink'?'필기':'음표'}</b><small>${esc(sc.title)}</small></div><div class="pgb" id="vPg" hidden></div><button class="ib" id="uUndo" aria-label="되돌리기">${I('arrow-back-up')}</button><button class="ib" id="uRedo" aria-label="다시 하기">${I('arrow-forward-up')}</button><button class="btn pri" id="uDone">완료</button>`;
 const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};on('vBack',closeView);on('vSets',()=>{if(V.set&&!SP.id)SP.id=V.set.id;SP.edit=false;openPanel()});on('vPen',()=>setMode('ink'));on('vEdit',()=>setMode('edit'));on('vMet',()=>metToggle());on('vMore',viewMenu);on('vShr',()=>shareDlg(null,[curSc()]));on('vKey',keyMenu);on('uDone',()=>setMode('view'));on('uBack',closeView);on('vLogo',closeView);on('uUndo',()=>undo());on('uRedo',()=>undo(1));drawTools();undoBtns();formBar();bottom()}
function bottom(){const c=cur(),b=$('vPg');if(!c||!b)return;const n=V.list.length;b.hidden=n<2;if(n<2)return;b.innerHTML=`<button class="ib" id="bP" aria-label="이전 쪽" ${V.i?'':'disabled'}>${I('chevron-left')}</button><button class="pgn" id="bN0" aria-label="쪽 고르기"><b>${V.i+1}</b> / ${n}</button><button class="ib" id="bN" aria-label="다음 쪽" ${V.i<n-1?'':'disabled'}>${I('chevron-right')}</button>`;
 const mv=d=>{flushMini();inkSel(null);flushInk();hideSel();const t=clamp(V.i+d*(V.md==='two'?2:1),0,n-1);if(t!==V.i)jump(t)};$('bP').onclick=()=>mv(-1);$('bN').onclick=()=>mv(1);$('bN0').onclick=()=>{const m=modal('쪽 이동',`<output id="jN" style="display:block;text-align:center;font-size:34px;font-weight:800">${V.i+1}</output><small id="jT" style="display:block;text-align:center;min-height:20px"></small><input type="range" id="jR" min="0" max="${n-1}" value="${V.i}" aria-label="쪽 고르기" style="width:100%;margin:14px 0">`,{cls:'sm',foot:'<button class="btn pri" id="jO">이동</button>'}),R=m.$('#jR'),f=()=>{m.$('#jN').textContent=+R.value+1;m.$('#jT').textContent=byId(V.list[+R.value].s)?.title||''};f();R.oninput=f;m.$('#jO').onclick=()=>{m.close();mv(0);if(+R.value!==V.i)jump(+R.value)}}}
function setMode(m){if(m===V.mode)return;metHide();penClose();flushMini();inkSel(null);finishEdit();if(m==='ink'&&V.md==='two'){V.i0=V.i;if(!TOLD.one){TOLD.one=1;toast('한 쪽씩 꾸며요. 위의 화살표로 쪽을 넘기세요')}}else if(m==='view'&&V.i0!==undefined){if(V.i===V.i0+1)V.i=V.i0;delete V.i0}V.mode=m;V.hist=[];V.redo=[];V.half=0;resetZ();if(m==='ink'&&V.on&&curSc()?.kind==='staff'&&!TOLD.ink){TOLD.ink=1;toast('지금은 메모예요. 그린 그대로 남아요','음표 그리기',()=>{E.tool='hw';setMode('edit')})}$('view').classList.remove('clean');if(V.on){bars();show().then(()=>{if(m==='edit'&&V.mode==='edit'&&stage.clientWidth<600&&V.z===1){V.z=2.1;V.tx=0;V.ty=-1e3*0;const e=V.vis[0];if(e){V.tx=-e.rect.x*2.1;V.ty=-(e.rect.y+e.rect.h*.06)*2.1}applyZ();sharpen()}})}}
function keyMenu(){const c=cur(),sc=curSc(),k0=sc.key,list=/m$/.test(k0)?CH.MKEYS:CH.KEYS;const m=modal('키 바꾸기',`<div class="stamps" style="flex-wrap:wrap">${list.map(k=>`<button data-k="${k}" class="${k===(c.key||k0)?'on':''}">${k}${k===k0?' (원래)':''}</button>`).join('')}</div><p class="hint" style="margin-top:12px">${V.set?'이 연주목록 안에서만 바뀌어요.':'원래 악보는 그대로 두고 화면에서만 바꿔 보여요.'}</p>`,{cls:'sm'});
 m.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{const k=b.dataset.k===k0?'':b.dataset.k;if(V.set){V.items[c.k].key=k;await DB.put('sets',V.set)}else V.keys[sc.id]=k;m.close();await buildList();V.i=clamp(V.list.findIndex(x=>x.k===c.k),0,V.list.length-1);clearEls();bars();show()})}
function viewMenu(){const sc=curSc();const m=modal('보기',`<b class="sh">화면 맞춤</b><div class="seg" style="margin:6px 0 14px">${[['best','꽉 차게'],['full','최대로'],['page','쪽 전체']].map(([k,n])=>`<button data-ft="${k}" class="${(SET.fit||'best')===k?'on':''}">${n}</button>`).join('')}</div><b class="sh">쪽 보기</b><div class="seg" style="margin-bottom:8px;overflow-x:auto">${[['auto','자동'],['one','한 쪽'],['two','두 쪽'],['wide','폭 맞춤']].map(([k,n])=>`<button data-m="${k}" class="${SET.mode===k?'on':''}">${n}</button>`).join('')}</div>
 <label class="opt"><span><b>반쪽씩 넘기기</b><small>다음 쪽 위쪽 절반을 먼저 보여 줘요 (한 쪽 보기)</small></span><input type="checkbox" id="mHalf" ${SET.half?'checked':''}></label>
 <label class="opt"><span><b>여백 줄이기</b><small>흰 테두리를 화면 밖으로 보내고 악보를 키워요</small></span><input type="checkbox" id="mCrop" ${sc.crop?'checked':''}></label>
 <label class="opt"><span><b>다크모드</b><small>어두운 바탕에 밝은 악보로 보여 줘요</small></span><input type="checkbox" id="mNight" ${SET.night?'checked':''}></label>
 <label class="opt"><span><b>Song Form</b><small>곡 진행을 악보 위 가운데에 보여 줘요</small></span><input type="checkbox" id="mSf" ${SET.sfm!==false?'checked':''}></label>
 ${layerHtml(V.notes[sc.id])}
 <button class="opt" id="mFm">${I('list')}<span><b>Song Form ${formOf()?'고치기':'넣기'}</b><small>${esc(formOf()||'예: Intro - AAB - Inter')}</small></span></button> ${canAdd(sc)?`<button class="opt" id="mPg">${I('file-plus')}<span><b>쪽 추가</b><small>같은 장을 원하는 만큼 뒤에 붙여요</small></span></button>`:''}<button class="opt" id="mShr">${I('share')}<span><b>공유 · 내보내기</b><small>PDF나 그림을 카톡, 메시지로 보내요</small></span></button><button class="opt" id="mCut">${I('crop')}<span><b>자르기</b><small>보고 싶은 부분만 남겨요. 원본은 그대로예요</small></span></button><button class="opt" id="mArr">${I('files')}<span><b>악보 순서 변경 및 추가</b><small>쪽을 옮기고, 다른 악보를 붙이거나 빼요</small></span></button>
 <button class="opt" id="mPng">${I('download')}<span><b>이 쪽을 그림으로 저장</b><small>필기까지 함께 저장해요</small></span></button>`,{cls:'sm'});
 m.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{SET.fit=b.dataset.ft;saveSet();m.querySelectorAll('[data-ft]').forEach(x=>x.classList.toggle('on',x===b));resetZ();show()});
 m.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{SET.mode=b.dataset.m;saveSet();m.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));V.half=0;resetZ();show()});
 m.$('#mHalf').onchange=e=>{SET.half=e.target.checked;V.half=0;saveSet();show()};m.$('#mNight').onchange=e=>{SET.night=e.target.checked;saveSet();clearEls();show();formBar()};m.$('#mCrop').onchange=e=>{sc.crop=e.target.checked;DB.put('scores',sc);show()};
 m.querySelectorAll('[data-l]').forEach(b=>b.onchange=()=>{const n=V.notes[sc.id];n.layers[+b.dataset.l].on=b.checked;DB.put('notes',n);redrawNotes(sc.id)});
 m.$('#mSf').onchange=e=>{SET.sfm=e.target.checked;saveSet();formBar()};m.$('#mFm').onclick=()=>{m.close();formDlg()};
 m.$('#mShr').onclick=()=>{m.close();shareDlg(V.set,V.set?setScores(V.set):[sc])};m.$('#mCut').onclick=()=>{m.close();cropDlg(sc,cur().p)};m.$('#mArr').onclick=()=>{m.close();closeView();arrange(sc)};if(m.$('#mPg'))m.$('#mPg').onclick=()=>{m.close();addPages()};
 m.$('#mPng').onclick=async()=>{const e=V.vis[0],f=(await toPics([{s:e.x.s,p:e.x.p,key:e.x.key}],true))[0];saveFile(`${sc.title} ${e.x.p+1}쪽.jpg`,f)}}
const layerHtml=n=>!n||!n.layers.length?'':n.layers.map((l,i)=>`<label class="opt"><i style="width:14px;height:14px;border-radius:50%;background:${LAYC[i%4]}"></i><span><b>${esc(l.name)}의 필기</b><small>받은 필기예요. 켜고 끌 수 있어요</small></span><input type="checkbox" data-l="${i}" ${l.on?'checked':''}></label>`).join('');
/* 필기가 많은 쪽에서 끌 때: 안 움직이는 것은 한 장으로 떠 두고 움직이는 것만 다시 그림 */
let HOT=null,pDown=0;const hotKill=()=>{if(HOT){HOT.k.width=HOT.k.height=0;HOT=null}};const hotOf=(e,P)=>{const ty=$('txE'),wr=ty&&document.activeElement===ty&&ty._o===INK.sel?.o;let s=null;if((pDown||wr)&&V.mode==='ink'&&P.length>=60)s=INK.grp?.e===e?INK.grp.os:INK.sel?.e===e&&!INK.stk&&!INK.stamp?[INK.sel.o]:null;if(!s||!s.length){if(HOT?.e===e)hotKill();return null}if(HOT&&(HOT.e!==e||HOT.P!==P||HOT.n!==P.length||HOT.s!==s[0]||HOT.c!==s.length||HOT.k.width!==e.n.width))hotKill();return new Set(s)};
const hotOff=()=>{pDown=0;const h=HOT;if(!h)return;HOT=null;h.k.width=h.k.height=0;if(!h.e.dead)drawNotes(h.e)};
addEventListener('pointerdown',()=>{if(HOT)hotOff();pDown=1},true);for(const k of['pointerup','pointercancel','blur'])addEventListener(k,()=>setTimeout(hotOff,0),true);
/* 한 화면에 한 번만 그리기 */
const dSoon=new Set();function drawSoon(e){if(dSoon.has(e))return;dSoon.add(e);requestAnimationFrame(()=>{dSoon.delete(e);if(!e.dead)drawNotes(e)})}
/* 바뀐 네모 안만 다시 그림(펜 · 지우개) */
const dClip=new Map();function drawPart(e,b){const z=dClip.get(e);if(z){z[0]=Math.min(z[0],b[0]);z[1]=Math.min(z[1],b[1]);z[2]=Math.max(z[2],b[2]);z[3]=Math.max(z[3],b[3]);return}dClip.set(e,b);requestAnimationFrame(()=>{const b=dClip.get(e);dClip.delete(e);const n=V.notes[e.x.s];if(e.dead||!e.w||!n)return;const w=e.n.width;if(w!==e.b.width||dSoon.has(e)||e.pend?.length)return drawNotes(e);
 const c=e.n.getContext('2d'),X=Math.floor(b[0]*w)-2,Y=Math.floor(b[1]*w)-2,X1=Math.ceil(b[2]*w)+2,Y1=Math.ceil(b[3]*w)+2,x0=X/w,y0=Y/w,x1=X1/w,y1=Y1/w,hit=o=>{const[a,d,q,h]=boxOf(o),m=.012+(o.p?o.w/1000:0)+(o.r?Math.hypot(q,h)/2:0);return a-m<x1&&a+q+m>x0&&d-m<y1&&d+h+m>y0};c._nt=!!SET.night;c.save();c.beginPath();c.rect(X,Y,X1-X,Y1-Y);c.clip();c.clearRect(X,Y,X1-X,Y1-Y);n.layers.forEach((l,i)=>l.on&&(l.pages[e.x.p]||[]).forEach(o=>hit(o)&&drawItem(c,w,o,o.t==='h'?null:LAYC[i%4])));(n.pages[e.x.p]||[]).forEach(o=>hit(o)&&drawItem(c,w,o));c.restore()})}
const boxP=(o,m=.012)=>{const[a,b,w,h]=boxOf(o),q=m+(o.p?o.w/1000:0)+(o.r?Math.hypot(w,h)/2:0);return[a-q,b-q,a+w+q,b+h+q]};
async function drawNotes(e){const n=await notesOf(e.x.s);{const q=tfNeed([...(n.pages[e.x.p]||[]),...n.layers.flatMap(l=>l.pages[e.x.p]||[])]);if(q.length)Promise.all(q.map(f=>tfGet(f))).then(()=>{if(q.some(f=>tfOk[f])){drawNotes(e);frame()}})}{const q=stkNeed([...(n.pages[e.x.p]||[]),...n.layers.flatMap(l=>l.pages[e.x.p]||[])]);if(q.length)Promise.all(q.map(stkGet)).then(r=>{if(r.some(Boolean))drawNotes(e)})}if(!e.w)return;/* 필기가 없는 쪽은 필기용 그림판을 만들지 않음 */if(!(n.pages[e.x.p]||[]).length&&!n.layers.some(l=>l.on&&(l.pages[e.x.p]||[]).length)&&!e.pend?.length&&!(V.mode!=='view'&&V.vis.includes(e))){if(e.n.width>1)e.n.width=e.n.height=1;return}if(e.n.width!==e.b.width){e.n.width=e.b.width;e.n.height=e.b.height}const c=e.n.getContext('2d'),w=e.n.width;c._nt=!!SET.night;const P=n.pages[e.x.p]||[],hot=hotOf(e,P);if(hot){if(!HOT){const k=document.createElement('canvas');k.width=w;k.height=e.n.height;const x=k.getContext('2d');x._nt=c._nt;n.layers.forEach((l,i)=>l.on&&(l.pages[e.x.p]||[]).forEach(o=>drawItem(x,w,o,o.t==='h'?null:LAYC[i%4])));P.forEach(o=>hot.has(o)||drawItem(x,w,o));HOT={k,e,P,n:P.length,s:[...hot][0],c:hot.size}}c.clearRect(0,0,w,e.n.height);c.drawImage(HOT.k,0,0);P.forEach(o=>hot.has(o)&&drawItem(c,w,o));return}c.clearRect(0,0,w,e.n.height);n.layers.forEach((l,i)=>l.on&&(l.pages[e.x.p]||[]).forEach(o=>drawItem(c,w,o,o.t==='h'?null:LAYC[i%4])));(n.pages[e.x.p]||[]).forEach(o=>drawItem(c,w,o));if(e.pend)e.pend.forEach(s=>pendDraw(c,w,s));}
const redrawNotes=id=>V.els.forEach(e=>e.x.s===id&&drawNotes(e));
function pushHist(k){const c=cur(),e=V.act||V.vis[0];if(V.mode==='edit'&&!k){V.hist.push(JSON.stringify(curSc().doc))}else{const n=V.notes[e.x.s];V.hist.push({s:e.x.s,p:e.x.p,v:JSON.stringify(n.pages[e.x.p]||[])})}{let z=0;for(let i=V.hist.length;i--;){const h=V.hist[i];z+=(h.v||h).length;if(z>6e6||V.hist.length-i>60){V.hist.splice(0,i+(z>6e6&&i<V.hist.length-1?1:0));break}}}V.redo=[];undoBtns()}
function undo(re){flushMini();inkSel(null);flushInk();hideSel();const A=re?V.redo:V.hist,B=re?V.hist:V.redo,h=A.pop();if(!h)return;if(typeof h==='string'){const sc=curSc();B.push(JSON.stringify(sc.doc));sc.doc=JSON.parse(h);staffChanged()}
 else{const n=V.notes[h.s];B.push({s:h.s,p:h.p,v:JSON.stringify(n.pages[h.p]||[])});n.pages[h.p]=JSON.parse(h.v);DB.put('notes',n);redrawNotes(h.s);miniTabs()}undoBtns()}
const undoBtns=()=>{if($('uUndo')){$('uUndo').disabled=!V.hist.length&&!(V.vis||[]).some(e=>e.pend?.length);$('uRedo').disabled=!V.redo.length}};
/* 손 · 펜 입력 */
const P=new Map();let G=null,penSeen=false;
const hitPage=(x,y)=>{for(const e of[...(V.vis||[])].reverse()){const r=e.el.getBoundingClientRect(),h=e.el.classList.contains('halfed')?r.height/2:r.height;if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.top+h)return e}return null};
const toPage=(e,x,y)=>{const r=e.inn.getBoundingClientRect();return[(x-r.left)/r.width,(y-r.top)/r.width]};
const canDraw=t=>V.mode!=='view'&&(t==='pen'||t==='mouse'||SET.finger||!penSeen);
stage.addEventListener('pointerdown',ev=>{if(ev.target.closest('.sel,.pop,#met,#penp,.hd,.mtab,#txE,#mbp')||ev.button>0)return;if($('pop'))popDone();penClose();if($('met')){metHide();return}if(ev.pointerType==='pen'&&!penSeen){penSeen=true}
 try{stage.setPointerCapture(ev.pointerId)}catch(e){}P.set(ev.pointerId,{x:ev.clientX,y:ev.clientY,sx:ev.clientX,sy:ev.clientY,t:performance.now(),type:ev.pointerType});
 const tch=[...P.values()].filter(p=>p.type==='touch');if(tch.length===2&&!(G&&G.k==='draw'&&G.pen)){if(G&&G.cancel)G.cancel();const[a,b]=tch,r=stage.getBoundingClientRect();G={k:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y),z:V.z,cx:(a.x+b.x)/2-r.left,cy:(a.y+b.y)/2-r.top};return}
 if(P.size>1&&ev.pointerType==='touch')return;
 const tc=ev.pointerType==='touch',cd=canDraw(ev.pointerType);if(cd||(tc&&V.mode==='ink'&&/^(tx|st)$/.test(INK.tool))){const e=hitPage(ev.clientX,ev.clientY);if(e){V.act=e;const g=(V.mode==='ink'?inkDown:staffDown)(e,ev);if(g&&g.soft&&tc&&(!cd||INK.tool==='tx')){G={k:'pan',id:ev.pointerId,tx:V.tx,ty:V.ty,soft:g};return}if(g){G={k:'draw',id:ev.pointerId,pen:ev.pointerType==='pen',...g};try{stage.setPointerCapture(ev.pointerId)}catch(z){}return}}}
 G={k:'pan',id:ev.pointerId,tx:V.tx,ty:V.ty}});
stage.addEventListener('pointermove',ev=>{const p=P.get(ev.pointerId);if(!p)return;p.x=ev.clientX;p.y=ev.clientY;if(!G)return;
 if(G.k==='pinch'){const t=[...P.values()].filter(p=>p.type==='touch');if(t.length<2)return;const r=stage.getBoundingClientRect(),d=Math.hypot(t[0].x-t[1].x,t[0].y-t[1].y),cx=(t[0].x+t[1].x)/2-r.left,cy=(t[0].y+t[1].y)/2-r.top;V.tx+=cx-G.cx;V.ty+=cy-G.cy;G.cx=cx;G.cy=cy;zoomAt(G.z*d/G.d,cx,cy);return}
 if(G.id!==ev.pointerId)return;if(G.k==='draw'){const L=ev.getCoalescedEvents?ev.getCoalescedEvents():[];G.move(L.length?L:[ev]);return}
 if(canPan()){V.tx=G.tx+p.x-p.sx;V.ty=G.ty+p.y-p.sy;applyZ()}});
function up(ev){const p=P.get(ev.pointerId);if(!p)return;P.delete(ev.pointerId);const g=G;if(!g)return;
 if(g.k==='pinch'){if(V.z<1.06){resetZ();applyZ()}sharpen();G=P.size?{k:'none'}:null;return}
 if(g.k==='none'){if(!P.size)G=null;return}if(g.id!==ev.pointerId)return;G=null;if(g.k==='draw'){ev.type==='pointercancel'?g.cancel():g.up(ev);return}
 if(ev.type==='pointercancel')return;const dx=p.x-p.sx,dy=p.y-p.sy,dt=performance.now()-p.t;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4&&dt<700&&V.z<=1.02){go(dx<0?1:-1);return}
 if(g.soft&&Math.hypot(dx,dy)<14){g.soft.up(ev);return}
 if(V.mode==='edit'&&E.tool==='hw'&&Math.hypot(dx,dy)<12&&dt<450){const e=hitPage(p.x,p.y),i=e&&(()=>{const[x,y]=toPage(e,p.x,p.y);return findAt(byId(e.x.s),e.x.p,x*1000,y*1000,1.5)})();flushInk();if(i){V.act=e;E.sel=i.id;showSel()}else hideSel();return}
 if(Math.hypot(dx,dy)<12&&dt<450&&V.mode==='view'){const r=stage.getBoundingClientRect(),f=(p.x-r.left)/r.width;const now=performance.now();if(f<.28)go(-1);else if(f>.72)go(1);else{if(V.z>1.02){resetZ();applyZ();sharpen()}else{clearTimeout(barT);$('view').classList.toggle('clean')}}}}
stage.addEventListener('pointerup',up);stage.addEventListener('touchend',()=>{const t=$('txE');if(t&&t._want&&document.activeElement!==t)txFocus()});stage.addEventListener('pointercancel',up);
stage.addEventListener('contextmenu',e=>e.preventDefault());stage.addEventListener('touchstart',e=>{if(!e.target.closest('.sel,.pop,#met,#penp,#txE,.hd,#mbp'))e.preventDefault()},{passive:false});
stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();if(e.ctrlKey||e.metaKey){zoomAt(V.z*Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);sharpen()}else if(canPan()){V.tx-=e.deltaX;V.ty-=e.deltaY;applyZ()}else if(V.mode==='view')pedWheel(e)},{passive:false});
addEventListener('keydown',e=>{PED.down=performance.now();if(PED.test&&!pedType(e.target)&&e.key!=='Escape'){const k=pedKey(e);if(!PED_NO.test(k)&&!(k==='Tab')){e.preventDefault();if(!e.repeat)pedal(k);return}}if(!V.on||document.querySelector('.modal')||pedType(e.target))return;
 if((e.ctrlKey||e.metaKey)&&/^z$/i.test(e.key)){e.preventDefault();undo(e.shiftKey);return}
 if(V.mode==='ink'&&INK.grp&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();grpAct('del');return}
 if(V.mode==='ink'&&INK.sel&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();inkAct('del');return}
 if(V.mode==='edit'&&E.sel){if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();selAct('del');return}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();selAct(e.key==='ArrowUp'?'up':'dn');return}}
 if(e.key==='Escape'){if($('panel')){closePanel();return}V.mode!=='view'?setMode('view'):closeView();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;const k=pedKey(e);if(SET.next.includes(k)||SET.prev.includes(k)||e.target.id==='pedC')e.preventDefault();if(!e.repeat&&pedal(k))e.preventDefault()},true);
['vt'].forEach(k=>$(k).addEventListener('pointerdown',()=>{if(V.mode==='view'&&!$('view').classList.contains('clean'))barHide(6000)}));
let rsT;new ResizeObserver(()=>{clearTimeout(rsT);rsT=setTimeout(()=>{if(!V.on)return;if(V.mode!=='view'&&V.md==='one'&&V.lay===stage.clientWidth+'|'+layH()+'|'+layMode()+'|'+V.mode){V.over=overH();applyZ();frame();txSee();return}V.half=0;show()},60)}).observe(stage);
