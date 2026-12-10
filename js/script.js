// room viewer

const $ = id => document.getElementById(id);

const sounds = {
  bgm: new Audio('assets/bgm.mp3?v=2'),
  paper: new Audio('assets/paper swish.mp3'),
  drag: new Audio('assets/drag.mp3'),
  cabinetOpen: new Audio('assets/cabinet open.mp3'),
  cabinetClose: new Audio('assets/cabinet close.mp3'),
  doorOpen: new Audio('assets/door open.mp3'),
  doorClose: new Audio('assets/door close.mp3')
};
sounds.bgm.loop = true;
sounds.bgm.volume = 0.25;

function playSound(sound) {
  sound.currentTime = 0;
  sound.play().catch(error => console.error(`Audio playback failed for ${sound.src}`, error));
}

// folder controls
const folderButton = $('folderButton');
const folderStage = folderButton.closest('.stage');
function toggleFolder() {
  const isOpen = folderStage.classList.toggle('folder-open');
  playSound(sounds.paper);
  folderButton.setAttribute('aria-expanded', String(isOpen));
  folderButton.setAttribute('aria-label', isOpen ? 'Close folder' : 'Reveal folder contents');
}
folderButton.addEventListener('click', toggleFolder);
folderButton.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
    e.preventDefault();
    toggleFolder();
  }
});



const STAGE_W = 1000, STAGE_H = 712;   
const HINT_SECONDS = 4.5;              
const rooms = [...document.querySelectorAll('.room')];   
const pan = $('pan'), board = $('boardv');           
let K = 1;                             
let current = 0, busy = false, seenHint = false;



function fit() {
  K = Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H);
  document.documentElement.style.setProperty('--k', K);

  pan.style.width  = Math.max(1700, innerWidth  / K * 1.5) + 'px';
  pan.style.height = Math.max(1210, innerHeight / K * 1.5) + 'px';
  drawString();
}


function openPopup(id) {
  if (id === 'cabv') playSound(sounds.cabinetOpen);
  if (id === 'conf') playSound(sounds.doorOpen);
  if (id === 'docv' || id === 'noteov') playSound(sounds.paper);
  $(id).classList.add('show');
  document.body.classList.add('lock');
}
function closePopup(id) {
  if (id === 'cabv') playSound(sounds.cabinetClose);
  if (id === 'conf') playSound(sounds.doorClose);
  if (id === 'docv' || id === 'noteov') playSound(sounds.paper);
  $(id).classList.remove('show');
  if (!document.querySelector('.ov.show')) document.body.classList.remove('lock');
}
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closePopup(b.dataset.close));
document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => {
  if (b.dataset.open === 'docv') {
    const template = $(b.dataset.fileContent);
    const fileCopy = document.querySelector('#docv .file-copy');
    if (!(template instanceof HTMLTemplateElement) || !fileCopy) {
      throw new Error(`Missing file content template or container for ${b.getAttribute('aria-label')}.`);
    }
    fileCopy.replaceChildren(template.content.cloneNode(true));
  }
  if (b.dataset.open === 'docv' && b.dataset.imgOpen) {
    const sheet = document.querySelector('#docv .sheet');
    sheet.classList.add('has-img');
    sheet.style.backgroundImage = `url("${b.dataset.imgOpen}")`;
  }
  openPopup(b.dataset.open);
});

['cabv', 'docv', 'noteov', 'conf', 'boardv'].forEach(id =>
  $(id).addEventListener('click', e => {
    if (e.target === e.currentTarget || e.target.classList.contains('stage')) closePopup(id);
  }));


function showHint() {
  const h = $('t2');
  h.classList.add('show');
  setTimeout(() => h.classList.remove('show'), HINT_SECONDS * 1000);
}



$('agree').onclick = () => {
  playSound(sounds.bgm);
  $('disc').classList.add('out');    
  $('app').classList.add('in');      
  setTimeout(() => { $('disc').style.display = 'none'; openPopup('t1'); }, 1300);
};

document.querySelector('[data-close="t1"]').addEventListener('click', () => setTimeout(playFolder, 350));



$('openCab').onclick = () => openPopup('cabv');
$('openCab').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
    e.preventDefault();
    openPopup('cabv');
  }
});
$('openBoard').onclick = () => {
  playSound(sounds.drag);
  openPopup('boardv');
  centerBoard();
  drawString();
  if (!seenHint) {
    seenHint = true;
    showHint();
  }
};
$('door').onclick    = () => openPopup('conf');

$('sign').onclick = e => {
  if ($('sign').getAttribute('href') === '#') {
    e.preventDefault();
    alert('Placeholder: set the game link on the SIGN HERE link in index.html');
  }
};



function go(dir) {
  if (busy || document.body.classList.contains('lock')) return;
  playSound(sounds.drag);
  busy = true;
  const next = (current + dir + rooms.length) % rooms.length;
  const from = rooms[current], to = rooms[next];
  to.style.transition = 'none';
  to.style.transform = `translateX(${dir * 100}%)`;   
  to.classList.add('on');
  void to.offsetWidth;                                
  to.style.transition = '';
  from.style.transform = `translateX(${-dir * 100}%)`; 
  to.style.transform = 'translateX(0)';
  current = next;
  setTimeout(() => {
    from.classList.remove('on');
    busy = false;
    if (next === 0) playFolder();                      
  }, 680);
}
$('prev').onclick = () => go(-1);
$('next').onclick = () => go(1);
let roomDragStart = null;
$('app').addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || !e.target.closest('.room')) return;
  if (e.target.closest('button, [role="button"], a')) return;
  roomDragStart = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
});
document.addEventListener('pointerup', e => {
  if (!roomDragStart || e.pointerId !== roomDragStart.pointerId) return;
  const deltaX = e.clientX - roomDragStart.x;
  const deltaY = e.clientY - roomDragStart.y;
  roomDragStart = null;
  if (Math.abs(deltaX) < 60 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
  if (busy || document.body.classList.contains('lock')) return;
  go(deltaX < 0 ? 1 : -1);
});
document.addEventListener('pointercancel', () => { roomDragStart = null; });
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const openPopups = [...document.querySelectorAll('.ov.show')];
    if (openPopups.length) closePopup(openPopups[openPopups.length - 1].id);
    return;
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    go(e.key === 'ArrowLeft' ? -1 : 1);
  }
});



