/* PDF 만들기 · 쪽 재배열과 합치기 · 악보 위 작은 오선 · 필기 고르기 */
let plP=null;const pdfMake=()=>plP||(plP=new Promise((r,j)=>{const s=document.createElement('script');s.src='lib/pdf-lib.min.js';s.onload=()=>r(window.PDFLib);s.onerror=()=>{plP=null;j(Error('lib'))};document.head.append(s)}));
const listOf=(sc,key='')=>{const n=sc.kind==='chord'?CH.layout(sc,key||sc.key).length:sc.pages;return Array.from({length:n},(_,p)=>({s:sc.id,p,key}))};
const setScores=set=>[...new Set(ordItems(set).map(i=>byId(i.s)))];
const setPages=set=>ordItems(set).flatMap(i=>{const s=byId(i.s);return s?listOf(s,s.kind==='chord'?i.key||'':''):[]});
const cPng=c=>new Promise(r=>c.toBlob(async b=>r(await b.arrayBuffer()),'image/png'));
async function inkCanvas(id,p,w,ratio){
 const n=await notesOf(id),L=n.layers.map((l,i)=>[l,i]).filter(([l])=>l.on&&(l.pages[p]||[]).length);
 if(!(n.pages[p]||[]).length&&!L.length)return null;
 await Promise.all(stkNeed([...(n.pages[p]||[]),...L.flatMap(([l])=>l.pages[p])]).map(stkGet));await Promise.all(tfNeed([...(n.pages[p]||[]),...L.flatMap(([l])=>l.pages[p])]).map(f=>tfGet(f)));
 const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*ratio);const x=c.getContext('2d');
 L.forEach(([l,i])=>l.pages[p].forEach(o=>drawItem(x,w,o,o.t==='h'?null:LAYC[i%4])));(n.pages[p]||[]).forEach(o=>drawItem(x,w,o));return c}

/* 쪽 목록 → PDF. 원본 PDF 쪽은 선명한 그대로 옮김 */
const viewCut=(b,a,c)=>{const W=b.width,H=b.height;return a===90?[b.x+c.t*W,b.y+c.l*H,W*(1-c.t-c.b),H*(1-c.l-c.r)]:a===180?[b.x+c.r*W,b.y+c.t*H,W*(1-c.l-c.r),H*(1-c.t-c.b)]:a===270?[b.x+c.b*W,b.y+c.r*H,W*(1-c.t-c.b),H*(1-c.l-c.r)]:[b.x+c.l*W,b.y+c.b*H,W*(1-c.l-c.r),H*(1-c.t-c.b)]};
async function toPdf(list,{ink=true,title='',cut=true}={}){
 const{PDFDocument,degrees}=await pdfMake(),out=await PDFDocument.create();if(title)out.setTitle(title);
 const cp={},at={};
 for(const q of list){const sc=byId(q.s);if(sc.kind!=='pdf'||sc.id in cp)continue;
  try{const f=await DB.get('files',sc.id),d=await PDFDocument.load(f.data[0].slice(0));cp[sc.id]=await out.copyPages(d,list.filter(k=>k.s===sc.id).map(k=>k.p));at[sc.id]=0}catch(e){cp[sc.id]=null}}
 for(const q of list){const sc=byId(q.s),r=getR(sc,q.p);let pg;
  if(cp[sc.id])pg=out.addPage(cp[sc.id][at[sc.id]++]);
  else{const W=595.28;pg=out.addPage([W,W*r]);let im;
   if(sc.kind==='img'){const f=await DB.get('files',sc.id);im=await out.embedJpg(f.data[q.p].slice(0))}
   else{const h=await handle(sc,q.key),c=document.createElement('canvas');c.width=2000;c.height=Math.round(2000*h.ratio(q.p));await h.draw(c,q.p,2000);im=await out.embedPng(await cPng(c));c.width=0}
   pg.drawImage(im,{x:0,y:0,width:W,height:W*r})}
  const b=pg.getCropBox(),a=((pg.getRotation().angle%360)+360)%360,sw=a%180;if(cut&&sc.cut?.[q.p])pg.setCropBox(...viewCut(b,a,sc.cut[q.p]));
  if(!ink)continue;const c=await inkCanvas(sc.id,q.p,1800,r);if(!c)continue;
  const im=await out.embedPng(await cPng(c));c.width=0;
  const o=a===90?{x:b.x+b.width,y:b.y}:a===180?{x:b.x+b.width,y:b.y+b.height}:a===270?{x:b.x,y:b.y+b.height}:{x:b.x,y:b.y};
  pg.drawImage(im,{...o,width:sw?b.height:b.width,height:sw?b.width:b.height,rotate:degrees(a)})}
 return out.save()}

