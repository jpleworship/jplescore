/* 모양 넣기 · 순서줄 · 소리 도구 */
/* ---- 모양: 끌어서 놓는 도형. {t:'g',k,x,y,w,h,c,lw,fl,up} 좌표는 쪽 너비=1 ---- */
const SHP=[['wht','가리기'],['cres','점점 크게'],['dim','점점 작게'],['slur','이음줄'],['brk','괄호줄'],['line','줄'],['arrow','화살표'],['box','네모'],['oval','동그라미']];
const SHI={wht:'<rect x="3" y="7" width="26" height="14" rx="2" fill="#fff" stroke="currentColor" stroke-dasharray="3 2.4"/>',cres:'<path d="M28 7 4 14l24 7"/>',dim:'<path d="m4 7 24 7-24 7"/>',slur:'<path d="M4 19Q16 3 28 19"/>',brk:'<path d="M5 21V9h23"/>',line:'<path d="M4 14h24"/>',arrow:'<path d="M4 14h23m-7-6 7 6-7 6"/>',box:'<rect x="4" y="6" width="24" height="16"/>',oval:'<ellipse cx="16" cy="14" rx="12" ry="8"/>'};
const shIc=k=>`<svg class="shi" viewBox="0 0 32 28" aria-hidden="true">${SHI[k]}</svg>`;
const shK=()=>SET.pen.sh||'wht',shFlat=k=>k==='line'||k==='arrow';
function drawShape(c,w,o,col){const x=o.x*w,y=o.y*w,a=o.w*w,b=o.h*w;if(o.k==='wht'){c.fillStyle='#fff';c.fillRect(x,y,a,b);return}
 c.strokeStyle=c.fillStyle=col||o.c;c.lineWidth=(o.lw||2)*w/1000;c.lineCap=c.lineJoin='round';c.beginPath();const k=o.k,Y=o.up?[y+b,y]:[y,y+b],X=o.fl?[x+a,x]:[x,x+a];
 if(k==='box'){c.lineJoin='miter';c.rect(x,y,a,b)}else if(k==='oval')c.ellipse(x+a/2,y+b/2,a/2,b/2,0,0,7);
 else if(k==='cres'||k==='dim'){const p=k==='cres'?x:x+a,q=k==='cres'?x+a:x;c.moveTo(q,y);c.lineTo(p,y+b/2);c.lineTo(q,y+b)}
 else if(k==='brk'){const e=o.fl?y:y+b,d=o.fl?y+b:y;c.lineJoin='miter';c.moveTo(x,e);c.lineTo(x,d);c.lineTo(x+a,d)}
 else if(k==='slur'){const e=o.fl?y:y+b,d=o.fl?y+b:y,t=c.lineWidth*.9,m=e+(d-e)*4/3,s=o.fl?1:-1;c.moveTo(x,e);c.bezierCurveTo(x+a*.22,m+s*t*.5,x+a*.78,m+s*t*.5,x+a,e);c.bezierCurveTo(x+a*.78,m-s*t*.8,x+a*.22,m-s*t*.8,x,e);c.lineWidth*=.45;c.fill()}
 else{c.moveTo(X[0],Y[0]);c.lineTo(X[1],Y[1]);if(k==='arrow'){const g=Math.atan2(Y[1]-Y[0],X[1]-X[0]),r=Math.max(c.lineWidth*4,w*.013);for(const d of[-.5,.5]){c.moveTo(X[1],Y[1]);c.lineTo(X[1]-Math.cos(g+d)*r,Y[1]-Math.sin(g+d)*r)}}}c.stroke()}
/* 지우개가 선에 닿았는지: 안쪽 빈 곳은 닿은 것이 아님. 가리기는 지우개로 지워지지 않음(고른 뒤 지우기) */
function shHit(o,x,y,R){if(o.k==='wht')return false;const{x:a,y:b,w,h}=o,P=[];const L=(p,q,r,s)=>{for(let i=0;i<=24;i++)P.push([p+(r-p)*i/24,q+(s-q)*i/24])};
 if(o.k==='box'){L(a,b,a+w,b);L(a,b+h,a+w,b+h);L(a,b,a,b+h);L(a+w,b,a+w,b+h)}else if(o.k==='oval')for(let i=0;i<48;i++)P.push([a+w/2+Math.cos(i/7.64)*w/2,b+h/2+Math.sin(i/7.64)*h/2]);
 else if(o.k==='cres'||o.k==='dim'){const p=o.k==='cres'?a:a+w,q=o.k==='cres'?a+w:a;L(p,b+h/2,q,b);L(p,b+h/2,q,b+h)}else if(o.k==='brk'){const d=o.fl?b+h:b;L(a,b,a,b+h);L(a,d,a+w,d)}
 else if(o.k==='slur')for(let i=0;i<=32;i++){const t=i/32,z=4*t*(1-t);P.push([a+w*t,o.fl?b+h*z:b+h*(1-z)])}else{const u=!!o.up!==!!o.fl;L(a,u?b+h:b,a+w,u?b:b+h)}
 return P.some(p=>Math.hypot(p[0]-x,p[1]-y)<R+w/50)}
