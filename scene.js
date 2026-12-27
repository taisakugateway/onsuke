// オフィスの絵。状態から毎回描き直す。
const SKIN = ['#f0bf98', '#f7cfae', '#f4c6a0', '#d9a172', '#efbd96', '#f5caa6'], CLO = ['#4b5b8c', '#e2725b', '#5c9ec4', '#2f8f83', '#8a5a9e', '#c98a2b'];
const HAIRP = [
  ['#77727c', 'M-33 -8C-37 -48 34 -50 33 -8C28 -26 14 -31 0 -29C-14 -31 -28 -26 -33 -8Z'],
  ['#4a2c23', 'M-37 26C-44 -20 -36 -46 0 -47C36 -46 44 -20 37 26C27 27 27 6 28 -10C10 -14 -6 -24 -10 -28C-14 -18 -22 -12 -28 -8C-27 8 -27 27 -37 26Z'],
  ['#2a2230', 'M-34 -4L-40 -26L-28 -28L-28 -46L-12 -39L0 -53L10 -40L26 -47L27 -29L39 -27L33 -4C28 -20 16 -25 0 -23C-16 -25 -28 -20 -34 -4Z'],
  ['#1b1722', 'M-34 0C-40 -46 -10 -52 8 -47C34 -46 38 -20 33 0C30 -14 28 -20 22 -24C4 -18 -18 -18 -27 -24C-31 -16 -32 -8 -34 0Z'],
  ['#5b3a55', 'M-34 4C-40 -30 -26 -45 -4 -45C-6 -62 20 -62 16 -44C34 -38 38 -18 34 4C30 -12 24 -22 0 -28C-20 -24 -29 -12 -34 4Z'],
  ['#6b4428', 'M-34 2C-42 -40 -14 -52 6 -47C36 -44 38 -16 34 2C31 -10 26 -22 12 -30C2 -20 -18 -16 -27 -14C-31 -10 -33 -4 -34 2Z']];
