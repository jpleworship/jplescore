/* 제이플스코어 — 오선지 모델 · 조판 · 재생 · 손그림 음표 인식
   좌표: 페이지 가로 1000, 세로 1414. sp = 오선 한 칸.
   pos = 맨 윗줄이 0, 아래로 반 칸마다 +1 */
(function(root){
const PW=1000,PH=1414,X0=56,X1=944;
const TPL={
 lead:{name:'악보',desc:'마디 줄 없는 8단',def:{clef:'x',time:null},sp:12,top:190,pitch:150,n:8,st:[['g',0]]},
 bars:{name:'악보(4마디)',desc:'한 줄에 네 마디, 8단',def:{clef:'x',time:null},sp:12,top:190,pitch:150,n:8,st:[['g',0]]},
 bars8:{name:'악보(8마디)',desc:'한 줄에 여덟 마디, 8단',nb:8,def:{clef:'x',time:null},sp:12,top:190,pitch:150,n:8,st:[['g',0]]},
 blank:{hidden:1,name:'기본 오선지',desc:'한 단씩 10줄',sp:12,top:180,pitch:121,n:10,st:[['g',0]]},
 grand:{hidden:1,name:'큰보표',desc:'건반용 5단',sp:12,top:180,pitch:238,n:5,st:[['g',0],['f',106]]},
 satb:{hidden:1,name:'4성부 합창',desc:'소프라노·알토·테너·베이스 3단',sp:10,top:180,pitch:402,n:3,st:[['g',0],['g',92],['g8',184],['f',276]]},
 mini1:{hidden:1,name:'작은 오선',desc:'',sp:36,top:135,pitch:400,n:1,st:[['g',0]]},
 mini:{hidden:1,name:'작은 오선',desc:'',sp:20,top:110,pitch:300,n:1,st:[['g',0]]},
 tab:{hidden:1,name:'기타 타브',desc:'오선 + 6줄 타브 5단',sp:12,top:180,pitch:238,n:5,st:[['g',0],['tab',104]]}
};
const CLEF={g:{top:38,gl:'\uE050',line:6,name:'높은음자리표'},g8:{top:31,gl:'\uE052',line:6,name:'테너(8va 아래)'},f:{top:26,gl:'\uE062',line:2,name:'낮은음자리표'},x:{top:38,gl:'',line:6,name:'없음'},c:{top:32,gl:'\uE05C',line:4,name:'가온음자리표'}};
const SH=[3,0,4,1,5,2,6],FL=[6,2,5,1,4,0,3],SEMI=[0,2,4,5,7,9,11];
const keyAlt=(k,l)=>k>0?(SH.slice(0,k).includes(l)?1:0):k<0?(FL.slice(0,-k).includes(l)?-1:0):0;
const mod=(a,n)=>((a%n)+n)%n;
let uid=0;const nid=()=>'i'+Date.now().toString(36)+(uid++).toString(36);
const dur=i=>4/i.d*(i.dot?1.5:1);

function staves(doc){const t=TPL[doc.tpl]||TPL.lead,out=[];
 for(let s=0;s<t.n;s++)t.st.forEach(([c,dy],k)=>out.push({i:out.length,sys:s,k,top:t.top+(doc.oy||0)+s*t.pitch+dy,clef:(c==='tab')?'tab':(t.st.length===1&&doc.clef?doc.clef:c),lines:c==='tab'?6:5}));
 return out}
/* 빗금 머리는 [빗금]을 골랐을 때만. 손으로 그은 획은 보통 음표로 */
const sSl=i=>!!(i.ss||(i.sl&&!i.hw));
const spOf=doc=>doc.sp||(TPL[doc.tpl]||TPL.lead).sp;
const bare=doc=>doc.clef==='x'&&(TPL[doc.tpl]||TPL.lead).st.length===1;
function preset(doc,p){if(!/^bars/.test(doc.tpl))return doc;const t=TPL[doc.tpl],nb=t.nb||4;for(let s=0;s<t.n;s++){const a=bare(doc)&&!doc.key&&!doc.time?X0:startX(doc,p,s)-10;for(let i=1;i<=nb;i++)doc.items.push({id:nid(),t:'b',p,s,x:i===nb?X1:a+(X1-a)*i/nb,k:'|'})}return doc}
function startX(doc,p,sys){const sp=spOf(doc);return X0+sp*((bare(doc)?.3:3.6)+Math.abs(doc.key)*1+(Math.abs(doc.key)?.4:0)+(p===0&&sys===0&&doc.time?2.4:0)+.9)}
const diaOf=(clef,pos)=>CLEF[clef].top-pos;

/* ---------- 그리기 ---------- */
function stemDir(it){if(sSl(it))return 1;const a=it.ps.map(p=>p.pos),hi=Math.min(...a),lo=Math.max(...a);return (4-hi)>=(lo-4)?-1:1} // 1=위, -1=아래
function geom(doc,p){ // 음표별 기둥 끝 좌표 계산(보 포함)
 const sp=spOf(doc),S=staves(doc),g={},grp={};
 for(const it of doc.items){if(it.p!==p||it.t!=='n'||it.d<2)continue;const st=S[it.s];if(!st)continue;
  const ys=it.ps.map(q=>st.top+q.pos*sp/2),hi=Math.min(...ys),lo=Math.max(...ys);
  const tu=it.tip?it.tip[1]:null,td=tu===null||(tu>hi-1.2*sp&&tu<lo+1.2*sp)?0:tu<hi?1:-1;g[it.id]={hi,lo,td,dir:td||stemDir(it)};if(it.bm&&it.d>=8)(grp[it.bm]=grp[it.bm]||[]).push(it)}
 const set=(it,dir)=>{const q=g[it.id];q.dir=dir;q.x=dir>0?it.x+1.18*sp-.06*sp:it.x+.06*sp;q.y0=dir>0?q.lo-(sSl(it)?.8:.17)*sp:q.hi+(sSl(it)?.8:.17)*sp;if(sSl(it))q.x=dir>0?it.x+1.2*sp:it.x+.06*sp;const mid=S[it.s].top+2*sp;
  q.y1=q.td===dir?(dir>0?Math.max(q.hi-6*sp,Math.min(q.hi-2.4*sp,it.tip[1])):Math.min(q.lo+6*sp,Math.max(q.lo+2.4*sp,it.tip[1]))):dir>0?Math.min(q.hi-3.5*sp,mid):Math.max(q.lo+3.5*sp,mid)};
 for(const it of doc.items)if(g[it.id])set(it,g[it.id].dir);
 const beams=[];
 for(const k in grp){const a=grp[k].sort((x,y)=>x.x-y.x);if(a.length<2)continue;
  const mid=S[a[0].s].top+2*sp;let up=0;a.forEach(it=>{const q=g[it.id];up+=(q.hi+q.lo)/2-mid});const tv=a.reduce((n,it)=>n+(g[it.id].td||0),0),dir=tv?Math.sign(tv):up>0||a.some(it=>sSl(it))?1:-1;
  a.forEach(it=>set(it,dir));const q0=g[a[0].id],qn=g[a[a.length-1].id];
  let sl=(qn.y1-q0.y1)/(qn.x-q0.x||1);sl=Math.max(-.18,Math.min(.18,sl));let b=q0.y1;
  a.forEach(it=>{const q=g[it.id],need=dir>0?q.hi-2.9*sp:q.lo+2.9*sp,y=b+sl*(q.x-q0.x);if(dir>0&&y>need)b-=y-need;if(dir<0&&y<need)b+=need-y});
  a.forEach(it=>{const q=g[it.id];q.y1=b+sl*(q.x-q0.x);q.beamed=1});beams.push({a,dir,b,sl,x0:q0.x})}
 return {g,beams,S}}

function draw(ctx,doc,p,o={}){
 const ink=o.ink||'#111',sp=spOf(doc),{g,beams,S}=geom(doc,p);
 ctx.save();ctx.fillStyle=ink;ctx.strokeStyle=ink;ctx.textBaseline='alphabetic';ctx.textAlign='left';
 const F='"Pretendard",sans-serif';
 const gl=(c,x,y,k=1)=>{ctx.font=`${4*sp*k}px Bravura`;ctx.fillText(c,x,y)};
 const ln=(x0,y0,x1,y1,w)=>{ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()};
 if(p===0){ctx.textAlign='center';ctx.font=`800 34px ${F}`;ctx.fillText(doc.title==='새 악보'?'':doc.title||'',500,82,820);if(doc.sub){ctx.textAlign='right';ctx.font=`500 17px ${F}`;ctx.fillText(doc.sub,X1,122,500)}
  ctx.textAlign='left';if(doc.bpm){gl('\uE0A4',X0,122,.62);ln(X0+8.4,121,X0+8.4,99,1.2);ctx.font=`600 17px ${F}`;ctx.fillText('= '+doc.bpm,X0+16,124)}}
 const t=TPL[doc.tpl],ns=t.st.length;
 for(const s of S){
  for(let i=0;i<s.lines;i++)ln(X0,s.top+i*sp,X1,s.top+i*sp,sp*.11);
  if(s.clef==='tab'){ctx.font=`800 ${sp*1.7}px ${F}`;['T','A','B'].forEach((c,i)=>ctx.fillText(c,X0+sp*.7,s.top+sp*(1.3+i*1.6)))}
  else{const c=CLEF[s.clef];gl(c.gl,X0+sp*.5,s.top+c.line*sp/2);
   const n=Math.abs(doc.key),L=doc.key>0?[0,3,-1,2,5,1,4]:[4,1,5,2,6,3,7],off={g:0,g8:0,f:2,c:1,x:0}[s.clef],k0=s.clef==='x'?.3:3.6;
   for(let i=0;i<n;i++)gl(doc.key>0?'\uE262':'\uE260',X0+sp*(k0+i),s.top+(L[i]+off)*sp/2);
   if(p===0&&s.sys===0&&doc.time){const x=X0+sp*(k0+.3+n);const num=(v,y)=>{const str=String(v).split('').map(d=>String.fromCharCode(0xE080+ +d)).join('');ctx.font=`${4*sp}px Bravura`;ctx.textAlign='center';ctx.fillText(str,x+sp*.9,y);ctx.textAlign='left'};num(doc.time[0],s.top+sp);num(doc.time[1],s.top+3*sp)}}
  if(ns===1&&s.clef==='x'&&/^(bars|mini1|lead)/.test(doc.tpl))ln(X0,s.top,X0,s.top+4*sp,sp*.14);
  if(ns>1&&s.k===0){const e=S[s.i+ns-1],bot=e.top+(e.lines-1)*sp;ln(X0,s.top,X0,bot,sp*.16);
   if(doc.tpl==='grand'){const y0=s.top,y1=bot,m=(y0+y1)/2,x=X0-5;ctx.beginPath();ctx.moveTo(x,y0);ctx.bezierCurveTo(x-20,y0+30,x+6,m-30,x-14,m);ctx.bezierCurveTo(x+6,m+30,x-20,y1-30,x,y1);ctx.bezierCurveTo(x-13,y1-30,x+12,m+34,x-14,m);ctx.bezierCurveTo(x+12,m-34,x-13,y0+30,x,y0);ctx.fill()}
   else{ln(X0-7,s.top-3,X0-7,bot+3,sp*.45)}}
 }
 for(const it of doc.items){if(it.p!==p)continue;const s=S[it.s];if(!s)continue;
  const col=o.sel===it.id?(o.selColor||'#6a45ff'):it.col?(o.map?o.map(it.col):it.col):ink;ctx.fillStyle=col;ctx.strokeStyle=col;
  if(it.t==='b'){const a=S[s.i-s.k],e=S[s.i-s.k+ns-1],y0=a.top,y1=e.top+(e.lines-1)*sp,x=it.x;
   if(it.k==='||'){ln(x-sp*.55,y0,x-sp*.55,y1,sp*.14);ln(x,y0,x,y1,sp*.14)}
   else if(it.k==='|]'||it.k===':|'){ln(x-sp*.8,y0,x-sp*.8,y1,sp*.14);ln(x,y0,x,y1,sp*.5)}
   else if(it.k==='|:'){ln(x,y0,x,y1,sp*.5);ln(x+sp*.8,y0,x+sp*.8,y1,sp*.14)}
   else ln(x,y0,x,y1,sp*.14);
   if(it.k===':|'||it.k==='|:'){const dx=it.k===':|'?-1.5:1.5;for(let j=0;j<ns;j++){const q=S[s.i-s.k+j];for(const l of[1.5,2.5]){ctx.beginPath();ctx.arc(x+dx*sp,q.top+l*sp,sp*.2,0,7);ctx.fill()}}}}
  else if(it.t==='r'){const c={1:'\uE4E3',2:'\uE4E4',4:'\uE4E5',8:'\uE4E6',16:'\uE4E7'}[it.d];gl(c,it.x,s.top+(it.d===1?1:2)*sp);if(it.dot){ctx.beginPath();ctx.arc(it.x+sp*1.7,s.top+1.5*sp,sp*.2,0,7);ctx.fill()}}
  else if(it.t==='n'){const c=it.xh?'\uE0A9':it.d===1?'\uE0A2':it.d===2?'\uE0A3':'\uE0A4',w=it.d===1?1.69:1.18;
   const ps=[...it.ps].sort((a,b)=>b.pos-a.pos);let prev=null,shift=0,ax=0;
   for(const q of ps){const y=s.top+q.pos*sp/2;if(sSl(it)){const a=it.x,t=sp*(it.d<4?.5:.42);ctx.beginPath();ctx.moveTo(a,y+.95*sp);ctx.lineTo(a+t,y+.95*sp);ctx.lineTo(a+1.26*sp,y-.95*sp);ctx.lineTo(a+1.26*sp-t,y-.95*sp);ctx.closePath();if(it.d<4){ctx.lineWidth=sp*.16;ctx.stroke()}else ctx.fill();if(it.dot){ctx.beginPath();ctx.arc(it.x+sp*1.75,y-sp/2,sp*.2,0,7);ctx.fill()}continue}shift=(prev!==null&&prev-q.pos===1&&!shift)?1:0;prev=q.pos;const x=it.x+shift*w*sp*.95;gl(c,x,y);
    for(let l=-2;l>=q.pos;l-=2)ln(it.x-sp*.35,s.top+l*sp/2,it.x+(w+.35)*sp,s.top+l*sp/2,sp*.15);
    for(let l=10;l<=q.pos;l+=2)ln(it.x-sp*.35,s.top+l*sp/2,it.x+(w+.35)*sp,s.top+l*sp/2,sp*.15);
    if(q.a){const cc={s:'\uE262',f:'\uE260',n:'\uE261',ss:'\uE263',ff:'\uE264'}[q.a];gl(cc,it.x-sp*(1.25+ax*1.05),y);ax=(ax+1)%2}
    if(it.dot){ctx.beginPath();ctx.arc(it.x+sp*(w+.55+(shift?w:0)),y-(q.pos%2===0?sp/2:0),sp*.2,0,7);ctx.fill()}}
   const G=g[it.id];if(G){ln(G.x,G.y0,G.x,G.y1,sp*.12);if(it.d>=8&&!G.beamed)gl({8:['\uE240','\uE241'],16:['\uE242','\uE243']}[it.d][G.dir>0?0:1],G.x-sp*.06,G.y1)}
   if(it.tie){const nx=doc.items.filter(z=>z.p===p&&z.s===it.s&&z.t==='n'&&z.x>it.x).sort((a,b)=>a.x-b.x)[0];const x1=nx?nx.x:it.x+5*sp;const dn=G?G.dir>0:true;
    for(const q of(dn?[ps[0]]:[ps[ps.length-1]])){const y=s.top+q.pos*sp/2+(dn?.75:-.75)*sp,h=(dn?1:-1)*sp*.9,xa=it.x+w*sp*.7,xb=x1+w*sp*.3;ctx.beginPath();ctx.moveTo(xa,y);ctx.quadraticCurveTo((xa+xb)/2,y+h*1.25,xb,y);ctx.quadraticCurveTo((xa+xb)/2,y+h*.95,xa,y);ctx.fill()}}}
  else if(it.t==='c'){ctx.font=`700 ${sp*1.65}px ${F}`;ctx.fillText(it.v,it.x,s.top-sp*2.5)}
  else if(it.t==='l'){ctx.font=`500 ${sp*1.45}px ${F}`;ctx.textAlign='center';ctx.fillText(it.v,it.x+sp*.6,s.top+sp*((s.lines-1)+3.2+(it.ln||0)*1.7));ctx.textAlign='left'}
  else if(it.t==='ink'){ctx.lineWidth=sp*.17;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();it.pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));if(it.pts.length===1)ctx.lineTo(it.pts[0][0]+.1,it.pts[0][1]);ctx.stroke()}
 }
 ctx.fillStyle=ink;
 for(const b of beams){ctx.fillStyle=b.a[0].col?(o.map?o.map(b.a[0].col):b.a[0].col):ink;const th=sp*.5,lv=(i0,i1,off)=>{const x0=g[b.a[i0].id].x-sp*.06,x1=(typeof i1==='number'&&i1<0?g[b.a[i0].id].x+(-i1)*0:g[b.a[i1].id].x)+sp*.06,y=x=>b.b+b.sl*(x-b.x0)+off*b.dir;ctx.beginPath();ctx.moveTo(x0,y(x0));ctx.lineTo(x1,y(x1));ctx.lineTo(x1,y(x1)+th*b.dir);ctx.lineTo(x0,y(x0)+th*b.dir);ctx.fill()};
  lv(0,b.a.length-1,0);
  for(let i=0;i<b.a.length;i++)if(b.a[i].d>=16){if(b.a[i+1]&&b.a[i+1].d>=16)lv(i,i+1,sp*.75);
   else if(!(b.a[i-1]&&b.a[i-1].d>=16)){const x=g[b.a[i].id].x,d=i?-1:1,x0=Math.min(x,x+d*sp),x1=Math.max(x,x+d*sp),y=z=>b.b+b.sl*(z-b.x0)+sp*.75*b.dir;ctx.beginPath();ctx.moveTo(x0,y(x0));ctx.lineTo(x1,y(x1));ctx.lineTo(x1,y(x1)+th*b.dir);ctx.lineTo(x0,y(x0)+th*b.dir);ctx.fill()}}}
 ctx.restore()}

