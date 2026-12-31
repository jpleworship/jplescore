/* 글상자에 쓰는 무료 글꼴(SIL OFL · Apache). 고를 때 불러오고, 목록은 작은 미리보기 글꼴로 */
/* 셋째 값: 1 한글 · 0 영어 · 2 목록에는 없지만 예전 글상자를 위해 남겨 둔 것 */
const TF=[["montserrat","Montserrat",0],["poppins","Poppins",0],["roboto","Roboto",0],["oswald","Oswald",0],["bebasneue","Bebas Neue",0],["anton","Anton",0],["playfairdisplay","Playfair Display",0],["robotoslab","Roboto Slab",0],["pacifico","Pacifico",0],["permanentmarker","Permanent Marker",0],["blackhansans","검은고딕",1],["dohyeon","도현체",1],["jua","주아체",1],["gasoekone","가석체",1],["bagelfatone","베이글",1],["gothica1","고딕 A1",1],["nanumgothic","나눔고딕",1],["nanummyeongjo","나눔명조",1],["gowundodum","고운돋움",1],["gowunbatang","고운바탕",1],["songmyung","송명체",1],["hahmlet","함렛",1],["orbit","오르빗",1],["sunflower","해바라기",1],["gugi","구기체",1],["stylish","스타일리시",1],["yeonsung","연성체",1],["nanumpenscript","나눔손글씨 펜",1],["nanumbrushscript","나눔손글씨 붓",1],["eastseadokdo","동해독도",1],["gaegu","개구체",1],["himelody","하이멜로디",1],["gamjaflower","감자꽃",1],["poorstory","서툰이야기",1],["dongle","동글",1],["archivoblack","Archivo Black",2],["righteous","Righteous",2],["abrilfatface","Abril Fatface",2],["dmserifdisplay","DM Serif Display",2],["cinzel","Cinzel",2],["mrdafoe","Mr Dafoe",2],["sacramento","Sacramento",2],["greatvibes","Great Vibes",2],["caveatbrush","Caveat Brush",2],["rocksalt","Rock Salt",2]];
const tfP={},tfOk={};
const tfGet=(id,pv)=>{const k=id+(pv?'-p':'');return tfP[k]||(tfP[k]=(async()=>{try{const f=new FontFace((pv?'JP-':'JF-')+id,`url(fonts/t/${k}.woff2)`,{weight:'100 900'});document.fonts.add(f);await f.load();tfOk[k]=1}catch(e){delete tfP[k]}})())};
const tfName=id=>(TF.find(f=>f[0]===id)||[0,'프리텐다드'])[1];
const tfCss=o=>`${o.it?'italic ':''}${o.bd===0?500:700} 100px ${o.f?`"JF-${o.f}",`:''}Pretendard,sans-serif`;
const tfNeed=L=>[...new Set((L||[]).filter(o=>o.t==='t'&&o.f&&!tfOk[o.f]).map(o=>o.f))];
const tfC=document.createElement('canvas').getContext('2d');
const TXP=.12,TXL={k:'',v:null};
/* 상자 너비가 정해져 있으면 그 안에서 줄을 바꿈(띄어쓴 곳에서, 한 낱말이 길면 글자에서) */
const txLines=o=>{const v=String(o.v||' ');if(!o.bw)return v.split('\n');const css=tfCss(o),k=css+'|'+o.bw+'|'+o.s+'|'+!!tfOk[o.f]+'|'+v;if(TXL.k===k)return TXL.v;tfC.font=css;const W=(o.bw-2*TXP*o.s)/o.s*100,w=t=>tfC.measureText(t).width,out=[];
 for(const l of v.split('\n')){let c='';for(const t of l.match(/\s+|[^\s-]+-?|-/g)||['']){if(!c||w(c+t.trimEnd())<=W){if(!c&&w(t)>W){for(const ch of t){if(c&&w(c+ch)>W){out.push(c);c=''}c+=ch}}else c+=t;continue}if(/^\s/.test(t)){c+=t;continue}out.push(c.trimEnd());c='';if(w(t)>W){for(const ch of t){if(c&&w(c+ch)>W){out.push(c);c=''}c+=ch}}else c=t}out.push(c.trimEnd()||c)}
 TXL.k=k;TXL.v=out;return out};
const TXH='내용을 입력하세요',txW=o=>{if(o.bw)return o.bw-2*TXP*o.s;tfC.font=tfCss(o);if(!String(o.v||''))return tfC.measureText(TXH).width/100*o.s;return Math.max(.6,...txLines(o).map(l=>tfC.measureText(l).width/100))*o.s};
const txH=o=>Math.max(o.bh||0,o.s*1.3*txLines(o).length),txDy=o=>(txH(o)-o.s*1.3*txLines(o).length)/2;
function fontDlg(cur,done){const row=([id,n,k])=>`<button class="fo ${id===(cur||'')?'on':''}" data-f="${id}"><span style="font-family:'JP-${id}',Pretendard">${n} <em>${k?'주 은혜 놀라와':'Amazing Grace'}</em></span></button>`;
 const m=modal('글꼴',`<div class="seg" style="margin-bottom:8px"><button data-g="1" class="on">한글 글꼴</button><button data-g="0">영어 글꼴</button></div><div id="fL"></div>`,{cls:'sm'});
 const dr=g=>{m.$('#fL').innerHTML=`<button class="fo ${cur?'':'on'}" data-f=""><span>프리텐다드(기본) <em>${g?'주 은혜 놀라와':'Amazing Grace'}</em></span></button>`+TF.filter(f=>f[2]===g).map(row).join('');m.querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('on',+b.dataset.g===g));TF.forEach(f=>f[2]===g&&tfGet(f[0],1));m.querySelectorAll('[data-f]').forEach(b=>b.onclick=async()=>{const id=b.dataset.f;m.close();if(id)await tfGet(id);done(id)});m.querySelector('.fo.on')?.scrollIntoView({block:'center'})};
 m.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>dr(+b.dataset.g));const c=TF.find(f=>f[0]===cur);dr(c?c[2]%2:1)}
