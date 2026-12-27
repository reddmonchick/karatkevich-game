/* ---------- biography: reveal and timeline ---------- */
(function () {
  const evs = document.querySelectorAll('.ev, .tree, .route, .facts-list li');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
  }, { threshold: 0.35 });
  evs.forEach((ev) => io.observe(ev));

  const tl = document.querySelector('.timeline');
  const onScroll = () => {
    const r = tl.getBoundingClientRect();
    const p = (innerHeight * 0.6 - r.top) / r.height;
    tl.style.setProperty('--fill', Math.max(0, Math.min(1, p)) * 100 + '%');
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- game ---------- */
const ROOMS = [
  { id: 'gate', name: 'Gate', letter: 'H' },
  { id: 'library', name: 'Library', letter: 'E' },
  { id: 'gallery', name: 'Gallery', letter: 'R' },
  { id: 'chapel', name: 'Chapel', letter: 'I' },
  { id: 'family', name: 'Family Hall', letter: 'T' },
  { id: 'bells', name: 'Bell Tower', letter: 'A' },
  { id: 'dungeon', name: 'Dungeon', letter: 'G' },
  { id: 'maze', name: 'Tunnel', letter: 'E' },
  { id: 'treasury', name: 'Treasury', letter: null },
];
const LETTER_ROOMS = ROOMS.filter((r) => r.letter).length;
const SAVE_KEY = 'alshany-save-en';
let state = load();

const stage = document.getElementById('stage');
const content = document.getElementById('stageContent');
const bg = document.getElementById('stageBg');
const darkness = document.getElementById('darkness');

function load() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || { room: 0, letters: [] }; }
  catch (e) { return { room: 0, letters: [] }; }
}
function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }

function renderTop() {
  const map = document.getElementById('roomsMap');
  map.innerHTML = ROOMS.map((r, i) =>
    `<li class="${i < state.room ? 'done' : i === state.room ? 'now' : ''}" title="${r.name}">${i === state.room ? `${i + 1}. ${r.name}` : i + 1}</li>`).join('');
  const inv = document.getElementById('inventory');
  inv.innerHTML = [...Array(LETTER_ROOMS).keys()].map((i) =>
    `<span class="inv-slot ${state.letters[i] ? 'full' : ''}">${state.letters[i] || ''}</span>`).join('');
}

const BGS = {
  gate: 'radial-gradient(ellipse at 50% 110%, #3a2b1c 0%, #120d09 60%), #0a0806',
  library: 'radial-gradient(ellipse at 20% 0%, #3d2a17 0%, transparent 55%), radial-gradient(ellipse at 90% 100%, #2b1d10 0%, #0b0806 60%)',
  gallery: 'linear-gradient(180deg, #2a1414 0%, #140a0a 45%, #0b0707 100%)',
  dungeon: 'linear-gradient(#141210, #0a0908)',
  chapel: 'radial-gradient(ellipse at 50% 0%, #3a2c1a 0%, #140f0a 55%, #0a0806 100%)',
  family: 'linear-gradient(180deg, #1d1a24 0%, #0f0d12 60%, #0a0909 100%)',
  bells: 'radial-gradient(ellipse at 50% 100%, #2a2e35 0%, #111317 55%, #090a0c 100%)',
  maze: 'linear-gradient(#0d0c0b, #080707)',
  treasury: 'radial-gradient(ellipse at 50% 60%, #4a3416 0%, #160f08 55%, #090605 100%)',
};

function show(html) {
  content.classList.remove('enter');
  void content.offsetWidth;
  content.innerHTML = html;
  content.classList.add('enter');
}

function go(i) {
  state.room = i; save(); renderTop();
  const room = ROOMS[i];
  bg.style.background = BGS[room.id];
  ({ gate, library, gallery, chapel, family, bells, dungeon, maze, treasury })[room.id]();
}

function head(i, title, text) {
  return `<p class="room-name">Room ${i + 1} of ${ROOMS.length} · ${ROOMS[i].name}</p>
    <h3 class="room-title">${title}</h3>
    <p class="room-text">${text}</p>`;
}

function hintRow(hints) {
  return `<div class="hint-row"><button class="link-btn" data-hint>Hint</button>
    ${hints.map((h) => `<p class="hint">${h}</p>`).join('')}</div>`;
}
function bindHints() {
  const btn = content.querySelector('[data-hint]');
  if (!btn) return;
  let n = 0;
  btn.addEventListener('click', () => {
    const hs = content.querySelectorAll('.hint');
    if (hs[n]) hs[n++].classList.add('show');
    if (n >= hs.length) btn.disabled = true, btn.style.opacity = .4;
  });
}