/* 여러 쪽을 악보 하나로. 필기는 고칠 수 있는 상태로 옮김 */
async function mergeNew(list,title,into){
 const cut={};list.forEach((q,i)=>{const k=byId(q.s)?.cut?.[q.p];if(k)cut[i]=k});
 const bytes=await toPdf(list,{ink:false,title,cut:false}),buf=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),pages={},lay={};
 for(let i=0;i<list.length;i++){const n=await notesOf(list[i].s),p=list[i].p;
  if((n.pages[p]||[]).length)pages[i]=clone(n.pages[p]);
  n.layers.forEach(l=>{if((l.pages[p]||[]).length){lay[l.name]=lay[l.name]||{name:l.name,on:l.on,pages:{}};lay[l.name].pages[i]=clone(l.pages[p])}})}
 const one=list.every(q=>q.s===list[0].s)?byId(list[0].s):null;
 const tmp=await addPdf(buf,{title,...(one?{artist:one.artist,genre:one.genre,tag:one.tag,key:one.key,bpm:one.bpm,time:one.time}:{})});let res=tmp;
 if(into){const f=await DB.get('files',tmp.id);await DB.put('files',{id:into.id,data:f.data});Object.assign(into,{kind:'pdf',pages:tmp.pages,ratios:tmp.ratios,hash:tmp.hash,th:tmp.th,title});delete into.crops;
  await DB.del('files',tmp.id);await DB.del('scores',tmp.id);SC=SC.filter(s=>s!==tmp);drop(into.id);drop(tmp.id);await DB.put('scores',into);res=into}
 if(into&&!Object.keys(cut).length)delete res.cut;if(Object.keys(cut).length){res.cut=cut;await DB.put('scores',res)}
 const n={id:res.id,pages,layers:Object.values(lay)};V.notes[res.id]=n;await DB.put('notes',n);return res}

