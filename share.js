// 結果を画像と文にして、SNSで見せられるようにする
// 自分のサイトに置いたときは、そのページのURLを使い、保存と画像つき共有も使える
const OWN = !window.claude && /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname);
const URL_ = OWN ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://taisakugateway.github.io/onsuke/', TAG = '#オンスケです';
const shareText = (s, t) => { if (!s) return `ITプロジェクトのPMになって、契約、人、日程、自分の体力をやりくりするゲーム「オンスケです。」\n${TAG}`; const S = SCEN.find(x => x.id === s.sc), a = aimOf(s.sc, s.over.score); return `「オンスケです。」${S.p}(${S.lv})\n${s.over.score}点${a ? `、${a}` : ''}。結末は「${t}」\n${TAG}`; };
// 各SNSの投稿画面。画像は渡せないので、投稿する人が付ける
const shareTo = x => { const e = encodeURIComponent; return [['X', `https://x.com/intent/post?text=${e(x + '\n')}&url=${e(URL_)}`], ['Bluesky', `https://bsky.app/intent/compose?text=${e(x + '\n' + URL_)}`], ['LINE', `https://social-plugins.line.me/lineit/share?url=${e(URL_)}`], ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${e(URL_)}`]]; };
// 結果の画像。1200×630を1.5倍で描く
async function shareCanvas(s, t) {
  const o = s.over, S = SCEN.find(x => x.id === s.sc), a = aimOf(s.sc, o.score), ok = o.why === 'release', INK = '#231a2e', RED = '#d01f3c';
  const D = '"Dela Gothic One","Zen Kaku Gothic New",sans-serif', Z = '"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif', all = `オンスケです。検収合格${t}${a}${S.p}${S.lv}点()0123456789/${o.P.map(p => p[0]).join('')}${s.cp}`;
  await Promise.race([Promise.all([`400 40px ${D}`, `700 24px ${Z}`, `900 24px ${Z}`].map(f => document.fonts.load(f, all))), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1800; c.height = 945; g.scale(1.5, 1.5);
  const tx = (x, v, y, f, col = INK, al = 'left') => { g.font = f; g.fillStyle = col; g.textAlign = al; g.fillText(x, v, y); return g.measureText(x).width; };
  const rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  g.fillStyle = '#ffd83d'; g.fillRect(0, 0, 1200, 630);
  // 絵
  const svg = endArt(s, true).replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" '), im = new Image();
  await new Promise(r => { im.onload = r; im.onerror = r; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  if (im.naturalWidth) g.drawImage(im, 600, 0, 600, 450);
  // 内訳
  g.fillStyle = '#fff'; g.fillRect(600, 450, 600, 180);
  o.P.forEach(([n, m, v], i) => { const x = 636 + (i % 2) * 276, y = 498 + (i >> 1) * 48; tx(n, x, y, `900 21px ${Z}`); rr(x + 74, y - 13, 96, 11, 5.5, '#ece6f0'); if (v) rr(x + 74, y - 13, Math.max(11, 96 * v / m), 11, 5.5, v / m < .35 ? RED : INK); tx(`${v}/${m}`, x + 246, y, `700 20px ${Z}`, INK, 'right'); });
  // 点数
  tx('オンスケです。', 52, 88, `400 36px ${D}`); tx(`${S.p}(${S.lv})`, 52, 136, `900 25px ${Z}`);
  const w = tx(String(o.score), 44, 322, `400 ${o.score > 99 ? 126 : 184}px ${D}`); tx('点', 54 + w, 322, `400 50px ${D}`);
  if (a) { g.font = `900 28px ${Z}`; const q = g.measureText(a).width; rr(52, 358, q + 44, 52, 12, INK); tx(a, 74, 394, `900 28px ${Z}`, '#fff'); }
  // 結末。幅に入らなければ、読点の後か真ん中で折る
  g.font = `400 34px ${D}`; const L = [t]; if (g.measureText(t).width > 510) { const k = [...t].findIndex((x, i) => /[、。]/.test(x) && i > 3 && i < t.length - 1), m = k > 0 ? k + 1 : Math.ceil(t.length / 2); L.splice(0, 1, t.slice(0, m), t.slice(m)); }
  L.forEach((x, i) => tx(x, 52, (a ? 474 : 430) + i * 46, `400 34px ${D}`));
  tx(URL_.replace(/^https?:\/\//, '').replace(/\/$/, ''), 52, 594, `700 19px ${Z}`);
  if (ok) { g.save(); g.translate(500, 268); g.rotate(-.16); g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.stroke(); g.lineWidth = 3.5; for (const y of [-21, 21]) { g.beginPath(); g.moveTo(-58, y); g.lineTo(58, y); g.stroke(); } tx('検収', 0, -31, `900 20px ${Z}`, RED, 'center'); tx('合格', 0, 10, `900 28px ${Z}`, RED, 'center'); tx(s.cp, 0, 46, `900 20px ${Z}`, RED, 'center'); g.restore(); }
  return c;
}
