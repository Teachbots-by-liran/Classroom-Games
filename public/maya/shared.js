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
// Three rows: "generally" above the line (gy), the line (ax), and the lane under the line (lane) for things
// that happen before another time. k = how much thicker the shapes are. fx = where "up to now" starts;
// gx1, gx2 = the two points of "a point before another point".
const WIDE = {gy:75, ax:155, lane:228, lab:290, k:1, fx:323, gx1:130, gx2:252, view:'0 32 1000 272', cls:'',
  hit:{A:[92,112,116,78], B:[205,112,222,78], C:[50,44,900,64], D:[428,112,146,78], E:[742,112,116,78], F:[313,194,207,68], G:[95,194,190,68]}};
const TALL = {gy:150, ax:390, lane:560, lab:665, k:2.4, fx:385, gx1:105, gx2:285, view:'15 20 985 680', cls:'tall',
  hit:{A:[30,270,180,190], B:[210,270,218,190], C:[30,50,955,200], D:[428,270,162,190], E:[600,270,385,190], F:[350,470,165,160], G:[40,470,300,160]}};

const SHAPES = {
  A: (c, g) => `<circle class="shape ${c}" cx="150" cy="${g.ax}" r="${17 * g.k}"/>`,
  B: (c, g) => `<rect class="shape ${c}" x="215" y="${g.ax - 13 * g.k}" width="200" height="${26 * g.k}" rx="${13 * g.k}"/><circle class="shape ${c} inner" cx="360" cy="${g.ax}" r="${14 * g.k}"/>`,
  C: (c, g) => `<line class="cline" x1="60" y1="${g.gy}" x2="940" y2="${g.gy}"/>` + [90,190,290,390,500,610,710,810,910].map(x => `<circle class="shape ${c}" cx="${x}" cy="${g.gy}" r="${11 * g.k}"/>`).join(''),
  D: (c, g) => `<rect class="shape ${c}" x="430" y="${g.ax - 13 * g.k}" width="140" height="${26 * g.k}" rx="${13 * g.k}"/>`,
  E: (c, g) => `<circle class="shape ${c}" cx="800" cy="${g.ax}" r="${17 * g.k}"/>`,
  // a stretch from the past up to now: flat end on NOW
  F: (c, g) => { const h = 13 * g.k, y = g.lane; return `<path class="shape ${c}" d="M ${g.fx} ${y - h} H 500 V ${y + h} H ${g.fx} A ${h} ${h} 0 0 1 ${g.fx} ${y - h} Z"/>`; },
  // a point before another point in the past: solid point, arrow, hollow point (the other moment, as in B)
  G: (c, g) => {
    const k = g.k, y = g.lane, r1 = 17 * k, r2 = 14 * k, tip = g.gx2 - r2 - 2 * k, head = 14 * k;
    return `<line class="link ${c}" x1="${g.gx1 + r1}" y1="${y}" x2="${tip - head}" y2="${y}"/><polygon class="linkhead ${c}" points="${tip - head},${y - 7 * k} ${tip},${y} ${tip - head},${y + 7 * k}"/>` +
      `<circle class="shape ${c}" cx="${g.gx1}" cy="${y}" r="${r1}"/><circle class="shape ${c} inner" cx="${g.gx2}" cy="${y}" r="${r2}"/>`;
  }
};
const MARK_X = {A:150, B:315, C:500, D:500, E:800};
function markAt(s, g){
  if (s === 'C') return [500, g.gy - 21 * g.k];
  if (s === 'F') return [(g.fx + 500) / 2, g.lane - 26 * g.k];
  if (s === 'G') return [(g.gx1 + g.gx2) / 2, g.lane - 26 * g.k];
  return [MARK_X[s], g.ax - 30 * g.k];
}
const SPOT = {C:'Spot above the line', A:'Spot 1 on the line', B:'Spot 2 on the line', D:'Spot 3 on the line', E:'Spot 4 on the line',
  G:'Spot 1 under the line', F:'Spot 2 under the line'};

function tl(o = {}){
  const g = o.tall ? TALL : WIDE, {ax, k} = g;
  const p = [];
  p.push(`<line class="axis" x1="40" y1="${ax}" x2="952" y2="${ax}"/><polygon class="axisHead" points="948,${ax - 11 * k} ${948 + 24 * k},${ax} 948,${ax + 11 * k}"/><rect class="axisHead" x="${500 - 3 * k}" y="${ax - 24 * k}" width="${6 * k}" height="${48 * k}" rx="2"/>`);
  // the lane under the line, with NOW reaching down into it
  p.push(`<line class="lane" x1="60" y1="${g.lane}" x2="940" y2="${g.lane}"/><line class="nowdrop" x1="500" y1="${ax + 26 * k}" x2="500" y2="${g.lane + 18 * k}"/>`);
  p.push(`<text class="lab" x="250" y="${g.lab}">PAST</text><text class="lab now" x="500" y="${g.lab}">NOW</text><text class="lab" x="770" y="${g.lab}">FUTURE</text>`);
  for (const s of 'CABDEGF'){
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
const ALL_GHOST = {A:'g',B:'g',C:'g',D:'g',E:'g',F:'g',G:'g'};
const ALL_FILLED = {A:'f',B:'f',C:'f',D:'f',E:'f',F:'f',G:'f'};
