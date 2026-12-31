/* 앱 설치 · 오프라인 · 업데이트 (악보 내용은 기기 밖으로 나가지 않음) */
const APP={ok:!inFrame&&'serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!/claude|anthropic/.test(location.hostname),ready:false,wait:null,prompt:null,hide:false};
const isIOS=/iP(ad|hone|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isApp=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();APP.prompt=e;appBan()});
addEventListener('appinstalled',()=>{APP.prompt=null;appBan();toast('설치했어요. 홈 화면의 제이플스코어로 열어 주세요')});
function appBan(){const b=$('ban');if(!b)return;b.hidden=true;if(!APP.ok)return;
 if(APP.wait){b.innerHTML=`<span><b>새 버전이 나왔어요</b><small>악보와 필기는 그대로 있어요</small></span><button class="btn pri" id="bnU">업데이트</button>`;b.hidden=false;$('bnU').onclick=doUpdate;return}
 if(!isApp()&&!APP.hide){b.innerHTML=`<span><b>먼저 앱으로 설치해 주세요</b><small>설치한 뒤 악보를 넣으면 인터넷 없이도 쓸 수 있어요</small></span><button class="btn pri" id="bnI">설치</button><button class="ib" id="bnX" aria-label="닫기">${I('x')}</button>`;b.hidden=false;$('bnI').onclick=install;$('bnX').onclick=()=>{APP.hide=true;appBan()}}}
async function install(){if(APP.prompt){const p=APP.prompt;APP.prompt=null;p.prompt();try{await p.userChoice}catch(e){}appBan();return}
 modal('앱으로 설치하기',isIOS?`<ol class="steps"><li>이 화면을 <b>Safari</b>로 엽니다. 카톡에서 열렸다면 Safari로 옮겨 주세요.</li><li><b>공유 버튼</b>(네모에서 위로 나온 화살표)을 누릅니다.</li><li><b>홈 화면에 추가</b>를 누르고 <b>추가</b>를 누릅니다.</li><li>홈 화면의 <b>제이플스코어</b>를 인터넷이 될 때 한 번 엽니다. ‘인터넷 없이 쓸 준비가 됐어요’가 나오면 끝입니다.</li></ol><p class="hint">Safari와 설치한 앱은 저장 공간이 따로예요. 악보는 설치한 앱에서 넣어 주세요.</p>`:`<ol class="steps"><li>이 화면을 <b>Chrome</b>으로 엽니다.</li><li>오른쪽 위 <b>⋮</b> 메뉴를 누릅니다.</li><li><b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누릅니다.</li><li>홈 화면의 <b>제이플스코어</b>를 인터넷이 될 때 한 번 엽니다.</li></ol>`,{cls:'sm'})}
/* 새 버전이 있으면 알아서 바꿈. 악보를 보거나 무언가 하는 중이면 첫 화면으로 돌아왔을 때 */
let autoT;function autoUp(){clearTimeout(autoT);if(!APP.wait||going)return;if(V.on||window.INTRO||(typeof MT!=='undefined'&&MT.on)||document.querySelector('.modal')||APP.busy||document.activeElement===$('q')||document.hidden){autoT=setTimeout(autoUp,1500);return}try{localStorage.setItem('jplescore.up','1')}catch(e){}doUpdate()}
let going=false;function doUpdate(){if(!APP.wait)return;going=true;toast('업데이트하는 중이에요');APP.wait.postMessage('SKIP')}
function appRows(){if(!APP.ok)return'';return`<button class="opt" id="apI">${I('device-ipad')}<span><b>${isApp()?'앱으로 설치됨':'앱으로 설치하기'}</b><small id="apS">${APP.ready?'인터넷 없이 쓸 준비가 됐어요':'앱 파일을 기기에 받는 중이에요'}</small></span></button><button class="opt" id="apU">${I('download')}<span><b>업데이트 확인</b><small>지금 v${VERS[0][0]}</small></span></button>`}
function bindApp(m){if(!APP.ok)return;m.$('#apI').onclick=()=>{if(!isApp())install()};
 navigator.storage?.estimate?.().then(e=>{if(APP.ready&&m.isConnected)m.$('#apS').textContent=`인터넷 없이 쓸 준비가 됐어요 · 사용 ${(e.usage/1048576).toFixed(0)}MB`}).catch(()=>{});
 m.$('#apU').onclick=async()=>{const s=m.$('#apU small');if(!navigator.onLine){s.textContent='인터넷에 연결한 뒤 다시 눌러 주세요';return}s.textContent='확인하는 중이에요';try{const r=await navigator.serviceWorker.getRegistration();await r.update();if(r.installing)await new Promise(f=>{const w=r.installing;w.addEventListener('statechange',()=>/installed|activated|redundant/.test(w.state)&&f());setTimeout(f,60000)});if(r.waiting){APP.wait=r.waiting;m.close();appBan();doUpdate()}else s.textContent=`v${VERS[0][0]} · 최신 버전이에요`}catch(e){s.textContent='확인하지 못했어요. 잠시 뒤 다시 눌러 주세요'}}}
/* 파일을 넣고 내보내는 동안에는 업데이트로 새로 열지 않음 */
addEventListener('load',()=>{const g=f=>async(...a)=>{APP.busy=(APP.busy||0)+1;try{return await f(...a)}finally{APP.busy--}};importFiles=g(importFiles);importPack=g(importPack);pack=g(pack)});
if(APP.ok)addEventListener('load',async()=>{try{if(localStorage.getItem('jplescore.up')){localStorage.removeItem('jplescore.up');toast(`v${VERS[0][0]}로 업데이트했어요`)}}catch(e){}try{const had=!!navigator.serviceWorker.controller,r=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});
 const seen=w=>{if(w&&navigator.serviceWorker.controller){APP.wait=w;appBan();autoUp()}};if(r.waiting)seen(r.waiting);
 r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&r.active)seen(w)})});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(going)location.reload()});
 await navigator.serviceWorker.ready;APP.ready=true;if(!had)toast('인터넷 없이 쓸 준비가 됐어요');
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)r.update().catch(()=>{})})}catch(e){console.warn(e)}});
