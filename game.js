/* ---------- біяграфія: з'яўленне і лінія часу ---------- */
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

/* ---------- гульня ---------- */
const ROOMS = [
  { id: 'gate', name: 'Брама', letter: 'О' },
  { id: 'library', name: 'Бібліятэка', letter: 'Р' },
  { id: 'gallery', name: 'Галерэя', letter: 'Ш' },
  { id: 'dungeon', name: 'Падзямелле', letter: 'А' },
  { id: 'treasury', name: 'Скарбніца', letter: null },
];
const SAVE_KEY = 'alshany-save-v1';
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
    `<li class="${i < state.room ? 'done' : i === state.room ? 'now' : ''}">${i + 1}. ${r.name}</li>`).join('');
  const inv = document.getElementById('inventory');
  inv.innerHTML = [0, 1, 2, 3].map((i) =>
    `<span class="inv-slot ${state.letters[i] ? 'full' : ''}">${state.letters[i] || ''}</span>`).join('');
}

const BGS = {
  gate: 'radial-gradient(ellipse at 50% 110%, #3a2b1c 0%, #120d09 60%), #0a0806',
  library: 'radial-gradient(ellipse at 20% 0%, #3d2a17 0%, transparent 55%), radial-gradient(ellipse at 90% 100%, #2b1d10 0%, #0b0806 60%)',
  gallery: 'linear-gradient(180deg, #2a1414 0%, #140a0a 45%, #0b0707 100%)',
  dungeon: 'linear-gradient(#141210, #0a0908)',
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
  ({ gate, library, gallery, dungeon, treasury })[room.id]();
}

function head(i, title, text) {
  return `<p class="room-name">Зала ${i + 1} з 5 · ${ROOMS[i].name}</p>
    <h3 class="room-title">${title}</h3>
    <p class="room-text">${text}</p>`;
}

