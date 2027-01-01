/* 켤 때 나오는 인트로. 그림이 다 준비된 뒤에 움직이기 시작함 */
const INTRO_D=[['brush',2.95,'붓'],['knewave',2.506,'굵은 붓'],['splash',2.538,'스플래시'],['graf',2.841,'그래피티'],['marker',3.012,'마커'],['pen',2.532,'펜']],INTRO_C=['#d2ff3c','#ffffff','#ff6a4d','#a78bff','#5cc8ff','#ffc83d'];
/* 움직임 열 가지(6~10은 v2.0에서 추가): [이름표, 이름, 초] */
const INTRO_A=[['brush','붓으로 쓰기',1.75],['slam','내리찍기',1.6],['staff','오선과 음표',1.95],['spray','스프레이',1.85],['eq','이퀄라이저',1.7],['neon','네온사인',1.85],['beam','빛 한 줄기',1.7],['flip','악보 넘기기',1.95],['dots','빛 알갱이',1.85],['type','글자 물결',1.75]];
const introGet=()=>{let c={};try{c=JSON.parse(localStorage.getItem('jplescore.logo')||'{}')}catch(e){}return{d:INTRO_D.some(d=>d[0]===c.d)?c.d:'graf',c:INTRO_C.includes(c.c)?c.c:'#ffc83d',a:INTRO_A.some(a=>a[0]===c.a)?c.a:'brush'}};
/* 그림을 미리 색칠해 두고 캔버스 한 장에 시간으로 그림. CSS 움직임을 쓰지 않아 패드의 '동작 줄이기'가 켜져 있어도 똑같이 나옴 */
const introImg=(()=>{const M={};return u=>M[u]||(M[u]=new Promise((r,j)=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>{delete M[u];j()};m.src=u}))})();
const introTint=(m,c,W)=>{const k=document.createElement('canvas');k.width=W;k.height=Math.round(W*m.naturalHeight/m.naturalWidth);const x=k.getContext('2d');x.drawImage(m,0,0,k.width,k.height);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,k.width,k.height);return k};
/* 글자 다섯 개로 나눈 자리 */
const INTRO_L=[[[0,0],[.235,0],[.235,1],[0,1]],[[.24,0],[.347,0],[.347,.27],[.24,.27]],[[.24,.27],[.347,.27],[.347,0],[.558,0],[.558,1],[.24,1]],[[.558,0],[.752,0],[.752,1],[.558,1]],[[.752,0],[1,0],[1,1],[.752,1]]];
async function introArt(d,c){const[a,b,o]=await Promise.all(['logo.png',`logo/${d}.png`,`logo/${d}-c.png`].map(introImg));
 const J=introTint(a,'#fff',1000),S=introTint(b,c,1000),O=introTint(o,'#000',1000),F=document.createElement('canvas');F.width=S.width;F.height=S.height;const x=F.getContext('2d');x.drawImage(O,0,0,F.width,F.height);x.drawImage(S,0,0);
 const letters=INTRO_L.map(q=>{const k=document.createElement('canvas');k.width=J.width;k.height=J.height;const y=k.getContext('2d');y.beginPath();q.forEach((p,i)=>y[i?'lineTo':'moveTo'](p[0]*k.width,p[1]*k.height));y.clip();y.drawImage(J,0,0);return k});
 return{J,F,S,letters,r:S.width/S.height,c}}