function shapeDown(e,ev,n,pt,L,save){const[x0,y0]=pt(ev),s=INK.sel;if(s&&s.o.t==='g'&&s.e===e){const[a,b,w,h]=boxOf(s.o),m=.012;if(x0>a-m&&x0<a+w+m&&y0>b-m&&y0<b+h+m)return selDown(e,ev,n,pt,L,save,o=>o===s.o)}
 const k=shK();let o=null;return{move(q){const[x,y]=pt(q[q.length-1]);if(!o&&Math.hypot(x-x0,y-y0)<.008)return;if(!o&&INK.sel)inkSel(null);let dx=x-x0,dy=y-y0;if(shFlat(k)&&Math.abs(dy)<Math.abs(dx)*.06)dy=0;if(shFlat(k)&&Math.abs(dx)<Math.abs(dy)*.06)dx=0;
   o={t:'g',k,x:Math.min(x0,x0+dx),y:Math.min(y0,y0+dy),w:Math.abs(dx),h:Math.abs(dy),c:SET.pen.c,lw:SET.pen.w};if(shFlat(k)){if(dx<0)o.fl=1;if(dy<0)o.up=1}else{const mh=k==='wht'?.02:k==='slur'||k==='brk'?.016:.012;o.w=Math.max(o.w,.012);o.h=Math.max(o.h,mh)}
   drawNotes(e).then(()=>o&&drawItem(e.n.getContext('2d'),e.n.width,o))},
  up(){if(!o){const t=[...L()].reverse().find(q=>{if(q.t!=='g')return false;const[a,b,w,h]=boxOf(q),m=.012;return x0>a-m&&x0<a+w+m&&y0>b-m&&y0<b+h+m&&(q.k==='wht'||shHit(q,x0,y0,.014)||w*h<.003)});if(t){V.act=e;inkSel({o:t,e,n})}else if(INK.sel)inkSel(null);else toast('넣을 자리에서 끌어 주세요');return}
   V.act=e;pushHist();const z=o;o=null;L().push(z);save();inkSel({o:z,e,n})},cancel(){o=null;drawNotes(e)}}}
/* 모서리를 끌 때: 가로와 세로를 따로 바꿈 */
function shSize(o,B,k,x,y){const L=k.includes('w'),T=k.includes('n'),m=shFlat(o.k)?0:.008,ax=L?B[0]+B[2]:B[0],ay=T?B[1]+B[3]:B[1];x=L?Math.min(x,ax-m):Math.max(x,ax+m);y=T?Math.min(y,ay-m):Math.max(y,ay+m);if(shFlat(o.k)&&Math.abs(y-ay)<.006)y=ay;if(shFlat(o.k)&&Math.abs(x-ax)<.006)x=ax;if(x===ax&&y===ay)return;o.x=Math.min(x,ax);o.y=Math.min(y,ay);o.w=Math.abs(x-ax);o.h=Math.abs(y-ay)}
function shFlip(o){if(o.k==='cres')o.k='dim';else if(o.k==='dim')o.k='cres';else if(o.k==='line'){o.up?delete o.up:o.up=1}else{if(o.k==='arrow')o.up?delete o.up:o.up=1;o.fl?delete o.fl:o.fl=1}}
const shRow=()=>`<div class="tools shr">${SHP.map(([k,n])=>`<button class="tl ${shK()===k?'on':''}" data-sh="${k}">${shIc(k)}<span>${n}</span></button>`).join('')}</div>`;