/* 쪽 재배열 창 */
function arrange(sc,start){
 let L=(start||listOf(sc)).map(x=>({...x})),sel=0,busy=false;const own=()=>L.every(q=>q.s===sc.id)&&(sc.kind==='staff'||sc.kind==='paper'),cache={};
 const m=modal('악보 순서 변경 및 추가',`<label class="f">이름<input id="arT" value="${esc(sc?sc.title:'')}" placeholder="예: 정기예배 콘티"></label><p class="hint">쪽을 끌어서 옮기거나, 눌러서 고른 뒤 아래 버튼을 쓰세요. 필기도 함께 옮겨져요.</p><button class="btn" id="arA" style="width:100%;margin:0 0 14px">${I('plus')}다른 악보 추가</button><div id="arG"></div>`,
  {cls:'lg',foot:`<div class="arz"><button class="ib" data-z="-1" aria-label="앞으로">${I('arrow-left')}</button><button class="ib" data-z="1" aria-label="뒤로">${I('arrow-right')}</button><button class="ib" data-z="d" aria-label="한 번 더 넣기">${I('copy')}</button><button class="ib" data-z="x" aria-label="빼기">${I('trash')}</button></div><button class="btn" id="arN">새 악보로 저장</button>${sc?'<button class="btn pri" id="arO">저장</button>':''}`});
 const G=m.$('#arG');
 const th=async(q,c)=>{const k=`${q.s}|${q.p}|${q.key}`;if(!cache[k])cache[k]=(async()=>{const h=await handle(byId(q.s),q.key),w=260,t=document.createElement('canvas');t.width=w;t.height=Math.round(w*h.ratio(q.p));await h.draw(t,q.p,w);const n=await inkCanvas(q.s,q.p,w,h.ratio(q.p));if(n){const x=t.getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(n,0,0);n.width=0}return t})();
  try{const t=await cache[k];c.width=t.width;c.height=t.height;c.getContext('2d').drawImage(t,0,0)}catch(e){}};
 const mark=()=>[...G.children].forEach((k,j)=>{k.classList.toggle('on',j===sel);k.classList.remove('over','lift');k.style.transform=''});
 const draw=()=>{sel=clamp(sel,0,L.length-1);
  G.innerHTML=L.map((q,i)=>`<button class="pgt" data-i="${i}" aria-label="${i+1}쪽 ${esc(byId(q.s).title)}"><canvas width="260" height="368"></canvas><span><b>${i+1}</b> ${esc(byId(q.s).title)}</span></button>`).join('');mark();
  const B=[...G.children];(async()=>{for(let i=0;i<B.length;i++)if(B[i].isConnected)await th(L[i],B[i].firstChild)})();B.forEach(drag)};
 const drag=(b,i)=>{
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sel=i;mark()}};
  b.oncontextmenu=e=>e.preventDefault();
  b.onpointerdown=e=>{if(e.button>0)return;const x=e.clientX,y=e.clientY;let on=false,to=i,T=0;
   const start=()=>{on=true;b.classList.add('lift');try{b.setPointerCapture(e.pointerId)}catch(z){}};
   if(e.pointerType==='touch')T=setTimeout(start,260); // 손가락은 꾹 눌러야 끌림(스크롤과 구분)
   const hold=ev=>{if(on)ev.preventDefault()};b.addEventListener('touchmove',hold,{passive:false});
   b.onpointermove=q=>{if(!on){if(Math.hypot(q.clientX-x,q.clientY-y)<8)return;if(e.pointerType==='touch'){clearTimeout(T);return}start()}
    b.style.transform=`translate(${q.clientX-x}px,${q.clientY-y}px)`;b.style.pointerEvents='none';const o=document.elementFromPoint(q.clientX,q.clientY)?.closest('.pgt');b.style.pointerEvents='';
    [...G.children].forEach(k=>k.classList.toggle('over',k===o&&k!==b));if(o)to=+o.dataset.i};
   b.onpointerup=b.onpointercancel=ev=>{clearTimeout(T);b.onpointermove=b.onpointerup=b.onpointercancel=null;b.removeEventListener('touchmove',hold);
    if(ev.type==='pointerup'&&on&&to!==i){L.splice(to,0,L.splice(i,1)[0]);sel=to;draw();return}
    if(ev.type==='pointerup')sel=i;mark()}}};
 draw();
 m.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const z=b.dataset.z;
  if(z==='x'){if(L.length<2)return toast('한 쪽은 남아 있어야 해요');L.splice(sel,1)}
  else if(z==='d')L.splice(sel+1,0,{...L[sel]});
  else{const t=sel+ +z;if(t<0||t>=L.length)return;L.splice(t,0,L.splice(sel,1)[0]);sel=t}draw()});
 m.$('#arA').onclick=()=>pickScores('추가할 악보',ids=>{ids.forEach(i=>L.push(...listOf(byId(i))));draw()});
 const save=async into=>{if(busy)return;busy=true;toast('저장하는 중이에요');
  try{const s=await mergeNew(L,m.$('#arT').value.trim()||'합친 악보',into);m.close();TAB='scores';FIL=null;PICK=null;renderList();toast('저장했어요','열기',()=>openView({score:s.id}))}
  catch(e){console.warn(e);toast('저장하지 못했어요. 다시 시도해 주세요')}busy=false};
 m.$('#arN').onclick=()=>{if(sc&&m.$('#arT').value.trim()===sc.title)m.$('#arT').value+=' 새 순서';save()};
 if(sc)m.$('#arO').onclick=async()=>{const lost=listOf(sc).some(a=>!L.some(b=>b.s===sc.id&&b.p===a.p)),conv=!own()&&/staff|paper|chord/.test(sc.kind);
  if((lost||conv)&&!await ask('저장',(lost?'빼낸 쪽은 되돌릴 수 없어요. ':'')+(conv?(sc.kind==='paper'?'':sc.kind==='chord'?'저장하면 키를 더 바꿀 수 없는 악보가 돼요. ':'다른 악보와 합치면 음표를 더 고칠 수 없어요. ')+'그대로 두려면 [새 악보로 저장]을 쓰세요. ':'')+'이 악보에 저장할까요?','저장'))return;
  if(own())return ownSave();save(sc)};
 /* 오선지 · 빈 종이는 고칠 수 있는 채로 쪽만 옮김 */
 async function ownSave(){if(busy)return;busy=true;const n=await notesOf(sc.id),mp=P=>{const o={};L.forEach((q,i)=>{if((P[q.p]||[]).length)o[i]=clone(P[q.p])});return o};
  if(sc.doc){const old=sc.doc.items;sc.doc.items=L.flatMap((q,i)=>old.filter(k=>k.p===q.p).map(k=>({...clone(k),id:NT.nid(),p:i})));const bm={};sc.doc.items.forEach(k=>{if(k.bm){const z=k.bm+'|'+k.p;k.bm=bm[z]=bm[z]||NT.nid()}});sc.doc.pages=L.length;NT.forget()}
  sc.pages=L.length;sc.title=m.$('#arT').value.trim()||sc.title;if(sc.doc)sc.doc.title=sc.title;delete sc.crops;const cu={};L.forEach((q,i)=>{if(sc.cut?.[q.p])cu[i]=sc.cut[q.p]});if(Object.keys(cu).length)sc.cut=cu;else delete sc.cut;
  n.pages=mp(n.pages);n.layers.forEach(l=>l.pages=mp(l.pages));await DB.put('notes',n);drop(sc.id);await saveScore(sc);busy=false;m.close();renderList();toast('저장했어요','열기',()=>openView({score:sc.id}))}}

function pickScores(title,done){
 const pick=[],q=modal(title,`<label class="find" style="display:block;margin-bottom:6px">${I('search')}<input id="pQ" type="search" placeholder="제목으로 찾기" aria-label="곡 찾기"></label><div id="pL"></div>`,{foot:'<button class="btn pri" id="pO">담기</button>'});
 const dr=()=>{const k=norm(q.$('#pQ').value);
  q.$('#pL').innerHTML=scSort().filter(c=>match(c,k)).map(c=>`<button class="opt" data-c="${esc(c.id)}"><span><b>${esc(c.title)}</b><small>${esc([meta(c),c.pages+'쪽'].filter(Boolean).join(' · '))}</small></span>${pick.includes(c.id)?`<b style="flex:none;width:26px;text-align:center;color:var(--acc)">${pick.indexOf(c.id)+1}</b>`:I('plus')}</button>`).join('')||'<p class="hint">악보가 없어요.</p>';
  q.$('#pO').textContent=pick.length?`${pick.length}곡 담기`:'담기';
  q.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const i=pick.indexOf(b.dataset.c);i<0?pick.push(b.dataset.c):pick.splice(i,1);dr()})};
 q.$('#pQ').oninput=dr;dr();q.$('#pO').onclick=()=>{q.close();if(pick.length)done(pick)}}