function award(roomIndex, note) {
  const L = ROOMS[roomIndex].letter;
  state.letters[roomIndex] = L;
  save();
  const b = document.createElement('div');
  b.className = 'letter-burst'; b.textContent = L;
  stage.appendChild(b);
  setTimeout(() => { b.remove(); renderTop(); }, 1800);
  const box = content.querySelector('.solved-note');
  if (box) box.textContent = note;
  const next = content.querySelector('[data-next]');
  if (next) { next.disabled = false; next.focus({ preventScroll: true }); }
}

/* ---- 1. Gate: code lock ---- */
function gate() {
  show(head(0, 'The Closed Gate',
    `Night. Fog hangs over the moat. There is an old lock with four dials on the gate, and a line is cut into the stone above it: <em>“It opens to the one who knows the year when the chronicler of this castle was born in Orsha.”</em>`) +
    `<div class="puzzle">
      <div class="lock" id="lock">${[0, 1, 2, 3].map((i) => `
        <div class="drum"><button data-d="${i}" data-s="1" aria-label="Increase">▲</button>
        <div class="digit" id="dg${i}"><span>0</span></div>
        <button data-d="${i}" data-s="-1" aria-label="Decrease">▼</button></div>`).join('')}
      </div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Enter the courtyard</button>
    </div>` +
    hintRow(['It is the year Uladzimir Karatkevich was born. You can find it at the very top of the page.', 'He was born on 26 November 1930.']));
  bindHints();
  const code = [0, 0, 0, 0];
  let solved = false;
  content.querySelectorAll('.drum button').forEach((b) => b.addEventListener('click', () => {
    if (solved) return;
    const d = +b.dataset.d;
    code[d] = (code[d] + +b.dataset.s + 10) % 10;
    document.getElementById('dg' + d).innerHTML = `<span>${code[d]}</span>`;
    if (code.join('') === '1930') {
      solved = true;
      document.getElementById('lock').classList.add('open');
      award(0, 'The lock clicks. The letter “H” is carved on the inside of the gate.');
    }
  }));
  content.querySelector('[data-next]').addEventListener('click', () => go(1));
}

/* ---- 2. Library: cipher disk ---- */
const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const PLAIN = 'PORTRAITS REMEMBER THE ORDER OF YEARS';
const KEY = 5;
const shift = (s, k) => [...s].map((c) => {
  const i = AL.indexOf(c);
  return i < 0 ? c : AL[((i + k) % AL.length + AL.length) % AL.length];
}).join('');

function library() {
  const enc = shift(PLAIN, KEY);
  const strip = AL.repeat(3).split('').map((c) => `<span>${c}</span>`).join('');
  show(head(1, 'The Letter in the Library',
    `A letter lies on the table. The alphabet is familiar, but the text makes no sense. A brass cipher disk is next to it. Kosmich knew that the old owners of the castle loved secret writing. Turn the disk until the letters form words.`) +
    `<div class="puzzle">
      <p class="cipher-text" id="ctext">${enc}</p>
      <div class="strips"><div class="marker"></div>
        <div class="strip strip-top" id="sTop">${strip}</div>
        <div class="strip strip-bot" id="sBot">${strip}</div>
      </div>
      <div class="dial"><button data-k="-1" aria-label="Turn left">↺</button>
        <span>turn: <b id="kval">0</b></span>
        <button data-k="1" aria-label="Turn right">↻</button></div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Go to the gallery</button>
    </div>` +
    hintRow(['Top row: letters from the note. Bottom row: what they really mean.', 'The number 5 is stamped on the cover of the book lying nearby.']));
  bindHints();
  const sTop = document.getElementById('sTop'), sBot = document.getElementById('sBot');
  const W = () => sTop.firstElementChild.getBoundingClientRect().width || 34;
  let k = 0, solved = false;
  const paint = () => {
    const w = W();
    sTop.style.transform = `translateX(${-AL.length * w}px)`;
    sBot.style.transform = `translateX(${(-AL.length + k) * w}px)`;
    document.getElementById('kval').textContent = k;
    const t = document.getElementById('ctext');
    t.textContent = shift(enc, -k);
    if (k === KEY && !solved) {
      solved = true; t.classList.add('solved');
      award(1, 'You have read the letter. A single letter stands under the signature: “E”.');
    }
  };
  content.querySelectorAll('.dial button').forEach((b) => b.addEventListener('click', () => {
    if (solved) return;
    k = (k + +b.dataset.k + AL.length) % AL.length; paint();
  }));
  paint();
  content.querySelector('[data-next]').addEventListener('click', () => go(2));
}

