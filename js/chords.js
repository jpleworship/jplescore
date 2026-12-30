/* 코드 악보: 조옮김 · 배치 */
(function(root){
const PCS={C:0,D:2,E:4,F:5,G:7,A:9,B:11},SHARP=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FLAT=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const KEYS=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],MKEYS=['Am','Bbm','Bm','Cm','C#m','Dm','D#m','Em','Fm','F#m','Gm','G#m'];
const FIFTH=['Gb','Db','Ab','Eb','Bb','F','C','G','D','A','E','B','F#'];
const pc=n=>{let v=PCS[n[0]];for(const c of n.slice(1)){if(c==='#'||c==='♯')v++;else if(c==='b'||c==='♭')v--;else break}return((v%12)+12)%12};
const RX=/^([A-G][#b♯♭]?)((?:maj|min|sus|add|dim|aug|alt|omit|no|m|M|°|ø|△|\+|-|\d|\(|\)|#|b|,)*)(?:\/([A-G][#b♯♭]?))?$/;
const isCh=t=>RX.test(t);
const useFlat=k=>/m$/.test(k)?['Dm','Gm','Cm','Fm','Bbm','Ebm'].includes(k):['F','Bb','Eb','Ab','Db','Gb'].includes(k);
const trCh=(c,n,fl)=>{const m=RX.exec(c);if(!m)return c;const nm=x=>(fl?FLAT:SHARP)[(pc(x)+n+120)%12];return nm(m[1])+m[2]+(m[3]?'/'+nm(m[3]):'')};
function parse(txt){const L=String(txt||'').replace(/\r/g,'').split('\n'),out=[];
 for(let i=0;i<L.length;i++){const l=L[i];const s=l.trim();if(!s){out.push({t:'gap'});continue}
  let m=/^\[([^\]]+)\]$/.exec(s)||/^\{(?:c|comment|sov|soc|start_of_\w+)?:?\s*([^}]+)\}$/.exec(s);if(m&&!isCh(m[1])){out.push({t:'sec',v:m[1]});continue}
  if(/\[[A-G][^\]]*\]/.test(l)){const seg=[];let rx=/\[([^\]]+)\]|([^\[]+)/g,q,ch='';while(q=rx.exec(l)){if(q[1]!==undefined){if(ch)seg.push({c:ch,x:''});ch=q[1]}else{seg.push({c:ch,x:q[2]});ch=''}}if(ch)seg.push({c:ch,x:''});out.push({t:'l',seg});continue}
  const tk=s.split(/\s+/);if(tk.every(t=>isCh(t)||/^[|:\-%x\d.()]+$/.test(t))&&tk.some(isCh)){const n=L[i+1],nt=n&&n.trim(),lyr=nt&&!/^\[/.test(nt)&&!nt.split(/\s+/).every(isCh);
   if(lyr){ // 가사 윗줄 코드: 칸 위치로 맞춤(한글은 2칸)
    const wid=c=>c.charCodeAt(0)>0x2e80?2:1,pos=[];let r=/\S+/g,q;while(q=r.exec(l)){let w=0;for(const c of l.slice(0,q.index))w+=wid(c);pos.push([w,q[0]])}
    const seg=[];let k=0,w=0,cur={c:'',x:''};for(const ch of n){while(k<pos.length&&pos[k][0]<=w){if(cur.c||cur.x)seg.push(cur);cur={c:pos[k][1],x:''};k++}cur.x+=ch;w+=wid(ch)}seg.push(cur);while(k<pos.length)seg.push({c:pos[k++][1],x:'  '});out.push({t:'l',seg});i++}
   else out.push({t:'l',seg:tk.map(t=>({c:t,x:'   '}))});continue}
  out.push({t:'l',seg:[{c:'',x:l}]})}
 return out}
const mc=typeof document!=='undefined'?document.createElement('canvas').getContext('2d'):null;const F='"Pretendard",sans-serif';
const LX='#151515',CX='#5a35e6';
function layout(sc,key){const k0=sc.key||'C',k=key||k0,n=(pc(k)-pc(k0)+12)%12,fl=useFlat(k),fs=sc.fs||23,cf=fs*.92,pages=[[]];let y=70;const X=64,XR=936,bot=1370;
 const put=o=>pages[pages.length-1].push(o);const brk=h=>{if(y+h>bot){pages.push([]);y=78}};
 put({x:X,y:y,f:`800 38px ${F}`,c:LX,v:sc.title||'',mw:640});put({x:XR,y:y-4,f:`800 24px ${F}`,c:CX,v:k+' 키',al:'right'});
 y+=30;put({x:X,y,f:`500 17px ${F}`,c:'#666',v:sc.artist||''});put({x:XR,y,f:`500 17px ${F}`,c:'#666',v:[k!==k0?'원래 '+k0:'',sc.bpm?sc.bpm+' BPM':'',sc.time||''].filter(Boolean).join('  ·  '),al:'right'});y+=26;
 const P=parse(sc.text);P.forEach((l,i)=>{
  if(l.t==='gap'){y+=fs*.7;return}
  if(l.t==='sec'){brk(fs*5);y+=fs*.9;mc.font=`700 ${fs*.8}px ${F}`;const w=mc.measureText(l.v).width;put({box:1,x:X,y:y-fs*.86,w:w+20,h:fs*1.2});put({x:X+10,y,f:`700 ${fs*.8}px ${F}`,c:'#fff',v:l.v});y+=fs*.55;return}
  const has=l.seg.some(s=>s.c),tx=l.seg.some(s=>s.x.trim());let H=(has?cf*1.25:0)+(tx?fs*1.4:fs*.4);brk(H);let x=X,base=y+(has?cf*1.25:0)+fs*.95;
  for(const s of l.seg){const c=s.c?trCh(s.c,n,fl):'';mc.font=`700 ${cf}px ${F}`;const cw=c?mc.measureText(c).width+8:0;mc.font=`500 ${fs}px ${F}`;
   const words=s.x.match(/\s+|\S+/g)||[''];let first=true,sx=x;
   for(const w of words){const ww=mc.measureText(w).width;if(x+Math.max(ww,first?cw:0)>XR&&x>X){y+=H;brk(H);x=X;sx=X;base=y+(has?cf*1.25:0)+fs*.95}
    if(first&&c){put({x,y:base-fs*1.02,f:`700 ${cf}px ${F}`,c:CX,v:c});sx=x}first=false;if(w.trim())put({x,y:base,f:`500 ${fs}px ${F}`,c:LX,v:w});x+=ww}
   if(x-sx<cw)x=sx+cw}
  y+=H});
 return pages}
function draw(ctx,pages,p){for(const o of pages[p]||[]){if(o.box){ctx.fillStyle='#222';ctx.beginPath();ctx.roundRect?ctx.roundRect(o.x,o.y,o.w,o.h,6):ctx.rect(o.x,o.y,o.w,o.h);ctx.fill();continue}ctx.font=o.f;ctx.fillStyle=o.c;ctx.textAlign=o.al||'left';ctx.textBaseline='alphabetic';o.mw?ctx.fillText(o.v,o.x,o.y,o.mw):ctx.fillText(o.v,o.x,o.y)}ctx.textAlign='left'}
root.CH={KEYS,MKEYS,FIFTH,pc,trCh,isCh,useFlat,parse,layout,draw};
})(window);
