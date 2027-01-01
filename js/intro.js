/* 켤 때 나오는 인트로. 그림이 다 준비된 뒤에 움직이기 시작함 */
const INTRO_D=[['brush',2.95,'붓'],['knewave',2.506,'굵은 붓'],['splash',2.538,'스플래시'],['graf',2.841,'그래피티'],['marker',3.012,'마커'],['pen',2.532,'펜']],INTRO_C=['#d2ff3c','#ffffff','#ff6a4d','#a78bff','#5cc8ff','#ffc83d'];
/* 움직임 다섯 가지: [이름표, 이름, 초] */
const INTRO_A=[['brush','붓으로 쓰기',1.75],['slam','내리찍기',1.6],['staff','오선과 음표',1.95],['spray','스프레이',1.85],['eq','이퀄라이저',1.7]];
const introGet=()=>{let c={};try{c=JSON.parse(localStorage.getItem('jplescore.logo')||'{}')}catch(e){}return{d:INTRO_D.some(d=>d[0]===c.d)?c.d:'graf',c:INTRO_C.includes(c.c)?c.c:'#ffc83d',a:INTRO_A.some(a=>a[0]===c.a)?c.a:'brush'}};
/* 그림을 미리 색칠해 두고 캔버스 한 장에 시간으로 그림. CSS 움직임을 쓰지 않아 패드의 '동작 줄이기'가 켜져 있어도 똑같이 나옴 */
const introImg=(()=>{const M={};return u=>M[u]||(M[u]=new Promise((r,j)=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>{delete M[u];j()};m.src=u}))})();
const introTint=(m,c,W)=>{const k=document.createElement('canvas');k.width=W;k.height=Math.round(W*m.naturalHeight/m.naturalWidth);const x=k.getContext('2d');x.drawImage(m,0,0,k.width,k.height);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,k.width,k.height);return k};
/* 글자 다섯 개로 나눈 자리 */
const INTRO_L=[[[0,0],[.235,0],[.235,1],[0,1]],[[.24,0],[.347,0],[.347,.27],[.24,.27]],[[.24,.27],[.347,.27],[.347,0],[.558,0],[.558,1],[.24,1]],[[.558,0],[.752,0],[.752,1],[.558,1]],[[.752,0],[1,0],[1,1],[.752,1]]];
async function introArt(d,c){const[a,b,o]=await Promise.all(['logo.png',`logo/${d}.png`,`logo/${d}-c.png`].map(introImg));
 const J=introTint(a,'#fff',1000),S=introTint(b,c,1000),O=introTint(o,'#000',1000),F=document.createElement('canvas');F.width=S.width;F.height=S.height;const x=F.getContext('2d');x.drawImage(O,0,0,F.width,F.height);x.drawImage(S,0,0);
 const letters=INTRO_L.map(q=>{const k=document.createElement('canvas');k.width=J.width;k.height=J.height;const y=k.getContext('2d');y.beginPath();q.forEach((p,i)=>y[i?'lineTo':'moveTo'](p[0]*k.width,p[1]*k.height));y.clip();y.drawImage(J,0,0);return k});
 return{J,F,letters,r:S.width/S.height,c}}
