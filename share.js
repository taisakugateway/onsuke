// 結果を画像と文にして、SNSで見せられるようにする
// 自分のサイトに置いたときは、そのページのURLを使い、保存と画像つき共有も使える
const OWN = !window.claude && /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname);
const URL_ = OWN ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://taisakugateway.github.io/onsuke/', TAG = '#オンスケです';
const shareText = (s, t) => { if (!s) return `ITプロジェクトのPMになって、契約、人、日程、自分の体力をやりくりするゲーム「オンスケです。」\n${TAG}`; const S = SCEN.find(x => x.id === s.sc), a = aimOf(s.sc, s.over.score); return `「オンスケです。」${S.p}(${S.lv})\n${s.over.score}点${a ? `、${a}` : ''}。結末は「${t}」\n${TAG}`; };
// 各SNSの投稿画面。画像は渡せないので、投稿する人が付ける
const shareTo = x => { const e = encodeURIComponent; return [['X', `https://x.com/intent/post?text=${e(x + '\n')}&url=${e(URL_)}`], ['Bluesky', `https://bsky.app/intent/compose?text=${e(x + '\n' + URL_)}`], ['LINE', `https://social-plugins.line.me/lineit/share?url=${e(URL_)}`], ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${e(URL_)}`]]; };
// 画像に載せる判断。軽い話と、仕事の山場だけ。ハラスメントや健康、家庭の相談は載せない
const TALK = ['bare', 'exposed', 'ninety', 'cat', 'snack', 'onschedule', 'macro', 'aimin', 'ceo', 'fake', 'earlier', 'leak', 'lost', 'hide', 'room', 'creep2', 'ai', 'steal', 'dirty', 'perf', 'only', 'itta', 'fieldwar', 'field', 'regress', 'discount', 'naiji', 'oral', 'creep', 'api', 'envl', 'slowok', 'party', 'takeover', 'hello'];
// みんなの一年後。人ごとに、状態、伸びたスキル、ひとこと
function people(s) {
  const o = s.over, A = AIM[s.sc];
  return [{ f: { hair: 5, you: 1 }, md: s.hp < 25 || s.me < 20 ? 3 : s.hp < 50 || s.me < 45 ? 2 : s.hp > 70 ? 0 : 1, n: 'あなた', up: s.downs ? `${s.downs}回倒れた` : '', t: o.why !== 'release' ? 'あの案件の議事録を、まだ消せずにいる。' : s.hp < 25 || s.me < 20 ? '次の案件の話には、まだ返事をしていない。' : o.score >= A[1][0] ? '次の難しい案件も、もう名指しで任されている。' : '机の引き出しに、今も検収書の控えがある。' },
  ...aftOf(s).map(({ m, t }) => { const gone = !m.sk, k = gone ? 0 : Object.keys(SK).filter(k => Math.floor(m.sk[k] + .001) > Math.floor(m.sk0[k])).sort((a, b) => m.sk[b] - m.sk0[b] - m.sk[a] + m.sk0[a])[0]; return { f: m, md: gone ? 1 : moodOf(m), n: m.n, gone, up: k ? `${SK[k]} Lv${Math.floor(m.sk0[k])}→${Math.floor(m.sk[k] + .001)}` : '', t: gone ? t.replace(/^第\d+週に離れた。/, '') : t, w: m.w }; })];
}
// 結果の画像。幅1200を1.5倍で描く。高さは人数で決まる
const R0 = Math.round;
async function shareCanvas(s, t, d = '') {
  const o = s.over, S = SCEN.find(x => x.id === s.sc), a = aimOf(s.sc, o.score), ok = o.why === 'release', INK = '#231a2e', RED = '#d01f3c';
  const D = '"Dela Gothic One","Zen Kaku Gothic New",sans-serif', Z = '"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif', all = `オンスケです。検収合格${t}${a}${S.p}${S.lv}点()0123456789/${o.P.map(p => p[0]).join('')}${s.cp}`, W8 = people(s), TK2 = TALK.map(id => s.log.find(l => l.id === id)).filter(Boolean).slice(0, 2).sort((x, y) => x.w - y.w);
  const FACT = [['期間', `${s.w - 1}週`, ok ? (o.late ? `${o.late}週遅れ` : '納期内') : '途中で終了'], ['最終利益', `${o.profit < 0 ? '−' : ''}${Math.abs(o.profit).toLocaleString()}`, '万円', o.profit < 0], ['リリース後の障害', ok ? `${o.inc}件` : '—', ok ? (o.inc > 16 ? '電話が鳴り続けた' : o.inc > 5 ? 'ときどき電話' : '静かな朝') : 'リリースならず', ok && o.inc > 16], ['自分の労働', `週${R0(sum(s.hours) / Math.max(1, s.hours.length))}時間`, '平均'], ['お客さまへの報告', maxLie(s) > 2 ? `${R0(maxLie(s))}pt盛った` : '正直', maxLie(s) > 2 ? (s.seen.bare ? 'そして、ばれた' : s.f.conf ? '自分から打ち明けた' : 'ばれなかった') : '盛らずに通した', maxLie(s) > 2], ['下した判断', `${s.log.length}回`, s.saved ? `問題を${s.saved}件防いだ` : 'すべて自分で']];
  const rows = Math.ceil(W8.length / 2), EV8 = evalOf(s), yE = 750, yP = yE + 272, yT = yP + 70 + rows * 138, H = yT + (TK2.length ? 158 : 14) + 62;
  await Promise.race([Promise.all([`400 40px ${D}`, `700 24px ${Z}`, `900 24px ${Z}`].map(f => document.fonts.load(f, all + d + W8.map(x => x.n + x.t + x.up).join('') + EV8.map(x => x.n + x.r + x.t).join('') + 'ステークホルダーの評価' + FACT.flat().join('') + TK2.map(l => l.t + l.c).join('') + 'みんなの一年後語り草になった判断元気まずまずくたくた限界離脱第週遊ぶ→「」'))), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1800; c.height = H * 1.5; g.scale(1.5, 1.5);
  const tx = (x, v, y, f, col = INK, al = 'left') => { g.font = f; g.fillStyle = col; g.textAlign = al; g.fillText(x, v, y); return g.measureText(x).width; };
  const rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const wrap = (x, w, f, max) => { g.font = f; const L = ['']; for (const ch of x) { const l = L[L.length - 1]; if (g.measureText(l + ch).width > w && !/[、。」]/.test(ch) && L.length < max) L.push(ch); else L[L.length - 1] += ch; } return L; };
  g.fillStyle = '#ffd83d'; g.fillRect(0, 0, 1200, H);
  // 絵
  const svg = endArt(s, true).replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" '), im = new Image();
  await new Promise(r => { im.onload = r; im.onerror = r; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  if (im.naturalWidth) g.drawImage(im, 600, 0, 600, 450);
  // 内訳
  g.fillStyle = '#fff'; g.fillRect(600, 450, 600, 180);
  o.P.forEach(([n, m, v], i) => { const x = 636 + (i % 2) * 276, y = 498 + (i >> 1) * 48; tx(n, x, y, `900 21px ${Z}`); rr(x + 74, y - 13, 96, 11, 5.5, '#ece6f0'); if (v) rr(x + 74, y - 13, Math.max(11, 96 * v / m), 11, 5.5, v / m < .35 ? RED : INK); tx(`${v}/${m}`, x + 246, y, `700 20px ${Z}`, INK, 'right'); });
  // 点数
  tx('オンスケです。', 52, 88, `400 36px ${D}`); tx(`${S.p}(${S.lv})`, 52, 136, `900 25px ${Z}`);
  const w = tx(String(o.score), 44, 322, `400 ${o.score > 99 ? 120 : 166}px ${D}`); tx('点', 54 + w, 322, `400 50px ${D}`);
  if (a) { g.font = `900 28px ${Z}`; const q = g.measureText(a).width; rr(52, 358, q + 44, 52, 12, INK); tx(a, 74, 394, `900 28px ${Z}`, '#fff'); }
  // 結末。幅に入らなければ、読点の後か真ん中で折る
  g.font = `400 34px ${D}`; const L = [t]; if (g.measureText(t).width > 510) { const k = [...t].findIndex((x, i) => /[、。]/.test(x) && i > 3 && i < t.length - 1), m = k > 0 ? k + 1 : Math.ceil(t.length / 2); L.splice(0, 1, t.slice(0, m), t.slice(m)); }
  L.forEach((x, i) => tx(x, 52, (a ? 466 : 430) + i * 44, `400 34px ${D}`));
  wrap(d, 508, `700 19.5px ${Z}`, 4).forEach((x, i) => tx(x, 52, (a ? 466 : 430) + (L.length - 1) * 44 + 40 + i * 29, `700 19.5px ${Z}`));
  if (ok) { g.save(); g.translate(506, 262); g.rotate(-.16); g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.stroke(); g.lineWidth = 3.5; for (const y of [-21, 21]) { g.beginPath(); g.moveTo(-58, y); g.lineTo(58, y); g.stroke(); } tx('検収', 0, -31, `900 20px ${Z}`, RED, 'center'); tx('合格', 0, 10, `900 28px ${Z}`, RED, 'center'); tx(s.cp, 0, 46, `900 20px ${Z}`, RED, 'center'); g.restore(); }
  // 案件の数字
  g.fillStyle = INK; g.fillRect(0, 630, 1200, 120);
  FACT.forEach(([n, v, u, bad], i) => { const x = 40 + i * 192; tx(n, x, 664, `700 17px ${Z}`, '#c9b9d6'); let z = 29; do g.font = `900 ${z}px ${Z}`; while (g.measureText(v).width > 176 && z-- > 18); tx(v, x, 700, g.font, bad ? '#ff8d9b' : '#fff'); tx(u, x, 729, `700 16px ${Z}`, '#ffd83d'); });
  // ステークホルダーの評価
  tx('ステークホルダーの評価', 40, yE + 46, `400 27px ${D}`); const eX = i => 40 + i * 283, eY = yE + 66;
  EV8.forEach((x, i) => { const X = eX(i); rr(X, eY, 271, 190, 14, '#fff'); g.fillStyle = '#f3a6a0'; g.beginPath(); g.arc(X + 48, eY + 48, 35, 0, 7); g.fill();
    tx(x.n, X + 94, eY + 36, `900 21px ${Z}`); tx(x.r, X + 94, eY + 58, `700 15px ${Z}`, '#6b5f78');
    rr(X + 94, eY + 71, 118, 10, 5, '#e9e3ef'); if (x.v) rr(X + 94, eY + 71, Math.max(10, 118 * x.v / 100), 10, 5, x.v < 45 ? RED : INK); tx(x.v, X + 257, eY + 83, `900 21px ${Z}`, x.v < 45 ? RED : INK, 'right');
    wrap(x.t, 243, `700 17.5px ${Z}`, 3).forEach((l, k) => tx(l, X + 14, eY + 118 + k * 25, g.font)); });
  // みんなの一年後
  g.fillStyle = '#fff'; g.fillRect(0, yP, 1200, yT - yP); tx('みんなの一年後', 40, yP + 46, `400 27px ${D}`);
  const cell = i => [40 + (i % 2) * 568, yP + 66 + (i >> 1) * 138];
  W8.forEach((x, i) => { const [X, Y] = cell(i); rr(X, Y, 552, 126, 14, '#fff3b8'); g.fillStyle = '#f3a6a0'; g.beginPath(); g.arc(X + 58, Y + 63, 44, 0, 7); g.fill(); });
  const fs = new Image(), fv = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="${H * 1.5}" viewBox="0 0 1200 ${H}"><defs>${W8.map((x, i) => { const [X, Y] = cell(i); return `<clipPath id="c${i}"><circle cx="${X + 58}" cy="${Y + 63}" r="44"/></clipPath>`; }).join('')}${EV8.map((x, i) => `<clipPath id="e${i}"><circle cx="${eX(i) + 48}" cy="${eY + 48}" r="35"/></clipPath>`).join('')}</defs>${EV8.map((x, i) => `<g clip-path="url(#e${i})"><g transform="translate(${eX(i) + 48} ${eY + 55}) scale(.68)">${head(x.f, x.md)}</g></g>`).join('')}${W8.map((x, i) => { const [X, Y] = cell(i); return `<g clip-path="url(#c${i})"><g transform="translate(${X + 58} ${Y + 71}) scale(.86)">${head(x.f, x.md)}</g></g>`; }).join('')}</svg>`;
  await new Promise(r => { fs.onload = r; fs.onerror = r; fs.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fv); }); if (fs.naturalWidth) g.drawImage(fs, 0, 0, 1200, H);
  W8.forEach((x, i) => { const [X, Y] = cell(i); let q = X + 118; q += tx(x.n, q, Y + 35, `900 23px ${Z}`) + 12;
    const chip = (v, bg, col) => { g.font = `700 16px ${Z}`; const w = g.measureText(v).width; rr(q, Y + 14, w + 18, 27, 7, bg); tx(v, q + 9, Y + 33, g.font, col); q += w + 26; };
    if (x.gone) chip(`第${x.w}週に離脱`, RED, '#fff'); else chip(['元気', 'まずまず', 'くたくた', '限界'][x.md], x.md > 1 ? RED : INK, '#fff'); if (x.up) chip(x.up, '#fff', INK);
    wrap(x.t, 418, `700 18.5px ${Z}`, 3).forEach((l, k) => tx(l, X + 118, Y + 65 + k * 25, g.font)); });
  // 語り草になった判断
  if (TK2.length) { tx('語り草になった判断', 40, yT + 44, `400 27px ${D}`); TK2.forEach((l, i) => { const X = 40 + i * 568; g.font = `900 20px ${Z}`; const f = (v, w) => { let q = v; while (g.measureText(q).width > w) q = q.slice(0, -2) + '…'; return q; }; tx(f(`第${l.w}週 ${l.t}`, 540), X, yT + 86, `900 20px ${Z}`); wrap('→ ' + l.c, 540, `700 19px ${Z}`, 2).forEach((v, k) => tx(v, X, yT + 116 + k * 26, g.font)); }); }
  g.fillStyle = INK; g.fillRect(0, H - 62, 1200, 62); tx('遊ぶ', 40, H - 23, `900 21px ${Z}`, '#ffd83d'); tx(URL_.replace(/^https?:\/\//, '').replace(/\/$/, ''), 96, H - 23, `700 21px ${Z}`, '#fff'); tx(TAG, 1160, H - 23, `900 21px ${Z}`, '#fff', 'right');
  return c;
}