/* ---- 악보 위 작은 오선: 놓고 바로 음표 쓰기 ---- */
const miniH=o=>o.w*(o.doc.tpl==='mini1'?.4:.3),inMini=(o,x,y)=>x>o.x&&x<o.x+o.w&&y>o.y&&y<o.y+miniH(o);
let miT=0;const TOLD={};
function INKTIP(){const t=INK.tool;if(TOLD[t])return;TOLD[t]=1;const s={sl:'모두 표시했어요. 끌면 옮겨지고, 누르면 복제하거나 크기를 바꿀 수 있어요',ms:'빈 곳을 누르면 한 마디 오선이 생겨요',nd:'작은 오선 위에 그리면 음표로 바뀌어요'}[t];if(s)toast(s)}
function miniBars(o,n){o.bars=n;const d=o.doc,a=d.clef==='x'?NT.X0:NT.X0+NT.spOf(d)*3.8;d.items=d.items.filter(i=>!i.pre);for(let i=1;i<=n;i++)d.items.push({id:NT.nid(),t:'b',p:0,s:0,x:i===n?NT.X1:a+(NT.X1-a)*i/n,k:'|',pre:1})}
function flushMini(){clearTimeout(miT);const q=INK.mini;INK.mini=null;if(!q)return;q.e.pend=[];V.act=q.e;pushHist();
 const r=NT.apply(q.o.doc,0,q.st);NT.keep(q.o.doc,0,r.left);DB.put('notes',q.n);drawNotes(q.e)}
function miniDown(e,ev,n,pt,L,save){
 const[x,y]=pt(ev),o=[...L()].reverse().find(o=>o.t==='m'&&inMini(o,x,y));
 if(INK.tool==='ms'&&o){flushMini();inkSel({o,e,n});return{move(){},up(){},cancel(){}}}
 if(!o&&INK.tool==='nd')return{move(){},up(){toast('작은 오선 위에 그려 주세요','오선 넣기',()=>{INK.tool='ms';drawTools()})},cancel(){}};
 if(!o)return{move(){},up(){flushMini();V.act=e;pushHist();const w=SET.pen.ms||.32,m={t:'m',x:clamp(x-w/2,.01,.99-w),y:Math.max(0,y-w*.2),w,doc:{tpl:'mini1',clef:'x',title:'',key:0,time:null,pages:1,items:[]}};miniBars(m,1);L().push(m);save();inkSel({o:m,e,n});miniTabs()},cancel(){}};
 clearTimeout(miT);if(INK.sel)inkSel(null);if(INK.mini&&INK.mini.o!==o)flushMini();
 const T=q=>{const[a,b]=pt(q);return[(a-o.x)/o.w*1000,(b-o.y)/o.w*1000]},S=[T(ev)],pg=[[x*1000,y*1000]],c=e.n.getContext('2d');e.pend=e.pend||[];
 return{move(a){for(const q of a){S.push(T(q));const k=pt(q);pg.push([k[0]*1000,k[1]*1000])}pendDraw(c,e.n.width,pg.slice(-(a.length+3)))},
  up(){INK.mini=INK.mini||{o,e,n,st:[]};INK.mini.st.push(S);e.pend.push(pg);undoBtns();miT=setTimeout(flushMini,Math.max(NT.waitFor(o.doc,INK.mini.st),hwMs()))},
  cancel(){drawNotes(e);if(INK.mini)miT=setTimeout(flushMini,800)}}}

/* ---- 필기 고르기: 옮기기 · 크기 ---- */
function boxOf(o){
 if(o.t==='g')return[o.x,o.y,o.w,o.h];
 if(o.g){const b=gBox(o.v),w=Math.max(.2,b.r-b.l)*o.s,h=Math.max(.2,b.b-b.t)*o.s;return[o.x-w/2,o.y-h/2,w,h]}
 if(o.wd){const w=wdW(o.v)*o.s;return[o.x-w/2,o.y-o.s*.55,w,o.s*1.1]}
 if(o.t==='m')return[o.x,o.y,o.w,miniH(o)];
 if(o.t==='t')return[o.x-o.s*TXP,o.y-o.s*1.02,txW(o)+o.s*TXP*2,txH(o)];
 if(o.b){const w=Math.max(bxW(o.v),.55)*o.s+o.s*.5;return[o.x-w/2,o.y-o.s*.96,w,o.s*1.28]}
 if(o.p){let a=9,b=9,c=-9,d=-9;for(let i=0;i<o.p.length;i+=3){a=Math.min(a,o.p[i]);c=Math.max(c,o.p[i]);b=Math.min(b,o.p[i+1]);d=Math.max(d,o.p[i+1])}return[a,b,c-a,d-b]}
 const w=[...String(o.v)].reduce((a,c)=>a+(c>'\u2e80'?.95:.6),0)*o.s;return[o.t==='s'?o.x-w/2:o.x,o.y-o.s,w,o.s*1.3]}
