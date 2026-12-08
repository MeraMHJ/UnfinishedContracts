/* ==========================================================
   script.js - behaviour only. All wording lives in index.html.
   Sections:
     1 Settings         6 Room loop (arrows)      
     2 Scaling          7 Room 1 folder text
     3 Popups           8 Room 2 corkboard (drag, string, memos)
     4 Disclaimer       9 Spotlight (mouse)
     5 Door + cabinet  10 Images (data-img)  /  11 Start
   ========================================================== */

const $ = id => document.getElementById(id);

/* ---------- FOLDER REVEAL ---------- */
const folderButton = $('folderButton');
const folderStage = folderButton.closest('.stage');
function toggleFolder() {
  const isOpen = folderStage.classList.toggle('folder-open');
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


/* ---------- 1. SETTINGS ---------- */
const STAGE_W = 1000, STAGE_H = 712;   // your Figma frame size (also in css/style.css .stage)
const HINT_SECONDS = 4.5;              // how long the "navigate by dragging" hint stays
const rooms = [...document.querySelectorAll('.room')];   // room order = order in index.html
const pan = $('pan'), board = $('r1');                   // corkboard room
let K = 1;                             // current uniform scale (set below)
let current = 0, busy = false, seenHint = false;


/* ---------- 2. SCALING ----------
   Everything scales by one number (K) so shapes never change ratio. */
function fit() {
  K = Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H);
  document.documentElement.style.setProperty('--k', K);
  // the pannable board is bigger than the screen (at least 1700 x 1210)
  pan.style.width  = Math.max(1700, innerWidth  / K * 1.5) + 'px';
  pan.style.height = Math.max(1210, innerHeight / K * 1.5) + 'px';
  drawString();
}


/* ---------- 3. POPUPS ----------
   Any element with class "ov" is a popup. Buttons with data-close="id" close it,
   buttons with data-open="id" open it. Clicking the empty area around the artwork also closes it. */
function openPopup(id)  { $(id).classList.add('show'); document.body.classList.add('lock'); }
function closePopup(id) {
  $(id).classList.remove('show');
  if (!document.querySelector('.ov.show')) document.body.classList.remove('lock');
}
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closePopup(b.dataset.close));
document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openPopup(b.dataset.open));
// popups that close when you click outside the artwork (add an id here to give another popup this)
['cabv', 'docv', 'noteov', 'conf'].forEach(id =>
  $(id).addEventListener('click', e => {
    if (e.target === e.currentTarget || e.target.classList.contains('stage')) closePopup(id);
  }));

// small drag hint (not a blocking popup)
function showHint() {
  const h = $('t2');
  h.classList.add('show');
  setTimeout(() => h.classList.remove('show'), HINT_SECONDS * 1000);
}


/* ---------- 4. DISCLAIMER -> MAIN PAGE ---------- */
$('agree').onclick = () => {
  $('disc').classList.add('out');     // fades out (css: #disc transition)
  $('app').classList.add('in');       // main page fades in
  setTimeout(() => { $('disc').style.display = 'none'; openPopup('t1'); }, 1300);
};
// folder text starts fading in once the arrow tutorial is dismissed
document.querySelector('[data-close="t1"]').addEventListener('click', () => setTimeout(playFolder, 350));


/* ---------- 5. DOOR + CABINET ---------- */
$('openCab').onclick = () => openPopup('cabv');
$('openCab').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
    e.preventDefault();
    openPopup('cabv');
  }
});
$('door').onclick    = () => openPopup('conf');
// SIGN HERE: put the real link in index.html (<a id="sign" href="...">). "#" = placeholder.
$('sign').onclick = e => {
  if ($('sign').getAttribute('href') === '#') {
    e.preventDefault();
    alert('Placeholder: set the game link on the SIGN HERE link in index.html');
  }
};


/* ---------- 6. ROOM LOOP (arrows) ----------
   Rooms wrap around: after the last room comes the first, and vice versa.
   dir = +1 (next) or -1 (previous). */
