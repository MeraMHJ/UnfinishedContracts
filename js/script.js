document.querySelectorAll('.lt').forEach(e=>{e.textContent=(LOREM+LOREM).slice(0,+e.dataset.n||200)});

const $=id=>document.getElementById(id);
// ---- text from content.js ----
const setT=(s,t)=>{const e=document.querySelector(s);if(e&&t!=null)e.textContent=t};
setT('#disc h1',CONTENT.disclaimer.title);setT('#disc p',CONTENT.disclaimer.body);setT('#agree',CONTENT.disclaimer.button);
setT('#t1 p',CONTENT.tutorial.rooms);setT('#t1 .btn',CONTENT.tutorial.button);setT('#t2 span',CONTENT.tutorial.drag);
setT('#openCab',CONTENT.cabinetLabel);setT('.door .pl span',CONTENT.doorLabel);
setT('.modal p',CONTENT.doorConfirm);setT('#sign',CONTENT.doorSign);
document.querySelectorAll('.note').forEach((n,i)=>{const c=CONTENT.notes[i];if(c)n.querySelector('h3').textContent=c.title});
// wrap each page's artwork in a fixed-ratio stage that only scales uniformly
['r0','r2','r3','cabv','docv'].forEach(id=>{const el=$(id),st=document.createElement('div');st.className='stage';[...el.children].filter(c=>!c.classList.contains('back-btn')).forEach(c=>st.appendChild(c));el.appendChild(st)});
const folderTxt=document.querySelector('#r0 .lt');
(function(){const w = ("Wibisono Meridian\nA private equity firm that is frequently seen in ‘incidents’ with… less than obvious causes. You’d think they were cursed, with the amount of ‘failed’ projects they’re present at.").split(' ');const lines=[];let l='';w.forEach(x=>{if((l+' '+x).trim().length>36){lines.push(l);l=x}else l=(l+' '+x).trim()});folderTxt.textContent='';lines.slice(0,15).forEach((t,i)=>{const s=document.createElement('span');s.className='ln';s.textContent=t;s.style.setProperty('--i',i);folderTxt.appendChild(s)})})();
function playFolder(){folderTxt.classList.remove('go');void folderTxt.offsetWidth;folderTxt.classList.add('go')}
const rooms=[...document.querySelectorAll('.room')];
// ---- images from content.js (empty path = keep placeholder shape) ----
const IMG_TARGETS={room1:'#r0 .stage',room2:'#pan',room3:'#r2 .stage',room4:'#r3 .stage',cabinetView:'#cabv .stage',documentView:'#docv .stage',folder:'.folder',cabinet:'.cab',cabinetShelf:'.shelf',door:'.door',file:'.pf',memo:'.note',memoLarge:'.bignote',document:'.sheet',documentCard:'.cd'};
Object.entries(IMAGES).forEach(([k,url])=>{if(!url||!IMG_TARGETS[k])return;document.querySelectorAll(IMG_TARGETS[k]).forEach(e=>{e.classList.add('has-img');e.style.backgroundImage='url("'+url+'")'})});
let cur=0,busy=false,seen2=false;

function openOv(id){$(id).classList.add('show');document.body.classList.add('lock')}
function closeOv(id){
  $(id).classList.remove('show');
  if(!document.querySelector('.ov.show'))document.body.classList.remove('lock');
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeOv(b.dataset.close));
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openOv(b.dataset.open));

// disclaimer -> main page
$('agree').onclick=()=>{
  $('disc').classList.add('out');
  $('app').classList.add('in');
  setTimeout(()=>{$('disc').style.display='none';openOv('t1')},1300);
};

// looping room navigation
function go(d){
  if(busy||document.body.classList.contains('lock'))return;
  busy=true;
  const n=(cur+d+rooms.length)%rooms.length,a=rooms[cur],b=rooms[n];
  b.style.transition='none';b.style.transform=`translateX(${d*100}%)`;b.classList.add('on');
  void b.offsetWidth;
  b.style.transition='';
  a.style.transform=`translateX(${-d*100}%)`;b.style.transform='translateX(0)';
  cur=n;
  setTimeout(()=>{a.classList.remove('on');busy=false;if(n===0)playFolder();if(n===1){place();if(!seen2){seen2=true;showHint()}}},680);
}
$('prev').onclick=()=>go(-1);
$('next').onclick=()=>go(1);
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});