/* 고른 것 둘레의 틀: 모서리 동그라미를 끌면 크기가 바뀜(맞은편 모서리는 그대로) */
function frame(){$('frm')?.remove();grpFrame();txBox();const s=INK.sel;if(INK.tool==='sl')wrap.querySelectorAll('.slb').forEach(b=>{b.classList.toggle('on',b._o===s?.o);if(b._o===s?.o)slPut(b)});if(!s||V.mode!=='ink'||!V.vis.includes(s.e))return;const e=s.e,o=s.o,f=document.createElement('div');f.id='frm';f.innerHTML=(o.t==='t'?['nw','ne','sw','se','e','w']:['nw','ne','sw','se']).map(k=>`<i class="hd ${k}" data-k="${k}"></i>`).join('')+(o.t==='t'?`<i class="hd mv" data-k="m">${I('arrows-move')}</i>`:'')+(canSpin(o)?`<i class="hd ro" data-k="r" role="button" aria-label="돌리기">${I('rotate-clockwise')}</i>`:'');
 const put=()=>{const[x,y,w,h]=boxOf(o),m=.005,W=e.pw;Object.assign(f.style,{left:(x-m)*W+'px',top:(y-m)*W+'px',width:(w+2*m)*W+'px',height:(h+2*m)*W+'px',transform:o.r?`rotate(${o.r}deg)`:''});if(INK.tool==='sl')wrap.querySelectorAll('.slb.on').forEach(slPut);f.classList.toggle('tiny',o.t==='t'?(h+2*m)*W*V.z<64||(w+2*m)*W*V.z<76:Math.min((w+2*m)*2,(h+2*m)*4)*W*V.z<150)};put();f._put=put;
 f.querySelectorAll('.hd').forEach(h=>h.onpointerdown=ev=>{ev.preventDefault();ev.stopPropagation();const k=h.dataset.k;if(k==='r'){let mv=0;const b=boxOf(o),cx=b[0]+b[2]/2,cy=b[1]+b[3]/2,an=q=>{const[x,y]=toPage(e,q.clientX,q.clientY);return Math.atan2(y-cy,x-cx)*180/Math.PI},a0=an(ev),r0=o.r||0;try{h.setPointerCapture(ev.pointerId)}catch(q){}h.onpointermove=q=>{let r=r0+an(q)-a0;if(!mv){if(Math.abs(r-r0)<1)return;V.act=e;pushHist();mv=1}r=((r%360)+360)%360;const s=Math.round(r/45)*45;if(Math.abs(r-s)<3.5)r=s%360;r=Math.round(r);if(r)o.r=r;else delete o.r;put();drawSoon(e)};h.onpointerup=h.onpointercancel=()=>{h.onpointermove=null;if(mv)DB.put('notes',s.n)};return}if(k==='m'){const[px,py]=toPage(e,ev.clientX,ev.clientY),z={x:o.x,y:o.y};let mv=0;try{h.setPointerCapture(ev.pointerId)}catch(q){}h.onpointermove=q=>{const[x,y]=toPage(e,q.clientX,q.clientY);if(!mv){if(Math.hypot(x-px,y-py)<.003)return;V.act=e;pushHist();mv=1}o.x=z.x+x-px;o.y=z.y+y-py;put();txPut();drawSoon(e)};h.onpointerup=h.onpointercancel=()=>{h.onpointermove=null;if(mv)DB.put('notes',s.n)};return}const B=boxOf(o),L=k.includes('w'),T=k.includes('n'),ax=L?B[0]+B[2]:B[0],ay=T?B[1]+B[3]:B[1],hx=L?B[0]:B[0]+B[2],hy=T?B[1]:B[1]+B[3],D=Math.hypot(hx-ax,hy-ay),ux=(hx-ax)/D,uy=(hy-ay)/D,[px,py]=toPage(e,ev.clientX,ev.clientY),k0=o.t==='m'?o.w:o.s;let mv=0;try{h.setPointerCapture(ev.pointerId)}catch(z){}$('selb')?.classList.add('dim');
  h.onpointermove=q=>{const[x,y]=toPage(e,q.clientX,q.clientY);if(!mv){if(Math.hypot(x-px,y-py)<.002)return;V.act=e;pushHist();mv=1}if(o.t==='g'){shSize(o,B,k,x,y);put();drawSoon(e);return}if(o.t==='t'){const mw=o.s*1.6;let l=B[0],r=B[0]+B[2],t=B[1],b=B[1]+B[3];if(k.includes('w'))l=clamp(l+x-px,.002,r-mw);if(k.includes('e'))r=clamp(r+x-px,l+mw,.998);if(k.length>1||k==='s'||k==='n'){if(T)t=Math.min(t+y-py,b-o.s*1.3);else b=Math.max(b+y-py,t+o.s*1.3)}o.bw=r-l;o.x=l+o.s*TXP;delete o.fw;if(k.length>1)o.bh=b-t;o.y=t+o.s*1.02;put();txPut();drawSoon(e);return}const r=Math.max(.05,(D+(x-px)*ux+(y-py)*uy)/D);if(o.t==='m')o.w=clamp(k0*r,.14,.98);else{o.s=clamp(k0*r,.01,.25);if(o.t==='t'&&$('txS'))$('txS').value=Math.round(o.s*595)}const n=boxOf(o);o.x+=(L?ax-n[2]:ax)-n[0];o.y+=(T?ay-n[3]:ay)-n[1];put();txPut();drawSoon(e)};
  h.onpointerup=h.onpointercancel=()=>{h.onpointermove=h.onpointerup=h.onpointercancel=null;$('selb')?.classList.remove('dim');if(!mv)return;if(o.b)SET.pen.ss=o.s;if(o.g||o.wd)(SET.pen.sz=SET.pen.sz||{})[o.g?'g':'w']=o.s;if(o.t==='m')SET.pen.ms=o.w;saveSet();DB.put('notes',s.n);miniTabs()}});
 e.inn.append(f)}