/* ---- 3. Gallery: books by year ---- */
const ICONS = {
  pen: '<path d="M80 10 C40 30 25 60 22 92 L30 92 C36 66 52 44 80 10Z M22 92 L18 100 L26 96Z"/>',
  horse: '<path d="M10 78 C14 46 46 20 90 22 L92 36 C60 36 34 52 26 82 Z M6 76 L30 80 L28 92 L4 88 Z M88 18 L96 18 L96 40 L88 40 Z"/>',
  wheat: '<path d="M48 100 L52 100 L52 20 L48 20Z M50 20 C40 14 40 6 50 2 C60 6 60 14 50 20Z M50 36 C38 32 34 24 40 18 C48 22 50 28 50 36Z M50 36 C62 32 66 24 60 18 C52 22 50 28 50 36Z M50 54 C38 50 34 42 40 36 C48 40 50 46 50 54Z M50 54 C62 50 66 42 60 36 C52 40 50 46 50 54Z"/>',
  wings: '<path d="M50 60 C30 30 10 34 4 40 C20 42 26 52 30 62 C20 58 12 62 8 68 C24 66 38 70 50 76 C62 70 76 66 92 68 C88 62 80 58 70 62 C74 52 80 42 96 40 C90 34 70 30 50 60Z"/>',
  castle: '<path d="M10 100 L10 40 L20 40 L20 48 L28 48 L28 40 L38 40 L38 60 L62 60 L62 24 L70 24 L70 32 L78 32 L78 24 L90 24 L90 100 L60 100 L60 80 C60 72 50 72 50 80 L50 100Z"/>',
};
const BOOKS = [
  { t: "Mother's Soul", y: 1958, i: 'pen' },
  { t: "King Stakh's Wild Hunt", y: 1964, i: 'horse' },
  { t: 'Ears of Rye Under Your Sickle', y: 1965, i: 'wheat' },
  { t: 'The Land Under White Wings', y: 1977, i: 'wings' },
  { t: 'The Black Castle of Alshany', y: 1979, i: 'castle' },
];

function gallery() {
  let order = [3, 0, 4, 1, 2];
  show(head(2, 'The Portrait Hall',
    `The letter told the truth: <em>portraits remember the order of years.</em> There are five frames on the wall, but the books in them hang in the wrong order. Arrange them from left to right, from the earliest to the latest. Click one frame, then another, and they will swap places.`) +
    `<div class="puzzle">
      <div class="gallery" id="gal"></div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Go to the chapel</button>
    </div>` +
    hintRow(['All five dates are in the section “Life in Dates”.', 'The poetry book comes first, the novel about the castle comes last.']));
  bindHints();
  const gal = document.getElementById('gal');
  let picked = null, solved = false;
  const paint = (swapped = []) => {
    gal.innerHTML = order.map((b, pos) => {
      const B = BOOKS[b];
      return `<button class="frame ${swapped.includes(pos) ? 'swap' : ''}" data-pos="${pos}">
        <div class="frame-in"><svg viewBox="0 0 100 100">${ICONS[B.i]}</svg>
        <b>${B.t}</b><span class="frame-year">${B.y}</span></div></button>`;
    }).join('');
    gal.querySelectorAll('.frame').forEach((f) => f.addEventListener('click', () => click(+f.dataset.pos)));
  };
  const click = (pos) => {
    if (solved) return;
    if (picked === null) { picked = pos; gal.children[pos].classList.add('picked'); return; }
    if (picked !== pos) { [order[picked], order[pos]] = [order[pos], order[picked]]; paint([picked, pos]); }
    else gal.children[pos].classList.remove('picked');
    picked = null;
    if (order.every((b, i) => b === i)) {
      solved = true; gal.classList.add('solved');
      award(2, 'There is a hidden niche behind the last frame. Inside is a brass plate with the letter “R”.');
    }
  };
  paint();
  content.querySelector('[data-next]').addEventListener('click', () => go(3));
}