function go(dir) {
  if (busy || document.body.classList.contains('lock')) return;
  busy = true;
  const next = (current + dir + rooms.length) % rooms.length;
  const from = rooms[current], to = rooms[next];
  to.style.transition = 'none';
  to.style.transform = `translateX(${dir * 100}%)`;   // park the new room off-screen
  to.classList.add('on');
  void to.offsetWidth;                                 // force the browser to apply it
  to.style.transition = '';
  from.style.transform = `translateX(${-dir * 100}%)`; // slide both
  to.style.transform = 'translateX(0)';
  current = next;
  setTimeout(() => {
    from.classList.remove('on');
    busy = false;
    if (next === 0) playFolder();                      // replay folder text on arrival
    if (next === 1) {                                  // corkboard
      drawString();
      if (!seenHint) { seenHint = true; showHint(); }  // drag hint, first visit only
    }
  }, 680);
}
$('prev').onclick = () => go(-1);
$('next').onclick = () => go(1);
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.ov.show').forEach(popup => closePopup(popup.id));
    return;
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    go(e.key === 'ArrowLeft' ? -1 : 1);
  }
});


/* ---------- 7. ROOM 1: FOLDER TEXT ---------- */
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
  void folderText.offsetWidth;          // restart the animation
  folderText.classList.add('go');
}


/* ---------- 8. ROOM 2: CORKBOARD ---------- */
let px = 0, py = 0;                     // board position on screen
function clampBoard() {                 // stop the board leaving the screen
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

// The string runs through each memo's pin, in the order the memos appear in index.html.
// A memo with data-string="no" is skipped.
function drawString() {
  const pts = [...document.querySelectorAll('.note')]
    .filter(n => n.dataset.string !== 'no')
    .map(n => [n.offsetLeft + n.offsetWidth / 2, n.offsetTop]);
  $('line').setAttribute('points', pts.map(p => p.join(',')).join(' '));
  $('strings').setAttribute('viewBox', `0 0 ${pan.offsetWidth} ${pan.offsetHeight}`);
  clampBoard();
}

// Drag to pan
let startX, startY, originX, originY, dragging = false;
pan.addEventListener('pointerdown', e => {
  dragging = true; startX = e.clientX; startY = e.clientY; originX = px; originY = py;
  pan.classList.add('drag'); pan.setPointerCapture(e.pointerId);
  setTimeout(() => $('t2').classList.remove('show'), 1200);   // hide drag hint once they drag
});
pan.addEventListener('pointermove', e => {
  if (!dragging) return;
  px = originX + e.clientX - startX; py = originY + e.clientY - startY; clampBoard();
});
['pointerup', 'pointercancel'].forEach(t =>
  pan.addEventListener(t, () => { dragging = false; pan.classList.remove('drag'); }));

// Click (not drag) on a memo opens the big version
let tapNote = null, tapX = 0, tapY = 0;
pan.addEventListener('pointerdown', e => { tapNote = e.target.closest('.note'); tapX = e.clientX; tapY = e.clientY; });
pan.addEventListener('pointerup', e => {
  if (tapNote && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 6) openNote(tapNote);
  tapNote = null;
});
document.querySelectorAll('.note').forEach(n =>
  n.addEventListener('keydown', e => { if (e.key === 'Enter') openNote(n); }));

// Builds the big memo from the clicked one: its <h3> title + everything inside .note-full
function openNote(note) {
  const big = $('bn');
  const pin = document.createElement('i'); pin.className = 'pin';
  const title = note.querySelector('h3').cloneNode(true);
  const paragraphs = [...note.querySelectorAll('.note-full p')].map(p => p.cloneNode(true));
  big.replaceChildren(pin, title, ...paragraphs);
  // optional popup picture: data-img-large on the memo
  big.classList.toggle('has-img', !!note.dataset.imgLarge);
  big.style.backgroundImage = note.dataset.imgLarge ? `url("${note.dataset.imgLarge}")` : '';
  openPopup('noteov');
}


/* ---------- 9. SPOTLIGHT (mouse) ----------
   The vignette (#vig) centres on the mouse. Touch screens keep it centred. */
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const v = $('vig');
  v.style.setProperty('--mx', e.clientX + 'px');
  v.style.setProperty('--my', e.clientY + 'px');
});


/* ---------- 10. IMAGES ----------
   Any element with data-img="assets/file.png" gets that picture and drops its grey placeholder look.
   Leave data-img="" to keep the placeholder. */
document.querySelectorAll('[data-img]').forEach(el => {
  const url = el.dataset.img;
  if (!url) return;
  el.classList.add('has-img');
  el.style.backgroundImage = `url("${url}")`;
});


/* ---------- 11. START ---------- */
addEventListener('resize', () => { fit(); });
fit();
centerBoard();