/* ---------- 정리(간격 맞춤 · 꼬리 묶기) ---------- */
const seqOf=(doc,p,s)=>doc.items.filter(i=>i.p===p&&i.s===s&&(i.t==='n'||i.t==='r')).sort((a,b)=>a.x-b.x);
function sysBars(doc,p,S,sys){return doc.items.filter(i=>i.p===p&&i.t==='b'&&S[i.s]&&S[i.s].sys===sys).sort((a,b)=>a.x-b.x)}
function autoBeam(doc){const S=staves(doc);const comp=doc.time&&doc.time[1]===8&&doc.time[0]%3===0,beat=comp?1.5:1;
 for(let p=0;p<doc.pages;p++)for(const s of S){const bars=sysBars(doc,p,S,s.sys),seq=seqOf(doc,p,s.i);let t=0,bi=0,grp=[],gb=null;
  if(p===0&&s.sys===0&&bars.length&&doc.time){const tot=seq.filter(i=>i.x<bars[0].x).reduce((a,i)=>a+dur(i),0),full=doc.time[0]*4/doc.time[1];if(tot<full)t=full-tot}
  const flush=()=>{if(grp.length>1){const id=nid();grp.forEach(i=>i.bm=id)}else grp.forEach(i=>delete i.bm);grp=[]};
  for(const it of seq){while(bars[bi]&&bars[bi].x<it.x){flush();t=0;bi++}
   const b=Math.floor(t/beat+1e-6);if(it.t==='n'&&it.d>=8){if(gb!==b)flush();gb=b;grp.push(it)}else flush();t+=dur(it)}
  flush()}}
/* 출판 악보처럼: 마디 폭을 고르게(내용이 많은 마디는 넓게), 음 길이에 비례한 간격, 임시표·가사 자리 확보,
   마디를 혼자 채우는 쉼표는 가운데, 기둥 길이·방향과 꼬리 묶음은 표준으로 */
function tidy(doc){for(const i of doc.items)if(i.t==='n'&&!sSl(i))delete i.tip;autoBeam(doc);RAW=[];const sp=spOf(doc),S=staves(doc),nsys=TPL[doc.tpl].n;
 const solve=(W,M,room)=>{ // Σ max(M, k·W) = room 이 되는 폭
  const sum=k=>W.reduce((a,w,i)=>a+Math.max(M[i],k*w),0);if(sum(0)>=room){const s=sum(0);return M.map(m=>m*room/s)}let lo=0,hi=1;while(sum(hi)<room&&hi<1e4)hi*=2;for(let i=0;i<40;i++){const k=(lo+hi)/2;sum(k)<room?lo=k:hi=k}return W.map((w,i)=>Math.max(M[i],hi*w))};
 for(let p=0;p<doc.pages;p++)for(let y=0;y<nsys;y++){
  const ss=S.filter(s=>s.sys===y),bars=sysBars(doc,p,S,y).filter((b,i,a)=>!i||b.x-a[i-1].x>.1),nb=bars.length,ms=Array.from({length:nb+1},()=>new Map());
  for(const s of ss){let t=0,bi=0;for(const it of seqOf(doc,p,s.i)){while(bars[bi]&&bars[bi].x<it.x+.3*sp){bi++;t=0}const M=ms[bi],k=Math.round(t*96);if(!M.has(k))M.set(k,{t,its:[]});M.get(k).its.push(it);t+=dur(it)}}
  if(!ms.some(m=>m.size))continue;
  const words=doc.items.filter(z=>z.p===p&&z.t==='l'&&S[z.s]&&S[z.s].sys===y),chs=doc.items.filter(z=>z.p===p&&z.t==='c'&&S[z.s]&&S[z.s].sys===y);
  const wide=(v,a,b)=>[...v].reduce((n,c)=>n+(c>'\u2e80'?a:b),0)*sp;
  const A0=bare(doc)&&!doc.key&&!(p===0&&y===0&&doc.time)?X0:startX(doc,p,y)-.9*sp;
  const open=ms[nb].size>0,N=nb+(open?1:0),lastEnd=nb?bars[nb-1].x:0,close=!open&&nb&&lastEnd>X1-3*sp;
  const Q=[];for(let i=0;i<N;i++){const cols=[...ms[i].values()].sort((a,b)=>a.t-b.t),W=[],M=[],acc=[];
   cols.forEach((c,j)=>{const n=cols[j+1],d=n?n.t-c.t:Math.min(...c.its.map(dur)),ac=c.its.some(i=>i.t==='n'&&i.ps.some(q=>q.a))?1:0;acc.push(ac*sp*1.15);W.push(sp*(1.1+2.4*Math.pow(Math.max(.2,d),.6)));
    const nac=n&&n.its.some(i=>i.t==='n'&&i.ps.some(q=>q.a))?1.15:0,dot=c.its.some(i=>i.dot)?.7:0,hd=c.its.some(i=>i.d===1)?1.7:1.2;let m=sp*(hd+.55+dot+nac);
    const near=(L,k)=>L.filter(z=>c.its.some(q=>Math.abs(q.x-z.x)<sp*1.6)).map(k);
    m=Math.max(m,...near(words,z=>wide(z.v,1.4,.78)+sp*.5),...near(chs,z=>wide(z.v,1.6,.98)+sp*.7));M.push(m)});
   const L=bars[i-1],R=bars[i],pl=sp*((L?1:.9)+(L&&L.k==='|:'?1.6:0))+(acc[0]||0),pr=sp*(!R?0:R.k===':|'?1.7:R.k==='|]'||R.k==='||'?.9:.35);
   Q.push({cols,W,M,pl,pr,nat:pl+pr+Math.max(3.2*sp,W.reduce((a,w,j)=>a+Math.max(w,M[j]),0)),min:pl+pr+Math.max(2*sp,M.reduce((a,b)=>a+b,0))})}
  const nat=Q.reduce((a,q)=>a+q.nat,0);let room=X1-A0;if(!close&&nat<room*.62)room=Math.max(nat*1.12,open?0:lastEnd-A0);
  // 마디 폭: 모두 들어가면 똑같이, 아니면 내용만큼
  const eq=room/N,ws=Q.every(q=>q.min<=eq)&&Q.every(q=>q.nat<=eq*1.25)?Q.map(()=>eq):solve(Q.map(q=>q.nat),Q.map(q=>q.min),room);
  const map=[[A0,A0]];let x=A0;
  Q.forEach((q,i)=>{const L=x,R=i===N-1&&close?X1:x+ws[i];x=R;const n=q.cols.length,one=n===1&&q.cols[0].its.every(k=>k.t==='r'&&(k.d===1||q.cols[0].its.length));
   if(one)q.cols[0].nx=(L+R)/2-.56*sp;
   else if(n){const w=solve(q.W,q.M,R-L-q.pl-q.pr);let z=L+q.pl;q.cols.forEach((c,j)=>{c.nx=z;z+=w[j]})}
   for(const c of q.cols)map.push([Math.min(...c.its.map(k=>k.x)),c.nx,1]);if(bars[i])map.push([bars[i].x,R])});
  map.push([X1,Math.max(X1,x)]);map.sort((u,v)=>u[0]-v[0]);
  const conv=(v,snap)=>{if(snap){const m=map.filter(q=>q[2]).reduce((a,q)=>!a||Math.abs(q[0]-v)<Math.abs(a[0]-v)?q:a,null);if(m&&Math.abs(m[0]-v)<1.6*sp)return m[1]}let i=map.findIndex(q=>q[0]>=v);if(i<0)return Math.min(X1,v);if(!i)return v;const a=map[i-1],b=map[i];return a[1]+(b[1]-a[1])*(v-a[0])/((b[0]-a[0])||1)};
  for(const it of doc.items){if(it.p!==p||!S[it.s]||S[it.s].sys!==y)continue;if(it.t==='c'||it.t==='l')it.x=conv(it.x,1);else if(it.t==='ink'){const b=box(it.pts),d=conv(b.cx)-b.cx;it.pts=it.pts.map(q=>[q[0]+d,q[1]]);it.x+=d}}
  Q.forEach((q,i)=>{for(const c of q.cols)c.its.forEach(k=>k.x=c.nx)});
  let z=A0;Q.forEach((q,i)=>{z=i===N-1&&close?X1:z+ws[i];if(bars[i])bars[i].x=Math.min(X1,z)})}
 return doc}