/* ---- 순서줄: 곡 진행과 다음 곡을 악보 위에 한 줄로 ---- */
const FMQ=['Intro','A','B','C','D','Inter.','Bridge','Tag','Outro'];
const formOf=()=>{const it=V.set&&V.items?.[cur()?.k];return it?.form??curSc()?.form??''};
function formCut(t){t=String(t||'').replace(/pre\s*-\s*/gi,m=>m[0]+m.slice(1,3)+'\u2011');return t.split(/\s*[-–—→>,\n]+\s*/).map(s=>s.trim()).filter(Boolean).flatMap(s=>/^[A-H]{2,6}$/.test(s)?[...s]:[s]).slice(0,60)}
const formKind=v=>/^(c\b|c\d|chorus|후렴|코러스)/i.test(v)?'k3':/^(intro|inter|outro|end|solo|간주|전주|후주|엔딩|\d)/i.test(v)?'k1':'k2';
const nextSong=()=>{const c=cur(),n=V.set&&V.items[c.k+1];const s=n&&byId(n.s);return s?{t:s.title,k:n.key||s.key}:null};
function formBar(){const b=$('sfm');if(!b)return;const c=cur(),set=V.set&&V.items.length>1,F=c?formCut(formOf()):[],memo=V.set&&V.items[c?.k]?.memo;const on=V.on&&c&&V.mode==='view'&&SET.sfm!==false&&(F.length||set||memo);b.hidden=!on;if(!on)return;
 const id=c.k+'|'+c.s+'|'+F.join();if(V.fmId!==id){V.fmId=id;V.fmAt=-1}const N=nextSong();
 b.innerHTML=`<div class="fml">${F.length?F.map((v,i)=>`<button class="fm ${formKind(v)} ${i===V.fmAt?'on':i<V.fmAt?'past':''}" data-i="${i}">${esc(v)}</button>`).join(''):`<button class="fm add" data-add>${I('plus')}진행 순서</button>`}${memo?`<span class="fmm">${esc(memo)}</span>`:''}</div>${set?(N?`<button class="fmn" aria-label="다음 곡 ${esc(N.t)}"><small>다음</small><b>${esc(N.t)}</b>${N.k?`<em>${esc(N.k)}</em>`:''}${I('chevron-right')}</button>`:'<span class="fmn"><small>마지막 곡</small></span>'):''}`;
 b.querySelectorAll('[data-i]').forEach(z=>z.onclick=()=>{const i=+z.dataset.i,l=b.querySelector('.fml').scrollLeft;V.fmAt=V.fmAt===i?-1:i;formBar();const L=b.querySelector('.fml');L.scrollLeft=l;const q=L.querySelectorAll('.fm')[i];L.scrollTo({left:q.offsetLeft-L.clientWidth*.3,behavior:'smooth'})});
 const a=b.querySelector('[data-add]');if(a)a.onclick=formDlg;const n=b.querySelector('button.fmn');if(n)n.onclick=()=>song(1)}
function formDlg(){const sc=curSc(),it=V.set&&V.items[cur().k];let own=!!(it&&(it.form!=null||!sc.form));const m=modal('진행 순서',`<div class="fmp" id="fP"></div><div class="fmq">${FMQ.map(v=>`<button class="btn" data-v="${v}">${v}</button>`).join('')}<button class="btn" data-bk aria-label="마지막 칸 지우기">${I('arrow-back-up')}</button></div><label class="f">직접 쓰기<input id="fI" autocomplete="off" placeholder="예: AB - Inter(4) - ABC - Outro(8)" value="${esc(formOf())}"></label>${it?`<label class="opt"><span><b>이 연주목록에서만 쓰기</b><small>끄면 이 곡을 열 때마다 나와요</small></span><input type="checkbox" id="fS" ${own?'checked':''}></label>`:''}`,{cls:'sm',foot:'<button class="btn pri" id="fO">저장</button>'});
 const i=m.$('#fI'),dr=()=>{m.$('#fP').innerHTML=formCut(i.value).map(v=>`<span class="fm ${formKind(v)}">${esc(v)}</span>`).join('')||'<small>아래에서 차례대로 눌러 주세요</small>'};dr();i.oninput=dr;m.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=i.value.trim().replace(/[-–—→>,\s]+$/,'');i.value=v?v+' - '+b.dataset.v:b.dataset.v;dr()});m.$('[data-bk]').onclick=()=>{i.value=formCut(i.value).slice(0,-1).join(' - ');dr()};
 i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)m.$('#fO').click()};
 m.$('#fO').onclick=async()=>{const v=i.value.trim();own=!!m.$('#fS')?.checked;if(it&&own){it.form=v;await DB.put('sets',V.set)}else{sc.form=v;await DB.put('scores',sc);if(it){delete it.form;await DB.put('sets',V.set)}}if(v)SET.sfm=true,saveSet();V.fmId=null;m.close();formBar()}}

