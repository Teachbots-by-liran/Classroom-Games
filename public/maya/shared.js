/* Maya's Timeline: drawings (Maya, the timeline) and small helpers shared by every page. */

/* ---------- Maya (original character drawing) ---------- */
const PROPS = {
  phone:'<rect x="88" y="78" width="20" height="34" rx="4" fill="#16130f"/><rect x="91" y="82" width="14" height="24" rx="2" fill="#9fd0ff"/>',
  ball:'<circle cx="98" cy="96" r="16" fill="#fffdf9" stroke="#16130f" stroke-width="3"/><path d="M98 88 l7 5 -3 8 h-8 l-3 -8 z" fill="#16130f"/>',
  camera:'<rect x="80" y="86" width="34" height="24" rx="5" fill="#16130f"/><circle cx="97" cy="98" r="8" fill="#fffdf9"/><circle cx="97" cy="98" r="4" fill="#16130f"/><rect x="85" y="82" width="10" height="6" rx="2" fill="#16130f"/>',
  cake:'<rect x="80" y="94" width="34" height="18" rx="3" fill="#fffdf9" stroke="#16130f" stroke-width="3"/><path d="M80 100 h34" stroke="#ec6707" stroke-width="4"/><rect x="95" y="82" width="4" height="12" fill="#16130f"/><path d="M97 74 q4 4 0 8 q-4 -4 0 -8z" fill="#ec6707"/>'
};
function maya(prop, size){
  return `<svg class="maya" viewBox="0 0 120 120" width="${size || 64}" height="${size || 64}" aria-hidden="true">
    <circle cx="60" cy="16" r="13" fill="#2a1d14"/>
    <circle cx="60" cy="50" r="31" fill="#2a1d14"/>
    <path d="M18 120 C20 94 38 82 60 82 C82 82 100 94 102 120 Z" fill="#ec6707" stroke="#16130f" stroke-width="3"/>
    <path d="M50 84 L60 100 L70 84" fill="none" stroke="#16130f" stroke-width="3"/>
    <rect x="53" y="70" width="14" height="14" fill="#c98b5e"/>
    <ellipse cx="60" cy="54" rx="23" ry="25" fill="#d9a074"/>
    <path d="M36 48 C40 28 80 26 85 48 C74 39 50 38 36 48 Z" fill="#2a1d14"/>
    <circle cx="51" cy="56" r="3.2" fill="#16130f"/><circle cx="69" cy="56" r="3.2" fill="#16130f"/>
    <path d="M51 66 Q60 73 69 66" fill="none" stroke="#16130f" stroke-width="3" stroke-linecap="round"/>
    ${PROPS[prop] || ''}
  </svg>`;
}


/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
function hl(text, clues){
  let out = esc(text);
  (clues || []).forEach(c => { const e = esc(c); out = out.replace(e, '<span class="clue">' + e + '</span>'); });
  return out;
}
const lsGet = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch(e){} };
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th','st','nd','rd'][n % 10] || 'th');

// Points for a correct answer (live game): the level's base, up to 50 for speed (all of it within 3 s,
// none at the time limit), plus 10 for each earlier answer in the streak, up to 50. `streak` includes this answer.
function points(L, secs, streak){
  const speed = Math.max(0, Math.min(50, Math.round(50 * (1 - (secs - 3) / (L.limit - 3)))));
  return L.base + speed + Math.min(streak - 1, 5) * 10;
}

/* ---------- timeline drawing ---------- */
// Two layouts of the same timeline. WIDE is for screens and the projector. TALL is for a phone held upright:
// the shapes stay in the same places left to right, but are thicker, with bigger labels and bigger tap areas.
// ax = y of the line, gy = y of the "generally" row, k = how much thicker the shapes are.
const WIDE = {ax:190, gy:95, k:1, view:'0 30 1000 230', cls:'',
  hit:{A:[92,132,116,92], B:[205,132,222,92], C:[50,64,900,64], D:[428,132,146,92], E:[742,132,116,92]}};
const TALL = {ax:420, gy:150, k:2.4, view:'15 20 985 580', cls:'tall',
  hit:{A:[30,280,180,315], B:[210,280,218,315], C:[30,50,955,215], D:[428,280,162,315], E:[600,280,385,315]}};

const SHAPES = {
  A: (c, g) => `<circle class="shape ${c}" cx="150" cy="${g.ax}" r="${17 * g.k}"/>`,
  B: (c, g) => `<rect class="shape ${c}" x="215" y="${g.ax - 13 * g.k}" width="200" height="${26 * g.k}" rx="${13 * g.k}"/><circle class="shape ${c} inner" cx="360" cy="${g.ax}" r="${14 * g.k}"/>`,
  C: (c, g) => `<line class="cline" x1="60" y1="${g.gy}" x2="940" y2="${g.gy}"/>` + [90,190,290,390,500,610,710,810,910].map(x => `<circle class="shape ${c}" cx="${x}" cy="${g.gy}" r="${11 * g.k}"/>`).join(''),
  D: (c, g) => `<rect class="shape ${c}" x="430" y="${g.ax - 13 * g.k}" width="140" height="${26 * g.k}" rx="${13 * g.k}"/>`,
  E: (c, g) => `<circle class="shape ${c}" cx="800" cy="${g.ax}" r="${17 * g.k}"/>`
};
const MARK_X = {A:150, B:315, C:500, D:500, E:800};
const markAt = (k, g) => [MARK_X[k], k === 'C' ? g.gy - 21 * g.k : g.ax - 30 * g.k];
const SPOT = {C:'Spot above the line', A:'Spot 1 on the line', B:'Spot 2 on the line', D:'Spot 3 on the line', E:'Spot 4 on the line'};

function tl(o = {}){
  const g = o.tall ? TALL : WIDE, {ax, k} = g;
  const p = [];
  p.push(`<line class="axis" x1="40" y1="${ax}" x2="952" y2="${ax}"/><polygon class="axisHead" points="948,${ax - 11 * k} ${948 + 24 * k},${ax} 948,${ax + 11 * k}"/><rect class="axisHead" x="${500 - 3 * k}" y="${ax - 24 * k}" width="${6 * k}" height="${48 * k}" rx="2"/>`);
  const ly = ax + 56 * k;
  p.push(`<text class="lab" x="250" y="${ly}">PAST</text><text class="lab now" x="500" y="${ly}">NOW</text><text class="lab" x="770" y="${ly}">FUTURE</text>`);
  for (const s of 'CABDE'){
    const st = o.slots && o.slots[s];
    if (!st) continue;
    const inner = SHAPES[s](st, g);
    if (o.click){
      const [x,y,w,h] = g.hit[s];
      p.push(`<g class="slot" data-slot="${s}" role="button" tabindex="0" aria-label="${SPOT[s]}">${inner}<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></g>`);
    } else p.push(`<g>${inner}</g>`);
  }
  for (const s in (o.marks || {})){ const [x,y] = markAt(s, g); p.push(`<text class="mark" x="${x}" y="${y}">${o.marks[s]}</text>`); }
  for (const s in (o.nums || {})){ const [x,y] = markAt(s, g); p.push(`<text class="num" x="${x}" y="${y}">${o.nums[s]}</text>`); }
  return `<svg class="${g.cls}" viewBox="${g.view}" role="img" aria-label="Timeline: past, now, future">${p.join('')}</svg>`;
}
const ALL_GHOST = {A:'g',B:'g',C:'g',D:'g',E:'g'};

