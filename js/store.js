/* 저장소(IndexedDB) · 파일 저장 · 공통 도구 */
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I=(n,c='')=>`<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),clone=o=>JSON.parse(JSON.stringify(o));
const DB=(()=>{let db=null,mem=null;const ST=['scores','files','notes','sets'];
 const open=()=>new Promise(r=>{const no=()=>{mem={};ST.forEach(s=>mem[s]=new Map());r()};try{const q=indexedDB.open('jplescore',1);q.onupgradeneeded=()=>ST.forEach(s=>q.result.createObjectStore(s,{keyPath:'id'}));q.onsuccess=()=>{db=q.result;keep();r()};q.onerror=no;q.onblocked=no}catch(e){no()}});
 const keep=()=>{const d=db;d.onclose=()=>{if(db===d)db=null};d.onversionchange=()=>{d.close();if(db===d)db=null}};
 /* 뒤에 오래 두면 저장소 연결이 끊길 수 있음(아이패드). 한 번 다시 이어서 저장 */
 const again=()=>new Promise((r,j)=>{const q=indexedDB.open('jplescore');q.onsuccess=()=>{db=q.result;keep();r()};q.onerror=()=>j(q.error)});
 const run=async(s,m,f)=>{for(let k=0;;k++)try{if(!db)await again();return await tx(s,m,f)}catch(e){if(k||e?.name==='QuotaExceededError'||e?.name==='DataCloneError')throw e;try{db&&db.close()}catch(x){}db=null}};
 const tx=(s,m,f)=>new Promise((r,j)=>{const t=db.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>r(q&&q.result);t.onerror=t.onabort=()=>j(t.error)});
 return{open,get temp(){return!!mem},all:s=>mem?Promise.resolve([...mem[s].values()]):run(s,'readonly',o=>o.getAll()),get:(s,k)=>mem?Promise.resolve(mem[s].get(k)):run(s,'readonly',o=>o.get(k)),
  put:(s,v)=>(mem?Promise.resolve(void mem[s].set(v.id,v)):run(s,'readwrite',o=>o.put(v))).catch(e=>{toast(e&&e.name==='QuotaExceededError'?'기기 저장 공간이 부족해 저장하지 못했어요':'저장하지 못했어요. 다시 시도해 주세요');throw e}),
  del:(s,k)=>mem?Promise.resolve(void mem[s].delete(k)):run(s,'readwrite',o=>o.delete(k))}})();
const LS='jplescore.',DEFS={name:'',half:false,mode:'auto',finger:false,night:false,next:['ArrowRight','ArrowDown','PageDown','Enter',' '],prev:['ArrowLeft','ArrowUp','PageUp'],auto:true,sort:'recent',view:'grid',pen:{c:'#e0262e',w:2,hc:'#ffd400',hw:12}};
let SET={...DEFS};try{SET={...DEFS,...JSON.parse(localStorage.getItem(LS+'set')||'{}')}}catch(e){}
/* 1.8의 다크모드 단추를 없애면서 한 번 꺼 둠(보기 메뉴에서 다시 켤 수 있음) */
try{if(!localStorage.getItem(LS+'dk19')){SET.night=false;localStorage.setItem(LS+'dk19','1');localStorage.setItem(LS+'set',JSON.stringify(SET))}}catch(e){}
/* 글상자 기본 크기가 20에서 12포인트로 바뀜: 예전에 기억해 둔 크기는 한 번만 비움 */
try{if(!localStorage.getItem(LS+'tx12')){if(SET.pen)delete SET.pen.ts;localStorage.setItem(LS+'tx12','1');localStorage.setItem(LS+'set',JSON.stringify(SET))}}catch(e){}
const saveSet=()=>{try{localStorage.setItem(LS+'set',JSON.stringify(SET))}catch(e){}};
let toastT;function toast(m,act,fn){const t=$('toast');t.textContent=m;if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{t.classList.remove('on');fn()};t.append(b)}t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),act?6000:2800)}
let dl=null;const inFrame=!!(window.claude&&window.claude.use);if(inFrame)window.claude.use('downloads').then(d=>dl=d).catch(()=>{});
/* 보내기: 기기의 공유 창(카톡 · 메시지 · 파일에 저장)을 엶 */
const canSend=f=>!inFrame&&!!navigator.canShare&&navigator.canShare({files:f});
async function sendFiles(files,label){files=files.map(f=>new File([f],f.name.normalize('NFC').replace(/[\\/:*?"<>|#&]/g,' ').trim(),{type:f.type}));
 if(!canSend(files)){for(const f of files){if(!await saveFile(f.name,f))return false;if(files.length>1)await new Promise(r=>setTimeout(r,400))}return true}
 const ios=/iP(ad|hone|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 return new Promise(r=>{let v=false;const m=modal('보낼 준비가 됐어요',`<p><b>${esc(label||files[0].name)}</b>${files.length>1?`<br><span class="hint">그림 ${files.length}장</span>`:''}</p><button class="btn pri" id="sdG" style="width:100%;min-height:54px">${I('share')}카톡 · 메시지로 보내기</button>${ios?'<p class="hint" style="margin:12px 0 0">이어서 나오는 창에서 카카오톡, 메시지, AirDrop, [파일에 저장]을 고를 수 있어요.</p>':`<button class="btn" id="sdS" style="width:100%;margin-top:8px">${I('download')}이 기기에 저장</button>`}`,{cls:'sm',onclose:()=>r(v)});
  m.$('#sdG').onclick=async()=>{try{await navigator.share({files});v=true;m.close()}catch(e){if(e.name!=='AbortError')toast('공유 창을 열지 못했어요')}};if(m.$('#sdS'))m.$('#sdS').onclick=()=>{for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}v=true;m.close()}})}
async function saveFile(name,blob){name=name.replace(/[\\/:*?"<>|#&]/g,' ').trim();
 if(inFrame){if(!dl){toast('이 화면에서는 저장이 막혀 있어요. Claude에 로그인한 뒤 열어 주세요');return false}
  try{await dl.save({filename:name,data:blob});return true}catch(e){if(e&&e.code!=='declined')toast('저장하지 못했어요. 브라우저에서 다시 열어 주세요');return false}}
 const f=new File([blob],name,{type:blob.type||'application/octet-stream'});if(navigator.canShare&&navigator.canShare({files:[f]})&&/iP|Android/.test(navigator.userAgent+(navigator.maxTouchPoints>1?'iP':''))){try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false;if(e.name==='NotAllowedError')return new Promise(r=>{let v=false;const m=modal('파일이 준비됐어요',`<p>${esc(name)}</p>`,{cls:'sm',foot:`<button class="btn pri" id="shG">${I('share')}저장 · 보내기</button>`,onclose:()=>r(v)});m.$('#shG').onclick=async()=>{try{await navigator.share({files:[f]});v=true}catch(e){}m.close()}})}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);return true}
const sha=async b=>{try{return[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;const u=new Uint8Array(b);for(let i=0;i<u.length;i++)h=(h*33^u[i])>>>0;return'h'+h+'_'+u.length}};
/* 창 */
function modal(title,html,o={}){const d=document.createElement('div');d.className='modal';d.innerHTML=`<div class="mbox ${o.cls||''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="ib" data-x aria-label="닫기">${I('x')}</button></header><div class="mbody">${html}</div>${o.foot?`<footer>${o.foot}</footer>`:''}</div>`;document.body.append(d);$('toast').classList.remove('on');if(typeof backArm==='function')backArm();
 d.close=()=>{d.remove();o.onclose&&o.onclose()};d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()});d.$=s=>d.querySelector(s);return d}
const ask=(title,msg,ok='확인',red)=>new Promise(r=>{let v=false;const m=modal(title,`<p>${esc(msg)}</p>`,{cls:'sm',foot:`<button class="btn" data-x>취소</button><button class="btn ${red?'red':'pri'}" id="askOk">${esc(ok)}</button>`,onclose:()=>r(v)});m.$('#askOk').onclick=()=>{v=true;m.close()}});

/* Esc: 맨 위 창부터 닫음 */
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.isComposing)return;const m=[...document.querySelectorAll('.modal')].pop();if(m){e.preventDefault();e.stopImmediatePropagation();m.close()}},true);
