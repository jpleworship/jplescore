/* 블루투스 페달 · 키보드 · 리모컨: 어떤 신호로 오든 쪽 넘김으로 */
const PED={last:'',t:0,down:0,seen:new Set(),test:null};
const PKN={' ':'스페이스',Enter:'엔터',Tab:'탭',ArrowRight:'→',ArrowLeft:'←',ArrowDown:'↓',ArrowUp:'↑',PageDown:'Page Down',PageUp:'Page Up',MediaTrackNext:'다음 곡',MediaTrackPrevious:'이전 곡',WheelNext:'굴림 ↓',WheelPrev:'굴림 ↑'},pedN=k=>PKN[k]||k;
/* 기기마다 다른 이름을 하나로 */
const pedKey=e=>{const k=e.key,M={Right:'ArrowRight',Left:'ArrowLeft',Down:'ArrowDown',Up:'ArrowUp',Spacebar:' ',UIKeyInputRightArrow:'ArrowRight',UIKeyInputLeftArrow:'ArrowLeft',UIKeyInputDownArrow:'ArrowDown',UIKeyInputUpArrow:'ArrowUp',UIKeyInputPageDown:'PageDown',UIKeyInputPageUp:'PageUp',NumpadEnter:'Enter'};if(M[k])return M[k];if(k&&k!=='Unidentified'&&k!=='Process')return k;return{13:'Enter',32:' ',33:'PageUp',34:'PageDown',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',176:'MediaTrackNext',177:'MediaTrackPrevious'}[e.keyCode]||e.code||''};
const PED_NO=/^(Shift|Control|Alt|Meta|CapsLock|Fn|Escape|Dead|Unidentified|F\d+|AudioVolume.*|Hangul.*|Lang\d)$|^$/;
/* 신호 하나. 처리했으면 true */
function pedal(k){const now=performance.now();if(k===PED.last&&now-PED.t<70)return true;PED.last=k;PED.t=now;
 if(PED.test){PED.test(k);return true}
 if(!V.on||document.querySelector('.modal'))return false;
 const nx=SET.next.includes(k)||k==='MediaTrackNext'||k==='WheelNext',pv=SET.prev.includes(k)||k==='MediaTrackPrevious'||k==='WheelPrev';
 if(nx||pv){PED.seen.add(k);go(nx?1:-1);
  // 스페이스와 엔터로 나눠 보내는 페달: 둘 다 '다음'이면 물어봄
  if(nx&&(k===' '||k==='Enter')&&PED.seen.has(' ')&&PED.seen.has('Enter')&&SET.next.includes(' ')&&SET.next.includes('Enter')&&!SET.ped2){SET.ped2=1;saveSet();toast(`페달 두 개가 모두 다음 장이에요`,`${pedN(k)}를 이전 장으로`,()=>pedSet(k,'prev'))}
  return true}
 if(V.mode!=='view'||(SET.pedx||[]).includes(k)||PED_NO.test(k))return false;pedAsk(k);return true}
function pedSet(k,w){const o=w==='next'?'prev':'next';SET[o]=SET[o].filter(x=>x!==k);if(!SET[w].includes(k))SET[w]=[...SET[w],k];SET.pedx=(SET.pedx||[]).filter(x=>x!==k);saveSet()}
/* 처음 보는 신호면 그 자리에서 바로 정함 */
function pedAsk(k){const m=modal('새 페달 신호',`<p style="margin:0">방금 <b>${esc(pedN(k))}</b> 신호가 왔어요. 어디에 쓸까요?</p>`,{cls:'sm',foot:`<button class="btn" id="pkX">쓰지 않기</button><button class="btn" id="pkP">이전 장</button><button class="btn pri" id="pkN">다음 장</button>`});m.$('#pkX').onclick=()=>{SET.pedx=[...(SET.pedx||[]),k];saveSet();m.close()};m.$('#pkP').onclick=()=>{pedSet(k,'prev');m.close();go(-1)};m.$('#pkN').onclick=()=>{pedSet(k,'next');m.close();go(1)}}
/* 단추를 누른 뒤에도 페달 신호가 화면으로 오도록 초점을 되찾아 둠 */
const pedType=e=>e&&e.id!=='pedC'&&(/^(TEXTAREA|SELECT)$/.test(e.tagName)||e.tagName==='INPUT'&&!/^(range|checkbox|button)$/.test(e.type)||e.isContentEditable);
function pedFocus(){if(!V.on||document.hidden||document.querySelector('.modal'))return;const a=document.activeElement;if(pedType(a))return;if(SET.pedw&&V.mode==='view')return pedCatch();$('pedC')?.remove();const v=$('view');if(a===v)return;v.tabIndex=-1;try{window.focus();v.focus({preventScroll:true})}catch(e){}}
/* 넓게 받기: 일부 페달은 아이패드에서 키 이벤트가 오지 않고 글자칸에만 전해짐 → 보이지 않는 글자칸의 커서 움직임으로 알아냄 */
const PCT='0\n'.repeat(41),PCM=40;
function pedCatch(){let c=$('pedC');if(!c){c=document.createElement('textarea');c.id='pedC';c.setAttribute('inputmode','none');c.setAttribute('aria-hidden','true');c.autocomplete='off';c.spellcheck=false;c.tabIndex=-1;c.value=PCT;document.body.append(c);c.oninput=()=>{const v=c.value;c.value=PCT;c.setSelectionRange(PCM,PCM);if(v.length>PCT.length)pedal(v.split('\n').length>PCT.split('\n').length?'Enter':' ')}}if(document.activeElement!==c){c.focus({preventScroll:true});c.setSelectionRange(PCM,PCM)}}
document.addEventListener('selectionchange',()=>{const c=$('pedC');if(!c||document.activeElement!==c||c.value!==PCT)return;const s=c.selectionStart;if(s===PCM&&c.selectionEnd===PCM)return;c.setSelectionRange(PCM,PCM);const d=Math.abs(s-PCM);pedal(d===1?(s>PCM?'ArrowRight':'ArrowLeft'):d<=3?(s>PCM?'ArrowDown':'ArrowUp'):s>PCM?'PageDown':'PageUp')});
for(const k of['pageshow','focus','online'])addEventListener(k,()=>setTimeout(pedFocus,60));document.addEventListener('visibilitychange',()=>setTimeout(pedFocus,120));
document.addEventListener('click',()=>setTimeout(pedFocus,30));document.addEventListener('pointerup',()=>setTimeout(pedFocus,30));
/* 뗄 때만 신호를 보내는 페달 */
addEventListener('keyup',e=>{const k=pedKey(e);if(performance.now()-PED.down<1500||pedType(e.target)||e.ctrlKey||e.metaKey)return;if(PED.test||SET.next.includes(k)||SET.prev.includes(k)||/^Media/.test(k)){if(pedal(k))e.preventDefault()}});
/* 게임패드 · 셔터처럼 잡히는 리모컨 */
let gpOn=0;const gpWas={};function gpLoop(){if(!gpOn)return;try{for(const g of navigator.getGamepads()){if(!g)continue;const N=[0,5,7,13,15],P=[1,2,4,6,12,14],f=L=>L.some(i=>g.buttons[i]?.pressed),n=f(N)||g.axes[0]>.6,p=f(P)||g.axes[0]<-.6,w=gpWas[g.index]||'',s=n?'n':p?'p':'';if(s&&s!==w)pedal(s==='n'?'ArrowRight':'ArrowLeft');gpWas[g.index]=s}}catch(e){}requestAnimationFrame(gpLoop)}
addEventListener('gamepadconnected',()=>{if(!gpOn){gpOn=1;gpLoop()}});addEventListener('gamepaddisconnected',()=>{if(![...navigator.getGamepads()].some(Boolean))gpOn=0});
/* 굴림(스크롤)으로 보내는 페달: 한 번 굴리면 한 장 */
let whS=0,whT=0,whL=0;function pedWheel(e){const n=performance.now(),d=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(n-whT>220){whS=0;whL=0}whT=n;whS+=d*(e.deltaMode===1?30:e.deltaMode===2?600:1);if(!whL&&Math.abs(whS)>=45){whL=1;pedal(whS>0?'WheelNext':'WheelPrev')}}
/* 설정 창: 밟으면 바로 보여 줌 */
function pedDlg(done){let want='';const m=modal('블루투스 페달',`<div class="pdt" id="pT" role="status"><i></i><span>페달을 밟아 보세요. 신호가 오면 여기에 나와요</span></div>
 <div class="row"><button class="btn" data-w="prev">이전 페달 정하기</button><button class="btn pri" data-w="next">다음 페달 정하기</button></div>
 <p class="hint" id="pS" style="margin:12px 0"></p>
 <label class="opt"><span><b>넓게 받기</b><small>위에 신호가 안 나올 때만 켜세요. 켠 뒤 악보를 한 번 눌러 주세요</small></span><input type="checkbox" id="pW" ${SET.pedw?'checked':''}></label>
 <h3 style="margin:16px 0 0;font-size:16px">신호가 안 나오면</h3><ol class="pdh"><li>아이패드 <b>설정 → 손쉬운 사용 → 키보드 → 전체 키보드 접근</b>을 꺼 주세요.</li><li>페달의 모드를 <b>Page Up / Page Down</b>이나 화살표로 바꿔 보세요.</li><li>블루투스 설정에서 페달이 <b>연결됨</b>인지 확인하고, 이 앱으로 돌아와 화면을 한 번 눌러 주세요.</li></ol><button class="btn" id="pD">처음 설정으로</button>`,{cls:'sm',onclose(){PED.test=null;setTimeout(pedFocus,50)}});
 const T=m.$('#pT'),s=()=>m.$('#pS').innerHTML=`다음 장: ${SET.next.map(k=>esc(pedN(k))).join(', ')}<br>이전 장: ${SET.prev.map(k=>esc(pedN(k))).join(', ')}`;s();let tm;
 PED.test=k=>{if(PED_NO.test(k))return;if(want){pedSet(k,want);want='';s();done&&done();m.querySelectorAll('[data-w]').forEach(b=>b.classList.remove('onb'))}const w=SET.next.includes(k)||/Next$/.test(k)?'다음 장':SET.prev.includes(k)||/Prev/.test(k)?'이전 장':'아직 정하지 않은 신호';T.querySelector('span').textContent=`신호 받음: ${pedN(k)} · ${w}`;T.classList.add('hit');clearTimeout(tm);tm=setTimeout(()=>T.classList.remove('hit'),500)};
 m.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{want=b.dataset.w;m.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('onb',x===b));T.querySelector('span').textContent=`${want==='next'?'다음':'이전'} 장으로 쓸 페달을 밟아 주세요`;b.blur();if(SET.pedw)pedCatch()});
 m.$('#pW').onchange=e=>{SET.pedw=e.target.checked;saveSet();if(SET.pedw)pedCatch();else $('pedC')?.remove()};if(SET.pedw)pedCatch();
 m.$('#pD').onclick=()=>{SET.next=DEFS.next.slice();SET.prev=DEFS.prev.slice();SET.pedx=[];SET.ped2=0;SET.pedw=false;m.$('#pW').checked=false;$('pedC')?.remove();saveSet();s();done&&done();T.querySelector('span').textContent='처음 설정으로 돌렸어요'}}