/* 지우개: 지나간 자리에 닿은 것. 머리·기둥·꼬리 어디를 문질러도 됨. 묶음 줄만 지우면 낱개 음표로 */
function sweep(doc,p,path,R,first){const sp=spOf(doc),{g,beams,S}=geom(doc,p),hit=[],cut=[],seg=(x,y,a,b,c,d)=>{const L=(c-a)**2+(d-b)**2,t=L?Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/L)):0;return hyp(x-a-(c-a)*t,y-b-(d-b)*t)},near=(f,m)=>path.some(q=>f(q[0],q[1])<R+m*sp),inb=(x0,y0,x1,y1)=>path.some(([x,y])=>x>x0-R&&x<x1+R&&y>y0-R&&y<y1+R);
 for(const it of doc.items){if(it.p!==p||!S[it.s])continue;const s=S[it.s];
  if(it.t==='n'){const G=g[it.id];if(it.ps.some(q=>near((x,y)=>Math.max(0,hyp((x-it.x-.6*sp)*.8,y-s.top-q.pos*sp/2)-.45*sp),.12)))hit.push(it);else if(G&&near((x,y)=>seg(x,y,G.x,G.y0,G.x,G.y1-(G.beamed?.9*sp*G.dir*-1:0)),.12))hit.push(it);else if(G&&!G.beamed&&it.d>=8&&inb(G.x,Math.min(G.y1,G.y1+2.4*sp*G.dir),G.x+1.1*sp,Math.max(G.y1,G.y1+2.4*sp*G.dir)))hit.push(it)}
  else if(it.t==='r'){if(inb(it.x,s.top+.8*sp,it.x+1.1*sp,s.top+3.2*sp))hit.push(it)}
  else if(it.t==='b'){if(first&&Math.abs(first[0]-it.x)<Math.max(.45*sp,R*.5)&&first[1]>s.top-.5*sp&&first[1]<s.top+4.5*sp)hit.push(it)}
  else if(it.t==='c'){if(inb(it.x,s.top-4*sp,it.x+[...it.v].length*sp*.95,s.top-2.4*sp))hit.push(it)}
  else if(it.t==='l'){const w=[...it.v].reduce((a,c)=>a+(c>'\u2e80'?1.4:.75),0)*sp,Y=s.top+sp*(7.2+(it.ln||0)*1.7);if(inb(it.x+.6*sp-w/2,Y-1.3*sp,it.x+.6*sp+w/2,Y))hit.push(it)}}
 if(hit.some(i=>i.t!=='b'))for(let i=hit.length;i--;)if(hit[i].t==='b')hit.splice(i,1);
 for(const b of beams)if(!b.a.some(i=>hit.includes(i))&&path.some(([x,y])=>{const x1=g[b.a[b.a.length-1].id].x;if(x<b.x0-R||x>x1+R)return false;const Y=b.b+b.sl*(x-b.x0)+.4*sp*b.dir;return Math.abs(y-Y)<R+.4*sp}))cut.push(...b.a);
 return{hit,cut}}

/* ---------- 조옮김 ---------- */
function transpose(doc,to){const from=doc.key;if(from===to)return doc;const L=k=>mod(k*4,7),M=k=>mod(k*7,12);
 let ds=L(to)-L(from),dm=M(to)-M(from);while(dm>6){dm-=12;ds-=7}while(dm<-5){dm+=12;ds+=7}
 if(Math.abs(dm-ds*12/7)>3)ds+=Math.round((dm-ds*12/7)*7/12/7)*7;
 const S=staves(doc),V={s:1,f:-1,n:0,ss:2,ff:-2},N={'1':'s','-1':'f','0':'n','2':'ss','-2':'ff'};
 for(const it of doc.items)if(it.t==='n'&&!sSl(it)){const c=S[it.s].clef;if(c==='tab')continue;for(const q of it.ps){const l0=mod(diaOf(c,q.pos),7);let rel=null;if(q.a)rel=V[q.a]-keyAlt(from,l0);q.pos-=ds;if(rel!==null){const a=keyAlt(to,mod(diaOf(c,q.pos),7))+rel;q.a=N[Math.max(-2,Math.min(2,a))]}}}
 doc.key=to;return {ds,dm}}

/* ---------- 재생용 음 목록 ---------- */
function events(doc){const S=staves(doc),nsys=TPL[doc.tpl].n,ms=[];
 for(let p=0;p<doc.pages;p++)for(let y=0;y<nsys;y++){const bars=sysBars(doc,p,S,y),ss=S.filter(s=>s.sys===y&&s.clef!=='tab');
  const n=bars.length+1,M=Array.from({length:n},()=>({ev:[],len:0,rs:0,re:0}));
  for(const s of ss){let bi=0,t=0,acc={};for(const it of seqOf(doc,p,s.i)){while(bars[bi]&&bars[bi].x<it.x){bi++;t=0;acc={}}
   if(it.t==='n'&&!sSl(it)&&!it.xh){const mid=it.ps.map(q=>{const d=diaOf(s.clef,q.pos),l=mod(d,7);if(q.a)acc[d]={s:1,f:-1,n:0,ss:2,ff:-2}[q.a];const a=d in acc?acc[d]:keyAlt(doc.key,l);return 12*(Math.floor(d/7)+1)+SEMI[l]+a});M[bi].ev.push({t,d:dur(it),m:mid,id:it.id,p,tie:it.tie})}
   t+=dur(it);M[bi].len=Math.max(M[bi].len,t)}}
  bars.forEach((b,i)=>{if(b.k==='|:')M[i+1].rs=1;if(b.k===':|')M[i].re=1});
  ms.push(...M.filter(m=>m.len||m.rs||m.re))}
 const ord=[];let rs=0;for(let i=0;i<ms.length;i++){if(ms[i].rs)rs=i;ord.push(ms[i]);if(ms[i].re){for(let j=rs;j<=i;j++)ord.push(ms[j]);rs=i+1}}
 const out=[];let T=0;for(const m of ord){for(const e of m.ev)out.push({...e,t:T+e.t});T+=m.len}
 out.sort((a,b)=>a.t-b.t);
 for(let i=0;i<out.length;i++)if(out[i].tie&&!out[i].dead){let e=out[i],end=e.t+e.d;for(let j=i+1;j<out.length;j++)if(!out[j].dead&&Math.abs(out[j].t-end)<.01&&out[j].m.join()===e.m.join()){e.d+=out[j].d;end+=out[j].d;out[j].dead=1;if(!out[j].tie)break}}
 return {ev:out.filter(e=>!e.dead),len:T}}

/* ================= 손그림 인식 ================= */
/* 입력: 획 배열 [[x,y],...] — 이미 sp 단위로 바꾼 좌표(y=0이 맨 윗줄) */
const hyp=Math.hypot;
function resample(pts,step=.1){const o=[pts[0].slice()];let acc=0;for(let i=1;i<pts.length;i++){let [x0,y0]=pts[i-1],[x1,y1]=pts[i],d=hyp(x1-x0,y1-y0);while(acc+d>=step){const r=(step-acc)/d;x0+=(x1-x0)*r;y0+=(y1-y0)*r;o.push([x0,y0]);d=hyp(x1-x0,y1-y0);acc=0}acc+=d}
 const e=pts[pts.length-1],l=o[o.length-1];if(hyp(e[0]-l[0],e[1]-l[1])>.03)o.push(e.slice());return o}
function smooth(p){if(p.length<5)return p;return p.map((q,i)=>{if(!i||i===p.length-1)return q;return[(p[i-1][0]+q[0]*2+p[i+1][0])/4,(p[i-1][1]+q[1]*2+p[i+1][1])/4]})}
function box(P){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of P){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}return{x0:a,y0:b,x1:c,y1:d,w:c-a,h:d-b,cx:(a+c)/2,cy:(b+d)/2}}
const plen=P=>{let l=0;for(let i=1;i<P.length;i++)l+=hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l};
function stems(P){ // 거의 세로인 긴 구간들
 const out=[],n=P.length,k=3;let i=0;
 while(i<n-1){const sg=Math.sign(P[Math.min(n-1,i+k)][1]-P[i][1]);let j=i;if(!sg){i++;continue}
  while(j<n-1){const e=Math.min(n-1,j+k),dx=P[e][0]-P[j][0],dy=P[e][1]-P[j][1];if(Math.sign(dy)!==sg||Math.abs(dx)>.5*Math.abs(dy)+.02)break;j++}
  const b=box(P.slice(i,j+1));if(b.h>=1.7&&b.w<=.32*b.h+.15)out.push({i,j,x:b.cx,y0:b.y0,y1:b.y1,h:b.h,xt:sg>0?P[i][0]:P[j][0],xb:sg>0?P[j][0]:P[i][0]});i=Math.max(j,i+1)}
 return out}
function turns(P,ax,amp){let c=0,ext=P[0][ax],dir=0;for(const q of P){const v=q[ax];if(dir>=0&&v>ext)ext=v,dir=dir||(0);if(dir===0){if(Math.abs(v-P[0][ax])>amp){dir=Math.sign(v-P[0][ax]);ext=v}continue}
  if(dir>0){if(v>ext)ext=v;else if(ext-v>amp){dir=-1;ext=v;c++}}else{if(v<ext)ext=v;else if(v-ext>amp){dir=1;ext=v;c++}}}return c}
function hole(segs){ // 안쪽 빈 공간 비율 (폴리라인 배열)
 const all=segs.flat(),b=box(all),R=8,W=Math.ceil((b.w+.8)*R),H=Math.ceil((b.h+.8)*R);if(W>90||H>90||W<3||H<3)return 0;const g=new Uint8Array(W*H);
 const dot=(x,y)=>{const cx=(x-b.x0+.4)*R,cy=(y-b.y0+.4)*R;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(i&&j)continue;const X=Math.round(cx+i),Y=Math.round(cy+j);if(X>=0&&Y>=0&&X<W&&Y<H)g[Y*W+X]=1}};
 const line=(p,q)=>{const d=Math.ceil(hyp(q[0]-p[0],q[1]-p[1])*R)+1;for(let i=0;i<=d;i++)dot(p[0]+(q[0]-p[0])*i/d,p[1]+(q[1]-p[1])*i/d)};
 for(const s of segs){for(let i=1;i<s.length;i++)line(s[i-1],s[i]);const a=s[0],e=s[s.length-1];if(plen(s)>1.2&&hyp(a[0]-e[0],a[1]-e[1])<.95)line(a,e)}
 const q=[0];g[0]=2;while(q.length){const c=q.pop(),x=c%W,y=(c/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const k=Y*W+X;if(!g[k]){g[k]=2;q.push(k)}}}
 let h=0,k=0;for(const v of g){if(v===0)h++;else if(v===1)k++}return h/(h+k||1)}
function headInfo(segs){const all=segs.flat();if(all.length<2)return null;const b=box(all),L=segs.reduce((a,s)=>a+plen(s),0),per=Math.PI*(b.w+b.h)/2||.1,hr=hole(segs);
 const open=(hr>.2&&L/per<1.75||hr>.12&&L/per<1.35)&&Math.max(b.w,b.h)>.55;return{b,L,dens:L/per,hr,open}}
const minDist=(A,B)=>{let m=1e9;for(let i=0;i<A.length;i+=2)for(let j=0;j<B.length;j+=2){const d=hyp(A[i][0]-B[j][0],A[i][1]-B[j][1]);if(d<m)m=d}return m};
const toPos=y=>Math.round(y*2);

function feats(raw){const P=smooth(resample(raw)),b=box(P),L=plen(P);const f={P,b,L,st:stems(P),raw};
 const ch=hyp(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1]);f.V=b.h>=.9&&b.w<=.38*b.h+.12&&L<=1.35*b.h+.1&&L<=1.2*ch+.05;f.H=b.w>=.55&&b.h<=.55*b.w+.08&&L<=1.35*b.w+.1;f.tap=Math.max(b.w,b.h)<.42;return f}

