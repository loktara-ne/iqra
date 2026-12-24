()=>{const W=innerWidth,out=[];const nm=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''));
const path=e=>{let p=e,a=[];while(p&&p!==document.body&&a.length<3){a.unshift(nm(p));if(p.id)break;p=p.parentElement}return a.join('>')};
const tops=[...document.querySelectorAll('.sheet.on .box,.lis.on,.rd.on,.ovl.on,#poche.on')].filter(e=>e.getBoundingClientRect().width>0);
const root=tops.length?tops[tops.length-1]:document.body;
const cs=new Map(),C=e=>{let c=cs.get(e);if(!c){c=getComputedStyle(e);cs.set(e,c)}return c};
const seen=new Set(),add=(t,e,x)=>{const k=t+' '+path(e);if(seen.has(k))return;seen.add(k);out.push(k+' '+x+' «'+(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,36)+'»')};
const vis=e=>{if(e.checkVisibility&&!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true,contentVisibilityAuto:true}))return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
if(!tops.length&&document.documentElement.scrollWidth>W+1)out.push('PAGE plus large que l’écran '+document.documentElement.scrollWidth+'>'+W);
if(tops.length){for(const e of [root,...root.querySelectorAll('*')]){const c=C(e);if(/auto|scroll/.test(c.overflowY)&&!/auto|scroll/.test(c.overflowX+'x')&&0)0;if(e.scrollWidth>e.clientWidth+2&&/auto|scroll/.test(c.overflowY)&&e.clientWidth>W*.6&&e.scrollHeight>e.clientHeight+2)add('DEFILE-LARGE',e,e.scrollWidth+'>'+e.clientWidth)}}
const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const rects=[];let n;const rg=document.createRange();
while(n=w.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||/^(SCRIPT|STYLE|OPTION|TEXTAREA|TITLE|DEFS|TEMPLATE)$/i.test(e.tagName)||e.closest('svg,select,.sr,[hidden]')||!vis(e))continue;
 rg.selectNodeContents(n);const rs=[...rg.getClientRects()].filter(r=>r.width>1&&r.height>1);if(!rs.length)continue;
 if(n.nodeValue.trim().length<70&&!e.closest('.ar,.qtx,.pbody')&&rs.length>1){const v=n.nodeValue,re=/[^\s\-–·\/'’]{2,}/g;let m;while(m=re.exec(v)){rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);const q=[...rg.getClientRects()].filter(r=>r.width>1);if(q.length>1&&Math.abs(q[0].top-q[q.length-1].top)>6)(getComputedStyle(e).hyphens==='auto'&&m[0].length>7)||add('MOT-CASSE',e,m[0])}rg.selectNodeContents(n)}
 const L=Math.min(...rs.map(r=>r.left)),R=Math.max(...rs.map(r=>r.right)),T=Math.min(...rs.map(r=>r.top)),B=Math.max(...rs.map(r=>r.bottom));
 // zone de coupe la plus proche
 let p=e,hscroll=false,done=false;while(p&&p!==document.documentElement){const c=C(p),pr=p.getBoundingClientRect();
  if(/auto|scroll/.test(c.overflowX)&&p.scrollWidth>p.clientWidth+2&&p.scrollHeight<=p.clientHeight+12){hscroll=true;break}
  if(c.overflowX!=='visible'&&(R>pr.right+2||L<pr.left-2)){if(c.textOverflow==='ellipsis'||C(e).textOverflow==='ellipsis')add('TRONQUE',p,'');else add('COUPE',p,Math.round(Math.max(R-pr.right,pr.left-L))+'px');done=true;break}
  if(c.overflowY==='hidden'&&!/auto|scroll/.test(c.overflowX)&&p.clientHeight<innerHeight*.8&&(B>pr.bottom+6)&&c.webkitLineClamp==='none'){add('COUPE-BAS',p,Math.round(B-pr.bottom)+'px');done=true;break}
  // texte qui sort de sa carte ou de son bouton
  if(!done&&(p.tagName==='BUTTON'||c.borderLeftWidth!=='0px'||c.backgroundColor!=='rgba(0, 0, 0, 0)')&&pr.width>0&&c.display!=='inline'){if(R>pr.right+1.5||L<pr.left-1.5){add('DEBORDE',p,Math.round(Math.max(R-pr.right,pr.left-L))+'px');done=true}else if(p.tagName==='BUTTON'&&(B-pr.bottom>4||pr.top-T>4)&&!e.closest('.ar')&&!e.classList.contains('ar')){add('DEBORDE-V',p,Math.round(Math.max(B-pr.bottom,pr.top-T))+'px');done=true}}
  p=p.parentElement}
 if(!hscroll&&(R>W+1||L<-1)&&!done)add('HORS-ECRAN',e,Math.round(L)+'..'+Math.round(R));
 const inFixed=!!e.closest('nav.tabs,header.top,.top,#toast,#updBar,[class*=float],.player');
 const rset=document.querySelector('#rSet.on');if(rset&&!rset.contains(e))continue;if(!inFixed&&!hscroll)for(const r of rs)rects.push([e,r.left,r.top+r.height*.22,r.right,r.bottom-r.height*.22])}
// textes qui se chevauchent
rects.sort((a,b)=>a[2]-b[2]);for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length&&rects[j][2]<rects[i][4];j++){const a=rects[i],b=rects[j];if(a[0]===b[0]||a[0].contains(b[0])||b[0].contains(a[0]))continue;const ox=Math.min(a[3],b[3])-Math.max(a[1],b[1]),oy=Math.min(a[4],b[4])-Math.max(a[2],b[2]);if(ox>3&&oy>3){let q=a[0],st=false;for(const z of[a[0],b[0]]){q=z;while(q&&q!==root){if(/sticky|fixed/.test(C(q).position)){st=true;break}q=q.parentElement}}if(!st)add('CHEVAUCHE',a[0],'avec '+path(b[0])+' '+(b[0].textContent||'').trim().slice(0,20))}}
// boutons trop petits pour le doigt
for(const e of root.querySelectorAll('button,a[href],select,input[type=checkbox]')){if(!vis(e))continue;const r=e.getBoundingClientRect();if((r.width<30||r.height<30)&&!e.closest('p'))add('PETIT',e,Math.round(r.width)+'x'+Math.round(r.height)+' '+(e.getAttribute('aria-label')||''))}
return out}