function head(m, mood) { // mood 0元気 1普通 2疲れ 3限界
  const [hc, hp] = HAIRP[m.hair], sk = SKIN[m.hair];
  const eye = mood === 3 ? '<path d="M-19 1l10 5M-19 7l10-3M19 1l-10 5M19 7l-10-3" stroke="#231a2e" stroke-width="3" fill="none" stroke-linecap="round"/>'
    : mood === 2 ? '<path d="M-20 1h12M8 1h12" stroke="#231a2e" stroke-width="3" stroke-linecap="round"/><path d="M-17 3a4 4 0 006 0M11 3a4 4 0 006 0" fill="#231a2e"/><path d="M-19 11q5 4 10 0M9 11q5 4 10 0" stroke="#8d5f7a" stroke-width="2.5" fill="none"/>'
      : '<ellipse cx="-13" cy="3" rx="3.6" ry="5" fill="#231a2e"/><ellipse cx="13" cy="3" rx="3.6" ry="5" fill="#231a2e"/><circle cx="-12" cy="1" r="1.3" fill="#fff"/><circle cx="14" cy="1" r="1.3" fill="#fff"/>';
  const brow = mood > 1 ? 'M-21 -7l11 -4M21 -7l-11 -4' : 'M-20 -9q6 -4 12 -1M20 -9q-6 -4 -12 -1';
  const mouth = ['M-9 17q9 10 18 0z', 'M-6 19q6 3 12 0', 'M-7 21q7 -6 14 0', 'M-8 22q4 -6 8 -1t8 -1'][mood];
  return `<circle cx="-33" cy="5" r="7" fill="${sk}"/><circle cx="33" cy="5" r="7" fill="${sk}"/><path d="M-32 -8C-32 -42 32 -42 32 -8C33 22 18 37 0 37C-18 37 -33 22 -32 -8Z" fill="${sk}"/><path d="M12 -36C34 -28 36 18 8 36C38 34 38 -20 12 -36Z" fill="#b05a3a" opacity=".2"/>
<path d="${brow}" stroke="${hc}" stroke-width="3" fill="none" stroke-linecap="round"/>${eye}<path d="${mouth}" fill="${mood ? 'none' : '#a33242'}" stroke="#a33242" stroke-width="2.6" stroke-linecap="round"/>
${m.hair === 4 || m.you ? '<g fill="#ffffff55" stroke="#231a2e" stroke-width="2.4"><circle cx="-13" cy="4" r="10"/><circle cx="13" cy="4" r="10"/><path d="M-3 3h6"/></g>' : ''}<path d="${hp}" fill="${hc}"/><path d="M-20 -33q12 -10 26 -8" stroke="#fff" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/>
${mood >= 2 ? '<path d="M31 -24q8 11 0 14q-8 -3 0 -14z" fill="#8fd0f0"/>' : ''}`;
}
const moodOf = m => m.fa > 78 || m.mo < 25 ? 3 : m.fa > 55 || m.mo < 42 ? 2 : m.mo > 68 && m.fa < 35 ? 0 : 1;
function desk(m, x, y, sc) {
  const md = m.you ? m.md : moodOf(m), out = m.away, c = m.you ? '#d01f3c' : CLO[m.hair];
  const body = out ? '<path d="M-26 72V22q0 -16 26 -16t26 16v50z" fill="#5a5168"/><path d="M6 6q20 2 20 16v50h-14z" fill="#433b50"/>'
    : `<g transform="translate(0 ${md === 3 ? 9 : md === 2 ? 4 : 0})"><path d="M-9 30h18v18h-18z" fill="${SKIN[m.hair]}"/><path d="M-54 82C-54 52 -34 46 -12 42L0 54L12 42C34 46 54 52 54 82Z" fill="${c}"/><path d="M18 43C38 48 54 54 54 82H30Z" fill="#231a2e" opacity=".18"/><path d="M-12 42L0 54L12 42L16 50L2 66L0 60L-2 66L-16 50Z" fill="#fff"/>${m.pt ? '<path d="M-10 46l8 26M10 46l-6 26" stroke="#ffd83d" stroke-width="3"/><rect x="-10" y="69" width="15" height="11" rx="2" fill="#fff"/>' : ''}${head(m, md)}</g>`;
  return `<g ${m.you ? '' : `class="per" data-m="${m.id}" role="button" tabindex="0" aria-label="${m.n}さんの詳細"`} transform="translate(${x} ${y}) scale(${sc})">
<ellipse cx="6" cy="150" rx="96" ry="9" fill="#231a2e" opacity=".22"/>${body}
<path d="M-32 47h64l5 34h-74z" fill="#565066"/><path d="M8 47h24l5 34h-20z" fill="#3e384c"/><circle cx="0" cy="64" r="4" fill="#fff" opacity=".8"/>
<path d="M-90 80h180v12h-180z" fill="#f2c79a"/><path d="M-90 80h180v3h-180z" fill="#fff" opacity=".5"/><path d="M-84 92h168v58h-168z" fill="#d99a6c"/><path d="M34 92h50v58h-50z" fill="#b97750"/>
<rect class="pl" x="-44" y="102" width="88" height="30" rx="6" fill="#231a2e"/><text x="0" y="123" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">${m.n}</text>
${m.x || `<path d="M56 63h16v17h-16z" fill="#fff"/><path d="M72 66q8 5 0 10" stroke="#fff" stroke-width="3" fill="none"/>${out ? '' : '<path class="stm" d="M61 57q-4 -5 0 -9t0 -8" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>'}`}
${out ? `<text x="0" y="0" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" stroke="#231a2e" stroke-width="4" paint-order="stroke">不在 あと${out}週</text>` : m.left ? `<g transform="translate(-76 52)"><path d="M0 0h32v28h-32z" fill="#fff" stroke="#231a2e" stroke-width="1.5"/><text x="16" y="18" text-anchor="middle" font-size="12" font-weight="900" fill="#d01f3c">離任</text></g>` : ''}</g>`;
}
function scene(s, narrow) {
  const W = narrow ? 560 : 1100, H = narrow ? 700 : 470, h = usedH(s), late = s.ot === 2 || h > 60 ? 2 : s.ot === 1 || h > 46 ? 1 : 0;
  const sky = [['#5fb4ea', '#d6f0fb'], ['#e8604f', '#ffc56e'], ['#1c1740', '#4a3576']][late], wall = ['#f39c8b', '#e2806f', '#8f5470'][late], fl = ['#a34d5c', '#8f3f52', '#4d2c4b'][late];
  const bl = (ox, y, c, a) => a.map(([x, w, t]) => { let g = `<path d="M${ox + x} ${t}h${w}V${y}h${-w}z" fill="${c}"/>`; for (let i = 0; i < 5; i++) for (let j = 0; j * 11 + 8 < w - 6; j++) if ((i * 7 + j * 5 + x) % 3 === 0 && t + 10 + i * 15 < y - 8) g += `<path d="M${ox + x + 6 + j * 11} ${t + 9 + i * 15}h5v7h-5z" fill="${late === 2 ? '#ffe38a' : '#ffffff'}" opacity="${late === 2 ? 1 : .45}"/>`; return g; }).join('');
  const wx = narrow ? 24 : 40, ww = narrow ? 280 : 430, wy = 28, wh = 158, far = ['#a9cfe6', '#c95a5c', '#332a5c'][late], near = ['#7da9cc', '#93384f', '#251d47'][late];
  const bx = narrow ? 326 : 510, bw = narrow ? 210 : 330, cx = 880, d = Math.max(0, s.dl - s.w + 1), over = s.w - 1 - s.dl;
  const px = w => bx + 16 + (bw - 32) * w / Math.max(s.dl, s.w), py = v => wy + 142 - v * 1;
  const chart = `<path d="M${px(0)} ${py(s.pct0 * 0)}L${px(s.dl)} ${py(100)}" stroke="#231a2e" stroke-width="2.5" stroke-dasharray="5 5" fill="none"/><path d="${s.hist.map((q, i) => (i ? 'L' : 'M') + px(q.w) + ' ' + py(q.r)).join('')}" stroke="#d01f3c" stroke-width="4.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${px(s.hist.at(-1).w)}" cy="${py(s.hist.at(-1).r)}" r="6" fill="#d01f3c"/>`;
  const cans = Math.min(5, Math.floor((100 - s.hp) / 14)), md = s.hp < 22 || s.me < 18 ? 3 : s.hp < 48 || s.me < 40 ? 2 : s.hp > 75 && s.me > 65 ? 0 : 1;
  let stuff = ''; for (let i = 0; i < cans; i++) stuff += `<g transform="translate(${48 + (i % 3) * 14} ${i > 2 ? 34 : 57})"><rect width="12" height="23" rx="2.5" fill="#2d4bb8"/><path d="M0 8h12v7h-12z" fill="#ffd83d"/></g>`;
  const pap = Math.min(7, s.forced / 3 + s.inbox.length + 1); for (let i = 0; i < pap; i++) stuff += `<path d="M${-86 + (i % 2) * 3} ${76 - i * 5}h38v4h-38z" fill="${i % 2 ? '#fff' : '#ffe9a0'}" stroke="#231a2e" stroke-width=".8"/>`;
  const you = desk({ you: 1, n: 'あなた', hair: 5, md, x: stuff || ' ' }, narrow ? 130 : 150, narrow ? 290 : 282, narrow ? 1.12 : 1.2);
  const n = s.team.length; let ppl;
  if (narrow) ppl = s.team.map((m, i) => desk(m, i < 2 ? 298 + i * 158 : 78 + ((i - 2) % 4) * (n > 6 ? 134 : n > 5 ? 134 : 190), i < 2 ? 302 : 516, i < 2 ? .8 : n > 5 ? .7 : .95)).join('');
  else ppl = s.team.map((m, i) => desk(m, 370 + (n > 5 ? 640 / (n - 1) * i : 158 * i), 300 + (i % 2 ? 12 : 0), n > 6 ? .6 : n > 5 ? .7 : .82)).join('');
  const talk = s.team.find(m => !m.away && moodOf(m) === 3), msg = talk ? `${talk.n}「大丈夫です……」` : s.lie > 2 ? 'あなた「オンスケです。」' : s.hp < 30 ? '視界が、少し揺れる。' : s.w > s.dl ? '電話が鳴りやまない。' : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="オフィスの様子" font-family="'Zen Kaku Gothic New',sans-serif"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><clipPath id="wc"><path d="M${wx} ${wy}h${ww}v${wh}h${-ww}z"/></clipPath></defs>
<path d="M0 0h${W}v${H}H0z" fill="${wall}"/><path d="M0 0h${W}v12H0z" fill="#231a2e" opacity=".18"/>
<g clip-path="url(#wc)"><path d="M${wx} ${wy}h${ww}v${wh}h${-ww}z" fill="url(#sk)"/>${late === 2 ? `<circle cx="${wx + ww * .78}" cy="62" r="16" fill="#fff3c4"/>` : late ? `<circle cx="${wx + ww * .7}" cy="128" r="30" fill="#ffe9a8"/>` : `<path d="M${wx + 60} 76q6 -20 26 -14q14 -16 30 2q20 -4 20 12z" fill="#fff"/>`}${bl(wx, 190, far, [[10, 46, 96], [70, 60, 80], [150, 40, 108], [205, 64, 88], [290, 44, 70], [350, 70, 100]])}${season(s, wx, wy, ww, wh)}${bl(wx, 190, near, [[-10, 52, 128], [48, 44, 116], [110, 70, 136], [190, 40, 110], [240, 66, 130], [320, 50, 118], [380, 60, 134]])}</g>
<path d="M${wx} ${wy}h${ww}v${wh}h${-ww}zM${wx + ww / 2} ${wy}v${wh}" fill="none" stroke="#fff" stroke-width="9"/><path d="M${wx - 10} ${wy + wh}h${ww + 20}v10h${-ww - 20}z" fill="#fff"/><path d="M${wx - 10} ${wy + wh + 10}h${ww + 20}v5h${-ww - 20}z" fill="#231a2e" opacity=".2"/>
<path d="M${bx + 6} ${wy + 8}h${bw}v${wh}h${-bw}z" fill="#231a2e" opacity=".2"/><path d="M${bx} ${wy}h${bw}v${wh}h${-bw}z" fill="#fff" stroke="#c9c3cf" stroke-width="6"/><text x="${bx + 14}" y="${wy + 27}" font-size="15" font-weight="900" fill="#d01f3c">報告 ${Math.round(repPct(s))}%</text><text x="${bx + 14}" y="${wy + 47}" font-size="14" font-weight="700" fill="#231a2e">計画 ${Math.round(planPct(s))}%</text>${chart}${Array.from({ length: Math.min(narrow ? 6 : 10, Math.ceil(s.kb / 2)) }, (_, i) => `<path d="M${bx + bw - 26 - (i % (narrow ? 3 : 5)) * 23} ${wy + 100 + Math.floor(i / (narrow ? 3 : 5)) * 24}h19v19h-19z" fill="${i % 2 ? '#ffb3c1' : '#ffe36b'}" stroke="#231a2e" stroke-width="1"/>`).join('')}
${narrow ? '' : `<path d="M${cx + 5} ${wy + 7}h170v158h-170z" fill="#231a2e" opacity=".2"/><path d="M${cx} ${wy}h170v158h-170z" fill="#fff"/><path d="M${cx} ${wy}h170v36h-170z" fill="#d01f3c"/><text x="${cx + 85}" y="${wy + 25}" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">${over > 0 ? '納期超過' : '納期まで'}</text><text x="${cx + 85}" y="${wy + 116}" text-anchor="middle" font-size="72" font-family="'Dela Gothic One',sans-serif" fill="#231a2e">${over > 0 ? over : d}</text><text x="${cx + 85}" y="${wy + 145}" text-anchor="middle" font-size="16" font-weight="700" fill="#231a2e">${over > 0 ? '週' : '週間'}</text>`}
<path d="M0 ${narrow ? 390 : 360}H${W}V${H}H0z" fill="${fl}"/><path d="M0 ${narrow ? 382 : 352}H${W}v8H0z" fill="#fff" opacity=".45"/>
${late === 2 ? `<path d="M0 0H${W}V${H}H0z" fill="#1c1740" opacity=".22"/>` : ''}${ppl}${you}
${msg ? `<g transform="translate(${W / 2 - 130} ${narrow ? 200 : 206})"><path d="M8 0h244q8 0 8 8v24q0 8 -8 8H8q-8 0 -8 -8V8q0 -8 8 -8z" fill="#fff" stroke="#231a2e" stroke-width="2.5"/><text x="130" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#231a2e">${msg}</text></g>` : ''}</svg>`;
}