/* 오선 넣기 도구일 때 작은 오선마다 붙는 옮기기 손잡이 */
/* 선택 도구: 펜 글씨를 뺀 모든 것에 테두리를 보여 주고, 끌면 바로 옮겨짐 */
const slOk=o=>o.t!=='p'&&o.t!=='h',slNo=(L,x,y)=>{let b=null,A=9;for(let i=L.length-1;i>=0;i--){const o=L[i];if(!slOk(o))continue;const[a,c,w,h]=boxOf(o),[X,Y]=unspin(o,x,y),m=Math.max(.008,.02-Math.min(w,h)/2);if(X<a-m||X>a+w+m||Y<c-m||Y>c+h+m)continue;const s=(w+.01)*(h+.01);if(s<A*.6){A=s;b=o}}return b};
function slBoxes(){wrap.querySelectorAll('.slb').forEach(b=>b.remove());if(V.mode!=='ink'||INK.tool!=='sl')return;(V.vis||[]).forEach(e=>{const n=V.notes[e.x.s],f=document.createDocumentFragment();(n?.pages[e.x.p]||[]).forEach(o=>{if(!slOk(o))return;const b=document.createElement('i');b.className='slb';b._o=o;b._e=e;slPut(b);f.append(b)});e.inn.append(f)})}
const slPut=b=>{const[x,y,w,h]=boxOf(b._o),m=.004,W=b._e.pw;Object.assign(b.style,{left:(x-m)*W+'px',top:(y-m)*W+'px',width:(w+2*m)*W+'px',height:(h+2*m)*W+'px',transform:b._o.r?`rotate(${b._o.r}deg)`:''})};
function miniTabs(){slBoxes();wrap.querySelectorAll('.mtab').forEach(b=>b.remove());if(V.mode!=='ink'||INK.tool!=='ms')return;(V.vis||[]).forEach(e=>{const n=V.notes[e.x.s];if(!n)return;(n.pages[e.x.p]||[]).forEach(o=>{if(o.t!=='m')return;const b=document.createElement('button');b.className='mtab';b.setAttribute('aria-label','이 오선 옮기기 · 크기 바꾸기');b.innerHTML=I('arrows-move');const put=()=>Object.assign(b.style,{left:(o.x+o.w/2)*e.pw+'px',top:o.y*e.pw+'px'});put();
  b.onpointerdown=ev=>{ev.preventDefault();ev.stopPropagation();flushMini();const[px,py]=toPage(e,ev.clientX,ev.clientY),z={x:o.x,y:o.y};let mv=0;V.act=e;inkSel({o,e,n});try{b.setPointerCapture(ev.pointerId)}catch(q){}
   b.onpointermove=q=>{const[x,y]=toPage(e,q.clientX,q.clientY);if(!mv){if(Math.hypot(x-px,y-py)<.004)return;V.act=e;pushHist();mv=1}o.x=z.x+x-px;o.y=z.y+y-py;put();frame();drawNotes(e)};b.onpointerup=b.onpointercancel=()=>{b.onpointermove=null;if(mv)DB.put('notes',n)}};e.inn.append(b)})})}
function selBox(c,w,o){const[x,y,a,b]=boxOf(o),m=.008;c.save();c.strokeStyle='#6338f0';c.lineWidth=Math.max(2,w/500);c.setLineDash([w/90,w/140]);c.strokeRect((x-m)*w,(y-m)*w,(a+2*m)*w,(b+2*m)*w);c.restore()}
function inkSel(s){
 if(INK.grp)grpSet(null);if(!s&&!INK.sel)return;$('selb')?.remove();const old=INK.sel;INK.sel=s;if(old&&old.o.t==='t'&&old.o!==s?.o&&!String(old.o.v||'').trim()){const P=old.n.pages[old.e.x.p]||[],i=P.indexOf(old.o);if(i>=0)P.splice(i,1);if(V.hist.length&&V.hist[V.hist.length-1].p===old.e.x.p)V.hist.pop();DB.put('notes',old.n);undoBtns()}saveFlush();if(V.mode==='ink'&&INK.tool==='tx'&&old?.o!==s?.o)txRow();$('frm')?.remove();if(old&&(!s||old.e!==s.e))drawNotes(old.e);if(!s){txBox();return}if(s.o.t==='t'&&INK.tool==='tx'){drawNotes(s.e);frame();return}
 const o=s.o,d=document.createElement('div'),b=(a,h,l)=>`<button data-a="${a}" aria-label="${l}">${h}</button>`;d.className='sel';d.id='selb';
 d.innerHTML=(o.t==='m'?`<button data-a="nd" class="on" style="padding:0 16px">음표 그리기</button>`:'')+(o.t==='g'&&!/wht|box|oval|stk/.test(o.k)?'<button data-a="fl" style="padding:0 12px">뒤집기</button>':'')+(canSpin(o)?b('rl',I('rotate'),'왼쪽으로 15도 돌리기')+b('rr',I('rotate-clockwise'),'오른쪽으로 15도 돌리기'):'')+(o.t==='t'&&INK.tool==='sl'?`<button data-a="ed" class="sbt">${I('typography')}글 고치기</button>`:'')+`<button data-a="dup" class="sbt">${I('copy')}복제</button>`+'<i class="dv"></i>'+b('del',I('trash'),'지우기')+b('x',I('x'),'닫기');
 d.querySelectorAll('[data-a]').forEach(z=>z.onclick=()=>inkAct(z.dataset.a));stage.append(d);{const r=s.e.inn.getBoundingClientRect(),B=boxOf(o),g=stage.getBoundingClientRect();if(r.top+(B[1]+B[3])*r.width>g.bottom-110)d.classList.add('up')}drawNotes(s.e);frame()}