function hintRow(hints) {
  return `<div class="hint-row"><button class="link-btn" data-hint>Падказка</button>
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
  if (!state.letters.includes(L)) state.letters[roomIndex] = L;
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

/* ---- 1. Брама: кодавы замок ---- */
function gate() {
  show(head(0, 'Зачыненая брама',
    `Ноч. Над ровам туман. На брацы стары замок з чатырма барабанамі, а на камені над ім выбіты радок: <em>«Адчыніць той, хто ведае год, калі ў Оршы нарадзіўся летапісец гэтага замка».</em>`) +
    `<div class="puzzle">
      <div class="lock" id="lock">${[0, 1, 2, 3].map((i) => `
        <div class="drum"><button data-d="${i}" data-s="1" aria-label="Павялічыць">▲</button>
        <div class="digit" id="dg${i}"><span>0</span></div>
        <button data-d="${i}" data-s="-1" aria-label="Паменшыць">▼</button></div>`).join('')}
      </div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Увайсці ў двор</button>
    </div>` +
    hintRow(['Гэта год нараджэння Уладзіміра Караткевіча. Ён ёсць на самым версе старонкі.', 'Ён нарадзіўся 26 лістапада 1930 года.']));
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
      award(0, 'Замок шчоўкнуў. На ўнутраным баку брамы выразана літара «О».');
    }
  }));
  content.querySelector('[data-next]').addEventListener('click', () => go(1));
}

/* ---- 2. Бібліятэка: шыфравальны дыск ---- */
const AL = 'АБВГДЕЁЖЗІЙКЛМНОПРСТУЎФХЦЧШЫЬЭЮЯ';
const PLAIN = 'ПАРТРЭТЫ ПОМНЯЦЬ ПАРАДАК ГАДОЎ';
const KEY = 5;
const shift = (s, k) => [...s].map((c) => {
  const i = AL.indexOf(c);
  return i < 0 ? c : AL[((i + k) % AL.length + AL.length) % AL.length];
}).join('');

function library() {
  const enc = shift(PLAIN, KEY);
  const strip = AL.repeat(3).split('').map((c) => `<span>${c}</span>`).join('');
  show(head(1, 'Ліст у бібліятэцы',
    `На стале ляжыць ліст, напісаны нібыта па-беларуску, але прачытаць яго нельга. Побач медны шыфравальны дыск. Косміч ведаў: старыя гаспадары замка любілі тайнапіс. Паварочвайце дыск, пакуль літары не складуцца ў словы.`) +
    `<div class="puzzle">
      <p class="cipher-text" id="ctext">${enc}</p>
      <div class="strips"><div class="marker"></div>
        <div class="strip strip-top" id="sTop">${strip}</div>
        <div class="strip strip-bot" id="sBot">${strip}</div>
      </div>
      <div class="dial"><button data-k="-1" aria-label="Павярнуць улева">↺</button>
        <span>паварот: <b id="kval">0</b></span>
        <button data-k="1" aria-label="Павярнуць управа">↻</button></div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Ісці ў галерэю</button>
    </div>` +
    hintRow(['Верхні рад: літары з ліста. Ніжні рад: тое, што яны значаць насамрэч.', 'На вокладцы кнігі, што ляжыць побач, выціснута лічба 5.']));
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
      award(1, 'Ліст прачытаны. Унізе, пад подпісам, стаіць адна літара: «Р».');
    }
  };
  content.querySelectorAll('.dial button').forEach((b) => b.addEventListener('click', () => {
    if (solved) return;
    k = (k + +b.dataset.k + AL.length) % AL.length; paint();
  }));
  paint();
  content.querySelector('[data-next]').addEventListener('click', () => go(2));
}

/* ---- 3. Галерэя: кнігі па гадах ---- */
const ICONS = {
  pen: '<path d="M80 10 C40 30 25 60 22 92 L30 92 C36 66 52 44 80 10Z M22 92 L18 100 L26 96Z"/>',
  horse: '<path d="M10 78 C14 46 46 20 90 22 L92 36 C60 36 34 52 26 82 Z M6 76 L30 80 L28 92 L4 88 Z M88 18 L96 18 L96 40 L88 40 Z"/>',
  wheat: '<path d="M48 100 L52 100 L52 20 L48 20Z M50 20 C40 14 40 6 50 2 C60 6 60 14 50 20Z M50 36 C38 32 34 24 40 18 C48 22 50 28 50 36Z M50 36 C62 32 66 24 60 18 C52 22 50 28 50 36Z M50 54 C38 50 34 42 40 36 C48 40 50 46 50 54Z M50 54 C62 50 66 42 60 36 C52 40 50 46 50 54Z"/>',
  wings: '<path d="M50 60 C30 30 10 34 4 40 C20 42 26 52 30 62 C20 58 12 62 8 68 C24 66 38 70 50 76 C62 70 76 66 92 68 C88 62 80 58 70 62 C74 52 80 42 96 40 C90 34 70 30 50 60Z"/>',
  castle: '<path d="M10 100 L10 40 L20 40 L20 48 L28 48 L28 40 L38 40 L38 60 L62 60 L62 24 L70 24 L70 32 L78 32 L78 24 L90 24 L90 100 L60 100 L60 80 C60 72 50 72 50 80 L50 100Z"/>',
};
const BOOKS = [
  { t: 'Матчына душа', y: 1958, i: 'pen' },
  { t: 'Дзікае паляванне караля Стаха', y: 1964, i: 'horse' },
  { t: 'Каласы пад сярпом тваім', y: 1965, i: 'wheat' },
  { t: 'Зямля пад белымі крыламі', y: 1977, i: 'wings' },
  { t: 'Чорны замак Альшанскі', y: 1979, i: 'castle' },
];

function gallery() {
  let order = [3, 0, 4, 1, 2];
  show(head(2, 'Партрэтная зала',
    `Ліст казаў праўду: <em>партрэты помняць парадак гадоў.</em> На сцяне пяць рам, але кнігі ў іх павешаны абы-як. Расстаўце іх злева направа ад самай ранняй да самай позняй. Націсніце на адну раму, потым на другую, і яны памяняюцца месцамі.`) +
    `<div class="puzzle">
      <div class="gallery" id="gal"></div>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Спусціцца ў падзямелле</button>
    </div>` +
    hintRow(['Усе пяць дат ёсць у раздзеле «Жыццё ў датах».', 'Першы ідзе зборнік вершаў, апошні раман пра замак.']));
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
      award(2, 'За апошняй рамай схаваная ніша. У ёй медная пласцінка з літарай «Ш».');
    }
  };
  paint();
  content.querySelector('[data-next]').addEventListener('click', () => go(3));
}

/* ---- 4. Падзямелле: тры знакі ў цемры ---- */
const MARKS = [
  { x: 12, y: 18, svg: '<path d="M32 6 V58 M14 24 H50"/>' },
  { x: 78, y: 62, svg: '<circle cx="22" cy="20" r="12"/><path d="M30 28 L56 54 M46 44 L52 38 M50 48 L56 42"/>' },
  { x: 46, y: 70, svg: '<path d="M8 50 L12 18 L24 34 L32 12 L40 34 L52 18 L56 50Z"/>' },
];
function dungeon() {
  show(head(3, 'Падзямелле',
    `Свечка асвятляе толькі кавалак сцяны. Недзе тут на камянях выразаны тры знакі: крыж, ключ і карона. Іх пакінулі тыя, хто хаваў скарб. Вадзіце свечкай (мышкай або пальцам) і націскайце на знойдзеныя знакі.`) +
    `<div class="wall" id="wall">${MARKS.map((m, i) =>
      `<button class="mark" data-m="${i}" style="left:${m.x}%;top:${m.y}%" aria-label="Знак на сцяне"><svg viewBox="0 0 64 64">${m.svg}</svg></button>`).join('')}<div class="wall-dark"></div></div>
    <div class="puzzle" style="flex:0;margin-top:20px">
      <p class="counter">Знойдзена: <b id="cnt">0</b> з 3</p>
      <p class="solved-note"></p>
      <button class="btn" data-next disabled>Адчыніць скарбніцу</button>
    </div>` +
    hintRow(['Адзін знак у левым верхнім куце, адзін справа ўнізе, адзін пасярэдзіне ўнізе.']));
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
      award(3, 'Калі тры знакі засвяціліся, адзін камень адсунуўся. За ім літара «А» і прыступкі ўніз.');
    }
  }));
  content.querySelector('[data-next]').addEventListener('click', () => go(4));
}

/* ---- 5. Скарбніца: слова з літар ---- */
function treasury() {
  const letters = ['О', 'Р', 'Ш', 'А'];
  const tiles = ['Ш', 'А', 'О', 'Р'];
  const missing = letters.filter((l) => !state.letters.includes(l));
  show(head(4, 'Скарбніца',
    `Перад вамі акуты жалезам куфар. На векі чатыры пустыя гнёзды і надпіс: <em>«Назаві горад над Дняпром і Аршыцай, адкуль пачаўся той, хто ўсё гэта апісаў».</em> Складзіце слова з чатырох знойдзеных літар.`) +
    `<div class="puzzle">
      <svg class="chest" id="chest" viewBox="0 0 220 170" aria-hidden="true">
        <ellipse class="glow" cx="110" cy="80" rx="90" ry="40" fill="rgba(229,174,85,.55)" filter="blur(6px)"/>
        <rect x="20" y="70" width="180" height="90" rx="6" fill="#4a3018" stroke="#c99a4a" stroke-width="3"/>
        <rect x="20" y="105" width="180" height="10" fill="#c99a4a" opacity=".6"/>
        <rect x="98" y="96" width="24" height="30" rx="3" fill="#c99a4a"/>
        <g class="lid"><path d="M20 70 Q20 22 110 22 Q200 22 200 70Z" fill="#5a3a1c" stroke="#c99a4a" stroke-width="3"/>
        <path d="M60 30 V70 M160 30 V70" stroke="#c99a4a" stroke-width="5"/></g>
      </svg>
      <div class="slots" id="slots">${[0, 1, 2, 3].map(() => '<div class="slot"></div>').join('')}</div>
      <div class="tiles" id="tiles">${tiles.map((t) => `<button class="tile">${t}</button>`).join('')}</div>
      <p class="solved-note"></p>
    </div>` +
    hintRow(['Гэта горад, дзе нарадзіўся Караткевіч.']));
  bindHints();
  const slots = [...content.querySelectorAll('.slot')];
  const tileEls = [...content.querySelectorAll('.tile')];
  const placed = [];
  const paint = () => slots.forEach((s, i) => s.textContent = placed[i] ? placed[i].textContent : '');
  tileEls.forEach((t) => t.addEventListener('click', () => {
    if (placed.length >= 4) return;
    placed.push(t); t.classList.add('used'); paint();
    if (placed.length === 4) check();
  }));
  slots.forEach((s, i) => s.addEventListener('click', () => {
    if (!placed[i] || content.querySelector('.chest.open')) return;
    placed[i].classList.remove('used'); placed.splice(i, 1); paint();
  }));
  function check() {
    const word = placed.map((t) => t.textContent).join('');
    if (word === 'ОРША') {
      document.getElementById('chest').classList.add('open');
      setTimeout(win, 1700);
    } else {
      const box = document.getElementById('slots');
      box.classList.add('shake');
      content.querySelector('.solved-note').textContent = 'Замок не паддаўся. Паспрабуйце іншы парадак.';
      setTimeout(() => { box.classList.remove('shake'); placed.splice(0).forEach((t) => t.classList.remove('used')); paint(); }, 700);
    }
  }
}

function win() {
  state.room = 5; save(); renderTop();
  document.querySelectorAll('.rooms-map li').forEach((l) => l.className = 'done');
  show(`<div class="win-box">
    <p class="room-name">Скарб знойдзены</p>
    <h3 class="room-title">Куфар адчынены</h3>
    <p>Унутры ляжаць старыя граматы, пярсцёнак з гербам і рукапіс, які хтосьці схаваў некалькі стагоддзяў таму. Антон Косміч у рамане таксама дайшоў да скарбу, але галоўным для яго аказаліся людзі і праўда пра мінулае.</p>
    <p>Уладзімір Караткевіч усё жыццё пісаў пра тое, каб беларусы ведалі сваю гісторыю і не саромеліся яе. Калі гульня спадабалася, прачытайце сам раман «Чорны замак Альшанскі»: там шыфраў, падземных хадоў і пагоняў значна больш.</p>
    <div class="hero-actions" style="opacity:1;justify-content:center;margin-top:1.5rem">
      <button class="btn" id="again">Прайсці яшчэ раз</button>
      <a class="btn btn-ghost" href="#life">Вярнуцца да біяграфіі</a>
    </div></div>`);
  bg.style.background = BGS.treasury;
  document.getElementById('again').addEventListener('click', () => {
    state = { room: 0, letters: [] }; save(); go(0);
  });
}

/* ---- гук ветру ---- */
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
    btn.textContent = on ? 'гук: укл' : 'гук: выкл';
    ctx.resume();
    gain.gain.setTargetAtTime(on ? 0.35 : 0, ctx.currentTime, 0.6);
  });
})();

if (state.room >= 5) { renderTop(); win(); } else go(state.room);