/* ---- 4. Chapel: three candles, three questions ---- */
const QUIZ = [
  { q: 'Where did Karatkevich go to university?', a: ['In Minsk', 'In Kyiv', 'In Moscow'], ok: 1 },
  { q: 'Who was the model for old Danila Zahorski-Vezha in “Ears of Rye Under Your Sickle”?', a: ['His father, Siamion', 'His brother Valery', 'His grandfather, Vasil Hrynkevich'], ok: 2 },
  { q: 'Which prize did he receive for “The Black Castle of Alshany”?', a: ['The Yakub Kolas Prize', 'The Yanka Kupala Prize', 'The Maksim Bahdanovich Prize'], ok: 0 },
];
function chapel() {
  show(head(3, 'The Chapel',
    `Three dead candles stand on the altar. A line on the wall above them says: <em>“Only the truth will light the flame.”</em> Answer three questions about the man who wrote this castle.`) +
    `<div class="puzzle">
      <div class="candles">${QUIZ.map((_, i) => `<div class="candle" id="cd${i}"><span class="flame"></span><span class="wax"></span></div>`).join('')}</div>
      <div class="quiz" id="quiz"></div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Go to the family hall</button>
    </div>` +
    hintRow(['All the answers are in the sections “Where He Came From” and “Life in Dates”.']));
  bindHints();
  let n = 0;
  const box = document.getElementById('quiz');
  const ask = () => {
    const Q = QUIZ[n];
    box.innerHTML = `<p class="quiz-q">${Q.q}</p><div class="quiz-a">${Q.a.map((a, i) => `<button class="opt" data-i="${i}">${a}</button>`).join('')}</div>`;
    box.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
      if (+b.dataset.i !== Q.ok) {
        b.classList.add('wrong', 'shake'); b.disabled = true;
        return;
      }
      b.classList.add('right');
      document.getElementById('cd' + n).classList.add('lit');
      n++;
      if (n < QUIZ.length) setTimeout(ask, 700);
      else {
        box.innerHTML = '';
        award(3, 'All three candles are burning. Their light brings out the letter “I” on the altar.');
      }
    }));
  };
  ask();
  content.querySelector('[data-next]').addEventListener('click', () => go(4));
}

/* ---- 5. Family hall: who is who ---- */
const KIN = [
  { n: 'Vasil Hrynkevich', r: 'grandfather' },
  { n: 'Siamion Tsimafeevich', r: 'father' },
  { n: 'Nadzeya Vasileuna', r: 'mother' },
  { n: 'Valery', r: 'elder brother' },
  { n: 'Natallia', r: 'sister' },
];
function family() {
  const roles = [3, 0, 4, 2, 1];
  show(head(4, 'The Family Hall',
    `There are five portraits on the wall, but someone tore off the name plates and threw them on the floor. Put each one back: click a name, then click who this person was to Uladzimir.`) +
    `<div class="puzzle">
      <div class="kin">
        <div class="kin-col" id="kinN">${KIN.map((k, i) => `<button class="kin-b" data-n="${i}">${k.n}</button>`).join('')}</div>
        <div class="kin-col" id="kinR">${roles.map((i) => `<button class="kin-b role" data-r="${i}">${KIN[i].r}</button>`).join('')}</div>
      </div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Climb the bell tower</button>
    </div>` +
    hintRow(['The family tree is in the section “Where He Came From”, next to the photos.']));
  bindHints();
  let pick = null, done = 0;
  content.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('ok')) return;
    content.querySelectorAll('[data-n]').forEach((x) => x.classList.remove('sel'));
    b.classList.add('sel'); pick = +b.dataset.n;
  }));
  content.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
    if (pick === null || b.classList.contains('ok')) return;
    const nb = content.querySelector(`[data-n="${pick}"]`);
    if (+b.dataset.r === pick) {
      nb.classList.remove('sel'); nb.classList.add('ok'); b.classList.add('ok');
      pick = null; done++;
      if (done === KIN.length) award(4, 'As the last plate falls into place, a card with the letter “T” drops from behind the portrait of the grandfather.');
    } else {
      b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450);
    }
  }));
  content.querySelector('[data-next]').addEventListener('click', () => go(5));
}