// room 3 and 4 actions
$('openCab').onclick=()=>openOv('cabv');
$('door').onclick=()=>openOv('conf');
$('sign').onclick=e=>{e.preventDefault();if(CONTENT.gameUrl&&CONTENT.gameUrl!=='#')window.open(CONTENT.gameUrl,'_blank','noopener');else alert('Placeholder: set gameUrl in content.js')};

// corkboard: drag to pan
const pan=$('pan'),r1=$('r1');
let K=1,px=0,py=0,sx,sy,ox,oy,dragging=false;
function clamp(){
  const minX=Math.min(0,r1.clientWidth-pan.offsetWidth*K),minY=Math.min(0,r1.clientHeight-pan.offsetHeight*K);
  px=Math.max(minX,Math.min(0,px));py=Math.max(minY,Math.min(0,py));
  pan.style.transform=`translate(${px}px,${py}px) scale(${K})`;
}
function place(){
  const pts=['n1','n2','n3'].map(id=>{const n=$(id);return [n.offsetLeft+n.offsetWidth/2,n.offsetTop]});
  $('line').setAttribute('points',[pts[0],pts[1],pts[2]].map(p=>p.join(',')).join(' '));
  const s=$('strings');s.setAttribute('viewBox',`0 0 ${pan.offsetWidth} ${pan.offsetHeight}`);
  clamp();
}
function center(){px=(r1.clientWidth-pan.offsetWidth*K)/2;py=(r1.clientHeight-pan.offsetHeight*K)/2;clamp()}
function fit(){K=Math.min(innerWidth/1000,innerHeight/712);document.documentElement.style.setProperty('--k',K);pan.style.width=Math.max(1700,innerWidth/K*1.5)+'px';pan.style.height=Math.max(1210,innerHeight/K*1.5)+'px';place()}
fit();center();
pan.addEventListener('pointerdown',e=>{dragging=true;sx=e.clientX;sy=e.clientY;ox=px;oy=py;pan.classList.add('drag');pan.setPointerCapture(e.pointerId)});
pan.addEventListener('pointermove',e=>{if(!dragging)return;px=ox+e.clientX-sx;py=oy+e.clientY-sy;clamp()});
['pointerup','pointercancel'].forEach(t=>pan.addEventListener(t,()=>{dragging=false;pan.classList.remove('drag')}));
addEventListener('resize',fit);
document.querySelector('[data-close="t1"]').addEventListener('click',()=>setTimeout(playFolder,350));
// click outside the artwork closes a popuap page
['cabv','docv','noteov','conf'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target===e.currentTarget||e.target.classList.contains('stage'))closeOv(id)}));
// memos open as bigger notes (a tap, not a drag)
function openNote(n){const i=[...document.querySelectorAll('.note')].indexOf(n),c=CONTENT.notes[i]||{},a=LOREM.indexOf('Ut enim'),z=LOREM.indexOf('Excepteur'),paras=(c.body&&c.body.length)?c.body:[LOREM.slice(0,a),LOREM.slice(a,z),LOREM.slice(z)];const b=$('bn');b.innerHTML='<i class="pin"></i><h3></h3>';b.querySelector('h3').textContent=n.querySelector('h3').textContent;paras.forEach(t=>{const p=document.createElement('p');p.textContent=t;b.appendChild(p)});openOv('noteov')}
let startNote=null,downX=0,downY=0;
pan.addEventListener('pointerdown',e=>{startNote=e.target.closest('.note');downX=e.clientX;downY=e.clientY});
pan.addEventListener('pointerup',e=>{if(startNote&&Math.hypot(e.clientX-downX,e.clientY-downY)<6)openNote(startNote);startNote=null});
document.querySelectorAll('.note').forEach(n=>{n.tabIndex=0;n.setAttribute('role','button');n.addEventListener('keydown',e=>{if(e.key==='Enter')openNote(n)})});
function showHint(){const h=$('t2');h.classList.add('show');setTimeout(()=>h.classList.remove('show'),4500)}
pan.addEventListener('pointerdown',()=>setTimeout(()=>$('t2').classList.remove('show'),1200));
// spotlight follows the mouse on desktop
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const v=$('vig');v.style.setProperty('--mx',e.clientX+'px');v.style.setProperty('--my',e.clientY+'px')});