function rules(G){ // G: feats 배열 → 후보 목록(점수순)
 const C=[],n=G.length,B=box(G.flatMap(f=>f.P));const add=(sc,o)=>C.push({sc,...o});
 const f=G[0];
 if(n===1){
  const b=f.b,noStem=!f.st.length,gap=hyp(f.P[0][0]-f.P[f.P.length-1][0],f.P[0][1]-f.P[f.P.length-1][1]);
  const tx=turns(f.P,0,.22),ty=turns(f.P,1,.25);
  if(f.tap){add(.88,{t:'n',d:4,pos:toPos(b.cy),x:b.cx,tap:1})}
  else if(tx>=5&&b.w>2.3)add(.95,{t:'erase',b});
  else{
   const hi=headInfo([f.P]);
   if(noStem&&b.w>=.35&&b.w<=2.7&&b.h>=.3&&b.h<=2&&b.h<b.w*1.7+.2){
    const closed=gap<.55*Math.max(b.w,b.h)+.15||hi.dens>1.5;
    if(closed){if(hi.open)add(.9,{t:'n',d:1,pos:toPos(b.cy),x:b.cx});
     else if(hi.dens>1.05){const flat=b.w/b.h>2.05&&b.w>1.25&&b.cy>.95&&b.cy<2.1&&hi.dens>1.7;add(flat?.6:.88,{t:'n',d:4,pos:toPos(b.cy),x:b.cx});if(flat)add(.86,{t:'r',d:b.cy<1.5?1:2,x:b.cx})}}}
   if(b.h>=1.5&&b.h<=4.4&&b.w>=.35&&b.w<=2.3&&tx>=2&&tx<=4&&ty<=1&&f.L<b.h*2.4)add(.88,{t:'r',d:4,x:b.cx});
   if(b.h>=1&&b.h<=3.2&&b.w>=.4&&b.w<=2.2&&tx>=1&&tx<=2&&ty<=1){ // 7 모양
    const P=f.P;let k=0;P.forEach((q,i)=>{if(q[0]>P[k][0])k=i});const top=(P[k][1]-b.y0)/b.h,e=P[P.length-1];
    if(k>2&&top<.45&&e[1]>b.y0+b.h*.85&&P[k][0]-e[0]>.2&&P[k][0]-P[0][0]>.25&&(P[0][1]-b.y0)/b.h<.4)add(tx===1?.9:.8,{t:'r',d:8,x:b.cx})}
   if(f.V&&b.h>=2.7&&b.y0<1.1&&b.y1>2.9)add(.93,{t:'b',k:'|',x:b.cx});
   if(f.V&&b.h>=1.6)add(.45,{t:'b',k:'|',x:b.cx});
   if(f.H||(b.w>1.3&&b.h<.6*b.w&&f.L<1.6*b.w))add(.5,{t:'arc',b,P:f.P});
  }}
 const Vs=G.filter(g=>g.V),Hs=G.filter(g=>g.H&&!g.V),taps=G.filter(g=>g.tap);
 // 샤프 · 내추럴
 if((n===4||n===3)&&Vs.length===2&&Hs.length===n-2&&B.w<=2.6&&B.h<=4.6){const dx=Math.abs(Vs[0].b.cx-Vs[1].b.cx),vy0=Math.max(Vs[0].b.y0,Vs[1].b.y0),vy1=Math.min(Vs[0].b.y1,Vs[1].b.y1);
  if(dx>.15&&dx<1.6&&Hs.every(h=>h.b.cy>vy0-.35&&h.b.cy<vy1+.35&&h.b.x0<Math.min(Vs[0].b.cx,Vs[1].b.cx)+.35&&h.b.x1>Math.max(Vs[0].b.cx,Vs[1].b.cx)-.35)){const cr=Hs.every(h=>Vs.every(v=>h.b.cy>v.b.y0+.12&&h.b.cy<v.b.y1-.12));add(n===4?(cr?.97:.7):.6,{t:'a',a:'s',pos:toPos(B.cy),x:B.cx})}}
 if(n===2&&B.w<=2.3&&B.h>=1.3&&B.h<=4.6&&!f.V&&!G[1].V&&!f.H&&!G[1].H){const L1=f,L2=G[1],bend=s=>{const P=s.P,m=P[P.length>>1];return s.b.w>.35&&s.b.h>.7&&s.L>.8*(s.b.w+s.b.h)};
  const a=L1.b.cx<L2.b.cx?L1:L2,z=a===L1?L2:L1;if(bend(L1)&&bend(L2)&&a.b.y0<z.b.y0+.25&&z.b.y1>a.b.y1-.25&&hole([L1.P,L2.P])>.02)add(.86,{t:'a',a:'n',pos:toPos((a.b.y1+z.b.y0)/2),x:B.cx})}
 // 겹세로줄 · 도돌이표
 if(n>=2&&n<=4&&Vs.length===2&&Vs.length+taps.length===n&&Vs.every(v=>v.b.h>=2.6&&v.b.y0<1.2&&v.b.y1>2.8)&&Math.abs(Vs[0].b.cx-Vs[1].b.cx)<1.5){
  if(n===2)add(.96,{t:'b',k:'||',x:Math.max(Vs[0].b.cx,Vs[1].b.cx)});else{const l=taps[0].b.cx<Math.min(Vs[0].b.cx,Vs[1].b.cx);add(.97,{t:'b',k:l?':|':'|:',x:l?Math.max(Vs[0].b.cx,Vs[1].b.cx):Math.min(Vs[0].b.cx,Vs[1].b.cx)})}}
 // 기둥 있는 음표
 const ST=[];G.forEach((g,gi)=>g.st.forEach(s=>ST.push({...s,g,gi})));
 const segsNot=(pred)=>{const o=[];G.forEach((g,gi)=>{let cur=[];g.P.forEach((q,i)=>{if(pred(q,i,gi))cur.push(q);else{if(cur.length>1)o.push(cur);cur=[]}});if(cur.length>1||(cur.length===1&&g.P.length<=2))o.push(cur)});return o};
 const offStem=(i,gi)=>!ST.some(s=>s.gi===gi&&i>s.i+1&&i<s.j-1);
 const headAt=(s,end,skip,lim)=>{const ye=end==='b'?s.y1:s.y0,xe=end==='b'?s.xb:s.xt,yo=end==='b'?s.y0:s.y1;skip=new Set(skip||[]);G.forEach((g,gi)=>{if(!g.st.length&&Math.min(Math.abs(g.b.y0-yo),Math.abs(g.b.y1-yo),Math.abs(g.b.cy-yo))<Math.min(1.5,s.h*.45)&&Math.abs(g.b.cy-yo)<Math.abs(g.b.cy-ye)+.6&&g.b.x1>s.x+.35)skip.add(gi)});
  const segs=segsNot((q,i,gi)=>!(skip&&skip.has(gi))&&offStem(i,gi)&&Math.abs(q[1]-ye)<1.25&&(lim?q[0]-xe>lim[0]&&q[0]-xe<lim[1]:Math.abs(q[0]-xe)<2.3));if(!segs.length)return null;const h=headInfo(segs);if(!h)return null;const b=h.b;
  const ok=b.w>=.35&&b.w<=2.7&&b.h>=.28&&b.h<=2&&h.L>=.9&&(h.open||h.dens>.95);return{...h,ok,side:b.cx-xe}};
 if(ST.length===1&&n<=5){const s=ST[0];
  const hb=headAt(s,'b'),ht=headAt(s,'t');
  const val=(h,end)=>!h||!h.ok?0:(.5+Math.min(.25,(h.dens-.9)*.3)+(h.open?.2:.1)+((end==='b'?h.side<.15:h.side>-.15)?.2:0));
  const vb=val(hb,'b'),vt=val(ht,'t');
  if(Math.max(vb,vt)>0){const end=vb>=vt?'b':'t',h=end==='b'?hb:ht,oy=end==='b'?s.y0:s.y1;
   let fl=0;const segs=segsNot((q,i,gi)=>offStem(i,gi)&&!(q[0]>=h.b.x0-.12&&q[0]<=h.b.x1+.12&&q[1]>=h.b.y0-.12&&q[1]<=h.b.y1+.12)&&Math.abs(q[1]-oy)<Math.max(1.4,s.h*.72));
   for(const g of segs)if(plen(g)>.45&&box(g).x1-s.x>.3)fl++;
   const len=s.h;let sc=.9;
   let stray=0;for(const g of segsNot((q,i,gi)=>offStem(i,gi)&&!(q[0]>=h.b.x0-.25&&q[0]<=h.b.x1+.25&&q[1]>=h.b.y0-.25&&q[1]<=h.b.y1+.25)))if(!(box(g).x1-s.x>.3&&box(g).x0>s.x-.45&&box(g).w<2.4))stray+=plen(g);if(stray>.6)sc-=.6;if(len<2.1)sc-=.1;if(h.b.h>1.7)sc-=.1;
   
   const d=fl?(fl>=2?16:8):h.open?2:4;add(sc,{t:'n',d,pos:toPos(h.b.cy),x:h.b.cx,stem:end==='b'?1:-1,tip:[s.x,oy]})}}
 // 플랫: 기둥 오른쪽 아래에 배
 if(n<=2&&ST.length===1&&B.h>=1.3&&B.h<=4.4&&B.w>=.4&&B.w<=2){const s=ST[0],rest=segsNot((q,i,gi)=>offStem(i,gi)).filter(g=>plen(g)>.4),b=rest.length&&box(rest.flat());
  if(b&&b.x0>s.x-.4&&b.x1-s.x>.3&&b.cy>s.y0+s.h*.5&&b.h<=s.h*.75&&b.h>.45){const L=rest.reduce((a,g)=>a+plen(g),0),hr=hole([...G.map(g=>g.P)]);if(L<2.1*(b.w+b.h)&&hr>.06)add(.97,{t:'a',a:'f',pos:toPos(b.cy),x:B.cx})}}
 // 보로 묶인 음표들
 if(ST.length>=2&&n<=14){const xs=ST.slice().sort((a,b)=>a.x-b.x);let sep=true;for(let i=1;i<xs.length;i++)if(xs[i].x-xs[i-1].x<.85)sep=false;
  if(sep){const span=xs[xs.length-1].x-xs[0].x,bs=new Set();let nb=0;const cand=[];
   G.forEach((g,gi)=>{if(!g.st.length&&g.b.w>=.45*(span/(xs.length-1))&&g.b.h<=.6*g.b.w+.15&&g.L<1.5*g.b.w&&g.b.w>.8){cand.push({g,gi})}});
   // 한 획으로 ㄷ자처럼 이은 경우
   let join=0;G.forEach(g=>{if(g.st.length>=2)join+=g.st.length-1});
   for(const end of['b','t']){const full=cand.filter(c=>{const near=xs.map(s=>Math.abs((end==='b'?s.y0:s.y1)-c.g.b.cy));return Math.min(...near)<1.7});
    const skip=new Set(full.map(c=>c.gi));const tryH=L=>xs.map(s=>headAt(s,end,skip,L));let hs=tryH(end==='b'?[-1.9,.4]:[-.4,1.9]);if(!hs.every(h=>h&&h.ok))hs=tryH(end==='b'?[-.4,1.9]:[-1.9,.4]);if(!hs.every(h=>h&&h.ok))continue;if(!full.length&&!join)continue;
    const cov=(a,b)=>full.filter(c=>c.g.b.x0<a+.6&&c.g.b.x1>b-.6).length+(join?1:0);
    const lv=xs.map((s,i)=>Math.max(i?cov(xs[i-1].x,s.x):0,i<xs.length-1?cov(s.x,xs[i+1].x):0));if(lv.some(v=>v<1))continue;
    add(.96,{t:'beam',x:hs[0].b.cx,notes:hs.map((h,i)=>({d:lv[i]>=2?16:8,pos:toPos(h.b.cy),x:h.b.cx}))});break}}}
 return C.sort((a,b)=>b.sc-a.sc)}

/* 규칙으로 본 후보 + 손글씨 신경망(hand.js)이 본 후보를 합쳐 점수를 매김 */
const keyOf=o=>o.t==='n'?(o.d===1?'n1':o.d===4&&!o.stem?'head':'n'+o.d):o.t==='r'?(o.d<=2?'r1':'r'+o.d):o.t==='a'?{s:'sharp',f:'flat',n:'nat'}[o.a]:o.t==='b'&&o.k==='|'?'bar':o.t==='arc'?'arc':null;
/* 쉼표는 폭이 좁음: 넓은 모양(꼬리 묶음 등)은 쉼표로 보지 않음 */
const thinR=(q,b)=>q.t!=='r'||q.d<4||(b.w<=2.3&&b.w<=1.25*b.h+.35);
function classify(G){const B=box(G.flatMap(f=>f.P));return classify0(G)}
function classify0(G){const C=rules(G),H=root.HN;if(!H||G.length>7)return C;const B=box(G.flatMap(f=>f.P)),mx=Math.max(B.w,B.h);if(mx<.45||mx>9||C.some(c=>c.t==='b'&&c.k!=='|'))return C;
 const r=H.run(G.map(f=>f.raw)),p=r.p,O=[],have={};if(C.some(c=>c.t==='erase')){if(H.CL.every(k=>k==='junk'||k==='arc'||k==='head'||k==='r1'||p[k]<.6))return C;C.splice(0,C.length,...C.filter(c=>c.t!=='erase'))}
 for(const c of C){const k=keyOf(c);if(!k||c.tap){O.push(c);continue}const q=k==='bar'||k==='arc'?Math.max(p[k],p.bar>.4&&k==='bar'?.8:0):p[k];if(have[k])continue;have[k]=1;O.push({...c,sc:q<.1?c.sc*.42:Math.min(.98,.42*c.sc+.56*q+.02)})}
 if(!have.bar&&p.bar>.55&&B.h>=2.6&&B.y0<1.3&&B.y1>2.7&&B.w<.45*B.h)O.push({sc:.4+.5*p.bar,t:'b',k:'|',x:B.cx});
 for(const k of H.CL){if(have[k]||p[k]<.25||/^(junk|dot|arc|bar)$/.test(k))continue;const sc=.28+.64*p[k];
  if(k==='head'){if(B.w<=2.8&&B.h<=2&&!(G.length===1&&(kindOf(G[0].raw)||{}).k==='back'))O.push({sc,t:'n',d:4,pos:toPos(B.cy),x:B.cx})}else if(k==='n1'){const P=G[0].P,z=P[P.length-1];if(B.w<=2.3&&B.h<=1.8&&(G.length>1||hyp(P[0][0]-z[0],P[0][1]-z[1])<.8*mx||p.n1>.55&&G[0].L>2.3*mx))O.push({sc,t:'n',d:1,pos:toPos(B.cy),x:B.cx})}
  else if(/^n\d/.test(k)){if(B.h<1.5||B.h>7.5)continue;const up=r.hy>B.cy;let e=null;for(const f of G)for(const q of f.P)if(!e||(up?q[1]<e[1]:q[1]>e[1]))e=q;O.push({sc,t:'n',d:+k.slice(1),pos:toPos(r.hy),x:r.hx,stem:up?1:-1,tip:[e[0],e[1]],nn:1})}
  else if(k==='r1'){const rs=B.cy>.3&&B.cy<2.7&&(B.w>=1.25&&B.w>=1.95*B.h||p.r1>=.6&&B.w>=1.15&&B.w>=1.8*B.h||p.r1>=.9&&B.w>=1.3&&B.w>=1.5*B.h);O.push(rs?{sc,t:'r',d:B.cy<1.5?1:2,x:B.cx}:{sc:sc-.05,t:'n',d:4,pos:toPos(B.cy),x:B.cx})}
  else if(k[0]==='r'){if(B.h>=1)O.push({sc,t:'r',d:+k.slice(1),x:B.cx})}
  else if(B.h>=1&&B.h<=5.5)O.push({sc,t:'a',a:{sharp:'s',flat:'f',nat:'n'}[k],pos:toPos(k==='flat'?B.y1-.28*B.h:B.cy),x:B.cx})}
 // 납작하게 칠한 덩어리(머리보다 훨씬 납작함)는 온쉼표·2분쉼표
 if(B.w>=1.25&&B.w<=3&&B.w>=2.4*B.h&&B.cy>.5&&B.cy<2.5&&p.arc<.4&&p.r1+p.head>.6&&(p.head<.6||B.w>=1.5&&B.w>=3*B.h)&&G.reduce((a,g)=>a+g.L,0)>=2.4*B.w)O.push({sc:.97,t:'r',d:B.cy<1.5?1:2,x:B.cx});
 return O.sort((a,b)=>b.sc-a.sc)}

