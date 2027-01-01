/* 앱 설치 · 오프라인 · 업데이트 (악보 내용은 기기 밖으로 나가지 않음) */
const APP={ok:!inFrame&&'serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!/claude|anthropic/.test(location.hostname),ready:false,wait:null,prompt:null,hide:false};
const isApp=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();APP.prompt=e;appBan()});
addEventListener('appinstalled',()=>{APP.prompt=null;appBan();toast('설치했어요. 홈 화면의 제이플스코어로 열어 주세요')});
function appBan(){const b=$('ban');if(!b)return;b.hidden=true;if(!APP.ok)return;
 if(APP.wait){b.innerHTML=`<span><b>새 버전이 나왔어요</b><small>악보와 필기는 그대로 있어요</small></span><button class="btn pri" id="bnU">업데이트</button>`;b.hidden=false;$('bnU').onclick=doUpdate;return}
 if(!isApp()&&!APP.hide){b.innerHTML=`<span><b>앱으로 설치해 주세요</b><small>설치한 뒤 악보를 넣으면 인터넷 없이도 쓸 수 있어요</small></span>${APP.prompt?'<button class="btn" id="bnG">방법</button>':''}<button class="btn pri" id="bnI">${APP.prompt?'설치':'설치 방법'}</button><button class="ib" id="bnX" aria-label="닫기">${I('x')}</button>`;b.hidden=false;$('bnI').onclick=install;if($('bnG'))$('bnG').onclick=guideDlg;$('bnX').onclick=()=>{APP.hide=true;appBan()}}}
/* 그림으로 보는 홈 화면 추가 방법 */
function guideDlg(){const m=modal('홈 화면에 추가하기','<div id="gdB"></div>',{cls:'lg',foot:`<button class="btn" id="gdS">${I('share')}이 방법 보내기</button>`});GUIDE.mount(m.$('#gdB'));m.$('#gdS').onclick=async()=>{const u='https://jpleworship.github.io/jplescore/guide.html';try{if(navigator.share)await navigator.share({title:'제이플스코어 설치 방법',url:u});else{await navigator.clipboard.writeText(u);toast('안내 주소를 복사했어요')}}catch(e){if(e.name!=='AbortError')toast(u)}}}
async function install(){if(APP.prompt){const p=APP.prompt;APP.prompt=null;p.prompt();try{await p.userChoice}catch(e){}appBan();return}
 guideDlg()}
/* 새 버전이 있으면 알아서 바꿈. 악보를 보거나 무언가 하는 중이면 첫 화면으로 돌아왔을 때 */
let autoT;function autoUp(){clearTimeout(autoT);if(!APP.wait||going)return;if(V.on||window.INTRO||(typeof MT!=='undefined'&&MT.on)||document.querySelector('.modal')||APP.busy||document.activeElement===$('q')||document.hidden){autoT=setTimeout(autoUp,1500);return}try{localStorage.setItem('jplescore.up','1')}catch(e){}doUpdate()}
let going=false;function doUpdate(){if(!APP.wait)return;going=true;toast('업데이트하는 중이에요');APP.wait.postMessage('SKIP')}
function appRows(){if(!APP.ok)return'';return`<div class="grh">앱</div>${APP.prompt&&!isApp()?`<button class="opt" id="apI">${I('device-ipad')}<span><b>앱으로 설치하기</b><small>홈 화면에서 바로 열 수 있어요</small></span></button>`:''}<button class="opt" id="apG">${I('info-circle')}<span><b>설치 방법</b><small>그림으로 보고 다른 사람에게 보낼 수 있어요</small></span></button><button class="opt" id="apU">${I('download')}<span><b>업데이트 확인</b><small>v${VERS[0][0]} · ${APP.ready?'인터넷 없이 쓸 준비가 됐어요':'앱 파일을 기기에 받는 중이에요'}</small></span></button>`}
function bindApp(m){if(!APP.ok)return;m.$('#apG').onclick=()=>{m.close();guideDlg()};if(m.$('#apI'))m.$('#apI').onclick=()=>{m.close();install()};
 navigator.storage?.estimate?.().then(e=>{if(APP.ready&&m.isConnected)m.$('#apU small').textContent=`v${VERS[0][0]} · 인터넷 없이 쓸 준비가 됐어요 · ${(e.usage/1048576).toFixed(0)}MB 사용`}).catch(()=>{});
 m.$('#apU').onclick=async()=>{const s=m.$('#apU small');if(!navigator.onLine){s.textContent='인터넷에 연결한 뒤 다시 눌러 주세요';return}s.textContent='확인하는 중이에요';try{const r=await navigator.serviceWorker.getRegistration();await r.update();if(r.installing)await new Promise(f=>{const w=r.installing;w.addEventListener('statechange',()=>/installed|activated|redundant/.test(w.state)&&f());setTimeout(f,60000)});if(r.waiting){APP.wait=r.waiting;m.close();appBan();doUpdate()}else s.textContent=`v${VERS[0][0]} · 최신 버전이에요`}catch(e){s.textContent='확인하지 못했어요. 잠시 뒤 다시 눌러 주세요'}}}
/* 파일을 넣고 내보내는 동안에는 업데이트로 새로 열지 않음 */
addEventListener('load',()=>{const g=f=>async(...a)=>{APP.busy=(APP.busy||0)+1;try{return await f(...a)}finally{APP.busy--}};importFiles=g(importFiles);importPack=g(importPack);pack=g(pack)});
if(APP.ok)addEventListener('load',async()=>{try{if(localStorage.getItem('jplescore.up')){localStorage.removeItem('jplescore.up');toast(`v${VERS[0][0]}로 업데이트했어요`)}}catch(e){}try{const had=!!navigator.serviceWorker.controller,r=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});
 const seen=w=>{if(w&&navigator.serviceWorker.controller){APP.wait=w;appBan();autoUp()}};if(r.waiting)seen(r.waiting);
 r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&r.active)seen(w)})});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(going)location.reload()});
 await navigator.serviceWorker.ready;APP.ready=true;if(!had)toast('인터넷 없이 쓸 준비가 됐어요');
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)r.update().catch(()=>{})})}catch(e){console.warn(e)}});

/* 안드로이드 뒤로 가기: 앱을 끄지 않고 열린 창 → 필기 → 악보 순서로 닫음(아이패드는 화면 끝을 쓸어 넘기는 동작과 겹쳐 쓰지 않음) */
const backUse=APP.ok&&/Android/.test(navigator.userAgent);function backArm(){if(backUse&&!history.state?.j)try{history.pushState({j:1},'')}catch(e){}}
const anyOpen=()=>document.querySelector('.modal')||V.on;
if(backUse)addEventListener('popstate',()=>{const m=[...document.querySelectorAll('.modal')].pop();if(m)m.close();else if($('panel'))closePanel();else if($('met'))metHide();else if(V.on)V.mode!=='view'?setMode('view'):closeView();else return;if(anyOpen())backArm()});