/* ---- 6. Bell tower: repeat the melody ---- */
let bellCtx;
function ring(i) {
  const freqs = [262, 330, 392, 523];
  try {
    bellCtx = bellCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = bellCtx.currentTime;
    [1, 2.76].forEach((m, k) => {
      const o = bellCtx.createOscillator(), g = bellCtx.createGain();
      o.frequency.value = freqs[i] * m; o.type = 'sine';
      g.gain.setValueAtTime(k ? 0.08 : 0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      o.connect(g).connect(bellCtx.destination); o.start(t); o.stop(t + 1.5);
    });
  } catch (e) { /* no sound: play by the light */ }
  const b = document.getElementById('bell' + i);
  if (b) { b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); }
}
function bells() {
  const SEQ = [0, 2, 1, 3, 2];
  show(head(5, 'The Bell Tower',
    `Four bells hang under the roof of the tower. The castle guard once rang a signal with them, and the door down opens only to that signal. Listen to the order of the bells and repeat it. Each time the signal will be one note longer.`) +
    `<div class="puzzle">
      <div class="belfry">${[0, 1, 2, 3].map((i) => `<button class="bell" id="bell${i}" data-b="${i}" aria-label="Bell ${i + 1}">
        <svg viewBox="0 0 80 90"><path d="M40 6 C22 6 16 24 16 44 C16 58 10 66 6 72 H74 C70 66 64 58 64 44 C64 24 58 6 40 6Z"/><circle cx="40" cy="80" r="7"/></svg></button>`).join('')}</div>
      <p class="counter" id="bellInfo">Click “Listen”</p>
      <button class="btn btn-ghost" id="listen">Listen</button>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Go down to the dungeon</button>
    </div>` +
    hintRow(['If the sound is off, watch which bell swings.', 'The whole signal: bells 1, 3, 2, 4, 3, counting from the left.']));
  bindHints();
  let len = 3, pos = 0, ready = false, solved = false;
  const info = document.getElementById('bellInfo');
  const play = () => {
    ready = false; pos = 0;
    info.textContent = `A signal of ${len} notes. Listen…`;
    SEQ.slice(0, len).forEach((b, k) => setTimeout(() => ring(b), 300 + k * 700));
    setTimeout(() => { ready = true; info.textContent = 'Now it is your turn.'; }, 300 + len * 700);
  };
  document.getElementById('listen').addEventListener('click', () => { if (!solved) play(); });
  content.querySelectorAll('.bell').forEach((b) => b.addEventListener('click', () => {
    if (solved) return;
    ring(+b.dataset.b);
    if (!ready) return;
    if (+b.dataset.b !== SEQ[pos]) {
      ready = false; info.textContent = 'Wrong bell. Listen again.';
      return;
    }
    pos++;
    if (pos === len) {
      ready = false;
      if (len === SEQ.length) {
        solved = true; info.textContent = 'The signal is correct.';
        document.getElementById('listen').disabled = true;
        award(5, 'The last note is still ringing when a hatch bangs open below. The letter “A” is stamped on its lid.');
      } else { len++; info.textContent = 'Correct! The next signal is longer.'; setTimeout(play, 1100); }
    }
  }));
  content.querySelector('[data-next]').addEventListener('click', () => go(6));
}