const iC=v=>v<0?0:v>1?1:v,iP=(t,a,b)=>iC((t-a)/(b-a)),iOut=v=>1-Math.pow(1-v,3),iIO=v=>v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2,iBack=v=>1+2.4*Math.pow(v-1,3)+1.4*Math.pow(v-1,2),iR=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
/* 번지는 빛 · 테두리 · 악보 쪽 · 알갱이 자리: 쓰는 움직임에서만 한 번 만들어 둠 */
const iCv=(w,h)=>{const k=document.createElement('canvas');k.width=Math.round(w);k.height=Math.round(h);return k};
function introGlow(m,c,b){const P=m.width*.12,k=iCv(m.width+2*P,m.height+2*P),x=k.getContext('2d'),O=k.width*2;x.shadowColor=c;x.shadowOffsetX=O;for(const r of[b,b*.45,b*.2]){x.shadowBlur=r;x.drawImage(m,P-O,P)}return k}
function introEdge(m,r,c){const P=m.width*.012,k=iCv(m.width+2*P,m.height+2*P),x=k.getContext('2d');for(let i=0;i<20;i++)x.drawImage(m,P+Math.cos(i/20*6.283)*r,P+Math.sin(i/20*6.283)*r);x.globalCompositeOperation='destination-out';x.drawImage(m,P,P);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,k.width,k.height);return k}
function introBook(A){const w=440,h=Math.round(w*1.36),pg=[0,1,2,3,4].map(n=>{const k=iCv(w,h),x=k.getContext('2d');x.fillStyle='#fbfbf8';x.fillRect(0,0,w,h);x.fillStyle=x.strokeStyle='#17171a';x.fillRect(w*.32,h*.055,w*.36,9);x.fillRect(w*.72,h*.09,w*.18,4);for(let s=0;s<8;s++){const y=h*.15+s*h*.1,g=6.2;x.lineWidth=1;for(let l=0;l<5;l++){x.beginPath();x.moveTo(w*.08,y+l*g);x.lineTo(w*.92,y+l*g);x.stroke()}for(let b=0;b<=4;b++)x.fillRect(w*(.08+.21*b),y,1.6,g*4);
   for(let b=0;b<8;b++){const X=w*(.115+b*.104),i=n*99+s*17+b,a=Math.round(iR(i)*6)-1,c=Math.round(iR(i+5)*6)-1,two=iR(i+9)>.35,T=y+Math.min(a,c)*g/2+g-g*3.3;const hd=(X,v)=>{const Y=y+v*g/2+g;x.beginPath();x.ellipse(X,Y,g*.66,g*.46,-.35,0,7);x.fill();x.fillRect(X+g*.52,T,1.5,Y-T)};hd(X,a);if(two){hd(X+w*.042,c);x.fillRect(X+g*.52,T,w*.042+1.5,g*.5)}}}return k});
 const S=iCv(w*2,h),x=S.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w*2,h);const L=w*2*.8,jh=L/3.472,H=L/2.02,y=(h-H)/2;x.drawImage(A.J,w*.2,y,L,jh);const sw=L*.8,sh=sw/A.r;x.drawImage(A.F,w*.2+L*.25,y+H-sh,sw,sh);const end=[0,1].map(i=>{const k=iCv(w,h);k.getContext('2d').drawImage(S,-i*w,0);return k});return{pg,end}}