const iC=v=>v<0?0:v>1?1:v,iP=(t,a,b)=>iC((t-a)/(b-a)),iOut=v=>1-Math.pow(1-v,3),iIO=v=>v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2,iBack=v=>1+2.4*Math.pow(v-1,3)+1.4*Math.pow(v-1,2),iR=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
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
 else{ // 이퀄라이저 막대가 들썩이다 로고로 맞춰짐
  const n=40,p=iIO(iP(t,.55,1.05)),B=w*1.0/n,al=iP(t,0,.12);for(let k=0;k<n;k++){const e=Math.abs(Math.sin(t*9+k*.55)*.6+Math.sin(t*15+k*1.3)*.4),H0=(.12+e*.88)*jh*1.25*iOut(iP(t,.0+k*.004,.25+k*.004)),o=1-iP(p,.35,.95),X=jx+k*B,base=jy+jh;if(o>0){x.globalAlpha=al*o;x.fillStyle=k%5===0?A.c:'#fff';const hh=H0*(1-p)+jh*p*.96;x.fillRect(X+B*.16,base-hh,B*.68,hh)}
   const m=iP(p,.15+k/n*.35,.6+k/n*.35);if(m>0){x.globalAlpha=m;const dy=(1-iBack(m))*jh*(k%2?.55:-.55);x.save();x.beginPath();x.rect(X,jy-jh*1.2,B+1,jh*3.4);x.clip();x.drawImage(A.J,jx,jy+dy,w,jh);x.restore()}}x.globalAlpha=1;
  const N=26,b=sw/N;for(let k=0;k<N;k++){const q=iP(t,.9+k*.012,1.2+k*.012);if(q<=0)continue;x.save();x.globalAlpha=iC(q*2);x.beginPath();x.rect(sx+k*b,sy-sh,b+1,sh*3.4);x.clip();x.drawImage(A.F,sx,sy+(1-iBack(q))*sh*(k%2?.8:-.8),sw,sh);x.restore()}}
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1}
/* 상자 안에서 되풀이해 보여 주기(고르는 창). 멈추는 함수를 돌려줌 */
function introLoop(cv,a,get,off=0){let on=true,A=null,key='';const t0=performance.now()-off*1000,T=INTRO_A.find(q=>q[0]===a)[2]+.9;const f=async()=>{if(!on||!cv.isConnected&&performance.now()-t0>2000)return;const g=get();if(g.d+g.c!==key){key=g.d+g.c;introArt(g.d,g.c).then(k=>{if(g.d+g.c===key)A=k}).catch(()=>{})}const D=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*D),h=Math.round(cv.clientHeight*D);if(w&&h){if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(A)introDraw(cv.getContext('2d'),w,h,A,a,((performance.now()-t0)/1000)%T)}requestAnimationFrame(f)};f();return()=>{on=false}}
/* 로고가 완성되고 잠깐 머문 뒤 검은 막이 위로 걷힘. 첫 화면이 아직이면 준비될 때까지 조금 더 머묾 */
function introPlay(d,c,el,a=introGet().a){if(!el){el=document.createElement('div');el.className='intro';document.body.append(el)}window.INTRO=1;const T=INTRO_A.find(q=>q[0]===a)[2],cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';el.replaceChildren(cv);let t0=0,out=0,end=false;
 const f=()=>{if(end)return;end=true;clearTimeout(dead);el.remove();window.INTRO=0};const dead=setTimeout(f,9000);el.onclick=()=>{if(t0&&performance.now()-t0>250)f()};
 introArt(d,c).then(A=>{const x=cv.getContext('2d',{alpha:false}),size=()=>{const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight,D=Math.min(2,devicePixelRatio||1,Math.sqrt(3.2e6/(w*h)));cv.width=Math.round(w*D);cv.height=Math.round(h*D)};size();addEventListener('resize',size,{once:true});
  const step=n=>{if(end)return;if(!t0)t0=n;const t=(n-t0)/1000;if(!out)introDraw(x,cv.width,cv.height,A,a,t);if(!out&&t>T&&(window.READY||t>T+1.6))out=n;if(out){const p=iC((n-out)/360);el.style.transform=`translateY(${-101*iIO(p)}%)`;if(p>=1)return f()}requestAnimationFrame(step)};
  const go=()=>requestAnimationFrame(()=>requestAnimationFrame(step));el.dataset.go=1;if(document.hidden)document.addEventListener('visibilitychange',go,{once:true});else go()}).catch(f)}
/* 앱을 켤 때마다. 자동 업데이트로 새로 열린 때만 건너뜀 */
(()=>{const el=document.getElementById('intro');let up=false;try{up=!!localStorage.getItem('jplescore.up')}catch(e){}if(up){el.remove();window.INTRO=0;return}const c=introGet();introPlay(c.d,c.c,el,c.a);
 /* 뒤에 오래 두었다가 첫 화면으로 돌아왔을 때도(악보를 보는 중에는 안 나옴) */
 let off=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){off=Date.now();return}const z=off;off=0;if(z&&Date.now()-z>120000&&!window.INTRO&&typeof V!=='undefined'&&!V.on&&!document.querySelector('.modal')&&!(typeof APP!=='undefined'&&APP.busy)){const q=introGet();introPlay(q.d,q.c,null,q.a)}})})();