function inkAct(a){
 const s=INK.sel;if(!s)return;if(a==='x')return inkSel(null);if(a==='ed'){const z=INK.sel;inkSel(null);INK.tool='tx';drawTools();inkSel(z);const q=$('txE');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}return}if(a==='nd'){inkSel(null);INK.tool='nd';return drawTools()}V.act=s.e;pushHist();const o=s.o,P=s.n.pages[s.e.x.p];
 if(a==='del'){s.n.pages[s.e.x.p]=P.filter(k=>k!==o);inkSel(null)}
 else if(a==='fl')shFlip(o);
 else if(a==='rl'||a==='rr'){const r=(Math.round((o.r||0)/15)*15+(a==='rr'?15:345))%360;if(r)o.r=r;else delete o.r}
 else if(a==='dup'){const c=clone(o),v=.03;if(c.p)c.p=c.p.map((q,i)=>i%3<2?q+v:q);else{c.x+=v;c.y+=v}P.push(c);inkSel({...s,o:c})}
 else{const k=a==='+'?1.15:1/1.15,[x,y,w,h]=boxOf(o);if(o.p)o.p=o.p.map((q,i)=>i%3===0?x+w/2+(q-x-w/2)*k:i%3===1?y+h/2+(q-y-h/2)*k:q);else if(o.t==='m')o.w=clamp(o.w*k,.2,.98);else{o.s=clamp(o.s*k,.012,.25);if(o.b)SET.pen.ss=o.s,saveSet()}}
 DB.put('notes',s.n);drawNotes(s.e);frame();miniTabs()}
function selDown(e,ev,n,pt,L,save,only){
 const[x,y]=pt(ev),m=.014,o=INK.tool==='sl'?slNo(L(),x,y):[...L()].reverse().find(o=>{if(only&&!only(o))return false;const[a,b,w,h]=boxOf(o),[X,Y]=unspin(o,x,y);if(X<a-m||X>a+w+m||Y<b-m||Y>b+h+m)return false;if(!o.p)return true;for(let i=0;i<o.p.length;i+=3)if(Math.hypot(o.p[i]-x,o.p[i+1]-y)<.02+o.w/2000)return true;return false});
 if(!o){inkSel(null);return null}
 V.act=e;inkSel({o,e,n});let mv=0;const z=clone(o);
 return{move(a){const[u,w]=pt(a[a.length-1]),dx=u-x,dy=w-y;if(!mv&&Math.hypot(dx,dy)<.006)return;if(!mv){pushHist();mv=1}
   if(o.p)o.p=z.p.map((q,i)=>i%3===0?q+dx:i%3===1?q+dy:q);else{o.x=z.x+dx;o.y=z.y+dy}drawSoon(e);frame()},
  up(){if(mv)save()},cancel(){if(mv)save()}}}