const folderText = $('folderText');
const folderCopy = $('folderCopy');
function prepareFolderLines() {
  const text = folderCopy.textContent.trim().replace(/\s+/g, ' ');
  const textNode = document.createTextNode(text);
  folderCopy.replaceChildren(textNode);

  const lines = [];
  const words = /\S+/g;
  let word;
  while ((word = words.exec(text))) {
    const range = document.createRange();
    range.setStart(textNode, word.index);
    range.setEnd(textNode, word.index + word[0].length);
    const top = range.getBoundingClientRect().top;
    const previousLine = lines[lines.length - 1];
    if (!previousLine || previousLine.top !== top) {
      lines.push({ top, text: word[0] });
    } else {
      previousLine.text += ' ' + word[0];
    }
  }

  folderCopy.replaceChildren(...lines.map((line, i) => {
    const element = document.createElement('span');
    element.className = 'folder-line';
    element.style.setProperty('--i', i + 1);
    element.textContent = line.text;
    return element;
  }));
  folderText.querySelector('.folder-title').style.setProperty('--i', 0);
}
prepareFolderLines();
function playFolder() {
  folderText.classList.remove('go');
  void folderText.offsetWidth;         
  folderText.classList.add('go');
}


// board position and movement
let px = 0, py = 0;                    
function clampBoard() {               
  const minX = Math.min(0, board.clientWidth  - pan.offsetWidth  * K);
  const minY = Math.min(0, board.clientHeight - pan.offsetHeight * K);
  px = Math.max(minX, Math.min(0, px));
  py = Math.max(minY, Math.min(0, py));
  pan.style.transform = `translate(${px}px,${py}px) scale(${K})`;
}
function centerBoard() {
  px = (board.clientWidth  - pan.offsetWidth  * K) / 2;
  py = (board.clientHeight - pan.offsetHeight * K) / 2;
  clampBoard();
}


function drawString() {
  const pts = [...document.querySelectorAll('.note')]
    .filter(n => n.dataset.string !== 'no')
    .map(n => [n.offsetLeft + n.offsetWidth * 0.509, n.offsetTop + n.offsetHeight * 0.065]);
  const points = pts.map(p => p.join(',')).join(' ');
  $('line-outline').setAttribute('points', points);
  $('line').setAttribute('points', points);
  $('strings').setAttribute('viewBox', `0 0 ${pan.offsetWidth} ${pan.offsetHeight}`);
  clampBoard();
}

// drag to move the board
let startX, startY, originX, originY, dragging = false;
pan.addEventListener('pointerdown', e => {
  dragging = true; startX = e.clientX; startY = e.clientY; originX = px; originY = py;
  playSound(sounds.drag);
  pan.classList.add('drag'); pan.setPointerCapture(e.pointerId);
  setTimeout(() => $('t2').classList.remove('show'), 1200);   // hide the hint after dragging
});
pan.addEventListener('pointermove', e => {
  if (!dragging) return;
  px = originX + e.clientX - startX; py = originY + e.clientY - startY; clampBoard();
});
['pointerup', 'pointercancel'].forEach(t =>
  pan.addEventListener(t, () => { dragging = false; pan.classList.remove('drag'); }));


let tapNote = null, tapX = 0, tapY = 0;
pan.addEventListener('pointerdown', e => { tapNote = e.target.closest('.note'); tapX = e.clientX; tapY = e.clientY; });
pan.addEventListener('pointerup', e => {
  if (tapNote && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 6) openNote(tapNote);
  tapNote = null;
});
document.querySelectorAll('.note').forEach(n =>
  n.addEventListener('keydown', e => { if (e.key === 'Enter') openNote(n); }));


function openNote(note) {
  const big = $('bn');
  const pin = document.createElement('i'); pin.className = 'pin';
  const title = note.querySelector('h3').cloneNode(true);
  const paragraphs = [...note.querySelectorAll('.note-full p')].map(p => p.cloneNode(true));
  big.replaceChildren(pin, title, ...paragraphs);
 
  big.classList.toggle('has-img', !!note.dataset.imgLarge);
  big.style.backgroundImage = note.dataset.imgLarge ? `url("${note.dataset.imgLarge}")` : '';
  openPopup('noteov');
}


// follow the mouse with the vignette
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const v = $('vig');
  v.style.setProperty('--mx', e.clientX + 'px');
  v.style.setProperty('--my', e.clientY + 'px');
});



document.querySelectorAll('[data-img]').forEach(el => {
  const url = el.dataset.img;
  if (!url) return;
  el.classList.add('has-img');
  el.style.backgroundImage = `url("${url}")`;
});



addEventListener('resize', () => { fit(); });
fit();
centerBoard();