/* ---- 8. Tunnel: maze ---- */
const MAZE = [
  '#############',
  '#S....#.....#',
  '#.###.#.###.#',
  '#.#...#...#.#',
  '#.#.#####.#.#',
  '#.#.......#.#',
  '#.#####.#.#.#',
  '#.......#..E#',
  '#############',
];
function maze() {
  show(head(7, 'The Tunnel',
    `A narrow passage under the castle, and only a candle in your hand that lights a couple of steps ahead. Find the way to the treasury. Move with the arrow keys or with the buttons under the maze.`) +
    `<div class="puzzle">
      <div class="maze" id="maze" style="grid-template-columns:repeat(${MAZE[0].length},1fr)"></div>
      <div class="pad">
        <button data-d="0,-1" aria-label="Up">▲</button>
        <div><button data-d="-1,0" aria-label="Left">◀</button><button data-d="0,1" aria-label="Down">▼</button><button data-d="1,0" aria-label="Right">▶</button></div>
      </div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Open the treasury</button>
    </div>` +
    hintRow(['From the start go down first, then stay close to the bottom edge.']));
  bindHints();
  let px = 1, py = 1, solved = false;
  const seen = new Set();
  const el = document.getElementById('maze');
  const paint = () => {
    seen.add(px + ',' + py);
    let h = '';
    MAZE.forEach((row, y) => [...row].forEach((c, x) => {
      const d = Math.abs(x - px) + Math.abs(y - py);
      const vis = d <= 2 ? 'near' : seen.has(x + ',' + y) ? 'seen' : '';
      const k = c === '#' ? 'w' : c === 'E' ? 'e' : 'f';
      h += `<i class="${k} ${vis}${x === px && y === py ? ' me' : ''}"></i>`;
    }));
    el.innerHTML = h;
  };
  const move = (dx, dy) => {
    if (solved) return;
    const c = MAZE[py + dy][px + dx];
    if (c === '#') { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 300); return; }
    px += dx; py += dy; paint();
    if (c === 'E') {
      solved = true;
      award(7, 'The passage ends at an iron door. The last letter, “E”, is stamped on its handle.');
    }
  };
  content.querySelectorAll('.pad button').forEach((b) => b.addEventListener('click', () => {
    const [dx, dy] = b.dataset.d.split(',').map(Number); move(dx, dy);
  }));
  const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  const onKey = (e) => {
    if (!document.getElementById('maze')) return document.removeEventListener('keydown', onKey);
    if (keys[e.key]) { e.preventDefault(); move(...keys[e.key]); }
  };
  document.addEventListener('keydown', onKey);
  paint();
  content.querySelector('[data-next]').addEventListener('click', () => go(8));
}

/* ---- 7. Dungeon: three signs in the dark ---- */
const MARKS = [
  { x: 12, y: 18, svg: '<path d="M32 6 V58 M14 24 H50"/>' },
  { x: 78, y: 62, svg: '<circle cx="22" cy="20" r="12"/><path d="M30 28 L56 54 M46 44 L52 38 M50 48 L56 42"/>' },
  { x: 46, y: 70, svg: '<path d="M8 50 L12 18 L24 34 L32 12 L40 34 L52 18 L56 50Z"/>' },
];
function dungeon() {
  show(head(6, 'The Dungeon',
    `The candle lights only a piece of the wall. Three signs are carved somewhere on these stones: a cross, a key and a crown. The people who hid the treasure left them. Move the candle with your mouse or finger and click the signs you find.`) +
    `<div class="wall" id="wall">${MARKS.map((m, i) =>
      `<button class="mark" data-m="${i}" style="left:${m.x}%;top:${m.y}%" aria-label="Sign on the wall"><svg viewBox="0 0 64 64">${m.svg}</svg></button>`).join('')}<div class="wall-dark"></div></div>
    <div class="puzzle" style="flex:0;margin-top:20px">
      <p class="counter">Found: <b id="cnt">0</b> of 3</p>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Climb into the tunnel</button>
    </div>` +
    hintRow(['One sign is in the top left corner, one is at the bottom right, one is at the bottom in the middle.']));
  bindHints();
  const wall = document.getElementById('wall');
  const light = (e) => {
    const r = wall.getBoundingClientRect();
    wall.style.setProperty('--x', e.clientX - r.left + 'px');
    wall.style.setProperty('--y', e.clientY - r.top + 'px');
  };
  wall.addEventListener('pointermove', light);
  wall.addEventListener('pointerdown', light);
  let found = 0;
  content.querySelectorAll('.mark').forEach((m) => m.addEventListener('click', () => {
    if (m.classList.contains('found')) return;
    m.classList.add('found'); found++;
    document.getElementById('cnt').textContent = found;
    if (found === 3) {
      setTimeout(() => wall.classList.add('lit'), 600);
      award(6, 'When the three signs lit up, one stone moved aside. Behind it are the letter “G” and a narrow passage into the dark.');
    }
  }));
  content.querySelector('[data-next]').addEventListener('click', () => go(7));
}