/* 머리와 기둥은 조금 떨어져 있어도 한 덩어리로 */
const gapOf=(A,B)=>{const d=minDist(A,B);if(d<.7||d>1.4)return d;const a=box(A),b=box(B),v=q=>q.h>=1.6&&q.w<=.4*q.h+.1,h=q=>q.h<=1.6&&q.w<=2.2&&Math.max(q.w,q.h)>.4&&q.h<1.3*q.w+.2;return(v(a)&&h(b))||(v(b)&&h(a))?d*.68:d};
function recognize(raw){ // → {syms:[{...,idx:[획번호]}], left:[획번호]}
 const F=raw.map(feats),n=F.length;if(!n)return{syms:[],left:[]};
 const D=Array.from({length:n},()=>[]);for(let i=0;i<n;i++)for(let j=0;j<i;j++)D[i][j]=D[j][i]=gapOf(F[i].P,F[j].P);
 // 가까운 획끼리 묶기
 const par=F.map((_,i)=>i),find=i=>par[i]===i?i:(par[i]=find(par[i]));const lone=(a,b)=>a.tap&&!b.tap&&!(b.V&&b.b.h>=2.6&&b.b.y0<1.2&&b.b.y1>2.8); // 점은 음표 획과 따로 봄
 for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(D[i][j]<.9&&!lone(F[i],F[j])&&!lone(F[j],F[i]))par[find(i)]=find(j);
 // 도돌이표 점은 조금 더 멀어도 세로줄에 붙임
 const cl={};for(let i=0;i<n;i++)(cl[find(i)]=cl[find(i)]||[]).push(i);
 const syms=[],left=[];
 for(const k in cl){const ids=cl[k],m=ids.length,best=Array(m+1).fill(null);best[0]={c:0,s:[]};
  for(let e=1;e<=m;e++)for(let a=Math.max(0,e-14);a<e;a++){if(!best[a])continue;const g=ids.slice(a,e);
   if(g.length>1){const seen=new Set([g[0]]);let ch=true;while(ch){ch=false;for(const i of g)if(!seen.has(i)&&g.some(j=>seen.has(j)&&D[i][j]<1.02)){seen.add(i);ch=true}}if(seen.size<g.length)continue}
   const c=classify(g.map(i=>F[i])),top=c[0],cost=best[a].c+(top?(1-top.sc)*1.6+.34:.9*g.length+.5);
   if(!best[e]||cost<best[e].c)best[e]={c:cost,s:[...best[a].s,{top,alts:c.slice(1),idx:g}]}}
  for(const q of best[m].s)if(q.top)syms.push({...q.top,alts:q.alts,idx:q.idx});else left.push(...q.idx)}
 if(root.HN)knit(raw,F,D,syms,left);
 syms.sort((a,b)=>a.x-b.x||0);return{syms,left}}
/* 쉼표를 점·고리·줄기로 나눠 그리면 따로 알아본 조각을 다시 한 덩어리로 봄 */
function knit(raw,F,D,syms,left){const ok=q=>q.t==='r'||(q.t==='n'&&!q.stem&&q.d===4),H=root.HN;let L=[...syms.filter(ok).map(q=>({q,ids:q.idx})),...left.map(i=>({ids:[i]}))];let more=L.length>1;
 while(more){more=false;let best=null;for(let a=0;a<L.length;a++)for(let b=0;b<a;b++){const A=L[a],B=L[b];if(!A.ids.some(i=>B.ids.some(j=>D[i][j]<.95)))continue;const set=[A,B];for(const C of L)if(C!==A&&C!==B&&C.ids.some(i=>set.some(s=>s.ids.some(j=>D[i][j]<.8))))set.push(C);
   for(const S of set.length>2?[set,[A,B]]:[set]){const ids=S.flatMap(s=>s.ids);if(ids.length>6)continue;const bx=box(ids.flatMap(i=>raw[i]));if(bx.h<1.2&&bx.w>=1.05&&bx.w<=3.2&&bx.cy>.3&&bx.cy<2.7&&bx.w>=1.3*bx.h&&S.some(s=>s.q&&s.q.t==='r'&&s.q.d<=2)){const v=H.run(ids.map(i=>raw[i])).p,z=v.r1+v.head;if(z>.5&&(!best||z>best.sc))best={sc:z,S,ids,k:bx.cy<1.5?'r1':'r2',p:.8,x:bx.cx};continue}if(bx.h<1.2||bx.h>4.6||bx.w>3.4)continue;
    // 쉼표 오른쪽에 찍은 점은 점쉼표
    if(S.some(s=>s.q&&s.q.t==='r'&&S.some(o=>o!==s&&o.ids.every(i=>F[i].b.x0>=box(s.ids.flatMap(k=>raw[k])).x1-.12))))continue;
    const p=H.run(ids.map(i=>raw[i])).p,k=['r4','r8','r16'].reduce((x,y)=>p[y]>p[x]?y:x);if(p[k]<.7)continue;const sc=p[k]+.03*S.length;if(!best||sc>best.sc)best={sc,S,ids,k,p:p[k],x:bx.cx}}}
  if(best){for(const s of best.S){if(s.q)syms.splice(syms.indexOf(s.q),1);else left.splice(left.indexOf(s.ids[0]),1)}const q={sc:best.p,t:'r',d:+best.k.slice(1),x:best.x,alts:[],idx:best.ids.slice().sort((a,b)=>a-b)};syms.push(q);L=L.filter(s=>!best.S.includes(s));L.push({q,ids:q.idx});more=true}}}

/* 이미 바뀐 음표의 기둥 끝에 나중에 그린 꼬리 */
function late(doc,p,strokes,made){const sp=spOf(doc),{g}=geom(doc,p),rest=[];
 const tips=doc.items.filter(i=>i.p===p&&i.t==='n'&&(i.d===4||i.d===8)&&!i.bm&&g[i.id]).map(i=>({i,t:[[g[i.id].x,g[i.id].y1],...(i.tip?[i.tip]:[])]}));
 strokes.forEach((s,k)=>{const kd=kindOf(s.map(([x,y])=>[x/sp,y/sp]));if(kd&&(kd.k==='roof'||kd.k==='leg')){rest.push(s);return}const nt=tips.filter(q=>q.t.some(t=>[s[0],s[s.length-1]].some(e=>hyp(e[0]-t[0],e[1]-t[1])<.85*sp)));if(nt.length>1&&nt.some(q=>Math.abs(q.t[0][0]-nt[0].t[0][0])>.6*sp)){rest.push(s);return}const b=box(s),alone=strokes.every((o,j)=>j===k||minDist(s,o)>.6*sp);
  const ends=[s[0],s[s.length-1]],lim=.85*sp;let hit=null;if(alone&&b.w>.3*sp&&b.w<2.3*sp&&b.h>.25*sp&&b.h<2.8*sp&&hyp(ends[0][0]-ends[1][0],ends[0][1]-ends[1][1])>.45*sp)for(const q of tips)if(q.i.d<16&&q.t.some(t=>ends.some(e=>hyp(e[0]-t[0],e[1]-t[1])<lim)||(q.i.d===8&&ends.some(e=>Math.abs(e[0]-t[0])<.6*sp&&Math.abs(e[1]-t[1])<1.5*sp)))&&b.x1>q.t[0][0]-1.5*sp){hit=q.i;break}
  if(hit){hit.d*=2;made.push({it:hit})}else rest.push(s)});return rest}
/* 얼마나 기다렸다 바꿀지(ms): 다 그린 모양이면 바로 */
function waitFor(doc,strokes){if(!strokes.length)return 0;const sp=spOf(doc),S=staves(doc),b=box(strokes.flat()),st=S.reduce((a,s)=>Math.abs(b.cy-s.top-2*sp)<Math.abs(b.cy-a.top-2*sp)?s:a);const N=strokes.map(s=>s.map(([x,y])=>[x/sp,(y-st.top)/sp]));if(N.every(kindOf))return N.length>1&&N.every(s=>kindOf(s).k==='leg')?220:90;const r=recognize(N);
 // 이미 있는 음표에 기둥이나 꼬리를 이어 그린 획이면 바로
 if(strokes.length===1){const q=strokes[0],E=[q[0],q[q.length-1]],p=arguments[2]||0,g=geom(doc,p).g;if(b.h>.5*sp&&hyp(E[0][0]-E[1][0],E[0][1]-E[1][1])>.6*sp)for(const it of doc.items){if(it.p!==p||it.t!=='n'||it.s!==st.i)continue;const G=g[it.id],T=[...(G?[[G.x,G.y1]]:[]),...(it.tip?[it.tip]:[]),...(b.w<.8*sp&&b.h>1.6*sp?it.ps.map(z=>[it.x+.6*sp,st.top+z.pos*sp/2]):[])];if(T.some(t=>E.some(e=>hyp(e[0]-t[0],e[1]-t[1])<.95*sp)))return 90}}
 if(r.left.length)return 240;let w=90;for(const q of r.syms){let t=q.sc<.8?280:q.t==='n'?150:q.t==='b'?160:q.t==='arc'?160:110;w=Math.max(w,t)}return w}

/* ================= 빗금 리듬: / 머리, 떨어진 기둥, ㄷ자 꼬리 ================= */
function legsOf(P,mh){const out=[],n=P.length,k=3;let i=0;while(i<n-1){const sg=Math.sign(P[Math.min(n-1,i+k)][1]-P[i][1]);let j=i;if(!sg){i++;continue}
  while(j<n-1){const e=Math.min(n-1,j+k),dx=P[e][0]-P[j][0],dy=P[e][1]-P[j][1];if(Math.sign(dy)!==sg||Math.abs(dx)>.75*Math.abs(dy)+.02)break;j++}
  const b=box(P.slice(i,j+1));if(b.h>=mh&&b.w<=.55*b.h+.12){const lo=sg>0?P[j]:P[i],hi=sg>0?P[i]:P[j];out.push({x:b.cx,foot:lo,top:hi,h:b.h})}i=Math.max(j,i+1)}return out}
/* 획 하나의 역할: slash / leg / beam / roof(ㄷ자) / hook(기둥+꼬리) */
function kindOf(raw){const P=smooth(resample(raw)),b=box(P),L=plen(P),a=P[0],z=P[P.length-1],ch=hyp(a[0]-z[0],a[1]-z[1]);if(Math.max(b.w,b.h)<.42)return null;const o={b,P,L};
 const up=a[1]<z[1]?a:z,dn=up===a?z:a,lean=up[0]-dn[0];
 if(ch>.86*L&&ch>.45){
  if(b.h<=.42*b.w&&b.w>=.7)return{...o,k:'beam'};
  if(b.h>=.5&&b.h<=2.2&&b.w<=1.8&&b.h>=.5*b.w&&lean>=.12*b.h&&(lean>=.3*b.h||b.h<=1.4))return{...o,k:'slash',strong:lean>=.22*b.h};
  if(b.h>=.5&&b.h<=1.25&&Math.abs(lean)<=.4*b.h)return{...o,k:'slash'};
  if(b.h>=.5&&b.h<=1.6&&b.w<=1.5&&lean<-.4*b.h)return{...o,k:'back'};
  if(b.h>1.1&&b.w<=.38*b.h+.12)return{...o,k:'leg',legs:[{x:b.cx,foot:dn,top:up,h:b.h}]};
  return null}
 if(b.h>1.1&&b.w<=.34*b.h+.1&&L<=1.25*b.h&&ch>.8*L)return{...o,k:'leg',legs:[{x:b.cx,foot:dn,top:up,h:b.h}]};
 if(b.h>=.5&&b.h<=1.25&&b.w<=.6*b.h&&L<=1.45*ch&&ch>.45)return{...o,k:'slash'};
 // ㄷ자(위가 막힌 모양)
 if(b.w>=.7&&b.h>=.55&&L<=1.35*(b.w+2*b.h)+.3){const lg=legsOf(P,Math.max(.5,b.h*.38)).filter(l=>Math.abs(l.x-b.x0)<.55||Math.abs(l.x-b.x1)<.55);
  const tp=P.filter(q=>q[1]<b.y0+.45*b.h),tw=tp.length?box(tp).w:0,hang=lg.length&&lg.every(l=>l.top[1]<b.y0+.62*b.h&&l.foot[1]>b.y0+.5);
  if(hang&&tw>=.55*b.w){const xs=[];lg.sort((u,v)=>u.x-v.x).forEach(l=>{if(!xs.length||l.x-xs[xs.length-1].x>.5)xs.push(l)});
   if(xs.length===2)return{...o,k:'roof',legs:xs};
   const l=xs[0],right=Math.abs(l.x-b.x1)<Math.abs(l.x-b.x0);if(right&&b.w<1.6)return null; // 7 모양 쉼표
   if(b.w>=1.9)return{...o,k:'roof',legs:xs};if(!right&&b.w<1.9)return{...o,k:'hook',legs:xs}}}
 return null}
/* 새 획 가까이에 그린 채 남아 있던 획을 함께 다시 봄 */
function pool(doc,p,strokes){if(!strokes.length)return strokes;const sp=spOf(doc),out=strokes.slice(),now=Date.now();
 // 방금 빗금으로 바뀐 획을 가로지르면(♯, ×) 되돌려 함께 봄
 for(const s of strokes)for(const it of doc.items.slice())if(it.sl&&it.p===p&&it.raw&&now-it.rt<5000&&minDist(resample(s,sp*.1),resample(it.raw,sp*.1))<.22*sp){doc.items.splice(doc.items.indexOf(it),1);out.unshift(it.raw)}
 let more=true;while(more){more=false;for(const it of doc.items.slice()){if(it.t!=='ink'||it.p!==p)continue;const b=box(it.pts);if(out.some(s=>{const c=box(s);return b.x0-1.4*sp<c.x1&&b.x1+1.4*sp>c.x0&&b.y0-2.2*sp<c.y1&&b.y1+2.2*sp>c.y0})){doc.items.splice(doc.items.indexOf(it),1);out.unshift(it.pts);more=true}}}
 return out}