/* ---- 자르기: 끌어서 보이는 부분 정하기 (원본은 그대로) ---- */
async function cropDlg(sc,p0=0){let p=p0,r;const cut=clone(sc.cut||{}),N=sc.kind==='chord'?1:sc.pages,Z={l:0,t:0,r:0,b:0};
 const m=modal('자르기',`<div class="crw"><div id="crB"><canvas id="crC"></canvas><div class="crm"><div id="crM"></div></div><div id="crR">${['nw','n','ne','e','se','s','sw','w'].map(k=>`<i data-k="${k}"></i>`).join('')}</div></div></div><div class="crn"><button class="ib" id="crP" aria-label="이전 쪽">${I('chevron-left')}</button><b id="crN"></b><button class="ib" id="crX" aria-label="다음 쪽">${I('chevron-right')}</button><span class="sp"></span><label class="cra"><input type="checkbox" id="crZ" ${/staff|paper/.test(sc.kind)?'checked':''}>가운데 기준</label></div><div class="crq"><button class="btn" data-q="0,0">전체</button><button class="btn" data-q="0,.5">위 절반</button><button class="btn" data-q=".5,0">아래 절반</button><button class="btn" id="crA">여백 자동</button></div>`,{cls:'lg',foot:`${N>1?'<label class="cra"><input type="checkbox" id="crE">모든 쪽을 똑같이</label>':''}<button class="btn pri" id="crS">적용</button>`});
 const B=m.$('#crB'),R=m.$('#crR'),C=m.$('#crC');const put=()=>[R,m.$('#crM')].forEach(e=>Object.assign(e.style,{left:r.l*100+'%',top:r.t*100+'%',right:r.r*100+'%',bottom:r.b*100+'%'}));
 const same=c=>c.l+c.t+c.r+c.b<.004,keep=()=>{if(same(r))delete cut[p];else cut[p]={...r}};
 const load=async()=>{r={...(cut[p]||Z)};put();m.$('#crN').textContent=`${p+1} / ${N}쪽`;m.$('#crP').disabled=!p;m.$('#crX').disabled=p>=N-1;const h=await handle(sc),k=h.ratio(p),W=m.$('.crw'),w=Math.min(W.clientWidth-48,(W.clientHeight-48)/k);B.style.width=w+'px';B.style.height=w*k+'px';const my=p,c=document.createElement('canvas');c.width=Math.round(w*Math.min(2,devicePixelRatio||1));c.height=Math.round(c.width*k);await h.draw(c,p,c.width);if(my!==p)return;C.width=c.width;C.height=c.height;C.getContext('2d').drawImage(c,0,0)};
 R.onpointerdown=e=>{e.preventDefault();const k=e.target.dataset.k||'m',b=B.getBoundingClientRect(),x=e.clientX,y=e.clientY,o={...r},M=.12;try{R.setPointerCapture(e.pointerId)}catch(z){}R.onpointermove=q=>{const dx=(q.clientX-x)/b.width,dy=(q.clientY-y)/b.height;if(k==='m'){const a=clamp(dx,-o.l,o.r),c=clamp(dy,-o.t,o.b);r={l:o.l+a,r:o.r-a,t:o.t+c,b:o.b-c}}else{if(k.includes('w'))r.l=clamp(o.l+dx,0,1-o.r-M);if(k.includes('e'))r.r=clamp(o.r-dx,0,1-o.l-M);if(k.includes('n'))r.t=clamp(o.t+dy,0,1-o.b-M);if(k.includes('s'))r.b=clamp(o.b-dy,0,1-o.t-M);if(m.$('#crZ').checked){const h=(1-M)/2;if(/[we]/.test(k))r.l=r.r=Math.min(h,k.includes('w')?r.l:r.r);if(/[ns]/.test(k))r.t=r.b=Math.min(h,k.includes('n')?r.t:r.b)}}put()};R.onpointerup=R.onpointercancel=()=>{R.onpointermove=null}};
 const go=d=>{keep();p+=d;load()};m.$('#crP').onclick=()=>go(-1);m.$('#crX').onclick=()=>go(1);m.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const[t,z]=b.dataset.q.split(',').map(Number);r={...Z,t,b:z};if(t+z)m.$('#crZ').checked=false;put()});m.$('#crA').onclick=async()=>{r={...await autoCrop(sc,p)};put()};
 m.$('#crS').onclick=async()=>{keep();if(m.$('#crE')?.checked)for(let i=0;i<N;i++){if(same(r))delete cut[i];else cut[i]={...r}}if(Object.keys(cut).length)sc.cut=cut;else delete sc.cut;await DB.put('scores',sc);m.close();if(V.on){clearEls();show()}toast(sc.cut?'잘랐어요. 원본은 그대로 있어서 언제든 되돌릴 수 있어요':'원래 크기로 돌렸어요')};requestAnimationFrame(load)}
/* 쪽 → 그림 파일 (자르기 · 필기 반영) */
async function toPics(list,ink){const out=[];for(let i=0;i<list.length;i++){const q=list[i],sc=byId(q.s),h=await handle(sc,q.key),w=1800,k=h.ratio(q.p),c=document.createElement('canvas');c.width=w;c.height=Math.round(w*k);await h.draw(c,q.p,w);if(ink){const n=await inkCanvas(q.s,q.p,w,k);if(n){const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(n,0,0)}}let o=c;const u=sc.cut?.[q.p];if(u){o=document.createElement('canvas');o.width=Math.round(w*(1-u.l-u.r));o.height=Math.round(c.height*(1-u.t-u.b));o.getContext('2d').drawImage(c,-u.l*w,-u.t*c.height)}
  const b=await new Promise(r=>o.toBlob(r,'image/jpeg',.92));out.push(new File([b],`${sc.title.replace(/[\\/:*?"<>|#&]/g,' ')} ${q.p+1}.jpg`,{type:'image/jpeg'}));c.width=o.width=0}return out}
const rangeOf=(t,n)=>{if(!t.trim())return null;const o=[];for(const k of t.split(',')){const m=/^\s*(\d+)\s*(?:[-~]\s*(\d+))?\s*$/.exec(k);if(!m)return[];const a=+m[1],b=+(m[2]||m[1]);for(let i=Math.min(a,b);i<=Math.max(a,b)&&i<=n;i++)if(i>0)o.push(i-1)}return o};