/* ---- 9. Treasury: a word of eight letters ---- */
const ANSWER = 'HERITAGE';
function treasury() {
  const tiles = ['T', 'E', 'G', 'H', 'A', 'E', 'I', 'R'];
  show(head(8, 'The Treasury',
    `An iron-bound chest stands before you. There are eight empty slots on the lid and an inscription: <em>“Here lies what ancestors leave to their descendants. It was also the name of the TV programme hosted by the chronicler of this castle.”</em> Make a word from the eight letters you have found.`) +
    `<div class="puzzle">
      <svg class="chest" id="chest" viewBox="0 0 220 170" aria-hidden="true">
        <ellipse class="glow" cx="110" cy="80" rx="90" ry="40" fill="rgba(229,174,85,.55)" filter="blur(6px)"/>
        <rect x="20" y="70" width="180" height="90" rx="6" fill="#4a3018" stroke="#c99a4a" stroke-width="3"/>
        <rect x="20" y="105" width="180" height="10" fill="#c99a4a" opacity=".6"/>
        <rect x="98" y="96" width="24" height="30" rx="3" fill="#c99a4a"/>
        <g class="lid"><path d="M20 70 Q20 22 110 22 Q200 22 200 70Z" fill="#5a3a1c" stroke="#c99a4a" stroke-width="3"/>
        <path d="M60 30 V70 M160 30 V70" stroke="#c99a4a" stroke-width="5"/></g>
      </svg>
      <div class="slots" id="slots">${ANSWER.split('').map(() => '<div class="slot"></div>').join('')}</div>
      <div class="tiles" id="tiles">${tiles.map((t) => `<button class="tile">${t}</button>`).join('')}</div>
      <p class="solved-note"></p>
    </div>` +
    hintRow(['Look for his TV programme in “Life in Dates”, in the 1970s.', 'The word starts with “H”, and “ITA” is in the middle.']));
  bindHints();
  const slots = [...content.querySelectorAll('.slot')];
  const tileEls = [...content.querySelectorAll('.tile')];
  const placed = [];
  const paint = () => slots.forEach((s, i) => s.textContent = placed[i] ? placed[i].textContent : '');
  tileEls.forEach((t) => t.addEventListener('click', () => {
    if (placed.length >= ANSWER.length) return;
    placed.push(t); t.classList.add('used'); paint();
    if (placed.length === ANSWER.length) check();
  }));
  slots.forEach((s, i) => s.addEventListener('click', () => {
    if (!placed[i] || content.querySelector('.chest.open')) return;
    placed[i].classList.remove('used'); placed.splice(i, 1); paint();
  }));
  function check() {
    const word = placed.map((t) => t.textContent).join('');
    if (word === ANSWER) {
      document.getElementById('chest').classList.add('open');
      setTimeout(win, 1700);
    } else {
      const box = document.getElementById('slots');
      box.classList.add('shake');
      content.querySelector('.solved-note').textContent = 'The lock does not open. Try a different order.';
      setTimeout(() => { box.classList.remove('shake'); placed.splice(0).forEach((t) => t.classList.remove('used')); paint(); }, 700);
    }
  }
}

function win() {
  state.room = ROOMS.length; save(); renderTop();
  document.querySelectorAll('.rooms-map li').forEach((l) => l.className = 'done');
  show(`<div class="win-box">
    <p class="room-name">Treasure found</p>
    <h3 class="room-title">The Chest Is Open</h3>
    <p>Inside are old charters, a ring with a coat of arms and a manuscript that someone hid several centuries ago. In the novel, Anton Kosmich also reached the treasure, but people and the truth about the past mattered more to him.</p>
    <p>The word that opened the chest is “heritage”, or “spadchyna” in Belarusian. That was the name of the TV programme Karatkevich hosted, and he wrote about it all his life: he wanted Belarusians to know their history and not be ashamed of it. If you liked the game, read the novel “The Black Castle of Alshany”. It has many more ciphers, secret passages and chases.</p>
    <div class="hero-actions" style="opacity:1;justify-content:center;margin-top:1.5rem">
      <button class="btn" id="again">Play again</button>
      <a class="btn btn-ghost" href="#life">Back to the biography</a>
    </div></div>`);
  bg.style.background = BGS.treasury;
  document.getElementById('again').addEventListener('click', () => {
    state = { room: 0, letters: [] }; save(); go(0);
  });
}

/* ---- wind sound ---- */
(function () {
  const btn = document.getElementById('soundBtn');
  let ctx, gain;
  btn.addEventListener('click', () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.08; lg.gain.value = 300; lfo.connect(lg).connect(f.frequency); lfo.start();
      gain = ctx.createGain(); gain.gain.value = 0;
      src.connect(f).connect(gain).connect(ctx.destination); src.start();
    }
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', on);
    btn.textContent = on ? 'sound: on' : 'sound: off';
    ctx.resume();
    gain.gain.setTargetAtTime(on ? 0.35 : 0, ctx.currentTime, 0.6);
  });
})();

if (state.room >= ROOMS.length) { renderTop(); win(); } else go(state.room);