function rhythm(doc,p,st,strokes,made){const sp=spOf(doc),done=new Set(),wait=new Set(),U=strokes.map(s=>s.map(([x,y])=>[x/sp,(y-st.top)/sp])),K=U.map(kindOf),n=U.length;
 const notes=()=>doc.items.filter(i=>i.t==='n'&&i.p===p&&i.s===st.i&&i.d>=2).sort((a,b)=>a.x-b.x),nx=i=>i.rx!==undefined&&i.rx0===i.x?i.rx:i.x/sp+.6;
 const par=U.map((_,i)=>i),find=i=>par[i]===i?i:(par[i]=find(par[i]));const RS=U.map(u=>resample(u));for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(gapOf(RS[i],RS[j])<.75)par[find(i)]=find(j);
 const cl={};U.forEach((_,i)=>(cl[find(i)]=cl[find(i)]||[]).push(i));const F=[],SL=[];
 for(const c in cl){const ids=cl[c];
  // × 머리
  if(ids.length===2){const dg=i=>{const u=RS[i],q=box(u),A=u[0],Z=u[u.length-1],c=hyp(A[0]-Z[0],A[1]-Z[1]);return c>.88*plen(u)&&q.h>=.5&&q.h<=2&&q.w>=.4*q.h&&q.h>=.4*q.w?{b:q,s:Math.sign((A[0]-Z[0])*(A[1]-Z[1]))}:null},[a,b]=ids.map(dg);if(a&&b&&a.s!==b.s&&hyp(a.b.cx-b.b.cx,a.b.cy-b.b.cy)<.45){const it={id:nid(),t:'n',p,s:st.i,x:((a.b.cx+b.b.cx)/2-.59)*sp,d:4,ps:[{pos:Math.max(-9,Math.min(17,Math.round(a.b.cy+b.b.cy)))}],xh:1,hw:1};doc.items.push(it);made.push({it});ids.forEach(i=>done.add(i));continue}}
  if(ids.some(i=>!K[i]))continue;
  // 제대로 된 음표·쉼표·임시표 모양이면 빗금 리듬으로 보지 않음(빈 머리를 ㄷ자 꼬리로 잘못 보던 것 방지)
  const bb=box(ids.flatMap(i=>U[i])),und=o=>o>bb.x0-1.1&&o<bb.x1+.6;if(root.HN&&!ids.some(i=>K[i].k==='slash')&&!notes().some(i=>i.sl&&und(nx(i)))&&!K.some((k,i)=>k&&k.k==='slash'&&!ids.includes(i)&&und(k.b.cx)&&k.b.cy>bb.y1-.6)&&!U.some((u,i)=>{if(ids.includes(i))return false;const q=box(u);return q.h<1.6&&q.w<1.3&&und(q.cx)&&q.cy>bb.y1-.6})){const r=recognize(ids.map(i=>U[i])),q=r.syms[0];if(q&&!r.left.length&&r.syms.every(z=>z.sc>=.52&&((z.t==='n'&&(z.d===1||z.stem))||z.t==='a'||z.t==='r'||z.t==='beam'))&&!(q.t==='r'&&ids.length===1&&K[ids[0]].k==='roof'&&(q.sc<.8||(K[ids[0]].legs.length>1&&K[ids[0]].b.w>=1))))continue}
  if(!ids.some(i=>K[i].k==='roof'||K[i].k==='hook')){const r=recognize(ids.map(i=>U[i])),q=r.syms[0];
   if(r.syms.length===1&&q.idx.length===ids.length&&((q.t==='a'&&q.sc>=.7)||(q.t==='b'&&q.sc>=.9)||(q.t==='r'&&q.sc>=.88)||q.t==='beam')){
    // 빗금 위로 길게 내려온 기둥은 세로줄이 아님
    if(!(q.t==='b'&&q.k==='|'&&notes().some(i=>i.sl&&i.ns&&Math.abs(nx(i)+.3-q.x)<.75)&&K[ids[0]].b.y1<3.75))continue}
   if(ids.length===1&&K[ids[0]].k==='beam'){const b=K[ids[0]].b,on=notes().filter(i=>nx(i)>b.x0-.9&&nx(i)<b.x1+.7);if(on.length>=2&&!on.some(i=>i.sl))continue}
   if(ids.length===1&&K[ids[0]].k==='back')continue}
  ids.forEach(i=>{done.add(i);(K[i].k==='slash'||K[i].k==='back'?SL:F).push(i)})}
 // 지붕 바로 아래 매달린 짧은 세로획은 가운데 기둥
 for(const i of SL.slice()){const k=K[i],r=F.map(j=>K[j]).find(f=>(f.k==='roof'||f.k==='beam')&&k.b.cx>f.b.x0-.35&&k.b.cx<f.b.x1+.35&&k.b.y0<f.b.y0+1&&k.b.y0>f.b.y0-.5&&k.b.y1<(f.legs?Math.max(...f.legs.map(l=>l.foot[1])):f.b.y1+2)+.45);if(r&&!k.strong){k.k='leg';k.legs=[{x:k.b.cx,foot:[k.b.cx,k.b.y1],top:[k.b.cx,k.b.y0],h:k.b.h}];SL.splice(SL.indexOf(i),1);F.push(i)}}
 // 지붕 아래쪽 획은 빗금 머리
 for(const i of F.slice()){const k=K[i];if(k.k==='leg'&&k.b.h<1.7&&F.some(j=>{const f=K[j];return j!==i&&f.legs&&f.k!=='leg'&&k.b.cx>f.b.x0-1&&k.b.cx<f.b.x1+.6&&k.b.y0>Math.max(...f.legs.map(l=>l.foot[1]))-.35})){k.k='slash';F.splice(F.indexOf(i),1);SL.push(i)}}
 for(const i of SL){const k=K[i];if(k.k==='back'){done.delete(i);continue}{const o=notes().find(o=>o.sl&&Math.abs(nx(o)-k.b.cx)<.45);if(o){const z=Math.max(-7,Math.min(15,Math.round(k.b.cy*2)));if(o.ps.every(q=>Math.abs(q.pos-z)>1)){o.ps.push({pos:z});made.push({it:o})}continue}}const it={id:nid(),t:'n',p,s:st.i,x:(k.b.cx-.63)*sp,d:4,ps:[{pos:Math.max(-7,Math.min(15,Math.round(k.b.cy*2)))}],sl:1,ns:1,hw:1,raw:strokes[i],rt:Date.now(),rx:k.b.cx};it.rx0=it.x;
  // 이미 묶인 꼬리 밑에 뒤늦게 그린 빗금은 그 묶음에 넣음
  const gp=notes().find(o=>o.bm&&o.rr&&Date.now()-o.rr[2]<9000&&k.b.cx>o.rr[0]-.85&&k.b.cx<o.rr[1]+.3);if(gp){it.bm=gp.bm;it.d=gp.d;it.rr=gp.rr;delete it.ns;delete it.raw}
  doc.items.push(it);made.push({it})}
 // 기둥 · 지붕 묶기
 const G=F.map(i=>({i,...K[i]})),q=G.map((_,i)=>i),fd=i=>q[i]===i?i:(q[i]=fd(q[i]));
 for(let a=0;a<G.length;a++)for(let b=0;b<G.length;b++){if(a===b)continue;const A=G[a],B=G[b];if((A.k==='roof'||A.k==='beam'||A.k==='hook')&&B.b.x0<A.b.x1+.45&&B.b.x1>A.b.x0-.45&&(B.k==='leg'?Math.abs(B.b.y0-A.b.y0)<1.3:Math.abs(B.b.y0-A.b.y0)<1.5&&B.k==='beam'))q[fd(a)]=fd(b)}
 const C={};G.forEach((g,i)=>(C[fd(i)]=C[fd(i)]||[]).push(g));
 for(const c in C){const g=C[c],roofs=g.filter(x=>x.k==='roof'),beams=g.filter(x=>x.k==='beam'),hooks=g.filter(x=>x.k==='hook'),legs=[];g.flatMap(x=>x.legs||[]).sort((a,b)=>a.x-b.x).forEach(l=>{if(!legs.length||l.x-legs[legs.length-1].x>.38)legs.push(l)});
  const lv=(roofs.length?1:0)+beams.length,all=notes(),hold=()=>g.forEach(x=>wait.add(x.i));
  const near=(l,used)=>{let m=null,md=1.05;for(const i of all){if(used&&used.has(i))continue;const y=i.ps[i.ps.length-1].pos/2,gap=i.sl?0:Math.min(Math.abs(l.foot[1]-y),Math.abs(l.top[1]-y));if(gap>1.3)continue;const d=Math.abs(nx(i)+(i.sl?.25:.1)-l.foot[0]);if(d<md){md=d;m=i}}return m};
  if(!roofs.length&&beams.length){const b=beams[0].b,on=all.filter(i=>nx(i)>b.x0-.9&&nx(i)<b.x1+.7);if(on.length>=2&&on.every(i=>i.bm)){on.forEach(i=>i.d=16);made.push({it:on[0]});continue}}
  if(lv&&(legs.length>=2||roofs.length)){ // 꼬리로 묶기
   const used=new Set(),m=legs.map(l=>{const i=near(l,used);if(i)used.add(i);return i});let on=null;
   if(m.every(Boolean)&&(m.length>1)){const ix=m.map(i=>all.indexOf(i));on=all.slice(Math.min(...ix),Math.max(...ix)+1)}
   else if(legs.length===1&&roofs.length){const b=roofs[0].b;on=all.filter(i=>nx(i)>b.x0-1&&nx(i)<b.x1+.5)}
   if(!on||on.length<2){hold();continue}
   const id=nid(),rb=[...roofs,...beams].map(x=>x.b),rr=[Math.min(...rb.map(b=>b.x0),...legs.map(l=>l.x)),Math.max(...rb.map(b=>b.x1),...legs.map(l=>l.x)),Date.now()];on.forEach(i=>{i.d=lv>1?16:8;i.bm=id;i.rr=rr;delete i.ns;delete i.raw});made.push({it:on[on.length-1]});continue}
  if(lv){ // 지붕 줄만 더 그음: 묶거나 한 겹 더
   const b=beams[0].b,on=all.filter(i=>nx(i)>b.x0-.9&&nx(i)<b.x1+.7);if(on.length>=2){const bm=on.every(i=>i.bm),id=nid();on.forEach(i=>{i.d=bm?16:i.d>=8&&i.bm?16:8;if(!bm)i.bm=id;delete i.ns;delete i.raw});made.push({it:on[0]});continue}hold();continue}
  let ok=true;for(const x of g)for(const l of x.legs){const i=near(l);if(!i){ok=false;continue}if(x.k==='hook'&&!i.bm)i.d=i.d<=4?8:16;else if(i.d===1)i.d=2;delete i.ns;delete i.raw;{const y=i.ps[0].pos/2,e=Math.abs(l.foot[1]-y)>Math.abs(l.top[1]-y)?l.foot:l.top;i.tip=[e[0]*sp,st.top+e[1]*sp]}made.push({it:i})}
  if(!ok)hold()}
 return{done,wait}}


/* 방금 바꾼 기호의 원래 획을 기억해 두었다가, 곁에 획이 더해지면 처음부터 한 덩어리로 다시 알아봄
   (머리 → 기둥 → 꼬리를 천천히 나눠 그려도 한 번에 그린 것과 같은 결과가 나오게) */
let RAW=[];const RT=60000,clsOf=(H,S,sp,top)=>{const r=H.run(S.map(s=>s.map(([x,y])=>[x/sp,(y-top)/sp]))),k=H.CL.reduce((a,b)=>r.p[b]>r.p[a]?b:a);return{k,v:r.p[k],p:r.p}};
function remember(doc,p,st,q,S,it,undo){const now=Date.now();RAW=RAW.filter(r=>now-r.t<RT&&r.doc===doc).slice(-40);RAW.push({doc,p,st,s:S,t:now,it,x:it&&it.x,d:it&&it.d,n:it&&it.ps?it.ps.length:0,ps:it&&it.ps?it.ps[0].pos:0,k:keyOf(q),undo})}
const fresh=(doc,r)=>r.it?doc.items.includes(r.it)&&(r.undo||(r.it.x===r.x&&r.it.d===r.d&&!r.it.bm&&(!r.it.ps||(r.it.ps.length===r.n&&r.it.ps[0].pos===r.ps)))):r.undo;
function rejoin(doc,p,strokes){const H=root.HN;if(!H||!RAW.length)return strokes;const sp=spOf(doc),S=staves(doc),now=Date.now(),R=RAW.filter(r=>r.doc===doc&&r.p===p&&!r.nj&&now-r.t<RT&&fresh(doc,r));if(!R.length)return strokes;
 if(strokes.length===1){const b=box(strokes[0]),mx=Math.max(b.w,b.h)/sp,q=strokes[0].map(([x,y])=>[x/sp,y/sp]);
  if(mx<.42)return strokes; // 나중에 찍은 점
  const f=feats(q);if(f.b.w>2&&turns(f.P,0,.22)>=5)return strokes; // 문질러 지우기
  if((kindOf(q)||{}).k==='beam'&&b.w>1.6*sp){const g=geom(doc,p).g,on=doc.items.filter(i=>i.p===p&&i.t==='n'&&i.d>=4&&g[i.id]&&Math.max(...i.ps.map(z=>Math.abs(b.cy-(S[i.s].top+z.pos*sp/2))))>1.5*sp&&[g[i.id].x,i.tip?i.tip[0]:g[i.id].x].some(x=>x>b.x0-.7*sp&&x<b.x1+.7*sp));if(on.length>1)return strokes}} // 음표 여럿에 걸친 묶음 줄
 const near=(a,B)=>B.some(b=>minDist(resample(a,sp*.12),resample(b,sp*.12))<.85*sp),hit=R.filter(r=>strokes.some(s=>near(s,r.s)));if(!hit.length)return strokes;
 // 새 획만으로 이미 온전한 기호면 그대로 둠
 const top=S[hit[0].st].top,mb=box(strokes.flat()),me=clsOf(H,strokes,sp,top),ink=doc.items.filter(i=>i.t==='ink'&&i.p===p&&hit.some(r=>near(i.pts,r.s))&&strokes.some(s=>near(s,[i.pts])));
 let best=null;const tries=hit.map(r=>[r]);if(hit.length===2)tries.push(hit);if(hit.length===3)tries.push(hit);
 for(const g of tries)for(const extra of ink.length?[ink,[]]:[[]]){const old=[...g.flatMap(r=>r.s),...extra.map(i=>i.pts)];if(old.length+strokes.length>7)continue;const all=[...old,...strokes],b=box(all.flat());if(b.h>7.5*sp||b.w>5*sp)continue;const u=clsOf(H,all,sp,top);if(/^(junk|dot|arc|bar|r1|head)$/.test(u.k)||u.v<.5)continue;if(/^r\d/.test(u.k)&&(b.w>2.3*sp||b.w>1.25*b.h+.35*sp))continue;
  const was=g.map(r=>r.k),hd=was.some(k=>/^(head|n)/.test(k)&&k!=='nat');
  if(hd&&/^n\d/.test(u.k)&&(me.k==='head'||me.k==='n1')&&me.v>.5&&Math.max(mb.w,mb.h)<2.4*sp&&mb.h<1.4*sp){const hb=g.find(r=>/^(head|n\d)/.test(r.k)),y=S[hb.st].top+hb.it.ps[0].pos*sp/2;if(Math.abs(mb.cy-y)<2.2*sp&&!(hb.k==='head'))continue;if(hb.k==='head'||hb.k==='n1')continue} // 화음 머리
  if(/^n\d/.test(me.k)&&me.v>.7&&strokes.length>1)continue;
  if(g.length===1&&/^(sharp|flat|nat|r)/.test(was[0])&&/^n/.test(u.k)&&u.k!=='nat'&&g[0].v0>.8)continue;
  const sc=u.v-(extra.length!==ink.length?.05:0)+(g.length>1?.05:0);if(!best||sc>best.sc)best={sc,g,extra,all,u}}
 if(!best)return strokes;
 best.g.forEach(r=>{if(r.undo)r.undo();else doc.items=doc.items.filter(i=>i!==r.it)});doc.items=doc.items.filter(i=>!best.extra.includes(i));RAW=RAW.filter(r=>!best.g.includes(r));best.all.solid=1;return best.all}

