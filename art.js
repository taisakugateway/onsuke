// 絵の部品。画面の文字や操作は ui.js にある。
const DK = '#231a2e';
// 予定表に出す短い名前
const SH = { hear: '仕様', obs: '現場', proto: '試作', prio: '優先', read: '読合せ', rtm: '対応表', nfr: '性能', poc: '技術', rvd: '設計', arch: '共通化', ifs: '接続', tplan: 'テスト', rev: 'コード', ci: '自動化', code: '開発', demo: 'お披露目', env: '環境', mig: '移行', tri: '仕分け', rca: '分析', load: '負荷', man: '手順書', reh: '予行', side: '立会い', back: '切戻し', gono: '基準', min: '議事録', exec: '役員', chg: '見積', ccb: '変更', ext: '延長', prog: '実態', plan: '計画', cp: '経路', risk: 'リスク', less: '教訓', pair: '二人組', know: '共有', boss: '部長', hire: '増員', buy: '応援', rest: '有休', gym: '運動' };
// 1週間の予定表。30分を1こまとし、平日は9時から18時(昼休みを除く16こま)
function schedule(s) {
  const D = Array.from({ length: 7 }, () => []), rest = s.acts.includes('rest'), no = s.mt || [], pick = n => { q = (q * 1103515245 + 12345) & 0x7fffffff; return (q >>> 8) % n; };
  let q = (s.seed ^ (s.w * 7919)) & 0x7fffffff; for (let i = 0; i < 3; i++) pick(2);
  const put = (d, a, l, n, c, id) => D[d].push({ a, l, n, c, id });
  const gaps = (d, end = 16) => { const G = [], B = D[d].filter(b => b.a < 16).sort((x, y) => x.a - y.a); let t = 0; const add = (a, b) => { if (a < 6 && b > 6) { G.push([a, 6 - a], [6, b - 6]); } else if (b > a) G.push([a, b - a]); }; B.forEach(b => { add(t, b.a); t = Math.max(t, b.a + b.l); }); add(t, end); return G; };
  const days = rest ? [0, 1, 2, 3] : [0, 1, 2, 3, 4], late = []; let push = 0;
  const fix = (d, a, l, n) => { if (rest && d === 4) push += l; else put(d, a, l, n, 'f'); };
  for (let d = 0; d < 5; d++) { fix(d, 0, 1, 'メール'); if (!no.includes('std')) fix(d, 1, 1, '朝会'); }
  if (!no.includes('dept')) fix(0, 2, 2, '部会');
  if (!no.includes('iss')) fix(1, 10, 3, '課題会議');
  fix(1, 3, 3, ['要件確認', '設計相談', '進捗会', '不具合会', '受入対応', '判定準備'][Math.min(5, s.ph)]);
  fix(2, 11, 3, '定例準備'); fix(3, 8, 4, '客先定例'); fix(4, 13, 3, '週報');
  if (rest) put(4, 0, 16, '有休', 'r', 'rest');
  // 割り込みは毎週ちがう場所に入る
  ['相談', '電話', '問合せ', '急な依頼'].forEach(n => { const C = days.flatMap(d => gaps(d).flatMap(([a, l]) => Array.from({ length: Math.max(0, l - 1) }, (_, i) => [d, a + i]))), F = C.filter(c => !D[c[0]].some(b => b.c === 'x')), L = F.length ? F : C, [d, a] = L[pick(L.length)]; put(d, a, 2, n, 'x'); });
  // 残りは、いちばん空いている日の隙間へ小分けに入れる
  const place = (n, l, c, max, id) => { while (l > 0) {
    const B = days.map(d => [d, gaps(d)]).map(([d, G]) => [d, sum(G.map(g => g[1])), G.sort((x, y) => Math.min(max, y[1]) - Math.min(max, x[1]) || x[0] - y[0])[0]]).filter(x => x[1]).sort((x, y) => y[1] - x[1] || x[0] - y[0])[0];
    if (!B) { late.push({ n, l, c, id }); return; } const u = Math.min(l, max, B[2][1]); put(B[0], B[2][0], u, n, c, id); l -= u; } };
  if (push) place('しわ寄せ', push, 'x', 2);
  if (COMM[s.pl.comm].h) place('報告', COMM[s.pl.comm].h * 2, 'f', 2);
  if (s.forced) place('対応', s.forced * 2, 'x', 4);
  vacant(s).forEach(r => place('兼務', 8, 'f', 2));
  s.one.forEach(id => place(M(s, id).n + '面談', 4, '', 4));
  s.acts.filter(a => a !== 'rest').forEach(a => place(SH[a], hOf(s, ACTS.find(x => x.id === a)) * 2, a === 'gym' ? 'r' : '', a === 'gym' ? 2 : 4, a));
  // 入りきらない分は夜へ、それでも余れば土日へ
  const ngt = d => sum(D[d].filter(b => b.a >= 16).map(b => b.l)), tot = d => sum(D[d].map(b => b.l));
  late.forEach(({ n, l, c, id }) => { while (l > 0) {
    let d = [...days].sort((x, y) => ngt(x) - ngt(y) || x - y)[0], u = Math.min(l, 3, 6 - ngt(d)), a = 16 + ngt(d);
    if (u <= 0) { d = tot(5) < 16 ? 5 : tot(6) < 16 ? 6 : d; if (d > 4) { a = tot(d); u = Math.min(l, 4, a < 6 ? 6 - a : 16 - a); } else u = Math.min(l, 3); }
    put(d, a, u, n, 'n', id); l -= u; } });
  return D;
}
function weekCal(s) {
  const D = schedule(s), tot = usedH(s), U = 15, L = 12, y = a => a * U + (a >= 6 ? L : 0) + (a >= 16 ? 20 : 0), n = D[6].length ? 7 : D[5].length ? 6 : 5, end = Math.max(16, ...D.flat().map(b => b.a + b.l)), H = end > 16 ? y(end) : 16 * U + L, hm = a => { const m = 540 + a * 30 + (a >= 6 ? 60 : 0); return (m / 60 | 0) + ':' + (m % 60 ? '30' : '00'); };
  const ax = [[0, 9], [6, 13], [10, 15], ...(end > 16 ? [[16, 18]] : []), ...(end > 20 ? [[20, 20]] : []), ...(end > 24 ? [[24, 22]] : [])];
  return `<div class="cal"><div role="img" aria-label="今週の予定。会議や割り込みで${baseH(s)}時間、合計${tot}時間${tot > 40 ? `、うち残業${tot - 40}時間` : ''}"><div class="wd" style="--n:${n}"><span></span>${[...'月火水木金土日'].slice(0, n).map((x, i) => `<b class="${i > 4 ? 'we' : ''}">${x}</b>`).join('')}</div><div class="dc" style="--n:${n};height:${H}px"><div class="ax" aria-hidden="true">${ax.map(([a, h]) => `<span style="top:${y(a)}px">${h}</span>`).join('')}</div>${D.slice(0, n).map((B, d) => `<div class="dy"><u style="height:${6 * U}px"></u><u style="top:${6 * U + L}px;height:${10 * U}px"></u>${B.sort((p, q) => p.a - q.a).map(b => `<i class="${b.c}" ${b.id ? `data-rm="${b.id}"` : ''} title="${hm(b.a)}〜${b.a + b.l === 6 ? '12:00' : hm(b.a + b.l)} ${b.n}" style="top:${y(b.a)}px;height:${b.l * U - 1 + (b.a < 6 && b.a + b.l > 6 ? L : 0)}px">${b.n}</i>`).join('')}</div>`).join('')}${end > 16 ? `<div class="nl" style="top:${16 * U + L + 1}px">夜の残業</div>` : ''}</div></div>
<div class="clg"><span><i class="f"></i>会議、定例作業</span><span><i class="x"></i>割り込み、急な対応</span><span><i></i>自分で選んだ仕事</span>${tot > 40 ? '<span><i class="n"></i>残業</span>' : ''}</div></div>`;
}
// 胸から上
const bust = (p, col) => `<svg viewBox="-60 -58 120 132" aria-hidden="true"><path d="M-9 30h18v18h-18z" fill="${SKIN[p.hair]}"/><path d="M-56 84C-56 52 -34 46 -12 42L0 54L12 42C34 46 56 52 56 84Z" fill="${col}"/><path d="M18 43C38 48 56 54 56 84H30Z" fill="${DK}" opacity=".2"/><path d="M-12 42L0 54L12 42L16 50L2 66L0 60L-2 66L-16 50Z" fill="#fff"/><path d="M-4 58h8l4 26h-16z" fill="${DK}" opacity=".55"/>${head(p, p.mood)}</svg>`;
// 知らせの種類ごとの色と小物
const KIND = {
  契約: ['#8a2440', '<path d="M22 8h40l16 16v62H22z" fill="#fff"/><path d="M62 8v16h16z" fill="#e5b9c4"/><path d="M32 34h36M32 45h36M32 56h22" stroke="#8a2440" stroke-width="4"/><circle cx="64" cy="70" r="10" fill="none" stroke="#e0304f" stroke-width="4"/>'],
  社内: ['#4b3b70', '<path d="M18 26h42v62H18z" fill="#fff"/><path d="M60 42h22v46H60z" fill="#b9acd6"/><path d="M26 36h8v8h-8zM42 36h8v8h-8zM26 52h8v8h-8zM42 52h8v8h-8zM34 70h10v18H34zM66 52h8v8h-8zM66 68h8v8h-8z" fill="#4b3b70"/>'],
  人間関係: ['#a8422f', '<path d="M10 18h50q6 0 6 6v22q0 6 -6 6H30L18 64V52h-8q-6 0 -6 -6V24q0 -6 6 -6z" fill="#fff"/><path d="M46 58h36q6 0 6 6v14q0 6 -6 6h-4v10l-11 -10H46q-6 0 -6 -6V64q0 -6 6 -6z" fill="#f3b8a2"/><path d="M16 30h38M16 41h24" stroke="#a8422f" stroke-width="4"/>'],
  スケジュール: ['#2a46a8', '<path d="M12 18h70v68H12z" fill="#fff"/><path d="M12 18h70v16H12z" fill="#e0304f"/><path d="M28 10v14M66 10v14" stroke="#fff" stroke-width="6"/><path d="M22 44h12v10H22zM41 44h12v10H41zM22 62h12v10H22z" fill="#b9c5f0"/><path d="M60 44l14 12M74 44l-14 12" stroke="#e0304f" stroke-width="4"/>'],
  品質: ['#1d625d', '<path d="M8 18h78v52H8z" fill="#fff"/><path d="M34 70h26l4 16H30z" fill="#a9cfca"/><ellipse cx="47" cy="46" rx="11" ry="14" fill="#e0304f"/><path d="M47 32v28M36 40l-10 -6M36 47H24M37 54l-10 6M58 40l10 -6M58 47h12M57 54l10 6" stroke="#231a2e" stroke-width="3.5"/>'],
  自分: ['#1c1740', '<path d="M56 12a36 36 0 1 0 26 56a30 30 0 0 1 -26 -56z" fill="#ffe9a8"/><circle cx="76" cy="26" r="3" fill="#fff"/><circle cx="88" cy="46" r="2.5" fill="#fff"/>'],
  コンプラ: ['#26405c', '<path d="M47 8l34 12v24q0 28 -34 44q-34 -16 -34 -44V20z" fill="#fff"/><path d="M47 18v60q-25 -13 -25 -34V27z" fill="#b7cbe0"/><path d="M31 46l12 12l22 -24" fill="none" stroke="#e0304f" stroke-width="8"/>'],
  リリース: ['#a5182f', '<path d="M47 6q22 20 14 52H33q-8 -32 14 -52z" fill="#fff"/><circle cx="47" cy="34" r="8" fill="#2a46a8"/><path d="M33 44L18 62l15 -2zM61 44l15 18l-15 -2z" fill="#ffb9c4"/><path d="M39 62h16l-8 26z" fill="#ffd83d"/>'],
  週報: ['#3b2f4c', '<path d="M14 82V56h14v26zM38 82V40h14v42zM62 82V20h14v62z" fill="#fff"/><path d="M10 88h74" stroke="#fff" stroke-width="4"/><path d="M14 40l26 -18l12 6L78 8" stroke="#ffd83d" stroke-width="5" fill="none"/>']
}; KIND.終結 = KIND.リリース;
const mailArt = '<svg viewBox="0 0 120 132" aria-hidden="true"><path d="M12 38h96v68H12z" fill="#fff"/><path d="M12 106l36 -36h24l36 36z" fill="#d9d0e2"/><path d="M12 38l48 42l48 -42z" fill="#f1ebf5" stroke="#231a2e" stroke-width="3" stroke-linejoin="round"/><circle cx="104" cy="36" r="12" fill="#e0304f"/></svg>';
const phoneArt = '<svg viewBox="0 0 120 132" aria-hidden="true"><path d="M38 16h44q8 0 8 8v90q0 8 -8 8H38q-8 0 -8 -8V24q0 -8 8 -8z" fill="#f1ebf5"/><path d="M37 28h46v76H37z" fill="#4b3b70"/><circle cx="60" cy="56" r="13" fill="#fff"/><circle cx="48" cy="90" r="8" fill="#e0304f"/><circle cx="72" cy="90" r="8" fill="#3bb273"/><path d="M20 44q-8 16 0 32M100 44q8 16 0 32" stroke="#ffd83d" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
// 案件の看板
const CLIENT = {
  std: '<path d="M0 0h300v96H0z" fill="#f08a4b"/><path d="M40 40h150v56H40z" fill="#fff4e6"/><path d="M34 30h162l8 18H26z" fill="#d01f3c"/><path d="M50 30h20l-3 18H46zM92 30h20v18H91zM134 30h20l4 18h-23z" fill="#fff"/><path d="M56 60h40v36H56z" fill="#7a3f2a"/><path d="M110 58h66v24h-66z" fill="#8fd0e8"/><path d="M212 62h52v34h-52z" fill="#c98a4e"/><path d="M212 62h52v7h-52z" fill="#a76b35"/><circle cx="224" cy="54" r="10" fill="#d01f3c"/><circle cx="243" cy="52" r="11" fill="#ffd83d"/><path d="M252 60q2 -26 12 -28q2 16 -4 28z" fill="#4d9b51"/>',
  fin: '<path d="M0 0h300v96H0z" fill="#2d4bb8"/><circle cx="250" cy="28" r="16" fill="#ffe9a8"/><path d="M60 36L140 8l80 28z" fill="#fff"/><path d="M60 38h160v8H60zM52 86h176v10H52z" fill="#dfe5f8"/><path d="M74 46h16v40H74zM106 46h16v40h-16zM158 46h16v40h-16zM190 46h16v40h-16z" fill="#fff"/><path d="M128 54h24v32h-24z" fill="#1a2c70"/><circle cx="140" cy="26" r="6" fill="#ffd83d"/><path d="M0 84q14 -8 28 0t24 0v12H0zM228 84q14 -8 28 0t44 0v12h-72z" fill="#6f8ae6"/>',
  fire: '<path d="M0 0h300v96H0z" fill="#8a2440"/><path d="M92 22h116v74H92z" fill="#fff"/><path d="M60 46h32v50H60zM208 46h32v50h-32z" fill="#f1dbe1"/><path d="M144 30h12v10h10v12h-10v10h-12V52h-10V40h10z" fill="#d01f3c"/><path d="M104 66h16v12h-16zM180 66h16v12h-16zM68 58h14v12H68zM218 58h14v12h-14z" fill="#8fb6d8"/><path d="M138 72h24v24h-24z" fill="#5b3a55"/><path d="M226 50q-14 -18 2 -34q0 10 8 12q2 -14 -4 -22q24 12 16 36q-2 8 -10 10z" fill="#ff8a3d"/><path d="M232 48q-6 -8 2 -16q6 6 4 16z" fill="#ffd83d"/><path d="M82 46q-10 -14 2 -26q0 8 6 9q0 -10 -2 -15q16 10 10 26q-2 6 -8 7z" fill="#ff8a3d"/>'
};
const clientArt = id => `<svg viewBox="0 0 300 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${CLIENT[id]}</svg>`;
// 窓の外の季節
function season(s, x, y, w, h) {
  const m = monday(s.w).getMonth() + 1, P = (n, f) => Array.from({ length: n }, (_, i) => f(x + (i * 97 + 31) % w, y + (i * 61 + 17) % h, i)).join('');
  if (m === 4) return `<path d="M${x} ${y}h${w * .42}q-10 26 -46 20q-14 20 -44 8q-30 22 -${w * .42 - 90} 14z" fill="#f7b3c6"/>` + P(16, (a, b) => `<ellipse cx="${a}" cy="${b}" rx="4" ry="2.4" fill="#ffd3df" transform="rotate(30 ${a} ${b})"/>`);
  if (m === 6) return P(34, (a, b) => `<path d="M${a} ${b}l-5 17" stroke="#fff" stroke-width="2" opacity=".6"/>`);
  if (m === 7 || m === 8) return `<path d="M${x + w * .55} ${y + 92}q-6 -26 20 -28q4 -30 34 -26q22 -20 42 4q26 0 24 26q16 4 12 24z" fill="#fff" opacity=".85"/>`;
  if (m === 10 || m === 11) return P(15, (a, b, i) => `<path d="M${a} ${b}q8 -7 13 0q-5 8 -13 0z" fill="${i % 2 ? '#e2571f' : '#ffc23d'}"/>`);
  if (m === 12 || m < 3) return P(30, (a, b, i) => `<circle cx="${a}" cy="${b}" r="${2 + i % 3}" fill="#fff"/>`);
  return '';
}
// 結末の絵
function endArt(s, narrow) {
  const o = s.over, W = narrow ? 560 : 1100, H = narrow ? 420 : 380, c = W / 2, bg = (a, b) => `<path d="M0 0h${W}v${H}H0z" fill="${a}"/><path d="M0 ${H - 90}h${W}v90H0z" fill="${b}"/>`; let g;
  if (o.why === 'release') {
    const late = s.hp < 25 || s.me < 20, bad = o.inc > 16, n = s.team.length, gap = Math.min(150, (W - 60) / Math.max(1, n)), wall = bad ? '#8f5470' : '#5fb4ea';
    g = bg(wall, bad ? '#4d2c4b' : '#a34d5c') + `<circle cx="${c}" cy="150" r="124" fill="#fff" opacity=".22"/>`
      + (bad ? Array.from({ length: 5 }, (_, i) => `<g transform="translate(${60 + i * (W - 150) / 4} ${36 + i % 2 * 26}) rotate(${i % 2 ? 10 : -10})"><path d="M0 0h34v52H0z" fill="#fff"/><path d="M4 6h26v36H4z" fill="#d01f3c"/><path d="M-8 12q-6 12 0 24M42 12q6 12 0 24" stroke="#ffd83d" stroke-width="4" fill="none"/></g>`).join('') : Array.from({ length: 46 }, (_, i) => `<path d="M${(i * i * 53 + i * 137) % W} ${(i * i * 29 + i * 17) % (H - 130)}l9 4l-4 8l-9 -4z" fill="${['#ffd83d', '#d01f3c', '#fff', '#2d4bb8'][i % 4]}"/>`).join(''))
      + s.team.map((m, i) => `<g transform="translate(${c + (i - (n - 1) / 2) * gap} ${H - 118 - (i % 2) * 14}) scale(${n > 5 && narrow ? .8 : 1})">${bad ? '' : `<path d="M-46 62L-62 8M46 62L62 8" stroke="${m.hair > 5 ? CLO[0] : CLO[m.hair]}" stroke-width="17" stroke-linecap="round"/><circle cx="-63" cy="2" r="9" fill="${SKIN[m.hair]}"/><circle cx="63" cy="2" r="9" fill="${SKIN[m.hair]}"/>`}<path d="M-54 150V82C-54 52 -34 46 -12 42L0 54L12 42C34 46 54 52 54 82V150Z" fill="${CLO[m.hair]}"/><path d="M-12 42L0 54L12 42L16 50L0 64L-16 50Z" fill="#fff"/><path d="M-9 30h18v16h-18z" fill="${SKIN[m.hair]}"/>${head(m, bad ? 2 : m.mo < 40 ? 1 : 0)}</g>`).join('')
      + `<g transform="translate(${c} ${H - 34})"><path d="M-150 -26h300v60h-300z" fill="#f2c79a"/><path d="M-150 -26h300v7h-300z" fill="#fff" opacity=".5"/><path d="M-60 -34l108 -8l6 40l-108 8z" fill="#fff"/><path d="M-46 -24l50 -4M-45 -14l40 -3" stroke="#231a2e" stroke-width="3"/><circle cx="34" cy="-20" r="13" fill="none" stroke="#d01f3c" stroke-width="4"/><path d="M27 -20h14" stroke="#d01f3c" stroke-width="3"/></g>`
      + (late ? `<path d="M0 0h${W}v${H}H0z" fill="#1c1740" opacity=".28"/>` : '');
  } else if (o.why === 'hp') {
    g = bg('#a9d3d6', '#6f9ea6') + `<path d="M${c - 330} 40h190v150h-190z" fill="#e9f7fb" stroke="#fff" stroke-width="10"/><path d="M${c - 235} 40v150" stroke="#fff" stroke-width="8"/><path d="M${c + 190} 30v${H - 80}M${c + 164} 34h52" stroke="#5a5168" stroke-width="6"/><path d="M${c + 172} 44h36v56q0 8 -8 8h-20q-8 0 -8 -8z" fill="#fff"/><path d="M${c + 172} 74h36v26q0 8 -8 8h-20q-8 0 -8 -8z" fill="#8fd0f0"/><path d="M${c + 190} 108q0 90 -70 100" stroke="#fff" stroke-width="4" fill="none"/>
<path d="M${c - 190} ${H - 190}v150M${c + 180} ${H - 120}v80" stroke="#5a5168" stroke-width="12"/><path d="M${c - 190} ${H - 110}h370v34h-370z" fill="#fff"/><path d="M${c - 176} ${H - 150}q0 -14 14 -14h64q14 0 14 14v40h-92z" fill="#fff"/><path d="M${c - 60} ${H - 112}q20 -54 90 -50h110q40 0 40 50z" fill="#4f8f98"/><path d="M${c + 70} ${H - 162}h70q40 0 40 50h-60z" fill="${DK}" opacity=".15"/><g transform="translate(${c - 118} ${H - 146}) rotate(-78)">${head({ hair: 5, you: 1 }, 2)}</g>`;
  } else if (o.why === 'me') {
    g = bg('#f0a58e', '#8b8494') + `<circle cx="${c + 60}" cy="${H - 150}" r="60" fill="#ffe9a8"/><path d="M0 ${H - 190}h${W}v70H0z" fill="#fff"/><path d="M0 ${H - 150}h${W}v12H0z" fill="#2d4bb8"/>${Array.from({ length: Math.ceil(W / 120) }, (_, i) => `<path d="M${i * 120 + 14} ${H - 182}h68v26h-68z" fill="#5b7f9c"/>`).join('')}<path d="M0 ${H - 120}h${W}v30H0z" fill="#4d4658"/><path d="M0 ${H - 84}h${W}v12H0z" fill="#ffd83d"/><path d="M0 0h${W}v34H0z" fill="#5a5168"/><path d="M${c + 130} 34v${H - 124}" stroke="#5a5168" stroke-width="16"/><path d="M${c - 90} 34h180v44h-180z" fill="${DK}"/><text x="${c}" y="63" text-anchor="middle" font-size="20" font-weight="700" fill="#ffd83d">8:02 通勤快速</text>
<path d="M${c - 170} ${H - 74}h150v12h-150zM${c - 160} ${H - 62}h12v34h-12zM${c - 44} ${H - 62}h12v34h-12z" fill="#a4603c"/><g transform="translate(${c - 95} ${H - 152})"><path d="M-46 86C-46 54 -30 46 0 44C30 46 46 54 46 86Z" fill="#d01f3c"/><g transform="translate(0 14) rotate(8)">${head({ hair: 5, you: 1 }, 3)}</g></g><path d="M${c - 20} ${H - 62}h44v32h-44zM${c - 8} ${H - 62}v-8h20v8" fill="${DK}" stroke="${DK}" stroke-width="4"/>`;
  } else {
    const cancel = o.why === 'cancel' || o.why === 'abort';
    g = bg('#6d5a86', '#43304f') + `<path d="M${c - 250} 30h210v150h-210z" fill="#2a2352" stroke="#c9bcd9" stroke-width="9"/><circle cx="${c - 90}" cy="72" r="18" fill="#fff3c4"/><path d="M${c - 245} 178v-50h40v-26h36v40h34v-20h44v30h40v26z" fill="#171232"/><path d="M${c + 60} 30h190v120h-190z" fill="#fff" opacity=".9"/><path d="M${c + 78} 130l50 -34l40 8l34 0" stroke="#d01f3c" stroke-width="5" fill="none"/><path d="M${c + 78} 130l150 -80" stroke="${DK}" stroke-width="3" stroke-dasharray="6 6"/>`
      + [-190, 0, 190].map((x, i) => `<g transform="translate(${c + x} ${H - 150})"><path d="M-22 40v-34q0 -14 22 -14t22 14v34z" fill="#3a2f4a"/><path d="M-78 40h156v11h-156z" fill="#d8ad84"/><path d="M-72 51h144v60h-144z" fill="#a87350"/><path d="M34 51h38v60h-38z" fill="#8a5a3c"/>${i === 1 ? (cancel ? '<path d="M-34 38l12 -52l26 6l-6 14l10 12l-10 22z" fill="#fff"/><path d="M8 38l8 -24l-8 -12l8 -10l28 6l-6 40z" fill="#fff"/><path d="M-14 0l12 3M-17 12l12 3M22 2l12 3" stroke="#d01f3c" stroke-width="3"/>' : '<path d="M-36 2h72v38h-72z" fill="#c98a4e"/><path d="M-36 2l-12 -12h28l10 12zM36 2l12 -12h-28l-10 12z" fill="#e2ab72"/><path d="M-14 -22h10v24h-10z" fill="#4d9b51"/><path d="M6 -16h18v18h-18z" fill="#fff"/>') : ''}</g>`).join('');
  }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" font-family="'Zen Kaku Gothic New',sans-serif">${g}</svg>`;
}
// 契約書の見本
const paper = (S, su) => { const F = FORMS.find(f => f.id === su.form), C = CLAUSES.filter(c => su.cl.includes(c.id)), pr = Math.round(S.price * (su.cl.includes('prc') ? 1.06 : 1)), dl = S.dl + (su.cl.includes('buf') ? 2 : 0);
  return `<div class="paper"><h2>業務委託契約書</h2><p>${S.n}(甲)と当社(乙)は、${S.p}について、次のとおり契約する。</p><dl><dt>契約の形</dt><dd>${F.n}</dd><dt>金額</dt><dd>${pr.toLocaleString()}万円</dd><dt>期間</dt><dd>${dl}週</dd></dl><ol>${C.map(c => `<li>${c.n}</li>`).join('') || '<li class="s">特別な条件はなし</li>'}</ol><div class="sg"><span>甲</span><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="none" stroke="#d01f3c" stroke-width="4"/><text x="30" y="27" text-anchor="middle" font-size="16" font-weight="900" fill="#d01f3c">神</text><text x="30" y="46" text-anchor="middle" font-size="16" font-weight="900" fill="#d01f3c">崎</text></svg><span>乙</span><span class="mt"></span></div></div>`; };
// 発生確率・影響度マトリックス
function matrix(p) {
  const PR = ['低', '中', '高'], IM = ['中', '大', '特大'], NM = { req: '要件', ok: '顧客', api: '連携', key: '人', dat: 'データ', sec: '漏えい', pt: '協力会社' }, cell = {};
  RISKS.forEach(r => { const v = p.risk[r.id] || 0, a = Math.max(0, PR.indexOf(r.p) - (v ? 1 : 0)), b = Math.max(0, IM.indexOf(r.i) - (v > 1 ? 1 : 0)); (cell[a + '-' + b] ??= []).push(`<span class="${v ? 'ok' : ''}">${NM[r.id]}</span>`); });
  return `<div class="mx" role="img" aria-label="リスクの確率と影響">${[2, 1, 0].map(a => `<b>確率 ${PR[a]}</b>${[0, 1, 2].map(b => `<div class="z${a + b > 2 ? 2 : a + b > 1 ? 1 : 0}">${(cell[a + '-' + b] || []).join('')}</div>`).join('')}`).join('')}<b></b>${IM.map(x => `<b>影響 ${x}</b>`).join('')}</div>`;
}