function introDots(A){const w=150,h=Math.round(w/2.02),k=iCv(w,h+6),x=k.getContext('2d',{willReadFrequently:true}),sw=w*.8,sh=sw/A.r,jh=w/3.472,p=[],px=()=>x.getImageData(0,0,w,h+6).data;x.drawImage(A.F,w*.25,h-sh,sw,sh);const f=px();x.clearRect(0,0,w,h+6);x.drawImage(A.J,0,0,w,jh);const j=px();x.clearRect(0,0,w,h+6);x.drawImage(A.S,w*.25,h-sh,sw,sh);const s=px();for(let Y=0;Y<h+6;Y++)for(let X=0;X<w;X++){const i=(Y*w+X)*4+3,c=s[i]>110?1:f[i]>110?-1:j[i]>110?0:-1;if(c>=0)p.push([X+.5,Y+.5,c])}return{w,p}}
/* 한 장면 그리기: x 캔버스, W·H 크기, A 그림, t 초 */
function introDraw(x,W,H,A,a,t){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,W,H);
 const w=Math.min(W*.68,H*.8*1.6),jx=(W-w)/2,h=w/2.02,jy=(H-h)/2,jh=w/3.472,sw=w*.8,sh=sw/A.r,sx=jx+w*.25,sy=jy+h-sh,u=w/600,cx=sx+sw/2,cy=sy+sh/2;
 const let1=(i,dx,dy,al,sc=1)=>{if(al<=0)return;x.save();x.globalAlpha=al;const q=INTRO_L[i],m=(Math.min(...q.map(p=>p[0]))+Math.max(...q.map(p=>p[0])))/2*w+jx;x.translate(m+dx,jy+jh/2+dy);x.scale(sc,sc);x.drawImage(A.letters[i],jx-m,-jh/2,w,jh);x.restore()};
 const blob=(X,Y,r,al=1)=>{if(r<=0||al<=0)return;x.globalAlpha=al;x.fillStyle=A.c;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.globalAlpha=1};
 if(a==='brush'){ // 글자가 튀어 오르고, 붓이 SCORE를 한 번에 씀
  [0,2,3,4,1].forEach((i,k)=>{const p=iP(t,.05+k*.07,.4+k*.07);let1(i,0,(1-iBack(p))*jh*(i===1?-1.1:.9),iC(p*3))});
  const p=iIO(iP(t,.5,1.08));if(p>0){const e=sx-sw*.06+p*sw*1.14;x.save();x.beginPath();x.moveTo(sx-sw*.1,sy-sh*.3);for(let k=0;k<=16;k++)x.lineTo(e+(iR(k)-.5)*sw*.1+Math.sin(k*.9+t*20)*sw*.012-(k/16)*sw*.06,sy-sh*.3+k/16*sh*1.6);x.lineTo(sx-sw*.1,sy+sh*1.3);x.clip();x.translate(cx,cy);const j=p<1?Math.sin(t*46)*.012:0;x.rotate(j);x.drawImage(A.F,-sw/2,-sh/2,sw,sh);x.restore();
   for(let k=0;k<16;k++){const s=.5+iR(k+40)*.6,q=iP(t,s,s+.28);if(q>0){const X=sx+(s-.5)/.58*sw*.98,d=iOut(q);blob(X+(iR(k+9)-.2)*sw*.12*d,cy+(iR(k+3)-.5)*sh*1.9*(.35+.65*d),(1.5+iR(k+70)*5)*u*Math.min(1,q*4))}}}}
 else if(a==='slam'){ // 크게 날아와 쾅
  const hit=(at)=>t>at&&t<at+.3?(1-(t-at)/.3)*Math.sin((t-at)*95)*9*u:0,sX=hit(.3)+hit(.72)*1.5,sY=hit(.3)*.6-hit(.72);x.translate(sX,sY);
  const p=iP(t,.04,.3);if(p>0){const s=1+Math.pow(1-p,2)*5;for(let g=2;g>=0;g--){const z=1+(s-1)*(1+g*.14);x.save();x.globalAlpha=iC(p*1.4)*(g?.18*(1-p):1);x.translate(W/2,jy+jh/2);x.scale(z,z);x.drawImage(A.J,-w/2,-jh/2,w,jh);x.restore()}}
  const f=iP(t,.3,.48);if(f>0&&f<1){x.globalAlpha=(1-f)*.55;x.fillStyle='#fff';x.fillRect(-W,-H,W*3,H*3);x.globalAlpha=1}
  const q=iP(t,.5,.72);if(q>0){const s=1+Math.pow(1-q,2)*4.2;x.save();x.globalAlpha=iC(q*1.6);x.translate(cx,cy);x.rotate(-(1-q)*.5);x.scale(s,s);x.drawImage(A.F,-sw/2,-sh/2,sw,sh);x.restore()}
  const g=iP(t,.72,1.15);if(g>0&&g<1){x.strokeStyle=A.c;x.globalAlpha=1-g;x.lineWidth=(1-g)*16*u;x.beginPath();x.ellipse(cx,cy,sw*(.45+iOut(g)*.6),sh*(.5+iOut(g)*1.3),0,0,7);x.stroke();x.globalAlpha=1}
  if(t>.72)for(let k=0;k<26;k++){const an=k/26*6.283+iR(k)*.4,d=iOut(iP(t,.72,1.2)),r=(.55+iR(k+20)*.5);blob(cx+Math.cos(an)*sw*r*(.45+.45*d),cy+Math.sin(an)*sh*r*(.6+.9*d),(1.5+iR(k+50)*6)*u*(1-.35*d))}}
 else if(a==='staff'){ // 오선이 그어지고 음표가 튀어 다니다 로고가 됨
  const g=w*.052,mid=jy+jh*.62,fade=1-iP(t,.95,1.3);for(let k=0;k<5;k++){const p=iIO(iP(t,k*.04,.42+k*.04));if(p<=0||fade<=0)continue;x.strokeStyle='#fff';x.globalAlpha=.75*fade;x.lineWidth=Math.max(1,2*u);x.beginPath();for(let q=0;q<=60;q++){const X=q/60*W*p,wv=Math.sin(q*.33-t*13)*g*.5*Math.max(0,1-Math.abs(X/W-(t-.3)*1.35)*3.2);x[q?'lineTo':'moveTo'](X,mid+(k-2)*g+wv)}x.stroke()}x.globalAlpha=1;
  for(let k=0;k<7;k++){const s=.22+k*.075,p=iP(t,s,s+.3),o=1-iP(t,.98+k*.02,1.2+k*.02);if(p<=0||o<=0)continue;const X=jx+w*(.03+k*.155),Y=mid+([2,1,0,1.5,-.5,.5,-1.5][k])*g*.9-Math.abs(Math.sin((1-p)*7))*(1-p)*g*5,r=g*.62*Math.min(1,p*4)*(.4+.6*o);x.save();x.globalAlpha=o;x.fillStyle=x.strokeStyle=k%2?A.c:'#fff';x.translate(X,Y);x.beginPath();x.ellipse(0,0,r*1.25,r*.88,-.35,0,7);x.fill();x.lineWidth=r*.28;x.beginPath();x.moveTo(r*1.08,-r*.2);x.lineTo(r*1.08,-r*5.2);if(k%2)x.quadraticCurveTo(r*1.5,-r*3.6,r*2.5,-r*3);x.stroke();x.restore()}
  [0,1,2,3,4].forEach(i=>{const p=iP(t,.86+i*.055,1.18+i*.055);let1(i,0,(1-iBack(p))*-jh*.5,iC(p*2.5),.7+.3*iBack(p))});
  const p=iP(t,1.15,1.5);if(p>0){const s=.2+.8*iBack(p);x.save();x.globalAlpha=iC(p*4);x.translate(cx,cy);x.rotate((1-iBack(p))*-.3);x.scale(s,s);x.drawImage(A.F,-sw/2,-sh/2,sw,sh);x.restore()}}
 else if(a==='spray'){ // 스프레이로 뿌리며 나타나고 물감이 흐름
  const p=iP(t,.02,.42);if(p>0){x.save();x.globalAlpha=iOut(p);x.drawImage(A.J,jx,jy,w,jh);x.globalCompositeOperation='source-atop';x.restore();const q=iP(t,.1,.6),X=jx-w*.3+q*w*1.6;if(q>0&&q<1){x.save();x.beginPath();x.rect(jx,jy,w,jh);x.clip();const G=x.createLinearGradient(X-w*.18,0,X+w*.18,0);G.addColorStop(0,'#0000');G.addColorStop(.5,'#000c');G.addColorStop(1,'#0000');x.fillStyle=G;x.fillRect(jx,jy,w,jh);x.restore()}}
  const q=iP(t,.42,1.12);if(q>0){const B=A._b=A._b||document.createElement('canvas'),bw=Math.max(2,Math.round(sw)),bh=Math.max(2,Math.round(sh*1.5));if(B.width!==bw||B.height!==bh){B.width=bw;B.height=bh}const y=B.getContext('2d');y.globalCompositeOperation='source-over';y.clearRect(0,0,bw,bh);y.fillStyle='#fff';
   const N=54,n=Math.ceil(q*N);for(let k=0;k<n;k++){const v=k/N,X=v*bw*1.04,Y=bh*.33+Math.sin(v*24)*bh*.24,R=bh*.27*Math.min(1,(q*N-k)/3+.25);const G=y.createRadialGradient(X,Y,0,X,Y,R*1.5);G.addColorStop(0,'#fff');G.addColorStop(.6,'#fffd');G.addColorStop(1,'#fff0');y.fillStyle=G;y.beginPath();y.arc(X,Y,R*1.5,0,7);y.fill()}if(q>=1){y.fillStyle='#fff';y.fillRect(0,0,bw,bh)}
   y.globalCompositeOperation='source-in';y.drawImage(A.F,0,0,bw,sh);x.drawImage(B,sx,sy);
   if(q<1){const X=sx+q*sw*1.04,Y=sy+sh*1.5*.33+Math.sin(q*24)*sh*1.5*.24;for(let k=0;k<44;k++){const an=iR(k+Math.floor(t*60)*7)*6.283,d=Math.pow(iR(k*3+Math.floor(t*60)),.7)*sh*.75;blob(X+Math.cos(an)*d,Y+Math.sin(an)*d,(.6+iR(k)*2.2)*u,.75)}}
   for(let k=0;k<6;k++){const s=.66+k*.08,d=iOut(iP(t,s,s+.6)),X=sx+sw*[.1,.27,.42,.58,.73,.88][k],Y=sy+sh*.82,l=sh*(.22+iR(k+5)*.45)*d;if(d>0){x.strokeStyle=A.c;x.lineCap='round';x.lineWidth=(2.4+iR(k)*2.4)*u;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y+l);x.stroke();blob(X,Y+l,(2.2+iR(k)*2)*u)}}}}
 else if(a==='neon'){ // 네온 간판이 깜박이다 켜짐
  const N=A.neon=A.neon||(()=>{const R=6;return{o:A.letters.map(m=>introEdge(m,R,'#fff')),g:introGlow(A.J,'#cfd6ff',60),s:introGlow(A.S,A.c,70),so:introEdge(A.S,4,A.c)}})(),P=.12,fl=(s,d,z)=>{const p=iP(t,s,s+d);return p<=0?0:p>=1?1:iR(Math.floor(p*6)+z)>.42?.9:.25};
  const G=(k,X,Y,ww,hh,al)=>{if(al<=0)return;x.globalAlpha=al;x.drawImage(k,X-ww*P,Y-ww*P,ww*(1+2*P),hh+ww*2*P)},on=fl(.95,.22,9),sc=fl(.55,.3,31);
  [0,3,2,4,1].forEach((i,k)=>{const q=fl(.06+k*.09,.26,k*13);if(q>0){x.globalAlpha=q*(1-on*.6);x.drawImage(N.o[i],jx-w*.012,jy-w*.012,w*1.024,jh+w*.024)}});
  const r=iP(t,.55,1.3);if(r>0){const g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,w*.95);g.addColorStop(0,A.c);g.addColorStop(1,'#0000');x.globalAlpha=.13*r*sc;x.fillStyle=g;x.fillRect(0,0,W,H)}
  G(N.g,jx,jy,w,jh,on*.75);if(on){x.globalAlpha=on;x.drawImage(A.J,jx,jy,w,jh)}
  G(N.s,sx,sy,sw,sh,sc*(.75+.15*Math.sin(t*9)));if(sc){x.globalAlpha=sc;x.drawImage(A.F,sx,sy,sw,sh)}
  /* 바닥에 비친 빛 */x.save();x.translate(0,(jy+h)*2+h*.16);x.scale(1,-1);G(N.s,sx,sy,sw,sh,sc*.16);x.restore()}
 else if(a==='beam'){ // 가는 빛 한 줄이 벌어지며 로고가 드러남
  const z=1+.1*(1-iOut(iP(t,.25,1.6))),my=jy+h*.42,o=iOut(iP(t,.36,.86)),l=iOut(iP(t,.02,.4)),fade=1-iP(t,.4,.85);
  x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-W/2,-H/2);if(o>0){x.save();x.beginPath();x.rect(0,my-h*.75*o,W,h*1.5*o);x.clip();x.globalAlpha=.25+.75*o;x.drawImage(A.J,jx,jy,w,jh);x.restore()}
  const q=iIO(iP(t,.72,1.25)),e=sx-sw*.05+q*sw*1.15;if(q>0){x.save();x.beginPath();x.rect(0,0,e,H);x.clip();x.drawImage(A.F,sx,sy,sw,sh);x.restore()}x.restore();
  x.globalCompositeOperation='lighter';const fl=(X,Y,L,T,al,c)=>{if(al<=0||L<=0)return;x.save();x.translate(X,Y);x.scale(L,T);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fff');g.addColorStop(.18,c);g.addColorStop(1,'#0000');x.globalAlpha=al;x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()};
  if(fade>0){for(const d of o>0?[-1,1]:[0])fl(W/2,my+d*h*.75*o,W*.62*l,(5+10*l)*u,fade,A.c);fl(W/2,my,w*.22*l,w*.1*l,fade*(1-o)*.9,A.c)}
  if(q>0&&q<1){const v=Math.sin(q*Math.PI);fl(e,cy,w*.34,9*u,v,A.c);fl(e,cy,11*u,sh*.95,v,A.c);fl(e,cy,w*.07,w*.07,v,A.c)}
  x.globalCompositeOperation='source-over'}
 else if(a==='flip'){ // 악보가 넘어가고 마지막 펼침이 로고가 됨
  const B=A.book=A.book||introBook(A),bw=Math.min(W*.86,H*1.02),pw=bw/2,ph=pw*1.36,zz=iIO(iP(t,1.12,1.62)),fz=w/(bw*.8),s=1+(fz-1)*zz,n=6,bg=1-zz;
  const g=x.createRadialGradient(W/2,H*.45,0,W/2,H*.45,Math.max(W,H)*.7);g.addColorStop(0,'#3a3a44');g.addColorStop(1,'#101014');x.globalAlpha=bg*iP(t,0,.12);x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=1;
  const en=iOut(iP(t,0,.3));x.save();x.translate(W/2,H/2+(1-en)*H*.25);x.scale(s*(.9+.1*en),s*(.9+.1*en));x.globalAlpha=iP(t,0,.14);const at=k=>.16+k*.125,th=k=>iIO(iP(t,at(k),at(k)+.36))*Math.PI;
  /* 종이 한 장: 세로로 잘게 나눠 원근을 줌 */const im=(k,side)=>k>=n?B.end[side]:B.pg[(k*2+side)%B.pg.length],leaf=(k,a0)=>{const c=Math.cos(a0),sn=Math.sin(a0),S=18,back=c<0,m=back?im(k+1,0):im(k,1);for(let i=0;i<S;i++){const j=back?S-1-i:i,u0=i/S,X0=pw*u0*c,X1=pw*(i+1)/S*c,K=1+.22*sn*(u0+.5/S),hh=ph*K;const L=Math.min(X0,X1)*K,wd=Math.abs(X1-X0)*K+1;x.drawImage(m,j*m.width/S,0,m.width/S,m.height,L,-hh/2,wd,hh)}x.fillStyle='#000';const q=x.globalAlpha;x.globalAlpha=q*.42*sn;const K=1+.22*sn;x.beginPath();x.moveTo(0,-ph/2);x.lineTo(pw*c*K,-ph*K/2);x.lineTo(pw*c*K,ph*K/2);x.lineTo(0,ph/2);x.fill();x.globalAlpha=q};
  let L=0,R=n;for(let k=0;k<n;k++){const v=th(k);if(v>=Math.PI)L=k+1}for(let k=n-1;k>=0;k--)if(th(k)<=0)R=k;
  x.drawImage(im(L,0),-pw,-ph/2,pw+.6,ph);x.drawImage(im(R,1),-.3,-ph/2,pw+.3,ph);
  const mv=[];for(let k=0;k<n;k++){const v=th(k);if(v>0&&v<Math.PI)mv.push([k,v])}mv.filter(q=>q[1]>Math.PI/2).forEach(q=>leaf(...q));mv.filter(q=>q[1]<=Math.PI/2).reverse().forEach(q=>leaf(...q));
  const sd=x.createLinearGradient(-pw*.12,0,pw*.12,0);sd.addColorStop(0,'#0000');sd.addColorStop(.5,'#0006');sd.addColorStop(1,'#0000');x.globalAlpha*=1-iP(t,.85,1.1);x.fillStyle=sd;x.fillRect(-pw*.12,-ph/2,pw*.24,ph);x.restore();
  if(zz>=1){x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,W,H);x.drawImage(A.J,jx,jy,w,jh);x.drawImage(A.F,sx,sy,sw,sh)}}
 else if(a==='dots'){ // 흩어진 빛 알갱이가 소용돌이치며 모여 로고가 됨
  const D=A.dots=A.dots||introDots(A),s=w/D.w,e=iP(t,1.12,1.4),R=Math.hypot(W,H)*.55;if(e<1){const b={};for(let i=0;i<D.p.length;i++){const[X,Y,c]=D.p[i],d=iR(i)*.34,p=iIO(iP(t,.04+d,.78+d)),q=1-p,an=iR(i+900)*6.283+q*2.6,r=(.25+iR(i+300)*.9)*R,gx=jx+X*s,gy=jy+Y*s,k=q*q*(3-2*q),px=gx*(1-k)+(W/2+Math.cos(an)*r)*k,py=gy*(1-k)+(H/2+Math.sin(an)*r*.75)*k,z=s*(.62+.5*Math.sin(p*Math.PI)*iR(i+60)*2);(b[c]=b[c]||[]).push(px,py,z)}
   x.globalAlpha=iP(t,0,.2)*(1-e);for(const c of[0,1]){x.fillStyle=c?A.c:'#fff';x.beginPath();const v=b[c]||[];for(let i=0;i<v.length;i+=3){x.moveTo(v[i]+v[i+2],v[i+1]);x.arc(v[i],v[i+1],v[i+2],0,6.3)}x.fill()}}
  if(e>0){x.globalAlpha=iOut(e);x.drawImage(A.J,jx,jy,w,jh);x.drawImage(A.F,sx,sy,sw,sh);const f=1-iP(t,1.2,1.6);if(f>0){A.dg=A.dg||introGlow(A.S,A.c,70);x.globalAlpha=f*.9*iOut(e);x.drawImage(A.dg,sx-sw*.12,sy-sw*.12,sw*1.24,sh+sw*.24)}}}
 else if(a==='type'){ // 큰 글자 띠가 엇갈려 흐르고, 색 판이 쓸고 지나가며 로고만 남음
  const q=iIO(iP(t,.58,1.02)),sl=H*.28,X=-sl+(W+sl*2+w*.35)*q,cut=(e,l)=>{x.beginPath();if(l){x.moveTo(-1,0);x.lineTo(e+sl/2,0);x.lineTo(e-sl/2,H);x.lineTo(-1,H)}else{x.moveTo(e+sl/2,0);x.lineTo(W+1,0);x.lineTo(W+1,H);x.lineTo(e-sl/2,H)}x.closePath()};
  if(q<1){x.save();if(q>0){cut(X);x.clip()}x.translate(W/2,H/2);x.rotate(-.13);const z=1.12-.12*iOut(iP(t,0,.6));x.scale(z,z);const D=Math.hypot(W,H),rh=Math.max(H,W)*.145,N=Math.ceil(D/rh/2)+1,mv=iOut(iP(t,0,.95));
   for(let r=-N;r<=N;r++){const o=(r&1)!==0,m=o?A.S:A.J,hh=rh*(o?.84:.66),ww=hh*m.width/m.height,gp=rh*.38,st=ww+gp,en=iOut(iP(t,Math.abs(r)*.03,Math.abs(r)*.03+.25)),dx=(r%2?1:-1)*(mv*D*.34+(1-en)*D*.5),x0=((dx%st)+st)%st;x.globalAlpha=en*(o?1:.94);for(let k=-Math.ceil(D/2/st)-1;k<=Math.ceil(D/2/st);k++)x.drawImage(m,k*st+x0,r*rh-hh/2,ww,hh)}x.restore()}
  if(q>0){x.save();cut(X-w*.35,1);x.clip();x.fillStyle='#000';x.fillRect(0,0,W,H);x.restore();if(q<1){x.fillStyle=A.c;x.beginPath();x.moveTo(X+sl/2,0);x.lineTo(X+sl/2-w*.35,0);x.lineTo(X-sl/2-w*.35,H);x.lineTo(X-sl/2,H);x.fill()}
   x.save();cut(X-w*.35,1);x.clip();for(let i=0;i<5;i++){const p=iOut(iP(t,.7+i*.05,1.08+i*.05));x.save();x.beginPath();x.rect(0,jy-2,W,jh+4);x.clip();let1(i,0,(1-p)*jh*1.1,p>0?1:0);x.restore()}x.restore();
   const v=iIO(iP(t,1.0,1.42));if(v>0){const a1=sx-sw*.04,wd=sw*1.08,L=a1+wd*iP(v,.5,1),E=a1+wd*iP(v,0,.5);if(v>.5){x.save();x.beginPath();x.rect(0,0,v>=1?W:L,H);x.clip();x.drawImage(A.F,sx,sy,sw,sh);x.restore()}if(v<1){x.fillStyle=A.c;x.fillRect(L,sy-sh*.02,E-L,sh*1.04)}}}}
 else{ // 이퀄라이저 막대가 들썩이다 로고로 맞춰짐
  const n=40,p=iIO(iP(t,.55,1.05)),B=w*1.0/n,al=iP(t,0,.12);for(let k=0;k<n;k++){const e=Math.abs(Math.sin(t*9+k*.55)*.6+Math.sin(t*15+k*1.3)*.4),H0=(.12+e*.88)*jh*1.25*iOut(iP(t,.0+k*.004,.25+k*.004)),o=1-iP(p,.35,.95),X=jx+k*B,base=jy+jh;if(o>0){x.globalAlpha=al*o;x.fillStyle=k%5===0?A.c:'#fff';const hh=H0*(1-p)+jh*p*.96;x.fillRect(X+B*.16,base-hh,B*.68,hh)}
   const m=iP(p,.15+k/n*.35,.6+k/n*.35);if(m>0){x.globalAlpha=m;const dy=(1-iBack(m))*jh*(k%2?.55:-.55);x.save();x.beginPath();x.rect(X,jy-jh*1.2,B+1,jh*3.4);x.clip();x.drawImage(A.J,jx,jy+dy,w,jh);x.restore()}}x.globalAlpha=1;
  const N=26,b=sw/N;for(let k=0;k<N;k++){const q=iP(t,.9+k*.012,1.2+k*.012);if(q<=0)continue;x.save();x.globalAlpha=iC(q*2);x.beginPath();x.rect(sx+k*b,sy-sh,b+1,sh*3.4);x.clip();x.drawImage(A.F,sx,sy+(1-iBack(q))*sh*(k%2?.8:-.8),sw,sh);x.restore()}}
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1}
/* 상자 안에서 되풀이해 보여 주기(고르는 창). 멈추는 함수를 돌려줌 */
function introLoop(cv,a,get,off=0){let on=true,A=null,key='';const t0=performance.now()-off*1000,T=INTRO_A.find(q=>q[0]===a)[2]+.9;const f=async()=>{if(!on||!cv.isConnected&&performance.now()-t0>2000)return;const g=get();if(g.d+g.c!==key){key=g.d+g.c;introArt(g.d,g.c).then(k=>{if(g.d+g.c===key)A=k}).catch(()=>{})}const D=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*D),h=Math.round(cv.clientHeight*D);const B=cv.getBoundingClientRect();if(w&&h&&B.bottom>0&&B.top<innerHeight){if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(A)introDraw(cv.getContext('2d'),w,h,A,a,((performance.now()-t0)/1000)%T)}requestAnimationFrame(f)};f();return()=>{on=false}}
/* 로고가 완성되고 잠깐 머문 뒤 검은 막이 위로 걷힘. 첫 화면이 아직이면 준비될 때까지 조금 더 머묾 */
function introPlay(d,c,el,a=introGet().a){if(!el){el=document.createElement('div');el.className='intro';document.body.append(el)}window.INTRO=1;const T=INTRO_A.find(q=>q[0]===a)[2],cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';el.replaceChildren(cv);let t0=0,out=0,end=false;
 const f=()=>{if(end)return;end=true;clearTimeout(dead);el.remove();window.INTRO=0};const dead=setTimeout(f,9000);el.onclick=()=>{if(t0&&performance.now()-t0>250)f()};
 introArt(d,c).then(A=>{const x=cv.getContext('2d',{alpha:false}),size=()=>{const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight,D=Math.min(2,devicePixelRatio||1,Math.sqrt(3.2e6/(w*h)));cv.width=Math.round(w*D);cv.height=Math.round(h*D)};size();addEventListener('resize',size,{once:true});introDraw(iCv(64,48).getContext('2d'),64,48,A,a,T);
  const step=n=>{if(end)return;if(!t0)t0=n;const t=(n-t0)/1000;if(!out)introDraw(x,cv.width,cv.height,A,a,t);if(!out&&t>T&&(window.READY||t>T+1.6))out=n;if(out){const p=iC((n-out)/360);el.style.transform=`translateY(${-101*iIO(p)}%)`;if(p>=1)return f()}requestAnimationFrame(step)};
  const go=()=>requestAnimationFrame(()=>requestAnimationFrame(step));el.dataset.go=1;if(document.hidden)document.addEventListener('visibilitychange',go,{once:true});else go()}).catch(f)}
/* 앱을 켤 때마다. 자동 업데이트로 새로 열린 때만 건너뜀 */
(()=>{const el=document.getElementById('intro');let up=false;try{up=!!localStorage.getItem('jplescore.up')}catch(e){}if(up){el.remove();window.INTRO=0;return}const c=introGet();introPlay(c.d,c.c,el,c.a);
 /* 뒤에 오래 두었다가 첫 화면으로 돌아왔을 때도(악보를 보는 중에는 안 나옴) */
 let off=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){off=Date.now();return}const z=off;off=0;if(z&&Date.now()-z>120000&&!window.INTRO&&typeof V!=='undefined'&&!V.on&&!document.querySelector('.modal')&&!(typeof APP!=='undefined'&&APP.busy)){const q=introGet();introPlay(q.d,q.c,null,q.a)}})})();