/* 인식 결과를 악보에 적용. strokes는 페이지 좌표. 돌려주는 값: 새로 생긴 것·남은 획 */
/* 머리 · 기둥 · 묶음 줄을 떨어뜨려 그린 글씨: 서로의 자리로 짝을 지음. 쓴 획 번호를 돌려줌 */
function sticks(doc,p,st,strokes,made,one){const sp=spOf(doc),used=new Set();if(strokes.length<(one?2:3))return used;const U=strokes.map(s=>s.map(([x,y])=>[x/sp,(y-st.top)/sp])),K=U.map(kindOf);
 const F=U.map((u,i)=>{const P=resample(u),b=box(P),L=plen(P),a=P[0],z=P[P.length-1],ch=hyp(a[0]-z[0],a[1]-z[1]),mx=Math.max(b.w,b.h),o={i,P,b,L,ch,mx};
  if(b.h>=1.3&&b.w<=.42*b.h+.12&&L<=1.3*b.h)o.k='V';
  else if(K[i]&&K[i].k==='roof'&&K[i].legs.length>1)o.k='roof';
  else if(b.w>=1.05&&b.h<=.8*b.w&&L<=1.12*ch+.05)o.k='beam';
  else if(mx<=1.7&&!(K[i]&&(K[i].k==='slash'||K[i].k==='back'))&&(mx<.42||L>=1.7*mx||(mx<.75&&L>=1.25*ch+.1)))o.k='dot';return o});
 const V=F.filter(f=>f.k==='V').map(f=>{const t=f.P.reduce((a,q)=>q[1]<a[1]?q:a),e=f.P.reduce((a,q)=>q[1]>a[1]?q:a);return{i:f.i,t,e}}),D=F.filter(f=>f.k==='dot'),B=F.filter(f=>f.k==='beam'||f.k==='roof');if(!D.length||!(V.length||B.length))return used;
 const ex=doc.items.filter(i=>i.p===p&&i.s===st.i&&i.t==='n').map(i=>i.x/sp+.59);
 const yAt=(f,x)=>{let m=null,d=9;for(const q of f.P){const e=Math.abs(q[0]-x);if(e<d-.02||(e<d+.12&&m&&f.k==='roof'&&q[1]<m[1])){d=Math.min(d,e);m=q}}return m[1]};
 const ringy=f=>{if(f.mx<.42||!root.HN)return false;const q=root.HN.run([U[f.i]]).p;return q.n1>q.head+q.dot};
 const cost=(E,o,f)=>{const dx=Math.abs(f.b.cx-E[0])-Math.min(.35,f.b.w/2),dy=E[1]<o[1]?f.b.cy-E[1]:E[1]-f.b.cy;/* 아래로 음수: 기둥 끝을 지나친 거리 */const g=dy<0?Math.max(0,-dy-f.b.h/2):Math.max(0,dy-.35);return dx>.72||g>1.15?9:Math.max(0,dx)+.8*g};
 const pos=y=>Math.max(-9,Math.min(17,Math.round(y*2))),busy=new Set();
 const pair=(E)=>{/* E: [{끝, 반대쪽}] → 머리 하나씩 */const C=[];E.forEach((e,a)=>D.forEach((f,b)=>{if(busy.has(f.i))return;const c=cost(e.foot,e.tip,f);if(c<2)C.push([c,a,b])}));C.sort((x,y)=>x[0]-y[0]);const r=[],s=new Set();for(const[c,a,b]of C)if(!r[a]&&!s.has(b)){r[a]=D[b];s.add(b)}return r};
 const add=(f,d,x,extra,q)=>{const it={id:nid(),t:'n',p,s:st.i,x:(x-.59)*sp,d,ps:[{pos:pos(f.b.cy)}],hw:1,...extra},ac=(doc._acc||[]).filter(a=>a.p===p&&a.s===st.i&&x>a.x-.2&&x-a.x<5&&Math.abs(a.pos-it.ps[0].pos)<=3).pop();if(ac){it.ps[0].a=ac.a;doc._acc=doc._acc.filter(a=>a!==ac)}doc.items.push(it);made.push({it});return it};
 // 1) 묶음 줄 아래(위)에 매달린 기둥들. 겹줄은 한 모둠
 const seen=new Set(),att=b=>{const L=[];if(b.k==='roof'){K[b.i].legs.forEach(l=>L.push({foot:l.foot,tip:l.top,i:-1}))}V.forEach(v=>{if(busy.has(v.i)||v.t[0]<b.b.x0-.6||v.t[0]>b.b.x1+.6)return;const yt=yAt(b,v.t[0]),ye=yAt(b,v.e[0]),a=Math.abs(v.t[1]-yt),c=Math.abs(v.e[1]-ye);if(Math.min(a,c)>.75)return;const up=a<=c;if(L.some(l=>Math.abs(l.tip[0]-(up?v.t:v.e)[0])<.35))return;L.push(up?{foot:v.e,tip:v.t,i:v.i}:{foot:v.t,tip:v.e,i:v.i})});return L.sort((x,y)=>x.tip[0]-y.tip[0])};
 for(const b of B.slice().sort((x,y)=>y.b.w-x.b.w)){if(seen.has(b.i))continue;const L=att(b);if(L.length<2)continue;const up=L.filter(l=>l.tip[1]<l.foot[1]).length*2>=L.length;if(L.some(l=>(l.tip[1]<l.foot[1])!==up))continue;const H=pair(L);if(L.some((l,i)=>!H[i]))continue;if(H.some(h=>ex.some(x=>Math.abs(x-h.b.cx)<.7)))continue;
  const more=B.filter(o=>o!==b&&!seen.has(o.i)&&o.k==='beam'&&o.b.x0>b.b.x0-.7&&o.b.x1<b.b.x1+.7&&Math.abs(o.b.cy-yAt(b,o.b.cx))<1.4),id=nid();
  const items=L.map((l,i)=>{const n=1+more.filter(o=>l.tip[0]>o.b.x0-.45&&l.tip[0]<o.b.x1+.45).length;return add(H[i],n>1?16:8,H[i].b.cx,{bm:id})});
  [b,...more].forEach(o=>{seen.add(o.i);used.add(o.i)});L.forEach((l,i)=>{if(l.i>=0){used.add(l.i);busy.add(l.i)}busy.add(H[i].i);used.add(H[i].i)});
  // 화음: 같은 기둥에 붙은 다른 머리
  D.forEach(f=>{if(busy.has(f.i)||f.mx<.3)return;L.forEach((l,i)=>{if(busy.has(f.i))return;const y0=Math.min(l.foot[1],l.tip[1]),y1=Math.max(l.foot[1],l.tip[1]);if(Math.abs(f.b.cx-l.foot[0])-f.b.w/2<.3&&f.b.cy>y0&&f.b.cy<y1&&Math.abs(f.b.cy-H[i].b.cy)>.7){items[i].ps.push({pos:pos(f.b.cy)});busy.add(f.i);used.add(f.i)}})})}
 // 2) 기둥 하나 + 떨어진 머리 + 끝에 달린 꼬리
 for(const v of V){if(busy.has(v.i))continue;let best=null;for(const[foot,tip]of[[v.e,v.t],[v.t,v.e]])for(const f of D){if(busy.has(f.i))continue;const c=cost(foot,tip,f);if(c<1.5&&(!best||c<best.c))best={c,f,foot,tip}}if(!best)continue;const rg=ringy(best.f);if(rg&&!one)continue;
  const len=Math.abs(best.foot[1]-best.tip[1]),fl=F.filter(o=>o.i!==v.i&&o.i!==best.f.i&&!busy.has(o.i)&&!used.has(o.i)&&o.k!=='V'&&o.mx>=.45&&o.b.h<=2.7&&o.b.w<=2.2&&!(o.k==='dot'&&o.mx<.6)&&[o.P[0],o.P[o.P.length-1]].some(q=>Math.abs(q[0]-best.tip[0])<.5&&Math.abs(q[1]-best.tip[1])<Math.min(1.7,.6*len)+.1)&&Math.max(o.b.x1-best.tip[0],best.tip[0]-o.b.x0)>.3);
  if(!fl.length&&one&&best.c<.95&&!(root.HN&&(q=>q.r8+q.r16+q.r4+q.sharp+q.flat+q.nat>.5)(root.HN.run([U[v.i],U[best.f.i]]).p))&&(!(v.t[1]<.4&&v.e[1]>3.6)||best.c<.4)&&!ex.some(x=>Math.abs(x-best.f.b.cx)<.7)){const it=add(best.f,rg?2:4,best.f.b.cx,{tip:[best.tip[0]*sp,st.top+best.tip[1]*sp]});remember(doc,p,st.i,{t:'n',d:it.d,stem:1},[v,best.f].map(o=>strokes[o.i]),it);[v,best.f].forEach(o=>{busy.add(o.i);used.add(o.i)});continue}
  if(rg||!fl.length||fl.length>2||ex.some(x=>Math.abs(x-best.f.b.cx)<.7))continue;const S=[v,best.f,...fl].map(o=>strokes[o.i]);
  // 곁에 설명 안 된 획이 남으면 통째로 알아보는 쪽에 맡김
  if(F.some(o=>o.i!==v.i&&o!==best.f&&!fl.includes(o)&&!busy.has(o.i)&&!used.has(o.i)&&o.mx>=.42&&[F[v.i],...fl].some(z=>minDist(o.P,z.P)<.4)))continue;
  // 신경망이 임시표·쉼표라고 확신하면 양보
  if(root.HN){const q=root.HN.run([v,best.f,...fl].map(o=>U[o.i])).p;if(q.sharp+q.nat+q.flat+q.r8+q.r16+q.r4>.8&&best.c<.12)continue;if(fl.length===1&&q.n16>.8&&best.c<.3)continue}
  const it=add(best.f,fl.length>1?16:8,best.f.b.cx,{tip:[best.tip[0]*sp,st.top+best.tip[1]*sp]});remember(doc,p,st.i,{t:'n',d:it.d,stem:1},S,it);[v,best.f,...fl].forEach(o=>{busy.add(o.i);used.add(o.i)})}
 return used}
/* 잠깐 쉬었다 이어 그린 것: 조금 전에 바뀐 머리 · 기둥을 획으로 되돌려 함께 짝을 지어 봄 */
function again(doc,p,strokes,made){if(!strokes.length)return strokes;const sp=spOf(doc),now=Date.now(),b=box(strokes.flat()),m=1.6*sp,inn=q=>q.x1>b.x0-m&&q.x0<b.x1+m&&q.y1>b.y0-2*m&&q.y0<b.y1+2*m,R=RAW.filter(r=>r.doc===doc&&r.p===p&&r.it&&(!r.undo||r.nj)&&now-r.t<25000&&fresh(doc,r)&&(r.it.t==='n'||r.it.t==='b'||r.it.t==='r')&&inn(box(r.s.flat()))),K=doc.items.filter(i=>i.t==='ink'&&i.p===p&&inn(box(i.pts)));if(!R.length&&!K.length)return strokes;
 const cy=b.cy,c=staves(doc).filter(s=>s.clef!=='tab').sort((x,y)=>Math.abs(cy-x.top-2*sp)-Math.abs(cy-y.top-2*sp))[0];if(!c)return strokes;const O=[...R.filter(r=>r.st===c.i).map(r=>({it:r.it,s:r.s,r})),...K.map(i=>({it:i,s:[i.pts]}))];if(!O.length)return strokes;
 const all=[],own=[];O.forEach(o=>o.s.forEach(s=>{all.push(s);own.push(o)}));strokes.forEach(s=>{all.push(s);own.push(null)});const base=doc.items.filter(i=>!O.some(o=>o.it===i&&!o.r?.nj)),tmp={...doc,items:base.slice(),_acc:(doc._acc||[]).slice()},mk=[],keep=RAW.slice(),used=sticks(tmp,p,c,all,mk,1);
 const nw=[...used].filter(i=>!own[i]),od=[...new Set([...used].filter(i=>own[i]).map(i=>own[i]))];if(!nw.length||!od.length||od.some(o=>o.s.some(s=>!used.has(all.indexOf(s))))){RAW=keep;return strokes}
 const add=tmp.items.filter(i=>!base.includes(i));od.forEach(o=>o.r?.nj&&o.r.undo());doc.items=[...doc.items.filter(i=>!od.some(o=>o.it===i&&!o.r?.nj)),...add];doc._acc=tmp._acc;RAW=RAW.filter(r=>!od.some(o=>o.r===r)).map(r=>r.doc===tmp?{...r,doc}:r);add.forEach(it=>made.push({it}));return strokes.filter((_,i)=>!nw.includes(all.length-strokes.length+i))}
