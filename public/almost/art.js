/* Almost: all the art, drawn in code (no image files).
   Pixel icons, smileys, the night-sky wallpaper, and the time-of-day mood. */

/* ---------- pixel art: 12x12 maps, one letter per colour ---------- */
function pix(map, pal, bg){
  let r = bg ? `<rect width="12" height="12" fill="${bg}"/>` : '';
  map.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`; }));
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}

/* buddy icons: everyone chose one in 2004 (except Dad) */
const ICONS = {
  sam: pix([   // sun behind a cloud: the weather reports
    '...y........', '.y.yy.y.....', '..yyyy......', 'yyyyyyy.....', '.yyyyww.....', '.yyywwwwww..',
    '...wwwwwwww.', '..wwwwwwwwww', '..wwwwwwwwww', '...wwwwwwww.', '............', '............'],
    {y:'#f6c343', w:'#f4f7fc'}, '#6fa3d8'),
  dani: pix([  // a cat
    '............', '.k........k.', '.kk......kk.', '.kkkkkkkkkk.', '.kkkkkkkkkk.', '.kekkkkkekk.',
    '.kkkkkkkkkk.', '.kkkkppkkkk.', '..kkkkkkkk..', '...kkkkkk...', '............', '............'],
    {k:'#3b3346', e:'#f6d55c', p:'#f29bb2'}, '#c9b3e6'),
  jordan: pix([ // a beaker: chem lab partner
    '....gggg....', '.....gg.....', '.....gg.....', '.....gg.....', '....g..g....', '...g....g...',
    '..g.bbbb.g..', '..gbbbbbbg..', '.gbbbbbbbbg.', '.gggggggggg.', '............', '............'],
    {g:'#e9f2f5', b:'#4fc0a0'}, '#2f4a6b'),
  theo: pix([   // a pizza slice
    '............', 'cccccccccccc', '.yyyyyyyyyy.', '.yrryyyyrry.', '..yrryyyyy..', '..yyyyrry...',
    '...yyyrry...', '...yyyyy....', '....yyy.....', '....yy......', '.....y......', '............'],
    {c:'#b5651d', y:'#f7c948', r:'#c0392b'}, '#ffe3c2'),
  dad: pix([    // never changed the default icon
    '............', '....hhhh....', '...hhhhhh...', '...hhhhhh...', '...hhhhhh...', '....hhhh....',
    '............', '..hhhhhhhh..', '.hhhhhhhhhh.', '.hhhhhhhhhh.', '.hhhhhhhhhh.', '............'],
    {h:'#8d93a3'}, '#d7dbe3'),
  marco: pix([  // a VHS tape: Reel Video
    '............', '............', 'kkkkkkkkkkkk', 'kllllllllllk', 'kl.kk..kk.lk', 'kl.kk..kk.lk',
    'kllllllllllk', 'kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', '............', '............'],
    {k:'#1e1e24', l:'#4a4a55', w:'#f2efe6'}, '#e8a33d'),
  you: pix([    // a crescent moon and a star: a night owl
    '....mmmm....', '..mmm.......', '.mmm.....s..', '.mm.....sss.', 'mmm......s..', 'mmm.........',
    'mmm.........', '.mm.........', '.mmm........', '..mmm.......', '....mmmm....', '............'],
    {m:'#f3e3a1', s:'#ffffff'}, '#1d2350'),
};

/* desktop icons */
const DESK_ICONS = [
  {label:'homework_FINAL_final.doc', svg:pix([
    '.wwwwwww....', '.wbbbbbww...', '.wwwwwwwww..', '.wbbbbbbbw..', '.wwwwwwwww..', '.wbbbbbbbw..',
    '.wwwwwwwww..', '.wbbbbbbw...'.padEnd(12, '.'), '.wwwwwwwww..', '.wbbbbbbbw..', '.wwwwwwwww..', '............'],
    {w:'#f7f7fb', b:'#5b7bd5'})},
  {label:'Saved Conversations', svg:pix([
    '............', '.ffff.......', 'fyyyyf......', 'fyyyyyffffff', 'fyyyyyyyyyyf', 'fyyyyyyyyyyf',
    'fyyyyyyyyyyf', 'fyyyyyyyyyyf', 'fyyyyyyyyyyf', 'fyyyyyyyyyyf', 'ffffffffffff', '............'],
    {f:'#a6781c', y:'#f3c75a'})},
  {label:'my music', svg:pix([
    '....ssss....', '..ssaasss...', '.saaassssb..', '.saasssbbb..', 'ssassk.ssbbs', 'sssskkkssbbs',
    'ssssk.ksssss', 'ssbbsssssaas', '.sbbbsssaas.', '.sbbsssaas..', '..sssssss...', '....ssss....'],
    {s:'#d9dde6', a:'#f0c6e8', b:'#a8d8f0', k:'#5a5f6e'})},
  {label:'Trash', svg:pix([
    '....kkkk....', 'kkkkkkkkkkkk', '.gggggggggg.', '.glglglglgl.', '.glglglglgl.', '.glglglglgl.',
    '.glglglglgl.', '.glglglglgl.', '.glglglglgl.', '..gggggggg..', '............', '............'],
    {k:'#4d5260', g:'#9aa1b2', l:'#d6dae3'})},
];

/* smileys: :) :( :P ;) :D become tiny pixel faces when sent */
const FACE_TOP = ['....kkkk....', '..kkyyyykk..', '.kyyyyyyyyk.'];
const FACE_BOT = ['.kyyyyyyyyk.', '..kkyyyykk..', '....kkkk....'];
const EYES = ['.kyykyykyyk.', 'kyyykyykyyyk', 'kyyyyyyyyyyk'];
const WINK = ['.kyyyyykyyk.', 'kykkkyykyyyk', 'kyyyyyyyyyyk'];
const MOUTHS = {
  smile: ['kykyyyyyykyk', 'kyykyyyykyyk', '.kyykkkkyyk.'],
  frown: ['kyyyyyyyyyyk', 'kyyykkkkyyyk', '.kykyyyykyk.'],
  tongue:['kyyyyyyyyyyk', 'kyykkkkkkyyk', '.kyyyrryyyk.'],
  grin:  ['kykkkkkkkkyk', 'kyykwwwwkyyk', '.kyykkkkyyk.'],
};
const facePal = {k:'#3a2a00', y:'#ffd84a', r:'#e0566a', w:'#ffffff'};
const face = (eyes, mouth) => pix([...FACE_TOP, ...eyes, ...MOUTHS[mouth], ...FACE_BOT], facePal);
const SMILEYS = {':)':face(EYES, 'smile'), ':(':face(EYES, 'frown'), ':P':face(EYES, 'tongue'), ':p':face(EYES, 'tongue'),
                 ';)':face(WINK, 'smile'), ':D':face(EYES, 'grin')};
function emo(html){
  return html.replace(/(^|\s)(:\)|:\(|:P|:p|;\)|:D)(?=\s|$)/g, (m, pre, s) => `${pre}<span class="emo" title="${s}">${SMILEYS[s]}</span>`);
}

/* ---------- the wallpaper: a night sky over rooftops ---------- */
function wallSVG(){
  let seed = 7;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let stars = '';
  for (let i = 0; i < 110; i++){
    const x = rnd() * 1280, y = rnd() * 470, r = 0.5 + rnd() * 1.3;
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.35 + rnd() * 0.65).toFixed(2)}"/>`;
  }
  let houses = '', lit = '', x = -20;
  while (x < 1300){
    const w = 80 + rnd() * 90, h = 70 + rnd() * 120, top = 720 - h, roof = rnd() < 0.7;
    houses += `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${(w + 1).toFixed(0)}" height="${h.toFixed(0)}"/>`;
    if (roof) houses += `<polygon points="${(x - 6).toFixed(0)},${top.toFixed(0)} ${(x + w / 2).toFixed(0)},${(top - 30 - rnd() * 25).toFixed(0)} ${(x + w + 6).toFixed(0)},${top.toFixed(0)}"/>`;
    if (rnd() < 0.5) houses += `<rect x="${(x + w * 0.7).toFixed(0)}" y="${(top - (roof ? 38 : 18)).toFixed(0)}" width="12" height="${roof ? 30 : 18}"/>`;
    const cols = Math.max(1, Math.floor(w / 38)), rows = Math.max(1, Math.floor((h - 30) / 42));
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++){
      if (rnd() < 0.32) lit += `<rect x="${(x + 14 + c * 36).toFixed(0)}" y="${(top + 16 + r * 42).toFixed(0)}" width="16" height="20" rx="1"/>`;
    }
    x += w + 4 + rnd() * 30;
  }
  return `<svg class="wallsvg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--sky1)"/><stop offset=".62" style="stop-color:var(--sky2)"/><stop offset="1" style="stop-color:var(--sky3)"/>
      </linearGradient>
      <radialGradient id="moonglow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
      <radialGradient id="sunglow"><stop offset="0" stop-color="#ffd39a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <ellipse cx="640" cy="720" rx="760" ry="300" fill="url(#sunglow)" style="opacity:var(--sunOp)"/>
    <g style="opacity:var(--stars)">${stars}</g>
    <g style="opacity:var(--moonOp)"><circle cx="900" cy="265" r="90" fill="url(#moonglow)"/><circle cx="900" cy="265" r="30" fill="#f4ecd0"/><circle cx="888" cy="257" r="6" fill="#e3d8b6"/><circle cx="910" cy="275" r="4" fill="#e3d8b6"/></g>
    <path d="M-10 560 Q 320 610 640 575 T 1290 590" fill="none" style="stroke:var(--roof)" stroke-width="2"/>
    <g style="fill:var(--roof)">${houses}</g>
    <g fill="#ffcf7a" style="opacity:var(--litOp)">${lit}</g>
  </svg>`;
}

/* time of day from a clock like "8:52 PM" */
function phaseOf(clock){
  const m = /(\d+):\d+\s*(AM|PM)/i.exec(clock || '');
  if (!m) return 'night';
  let h = Number(m[1]) % 12;
  if (m[2].toUpperCase() === 'PM') h += 12;
  if (h < 5) return 'late';
  if (h < 11) return 'morning';
  if (h < 17) return 'afternoon';
  if (h < 21) return 'evening';
  return 'night';
}
