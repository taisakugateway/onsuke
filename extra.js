// 実績と、メンバーのその後
const maxLie = s => Math.max(0, ...s.hist.map(q => q.l || 0)), lieWeeks = s => s.hist.filter(q => q.l > 2).length;
// 案件ごとの点数の目安。自動プレイの分布から決めた(炎上中は満点に届かない)
const AIM = { std: [[60, '無事に着地'], [80, '見事'], [95, '伝説']], fin: [[55, '無事に着地'], [80, '見事'], [95, '伝説']], fire: [[60, '立て直し成功'], [70, '見事'], [80, '伝説']] };
const aimOf = (sc, v) => AIM[sc].filter(a => v >= a[0]).pop()?.[1] || '';
const aimBox = (sc, v) => { const nx = AIM[sc].find(a => v < a[0]); return `<div class="aim"><h3>この案件の目安</h3><ol>${AIM[sc].map(a => `<li class="${v >= a[0] ? 'on' : ''}"><b>${a[0]}点</b><span>${a[1]}${v >= a[0] ? '<i class="vh">(達成)</i>' : ''}</span></li>`).join('')}</ol><p class="s">${nx ? `「${nx[1]}」まで、あと${nx[0] - v}点です。` : '最高の目安に届きました。'}${sc === 'fire' ? '遅れと契約を引き継いで始まるため、満点はまず出ません。' : '100点は、めったに出ません。'}</p></div>`; };
const ACH = [
  { id: 'rel', n: '初検収', d: 'リリースして検収を受ける', k: '印', c: (s, o, ok) => ok },
  { id: 'true', n: '本当にオンスケ', d: '一度も盛らずに、納期内でリリースする', k: '真', c: (s, o, ok) => ok && !o.late && !maxLie(s) },
  { id: 'poker', n: '鉄面皮', d: '4週以上盛り続け、ばれずにリリースする', k: '面', c: (s, o, ok) => ok && lieWeeks(s) >= 4 && !s.seen.bare },
  { id: 'honest', n: '言えてよかった', d: '盛っていた数字を、自分から打ち明ける', k: '告', c: s => !!s.f.conf },
  { id: 'zero', n: '鳴らない電話', d: 'リリース後の障害を2件以下に抑える', k: '静', c: (s, o, ok) => ok && o.inc <= 2 },
  { id: 'gold', n: '黒字の立役者', d: '売上の15%以上の利益を残す', k: '黒', c: (s, o, ok) => ok && o.profit >= o.rev * .15 },
  { id: 'home', n: '定時で帰ります', d: '平均週42時間以下でリリースする', k: '帰', c: (s, o, ok) => ok && sum(s.hours) / Math.max(1, s.hours.length) <= 42 },
  { id: 'all', n: '全員で撮った写真', d: '誰も辞めず、自分も倒れずにリリースする', k: '輪', c: (s, o, ok) => ok && !s.quits && !s.downs },
  { id: 'teach', n: '育てる人', d: 'メンバーのスキルを合わせて5段上げる', k: '育', c: s => sum(s.team.map(m => sum(Object.keys(SK).map(k => Math.floor(m.sk[k] + .001) - Math.floor(m.sk0[k]))))) >= 5 },
  { id: 'trust', n: '三方よし', d: '課長、常務、部長の信頼を全員65以上で終える', k: '信', c: (s, o, ok) => ok && Math.min(s.cl, s.ex, s.bo) >= 65 },
  { id: 'ready', n: '備えあれば', d: '備えで、問題を4回未然に防ぐ', k: '備', c: s => (s.saved || 0) >= 4 },
  { id: 'safe', n: '相談できる人', d: 'コンプライアンスの問題に3回以上向き合い、一度も誤らない', k: '守', c: s => (s.cg || 0) >= 3 && !s.cv },
  { id: 'back', n: '病み上がりの検収', d: '一度倒れてから、リリースまで戻す', k: '復', c: (s, o, ok) => ok && s.downs === 1 },
  { id: 'fin', n: '国境を越えて', d: '難しい案件をリリースする', k: '海', c: (s, o, ok) => ok && s.sc === 'fin' },
  { id: 'fire', n: '火消し', d: '炎上中の案件を、納期内でリリースする', k: '鎮', c: (s, o, ok) => ok && s.sc === 'fire' && !o.late },
  { id: 'ninety', n: '名PM', d: '90点以上を取る', k: '匠', c: (s, o, ok) => ok && o.score >= 90 },
];
const AK = 'kenshu-ach', gotAch = () => { try { return JSON.parse(localStorage.getItem(AK)) || []; } catch { return []; } };
function winAch(s) {
  if (s.ach) return s.ach; const had = gotAch(); s.ach = ACH.filter(a => !had.includes(a.id) && a.c(s, s.over, s.over.why === 'release')).map(a => a.id);
  if (s.ach.length) try { localStorage.setItem(AK, JSON.stringify([...had, ...s.ach])); } catch {} return s.ach;
}
const achCard = (a, on) => `<div class="ac ${on ? 'on' : ''}"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="none" stroke="currentColor" stroke-width="4" ${on ? '' : 'stroke-dasharray="5 6"'}/><text x="30" y="40" text-anchor="middle" font-size="28" font-weight="900" fill="currentColor">${on ? a.k : '?'}</text></svg><div><b>${a.n}</b><small>${a.d}</small></div></div>`;
// その後:上から、充実、ふつう、すり減った
const AFTER = {
  saeki: ['若手向けの勉強会を始めた。最初の回の題は「大丈夫じゃないときの言い方」。', '次の案件でも、いちばん難しい所を黙って引き受けている。', '人間ドックで引っかかり、しばらく休んだ。見舞いに行くと、やはり「大丈夫です」と言った。'],
  mori: ['次の案件でPMになった。最初の週報の題は「遅れています」だった。', '相変わらず、悪い報告はいちばん早い。', '異動願を出した。理由の欄は、一行だけだった。'],
  ono: ['後輩ができた。「9割って言ったら、残りの1割を書き出そうか」と教えている。', '少しだけ、早く相談するようになった。', '画面に向かう背中が小さくなった。進捗は今も「9割です」。'],
  min: ['日本語の設計書を一人で書き上げた。「適宜対応」は、一度も使わなかった。', '別の現場で、また誰よりも速く手を動かしている。', '契約の更新を断った。最後の連絡は、とても丁寧だった。'],
  tado: ['客先から名指しで依頼が来るようになった。渋い顔は、相変わらずよく当たる。', '新しい現場で、また細かい違和感を見つけている。', '「次は、もう少し早く聞いてもらえる現場がいいです」と言って去った。'],
};
const aftOf = s => [...s.team.map(m => { const g = sum(Object.keys(SK).map(k => m.sk[k] - m.sk0[k])), i = m.mo >= 58 && m.fa < 65 || m.mo >= 50 && g >= 1.2 ? 0 : m.mo >= 36 && m.fa < 80 ? 1 : 2; return { m, t: (AFTER[m.id] || ['「あの案件に途中から入れてよかった」と、今も話しているらしい。', '別の案件へ移った。ときどき、昼休みに顔を合わせる。', '合流した頃の話になると、少し黙る。'])[i] }; }),
  ...(s.gone || []).map(m => ({ m: { ...m, mo: 60, fa: 20 }, t: `第${m.w}週に離れた。今は別の会社にいる。年賀状は、届いていない。` }))];