function apply(doc,p,strokes){const sp=spOf(doc),S=staves(doc);const by={};
 strokes.forEach((s,i)=>{const b=box(s);let m=null,md=1e9;for(const st of S){const c=st.top+(st.lines-1)*sp/2,d=Math.abs(b.cy-c);if(d<md){md=d;m=st}}(by[m.i]=by[m.i]||[]).push(i)});
 const made=[],left=[];let changed=0;const n0=strokes.length;strokes=again(doc,p,strokes,made);if(made.length)changed++;if(!strokes.length)return{made,left,changed};strokes=rejoin(doc,p,strokes);const solid=strokes.solid;
 if(!solid)strokes=late(doc,p,strokes,made);if(made.length)changed++;if(!solid)strokes=pool(doc,p,strokes);for(const k in by)delete by[k];strokes.forEach((s,i)=>{const b=box(s);let m=null,md=1e9;for(const st of S){const c=st.top+(st.lines-1)*sp/2,d=Math.abs(b.cy-c);if(d<md){md=d;m=st}}(by[m.i]=by[m.i]||[]).push(i)});
 for(const k in by){const st=S[k],ids=by[k];if(st.clef==='tab'){left.push(...ids.map(i=>strokes[i]));continue}
  if(!solid){const G=sticks(doc,p,st,ids.map(i=>strokes[i]),made);if(G.size){changed++;const k1=ids.filter((_,j)=>!G.has(j));ids.length=0;ids.push(...k1);if(!ids.length)continue}}
  if(!solid){const R=rhythm(doc,p,st,ids.map(i=>strokes[i]),made);
   // 꼬리·기둥으로 보고 기다리게 한 획이 곁의 획과 합쳐 온전한 음표·쉼표면 그대로 인정
   if(R.wait.size){const A=ids.map((_,j)=>j).filter(j=>!R.done.has(j)||R.wait.has(j)),z=recognize(A.map(j=>strokes[ids[j]].map(([x,y])=>[x/sp,(y-st.top)/sp])));for(const q of z.syms){const w=q.idx.map(i=>A[i]);if(w.some(j=>R.wait.has(j))&&((q.t==='n'&&q.stem&&q.sc>=.7&&q.idx.length>1)||(q.t==='r'&&q.sc>=.8)||(q.t==='b'&&q.k==='|'&&q.sc>=.84)))w.forEach(j=>{R.wait.delete(j);R.done.delete(j)})}}
   if(R.done.size){for(const j of R.wait)left.push(strokes[ids[j]]);const k2=ids.filter((_,j)=>!R.done.has(j));ids.length=0;ids.push(...k2);if(ids.length&&R.done.size>R.wait.size){const rest=late(doc,p,ids.map(i=>strokes[i]),made),k3=ids.filter(i=>rest.includes(strokes[i]));ids.length=0;ids.push(...k3)}if(!ids.length)continue}}
  const U=ids.map(i=>strokes[i].map(([x,y])=>[x/sp,(y-st.top)/sp]));const r=recognize(U);
  r.left.forEach(i=>left.push(strokes[ids[i]]));
  const here=()=>doc.items.filter(i=>i.p===p&&i.s===st.i);const notes=()=>here().filter(i=>i.t==='n');
  const w=.59;const nx=i=>i.x/sp+w; // 머리 중심
  const okPos=v=>Math.max(-9,Math.min(17,v));
  const order=r.syms.slice().sort((a,b)=>(a.t==='a'||a.t==='arc'?1:0)-(b.t==='a'||b.t==='arc'?1:0)||a.x-b.x);
  for(const q of order){const fail=()=>q.idx.forEach(i=>left.push(strokes[ids[i]]));
   if(q.t==='erase'){const hit=here().filter(i=>{const x=i.t==='n'||i.t==='r'?nx(i):i.x/sp;if(x<q.b.x0-.3||x>q.b.x1+.3)return false;if(i.t==='n')return i.ps.some(z=>z.pos/2>q.b.y0-1.5&&z.pos/2<q.b.y1+1.5);return i.t!=='l'&&i.t!=='c'});
    if(hit.length){doc.items=doc.items.filter(i=>!hit.includes(i));changed++;continue}
    // 지울 것이 없는 칠한 네모는 온쉼표·2분쉼표
    if(root.HN&&q.b.h<1.3&&q.b.w>1.05&&q.b.w<3.2&&q.b.cy>.3&&q.b.cy<2.7&&root.HN.run(q.idx.map(i=>U[i])).p.r1>.55){const it={id:nid(),t:'r',p,s:st.i,x:(q.b.cx-.55)*sp,d:q.b.cy<1.5?1:2};doc.items.push(it);made.push({it});changed++;continue}
    fail();continue}
   if(q.t==='arc'){const b=q.b,on=notes().filter(i=>nx(i)>b.x0-.8&&nx(i)<b.x1+.8).sort((a,c)=>a.x-c.x);
    if(on.length>=2){const a=on[0],z=on[on.length-1],ya=a.ps[0].pos/2,yz=z.ps[0].pos/2,near=Math.min(Math.abs(b.cy-ya),Math.abs(b.cy-yz));
     if(on.length===2&&a.ps[0].pos===z.ps[0].pos&&near<2){a.tie=1;changed++;made.push({it:a});continue}
     if(near>=1.8&&on.every(i=>i.d>=4)){const id=nid(),bm=on.every(i=>i.bm&&i.bm===on[0].bm);on.forEach(i=>{i.d=i.d===4?8:bm?16:i.d;i.bm=bm?i.bm:id});changed++;made.push({it:a});continue}}
    fail();continue}
   if(q.t==='b'){const c=U[q.idx[0]],b=box(c);
    if(q.k==='|'&&q.idx.length===1){const h=notes().filter(i=>i.d<=4&&!i.tip).map(i=>({i,e:Math.min(...i.ps.map(z=>Math.min(Math.abs(z.pos/2-b.y0),Math.abs(z.pos/2-b.y1))))})).filter(o=>o.e<.95&&Math.abs(nx(o.i)-b.cx)<1.2).sort((a,z)=>a.e-z.e)[0];
     if(h&&h.i.hw){const y=h.i.ps[0].pos/2;h.i.tip=[b.cx*sp,st.top+(Math.abs(b.y0-y)<Math.abs(b.y1-y)?b.y1:b.y0)*sp];if(h.i.d===1)h.i.d=2;{const o=RAW.find(r=>r.it===h.i);if(o){o.s=[...o.s,strokes[ids[q.idx[0]]]];o.d=h.i.d;o.t=Date.now()}}changed++;made.push({it:h.i});continue}
     const two=q.sc>.6&&here().concat(doc.items.filter(i=>i.p===p&&i.t==='b'&&i.src&&i.src.s===st.i)).find(i=>i.t==='b'&&i.k==='|'&&i.src&&Date.now()-i.src.t<4000&&Math.abs(i.src.x-b.cx)<1.3);
     if(two){two.k='||';two.x=Math.min(X1,Math.max(two.x,b.cx*sp));{const o=RAW.find(r=>r.it===two);if(o){RAW=RAW.filter(r=>r!==o);remember(doc,p,st.i,q,[...o.s,strokes[ids[q.idx[0]]]],two)}}changed++;made.push({it:two});continue}}const hs=notes().find(i=>i.d===1&&Math.abs(nx(i)-b.cx)<1.5&&i.ps.some(z=>Math.min(Math.abs(z.pos/2-b.y0),Math.abs(z.pos/2-b.y1))<.9));
    if(hs&&q.k==='|'&&q.idx.length===1){hs.d=2;{const o=RAW.find(r=>r.it===hs);if(o){o.s=[...o.s,strokes[ids[q.idx[0]]]];o.d=2;o.t=Date.now()}}changed++;made.push({it:hs});continue}
    if(q.sc<.6){const h2=notes().find(i=>Math.abs(nx(i)-b.cx)<1.3);if(h2){changed++;continue}fail();continue}
    const it={id:nid(),t:'b',p,s:st.i-st.k,x:Math.min(X1,q.x*sp),k:q.k,src:{s:st.i,x:b.cx,y0:b.y0,y1:b.y1,t:Date.now()}};if(X1-it.x<sp*1.2)it.x=X1;doc.items.push(it);remember(doc,p,st.i,q,q.idx.map(i=>strokes[ids[i]]),it);made.push({it});changed++;continue}
   if(q.t==='a'){const c=notes().filter(i=>nx(i)>q.x-.2&&nx(i)-q.x<5).sort((a,b)=>a.x-b.x)[0];
    if(c){const z=c.ps.slice().sort((u,v)=>Math.abs(u.pos-q.pos)-Math.abs(v.pos-q.pos))[0];if(Math.abs(z.pos-q.pos)<=3){const wa=z.a;z.a=q.a;changed++;made.push({it:c});remember(doc,p,st.i,q,q.idx.map(i=>strokes[ids[i]]),c,()=>{z.a=wa});continue}}
    {const ac={p,s:st.i,x:q.x,pos:q.pos,a:q.a,st:q.idx.map(i=>strokes[ids[i]])};(doc._acc=doc._acc||[]).push(ac);remember(doc,p,st.i,q,ac.st,null,()=>{doc._acc=(doc._acc||[]).filter(a=>a!==ac)})}continue}
   if(q.t==='r'){const it={id:nid(),t:'r',p,s:st.i,x:(q.x-.55)*sp,d:q.d};doc.items.push(it);made.push({it,alts:q.alts});changed++;remember(doc,p,st.i,q,q.idx.map(i=>strokes[ids[i]]),it);continue}
   const put=(d,pos,x,extra,tip)=>{pos=okPos(pos);const same=notes().find(i=>!i.sl&&Math.abs(nx(i)-x)<.8);
     if(same&&!extra){if(!same.ps.some(z=>z.pos===pos))same.ps.push({pos});made.push({it:same});changed++;return same}
     const it={id:nid(),t:'n',p,s:st.i,x:(x-w)*sp,d,ps:[{pos}],hw:1,...(extra||{})};if(tip)it.tip=[tip[0]*sp,st.top+tip[1]*sp];
     const ac=(doc._acc||[]).filter(a=>a.p===p&&a.s===st.i&&x>a.x-.2&&x-a.x<5&&Math.abs(a.pos-pos)<=3).pop();if(ac){it.ps[0].a=ac.a;doc._acc=doc._acc.filter(a=>a!==ac)}
     doc.items.push(it);made.push({it,alts:q.alts});changed++;return it};
   if(q.t==='beam'){const id=nid();q.notes.forEach(z=>put(z.d,z.pos,z.x,{bm:id}));continue}
   if(q.t==='n'){if(q.tap){const rb=doc.items.find(i=>i.t==='b'&&i.p===p&&(i.k==='||'||i.k==='|]')&&Math.abs(i.x/sp-.3-q.x)<1.6&&q.pos>=1&&q.pos<=7);if(rb){rb.k=q.x<rb.x/sp-.3?':|':'|:';if(rb.k==='|:')rb.x-=.55*sp;changed++;made.push({it:rb});continue}if(doc.items.some(i=>i.t==='b'&&i.p===p&&(i.k===':|'||i.k==='|:')&&Math.abs(i.x/sp-q.x)<2&&q.pos>=1&&q.pos<=7)){changed++;continue}
      const l=here().filter(i=>(i.t==='n'||i.t==='r')&&q.x-nx(i)>.7&&q.x-nx(i)<2.4).sort((a,b)=>b.x-a.x)[0];
      if(l&&(l.t==='r'||l.ps.some(z=>Math.abs(z.pos-q.pos)<=2))){const w0=l.dot;l.dot=1;changed++;made.push({it:l});remember(doc,p,st.i,q,q.idx.map(i=>strokes[ids[i]]),l,()=>{if(!w0)delete l.dot});RAW[RAW.length-1].nj=1;continue}}
     // 기둥을 먼저 그려 세로줄이 된 것을 음표로 되돌림
     let tip=q.tip,d=q.d;if(!tip){const bi=doc.items.findIndex(b=>b.t==='b'&&b.p===p&&b.src&&b.src.s===st.i&&Date.now()-b.src.t<4000&&Math.abs(b.src.x-q.x)<1.25&&Math.min(Math.abs(b.src.y0-q.pos/2),Math.abs(b.src.y1-q.pos/2))<.9);
      if(bi>=0){const b=doc.items[bi].src;doc.items.splice(bi,1);tip=[b.x,Math.abs(b.y0-q.pos/2)<Math.abs(b.y1-q.pos/2)?b.y1:b.y0];if(d===1)d=2}}
     const im=put(d,q.pos,q.x,null,tip);if(im.hw&&(made[made.length-1].alts||(q.tap&&im.ps.length===1)))remember(doc,p,st.i,q,q.idx.map(i=>strokes[ids[i]]),im)}}}
 if(left.length&&made.length){const r=late(doc,p,left,made);left.length=0;left.push(...r)}
 return{made,left,changed}}

/* 그린 채로 남은 것까지 모두 다시 알아보기 */
function retry(doc){let n=0;for(let p=0;p<doc.pages;p++){const a=doc.items.filter(i=>i.t==='ink'&&i.p===p);if(!a.length)continue;doc.items=doc.items.filter(i=>!a.includes(i));const r=apply(doc,p,a.map(i=>i.pts));n+=r.made.length;keep(doc,p,r.left)}return n}
function keep(doc,p,left){const S=staves(doc),sp=spOf(doc);left.forEach(s=>{const b=box(s),st=S.reduce((a,z)=>Math.abs(b.cy-z.top-2*sp)<Math.abs(b.cy-a.top-2*sp)?z:a);doc.items.push({id:nid(),t:'ink',p,s:st.i,x:s[0][0],pts:s.map(q=>[+q[0].toFixed(1),+q[1].toFixed(1)])})})}
root.NT={sweep,forget(){RAW=[]},sSl,bare,preset,retry,keep,kindOf,waitFor,PW,PH,X0,X1,TPL,CLEF,staves,spOf,startX,draw,geom,tidy,autoBeam,transpose,events,recognize,apply,nid,dur,box,keyAlt,diaOf,mod};
})(typeof window!=='undefined'?window:globalThis);