/* ---- 소리 도구: 박자 · 첫 음 · 조율 ---- */
const NOTE=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const SND=[['bt','박자'],['nt','첫 음'],['tu','조율']];
function sndTabs(d){const t=MT.tab||'bt';const h=document.createElement('div');h.className='seg snd';h.innerHTML=SND.map(([k,n])=>`<button data-sn="${k}" class="${k===t?'on':''}">${n}</button>`).join('');d.prepend(h);h.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(MT.tab===b.dataset.sn)return;tuStop();MT.tab=b.dataset.sn;if(MT.tab==='tu')metStop();metDraw()})}
const chord1=k=>{ac();const r=60+CH.pc(k),t=AC.currentTime+.02;[0,/m$/.test(k)?3:4,7].forEach((x,i)=>tone(r+x,t+i*.28,1.6-i*.28,.13))};
function noteTab(d){const k=cur().key||curSc().key,w=[0,2,4,5,7,9,11],bk=[[1,1],[3,2],[6,4],[8,5],[10,6]],p=k?CH.pc(k):-1;
 d.innerHTML=`<div class="kbd">${w.map(n=>`<button data-n="${n}" class="${n===p?'on':''}">${NOTE[n]}</button>`).join('')}${bk.map(([n,i])=>`<button data-n="${n}" class="b ${n===p?'on':''}" style="left:${i/7*100}%">${NOTE[n]}</button>`).join('')}</div><button class="btn pri" id="nCh" style="width:100%" ${k?'':'disabled'}>${k?`${esc(k)} 화음 듣기`:'곡 정보에 키를 넣어 주세요'}</button>`;
 d.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ac();tone(60+ +b.dataset.n,AC.currentTime+.02,1.8,.2)});$('nCh').onclick=()=>chord1(k)}
const TU={s:null,raf:0,id:0};
function tuStop(){TU.id++;clearInterval(TU.raf);TU.s?.getTracks().forEach(t=>t.stop());TU.s=null;try{TU.src?.disconnect()}catch(e){}TU.src=null}
function tuneTab(d){d.innerHTML=`<div class="tun"><b id="tN">–</b><small id="tT">악기 한 음을 길게 내 주세요</small><div class="tul">${'<i></i>'.repeat(11)}</div></div><button class="btn pri" id="tG" style="width:100%">마이크 켜기</button>`;
 $('tG').onclick=async()=>{if(TU.s){tuStop();return metDraw()}const my=++TU.id;ac();let s;try{s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){toast(window.top!==window?'여기서는 마이크를 쓸 수 없어요. 홈 화면에 설치한 앱에서 써 주세요':'마이크를 켜지 못했어요. 기기 설정에서 허용해 주세요');return}
  if(my!==TU.id||!$('tG')){s.getTracks().forEach(t=>t.stop());return}TU.s=s;$('tG').textContent='마이크 끄기';const A=AC.createAnalyser();A.fftSize=4096;TU.src=AC.createMediaStreamSource(s);TU.src.connect(A);const B=new Float32Array(4096),H=[];let q=0;
  TU.raf=setInterval(()=>{if(!$('tN'))return tuStop();A.getFloatTimeDomainData(B);const f=pitchOf(B,AC.sampleRate);if(!f){if(++q>12){H.length=0;tuShow(null)}return}q=0;H.push(f);if(H.length>5)H.shift();tuShow(H.slice().sort((a,b)=>a-b)[H.length>>1])},80)}}
function tuShow(f){const L=document.querySelectorAll('.tul i');if(!f){$('tN').textContent='–';$('tT').textContent='악기 한 음을 길게 내 주세요';L.forEach(i=>i.className='');return}const m=69+12*Math.log2(f/440),n=Math.round(m),c=Math.round((m-n)*100),ok=Math.abs(c)<=4,k=clamp(5+Math.round(c/10),0,10);$('tN').textContent=NOTE[NT.mod(n,12)];$('tT').textContent=ok?'딱 맞아요':c>0?`${c}만큼 높아요. 조금 내려 주세요`:`${-c}만큼 낮아요. 조금 올려 주세요`;L.forEach((i,j)=>i.className=ok?(j===5?'ok':''):j===k||(k===5&&j===5+Math.sign(c))?'on':'')}
/* 음 높이 찾기 (YIN) */
function pitchOf(B,sr){let e=0;for(const v of B)e+=v*v;if(Math.sqrt(e/B.length)<.006)return 0;const W=2048,M=Math.min(2047,Math.floor(sr/28)),lo=Math.floor(sr/1200),D=new Float32Array(M+1);let sum=0;D[0]=1;for(let t=1;t<=M;t++){let d=0;for(let i=0;i<W;i+=2){const x=B[i]-B[i+t];d+=x*x}sum+=d;D[t]=sum?d*t/sum:1}
 for(let t=lo;t<M;t++)if(D[t]<.14){while(t+1<M&&D[t+1]<D[t])t++;const a=D[t-1],b=D[t],c=D[t+1],z=a+c-2*b;return sr/(t+(z?(a-c)/(2*z):0))}return 0}
