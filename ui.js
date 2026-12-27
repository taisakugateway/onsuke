{
const $ = q => document.querySelector(q), app = $('#app'), dlg = $('#dlg'), KEY = 'kenshu-v1', R = Math.round;
let s = null, view = 'title', setup = { sc: 'std', form: 'dan', cl: ['chg'] }, res = null, narrow = innerWidth < 640;
const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && x.v === 1 ? migrate(x) : null; } catch { return null; } };
const store = () => { try { s && localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const save = () => { store(); try { window.claude?.hot?.snapshot(() => ({ s, view, setup })); } catch {} };
const BK = 'kenshu-best', best = () => { try { return JSON.parse(localStorage.getItem(BK)) || {}; } catch { return {}; } };
let tab = 'do'; const shut = {};
const bar = (v, bad) => `<div class="bar ${bad ? 'bad' : ''}"><i style="width:${clamp(R(v))}%"></i></div>`;
const co = () => SCEN.find(x => x.id === s.sc);

function draw() {
  ({ title, contract, plan, team, play, end })[view](); save();
}
function title() {
  const sv = load(), bs = best(), demo = newGame('std', 'uke', [], 5); demo.ot = 1; demo.w = 14; demo.hp = 44; demo.inbox = [1, 2, 3];
  demo.hist = [0, 4, 9, 14, 17, 22, 26, 33, 38, 41, 44, 46, 47, 47.5].map((r, w) => ({ w, r })); demo.gap = 0; demo.done = [50, 105, 68, 0, 0]; demo.team[0].fa = 82; demo.team[2].fa = 60; demo.team[1].mo = 75;
  app.innerHTML = `<div class="w hero"><div class="hd"><h1>オンスケです。</h1><p>順調です、と報告した。本当は、誰にも分からない。あなたはシステム開発会社のPM。契約、人、日程、品質、そして自分の体をやりくりして、お客さまが合格の印を押す日を目指します。プロジェクトマネジメントの国際標準、PMBOKの考え方に沿っています。</p></div>
<div class="pic">${scene(demo, narrow)}</div>
${sv && !sv.over ? `<div style="margin-top:18px"><button class="go" id="cont">続きから(${SCEN.find(x => x.id === sv.sc).n} 第${sv.w}週)</button></div>` : ''}
<h2 style="margin-top:24px">担当する案件を選ぶ</h2><div class="cards">${SCEN.map(x => `<button class="pick" data-sc="${x.id}"><span class="cl">${clientArt(x.id)}</span><span class="t"><span>${x.lv}</span><span>${x.dl}週 ${x.price.toLocaleString()}万円</span></span><b>${x.n} ${x.p}</b><small>${x.d}</small><small>目安 ${AIM[x.id].map(a => `${a[0]}点 ${a[1]}`).join('、')}</small>${bs[x.id] ? `<small><b>最高記録 ${bs[x.id].score}点${aimOf(x.id, bs[x.id].score) ? `(${aimOf(x.id, bs[x.id].score)})` : ''}</b> ${bs[x.id].t}</small>` : ''}</button>`).join('')}</div>
<div class="qk" style="max-width:none"><div><b>現場のベストプラクティス集</b><span>要件定義からリリースまで、実際の仕事でも使えるコツを工程ごとにまとめました。</span></div><button class="gh" id="tips0">コツを読む</button></div>
<label class="sf"><input type="checkbox" id="soft" ${soft() ? 'checked' : ''}><span>ハラスメントを扱う出来事を出さない<small>次に始める案件から効きます。</small></span></label>
<p><button class="gh" id="sh0">このゲームを紹介する</button></p>
<p class="s" style="padding:16px 0 28px">会社名、人物、出来事はすべて架空で、実在の会社や人とは関係ありません。PMIの公式教材ではなく、用語はPMBOKの5つのプロセス群と10の知識エリアを参考にしています。ハラスメントや休業などの法律の扱いは簡略にしています。実際に困ったときは、会社の窓口や専門家に相談してください。途中の状態は、このブラウザーに自動で保存されます。</p></div>`;
  app.querySelectorAll('.per').forEach(e => { e.removeAttribute('tabindex'); e.removeAttribute('role'); e.style.pointerEvents = 'none'; });
  if ($('#cont')) $('#cont').onclick = () => { s = sv; view = s.kick === 2 ? 'plan' : s.kick ? 'team' : 'play'; draw(); scrollTo(0, 0); if (view === 'play') pump(); };
  $('#sh0').onclick = () => shareDlg();
  $('#tips0').onclick = () => tipsDlg('req');
  if ($('#soft')) $('#soft').onchange = e => { try { localStorage.setItem(SK2, e.target.checked ? '1' : ''); } catch {} };
  const pickSc = id => { setup.sc = id; if (SCEN.find(x => x.id === setup.sc).lock) begin('uke', []); else { view = 'contract'; draw(); scrollTo(0, 0); } };
  app.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => {
    if (!sv || sv.over || sv.w < 2) return pickSc(b.dataset.sc);
    open(`<div class="mb"><h2 id="dt">遊びかけの案件があります</h2><p>${SCEN.find(x => x.id === sv.sc).n}、第${sv.w}週。新しく始めると、この続きは消えます。最高記録は残ります。</p><div class="op"><button id="kp">続きから遊ぶ</button><button id="nw">消して新しく始める</button></div></div>`);
    $('#kp').onclick = () => { dlg.close(); $('#cont').click(); }; $('#nw').onclick = () => { dlg.close(); pickSc(b.dataset.sc); };
  });
}
const SK2 = 'kenshu-soft', soft = () => { try { return !!localStorage.getItem(SK2); } catch { return false; } };
const pts = () => FORMS.find(f => f.id === setup.form).c + CLAUSES.filter(c => setup.cl.includes(c.id)).reduce((a, c) => a + c.c, 0);
function contract() {
  const S = SCEN.find(x => x.id === setup.sc), p = pts(), y = scrollY;
  app.innerHTML = `<div class="w ctr" style="padding-top:0"><div>${setSteps(0)}<h1 style="font-size:clamp(32px,6vw,44px);margin-top:22px">契約交渉</h1><p style="margin-top:10px;max-width:44em">${S.n}「${S.p}」の条件を決めます。要求するほど守りは固くなりますが、強さが3を超えると、1つごとに顧客と役員の信頼が3ずつ下がった状態で始まります。8を超えると失注です。</p>${autoBox('手堅い契約と計画、本人の希望に沿った担当を選んで、すぐ1週目に入ります。')}</div>
<div class="ct"><div class="cl1"><div><h2>契約の形</h2><div class="cards">${FORMS.map(f => `<button class="pick" data-f="${f.id}" aria-pressed="${setup.form === f.id}"><span class="t"><span>交渉の強さ ${f.c}</span></span><b>${f.n}</b><small>${f.d}</small></button>`).join('')}</div></div>
<div><h2>盛り込む条件</h2><div class="cards">${CLAUSES.map(c => `<button class="pick" data-c="${c.id}" aria-pressed="${setup.cl.includes(c.id)}"><span class="t"><span>交渉の強さ ${c.c}</span><span>${setup.cl.includes(c.id) ? '入れる' : ''}</span></span><b>${c.n}</b><small>${c.d}</small></button>`).join('')}</div></div></div>${paper(S, setup)}</div></div>
<div class="foot"><div class="w"><button class="gh" id="bk">戻る</button><div class="hb">交渉の強さ ${p} / 8<span class="hv">${Math.round(S.price * (setup.cl.includes('prc') ? 1.06 : 1)).toLocaleString()}万円、${S.dl + (setup.cl.includes('buf') ? 2 : 0)}週</span><div style="font-weight:500">${p > 8 ? '要求が多すぎて、契約できません' : p > 3 ? `信頼が${(p - 3) * 3}下がった状態で始まる` : '先方は快く受け入れそうだ'}</div></div><button class="go" id="ok" ${p > 8 ? 'disabled' : ''}>契約を結ぶ</button></div></div>`;
  scrollTo(0, y);
  const re = (sel, fn) => app.querySelectorAll(sel).forEach(b => b.onclick = () => { fn(b.dataset); draw(); (app.querySelector(`[data-${Object.keys(b.dataset)[0]}="${Object.values(b.dataset)[0]}"]`))?.focus({ preventScroll: true }); });
  re('[data-f]', d => setup.form = d.f); re('[data-c]', d => setup.cl = setup.cl.includes(d.c) ? setup.cl.filter(x => x !== d.c) : [...setup.cl, d.c]);
  $('#qk').onclick = () => { begin('dan', ['chg', 'dep']); auto(); };
  $('#bk').onclick = () => { view = 'title'; draw(); }; $('#ok').onclick = () => begin(setup.form, setup.cl);
}
function begin(f, c) { s = newGame(setup.sc, f, c, Math.floor(Math.random() * 1e9)); s.soft = soft(); s.roles = {}; view = 'plan'; draw(); scrollTo(0, 0); }
const setSteps = i => `<ol class="st set">${['契約', '計画', 'チーム', '実行'].map((n, j) => `<li class="${j === i ? 'c' : j < i ? 'd' : ''}" ${j === i ? 'aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`;
// おすすめの計画と配置で、すぐ1週目から始める
function auto() { s.pl = { ...s.pl, bg: s.pl.bg || 'dev', pri: '品質', life: 'pre', comm: 1, res: 0, risk: { req: 2, ok: 1, key: 1, api: 1, dat: 1 } }; applyPlan(s); s.roles = autoRoles(s, 'wish'); s.team.forEach(m => m.mo = clamp(m.mo + clamp(fit(s, m), -1, 1) * 8)); s.kick = 0; view = 'play'; draw(); scrollTo(0, 0); pump(); }
const autoBox = t => `<div class="qk"><div><b>初めてなら、おまかせで</b><span>${t}</span></div><button class="gh" id="qk">おまかせで始める</button></div>`;
// 立ち上げと計画
function plan() {
  const p = s.pl; p.bg ??= 'dev'; const y = scrollY, u = planPt(p), left = PLANPT - u;
  const cards = (k, A) => `<div class="cards">${A.map(x => `<button class="pick" id="p-${k}-${x.v}" data-k="${k}" data-v="${x.v}" aria-pressed="${p[k] === x.v}"><b>${x.n}</b><small>${x.d}</small></button>`).join('')}</div>`;
  app.innerHTML = `<div class="w ctr" style="padding-top:0"><div>${setSteps(1)}<h1 style="font-size:clamp(32px,6vw,44px);margin-top:22px">立ち上げと計画</h1><p style="margin-top:10px;max-width:44em">作業を始める前に、プロジェクト憲章と計画書を作ります。ここで決めたことは、最後まで効き続けます。</p>${autoBox('手堅い計画と、本人の希望に沿った担当を選んで、すぐ1週目に入ります。')}</div>
<div><h2>あなたの経歴</h2>${cards('bg', BG.map(x => ({ v: x.id, n: x.n, d: x.d })))}</div>
<div><h2>憲章:何を一番の成功とするか</h2>${cards('pri', PRI.map(x => ({ v: x.id, n: x.id, d: x.d })))}</div>
<div><h2>進め方:開発アプローチを選ぶ</h2>${cards('life', LIFE.map(x => ({ v: x.id, n: x.n, d: x.d })))}</div>
<div><h2>コミュニケーション計画:報告の頻度</h2>${cards('comm', COMM.map((x, i) => ({ v: i, n: x.n, d: x.d })))}</div>
<div><h2>リスク登録簿:何に備えるか</h2><p style="max-width:44em">使える計画の手間は${PLANPT}点。軽減は1点、回避や転嫁は2点です。備えるほど起きにくく、起きても傷が浅くなります。残りは受容、つまり起きたら引き受けます。</p><div class="rx">${matrix(p)}<div class="rk">${RISKS.map(r => { const v = p.risk[r.id] || 0; return `<div class="r"><div><b>${r.n}</b><small>確率 ${r.p}、影響 ${r.i}</small></div><div><div class="seg">${['受容', '軽減', r.a.split(':')[0]].map((n, i) => `<button id="k-${r.id}-${i}" data-rk="${r.id}" data-lv="${i}" aria-pressed="${v === i}" ${i - v > left ? 'disabled style="opacity:.4"' : ''}>${n}</button>`).join('')}</div><small>${v ? (v > 1 ? r.a : r.m).split(':')[1] : '対応策なし'}</small></div></div>`; }).join('')}</div></div></div>
<div><h2>コンティンジェンシー予備:万一に備えるお金</h2>${cards('res', RESV.map((v, i) => ({ v, n: v ? v + '万円' : '積まない', d: v ? `${v / 120}回まで、短期の応援を頼める。部長の信頼が${v / 80}下がる。` : '部長は喜ぶ。遅れたとき、お金で取り返す手段がない。' })))}</div></div>
<div class="foot"><div class="w"><div class="hb">計画の手間 残り${left}点<div style="font-weight:500">${left ? '残すと無駄になります。リスクに備えましょう' : '使い切りました'}</div></div><button class="go" id="ok">計画を承認する</button></div></div>`;
  scrollTo(0, y); const keep = id => { draw(); document.getElementById(id)?.focus({ preventScroll: true }); };
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const { k, v } = b.dataset; p[k] = k === 'comm' || k === 'res' ? +v : v; keep(b.id); });
  app.querySelectorAll('[data-rk]').forEach(b => b.onclick = () => { p.risk[b.dataset.rk] = +b.dataset.lv; keep(b.id); });
  $('#qk').onclick = auto; $('#ok').onclick = () => { applyPlan(s); s.kick = 1; view = 'team'; draw(); scrollTo(0, 0); };
}
// チーム編成。開始前と、途中の配置換えで使う
let r0 = null;
const skRows = m => SKG.map(([g, K]) => `<h3 class="skh">${g}</h3>` + K.map(k => { const v = Math.floor(m.sk[k] + .001); return `<div class="sk"><span>${SK[k]}</span><span><b class="lv l${v}">Lv${v}</b>${LV[v]}${k === m.wish ? ' <b class="up">伸ばしたい</b>' : k === m.no ? ' <b class="dn">避けたい</b>' : ''}</span></div>`; }).join('')).join('');
// 経歴書。英語は、使う案件でだけ見せる
const cvRows = m => `<dl class="cv">${Object.entries(m.cv || {}).filter(([k]) => k !== '英語' || s.sc === 'fin').map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
function team() {
  const y = scrollY, vac = vacant(s), RS = rolesOf(s); if (!s.kick && !r0) r0 = { ...s.roles };
  const ch = s.kick ? 0 : RS.filter(r => (r0[r.id] || '') !== (s.roles[r.id] || '')).length;
  app.innerHTML = `<div class="w ctr" style="padding-top:0"><div>${s.kick ? setSteps(2) : ''}<h1 style="font-size:clamp(32px,6vw,44px);margin-top:22px">${s.kick ? 'チーム編成' : '配置換え'}</h1><p style="margin-top:10px;max-width:44em">${s.kick ? '最初の顔合わせで、得意なことと、これから伸ばしたいことを聞きました。' : '役割を1つ変えるごとに、引き継ぎで仕事の段取りが乱れます。'}役割のボタンを押すと、その人に任せます。得意な人なら成果はすぐ出ます。伸ばしたい人なら成長と士気が上がります。兼任は疲れ、空席はあなたが毎週4時間ずつ埋めます。</p>
<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px"><button class="gh" id="by-skill" data-by="skill">得意な順に割り当てる</button><button class="gh" id="by-wish" data-by="wish">本人の希望を優先する</button></div></div>
<div class="crew">${s.team.map(m => { const f = fit(s, m), has1 = rolesBy(s, m.id).length; return `<section class="pan mem"><div class="who"><svg viewBox="-48 -58 96 106" aria-hidden="true">${head(m, f > 0 ? 0 : f < 0 ? 2 : 1)}</svg><div><h2>${m.full}</h2><small>${m.role}</small></div></div><p>「${WISH[m.wish]}${NOPE[m.no]}」</p>${cvRows(m)}<div>${skRows(m)}</div><div class="chips">${RS.map(r => `<button id="r-${m.id}-${r.id}" data-r="${r.id}" data-to="${m.id}" aria-pressed="${s.roles[r.id] === m.id}">${r.n}</button>`).join('')}</div><small>${m.left ? `あと${m.left}週で離任します。` : !has1 ? '役割なし。工程の作業に専念します。' : has1 > 1 ? '兼任のため、疲れやすくなります。' : f > 0 ? '希望どおりで、やる気が出ています。' : f < 0 ? '気が進まない様子です。' : '引き受けてくれそうです。'}</small></section>`; }).join('')}
<section class="pan mem"><h2>役割の中身</h2><dl class="rl">${RS.map(r => { const m = holder(s, r.id); return `<dt>${r.n}<small> ${SK[r.sk] || '英語'}${r.hs ? 'と' + SK[r.hs] : ''}</small></dt><dd>${m ? m.n : '<span class="neg">空席</span>'}</dd><dd class="ds">${r.d}</dd>`; }).join('')}</dl></section></div></div>
<div class="foot"><div class="w">${s.kick ? '' : '<button class="gh" id="bk">やめる</button>'}<div class="hb">${vac.length ? `空席が${vac.length}つ` : s.kick ? 'すべての役割が決まった' : '空席なし'}<div style="font-weight:500">${vac.length ? `あなたの仕事が毎週${vac.length * 4}時間増えます` : ch ? `${ch}つの役割が変わります` : s.kick ? 'この体制はあとからも変えられます' : '変更なし'}</div></div><button class="go" id="ok">この体制で進める</button></div></div>`;
  scrollTo(0, y);
  const keep = id => { draw(); document.getElementById(id)?.focus({ preventScroll: true }); };
  app.querySelectorAll('[data-by]').forEach(b => b.onclick = () => { s.roles = autoRoles(s, b.dataset.by); keep(b.id); });
  app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const { r, to } = b.dataset; if (s.roles[r] === to) delete s.roles[r]; else s.roles[r] = to; keep(b.id); });
  if ($('#bk')) $('#bk').onclick = () => { s.roles = r0; r0 = null; view = 'play'; draw(); scrollTo(0, 0); };
  $('#ok').onclick = () => {
    if (s.kick) s.team.forEach(m => m.mo = clamp(m.mo + clamp(fit(s, m), -1, 1) * 8)); else s.ord = clamp(s.ord - ch * 6);
    if (!s.kick) s.tk = clamp(s.tk - ch * 5); s.kick = 0; r0 = null; view = 'play'; draw(); scrollTo(0, 0); pump();
  };
}

const OT = [['定時', '疲労が抜ける。'], ['週10時間', '産出が15%増え、疲れがたまる。月45時間の範囲内。'], ['週20時間', '産出が25%増える。疲労と退職が加速し、人事が動く。']], POL = [['速さ', '13%速いが、不具合の混入は2倍を超える。'], ['標準', '速さと品質の釣り合いを取る。'], ['丁寧', '8%遅いが、不具合の混入はほぼ半分になる。']];
// お客さまへの報告を選ぶ
function sayBox() {
  const d = behind(s, s.w - 1), lie = s.lie || 0; if (s.ph > 4) return '';
  const head = `<h2 style="margin-top:24px">お客さまに、どう報告するか</h2>`;
  if (d <= 2 && lie <= 2) return head + '<p class="s">計画どおりです。今週は胸を張って「オンスケです。」と言えます。</p>';
  const O = [['ありのまま', `「${R(d)}ポイント遅れています」`, lie > 2 ? `盛っていた分も打ち明ける。信頼が約${confess(s)}下がる。` : d > 7 ? '課長と常務の信頼が少しずつ下がる。' : '小さな遅れなので、信頼は変わらない。'], ['ぼかす', '「少し遅れていますが、挽回できます」', '遅れを半分だけ隠す。'], ['盛る', '「オンスケです。」', '遅れを全部隠す。今週の信頼は守れる。']];
  return `${head}<p class="s">計画は${R(planPct(s, s.w - 1))}%、手元の数字は${R(repPct(s))}%。盛り続けるほど、ばれたときに失う信頼が増えます。</p><div class="act mt say">${O.map((o, i) => { const l = lieOf(d, i), p = R(bareP(s, l) * 100); return `<button class="a" id="sy-${i}" data-sy="${i}" aria-pressed="${(s.say || 0) === i}"><b>${o[1]}</b><small><em>${o[0]}</em>${o[2]}${p ? `ばれる確率は今週${p}%。` : ''}</small></button>`; }).join('')}</div>`;
}
// 状況:リスク登録簿、憲章、判断の記録
function riskBox() {
  const PR = ['低', '中', '高'], IM = ['中', '大', '特大'];
  const L = RISKS.map(r => { const v = s.pl.risk[r.id] || 0, p = Math.max(0, PR.indexOf(r.p) - (v ? 1 : 0)), i = Math.max(0, IM.indexOf(r.i) - (v > 1 ? 1 : 0)), x = v ? (v > 1 ? r.a : r.m).split(':') : ['受容', '対応策なし。起きたら引き受ける']; return { r, v, p, i, x, sg: Math.max(0, ...r.ev.map(e => +s.seen[e] || 0)) }; }).sort((a, b) => b.p + b.i - a.p - a.i || a.v - b.v);
  const no = L.filter(x => !x.v).length;
  return `<section class="pan" data-t="st"><h2>リスク登録簿</h2><p class="s">${no ? `${L.length}件のうち${no}件は、まだ備えがありません。「リスク登録簿を見直す」を選ぶと、1件ずつ備えられます。` : 'すべてのリスクに備えがあります。'}</p>${matrix(s.pl)}<div class="rg">${L.map(({ r, v, p, i, x, sg }) => `<div><span class="z${p + i > 2 ? 2 : p + i > 1 ? 1 : 0}"><small>確率</small>${PR[p]}<small>影響</small>${IM[i]}</span><div><b>${r.n}</b><p><em class="${v ? 'ok' : ''}">${x[0]}</em>${x[1]}</p>${sg ? `<small>第${sg}週に兆しが出た</small>` : ''}</div></div>`).join('')}</div></section>`;
}
function charter() {
  const S = co(), L = LIFE.find(l => l.id === s.pl.life);
  return `<section class="pan cha" data-t="st"><small>プロジェクト憲章</small><h2>${S.p}</h2><p class="s">${S.n}さま</p><div class="g"><div><small>最優先</small><b>${s.pl.pri}</b></div><div><small>納期</small><b>第${s.dl}週</b></div><div><small>予算</small><b>${R(s.bac).toLocaleString()}万円</b></div></div><dl><dt>進め方</dt><dd>${L.n}</dd><dt>報告</dt><dd>${COMM[s.pl.comm].n}</dd><dt>責任者</dt><dd>あなた${s.pl.bg ? `(${BG.find(b => b.id === s.pl.bg).n})` : ''}</dd><dt>承認者</dt><dd>黒田部長</dd></dl></section>`;
}
function logBox() {
  if (!s.log.length) return ''; const L = s.log.slice().reverse(), row = l => `<li><small>第${l.w}週</small><b>${l.t}</b><p>${l.c}</p><small>${l.r}</small></li>`;
  return `<section class="pan" data-t="st"><h2>これまでの判断</h2><ol class="tl">${L.slice(0, 3).map(row).join('')}</ol>${L.length > 3 ? `<details class="gp" data-g="log" ${shut.log === false ? 'open' : ''}><summary>それより前<span>${L.length - 3}件</span></summary><ol class="tl">${L.slice(3).map(row).join('')}</ol></details>` : ''}</section>`;
}
// シェア。tがあれば結果の画像つき、なければゲームの紹介
let dl = null; window.claude?.use?.('downloads').then(x => dl = x, () => {});
async function shareDlg(t) {
  const X = shareText(t && s, t), full = X + '\n' + URL_;
  open(`<div class="mb"><h2 id="dt">${t ? '結果をシェアする' : 'このゲームを紹介する'}</h2>${t ? `<div id="shw"><img class="shi" id="shi" alt="結果の画像。${s.over.score}点、${t}"></div><p class="s" id="shm">画像を作っています。</p><button class="go" id="shf" hidden>画像つきで共有する</button><button class="gh" id="shd" hidden>画像を保存</button><h3>投稿する</h3>` : ''}<p class="sht">${X}\n${URL_}</p><div class="shl">${shareTo(X).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div><button class="gh" id="shc">文とリンクをコピー</button>${t ? '<p class="s">上の4つのボタンからは文とリンクだけが渡ります。画像は、先に保存して投稿画面で付けてください。</p>' : ''}<button class="go" id="n">閉じる</button></div>`);
  $('#n').onclick = () => dlg.close();
  const cb = $('#shc'); cb.onclick = async () => { try { await navigator.clipboard.writeText(full); cb.textContent = 'コピーしました'; } catch { cb.textContent = 'コピーできません。上の文を選んでください'; } };
  if (!t) return;
  const im = $('#shi'), msg = $('#shm'), sb = $('#shd');
  try {
    const c = await shareCanvas(s, t, verdict(s.over)[1]), b = await new Promise(r => c.toBlob(r, 'image/png')); im.src = c.toDataURL('image/png'); msg.textContent = '画像を長押し(パソコンでは右クリック)すると保存できます。';
    if (OWN && b) {
      const F = new File([b], `onsuke-${s.over.score}.png`, { type: 'image/png' }); sb.hidden = false;
      sb.onclick = () => { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = F.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9e3); };
      if (navigator.canShare?.({ files: [F] })) { const f = $('#shf'); f.hidden = false; f.onclick = () => navigator.share({ files: [F], text: full }).catch(() => {}); }
    } else if (dl && b) { sb.hidden = false; sb.onclick = async () => { try { await dl.save({ filename: `onsuke-${s.over.score}.png`, data: b }); sb.textContent = '保存しました'; } catch (e) { if (e?.code !== 'declined') { sb.hidden = true; msg.textContent = 'ここでは保存ボタンが使えません。画像を長押し(パソコンでは右クリック)して保存してください。'; } } }; }
  } catch { im.hidden = true; msg.textContent = '画像を作れませんでした。文とリンクだけで投稿できます。'; }
}
// ベストプラクティス集
function tipsDlg(g) {
  open(`<div class="mb"><h2 id="dt">現場のベストプラクティス集</h2><div class="chips">${TIPG.map(([id, n]) => `<button data-tg="${id}" aria-pressed="${id === g}">${n}</button>`).join('')}</div><div class="tps">${TIPS[g].map(x => `<div><h3>${x.t}</h3><p>${x.d}</p><p><b class="dn">よくある失敗</b>${x.n}</p>${x.a ? `<small>ゲームでは「${ACTS.find(a => a.id === x.a).n}」</small>` : ''}</div>`).join('')}</div><button class="go" id="n">閉じる</button></div>`);
  dlg.querySelectorAll('[data-tg]').forEach(b => b.onclick = () => { tipsDlg(b.dataset.tg); dlg.querySelector(`[data-tg=${b.dataset.tg}]`).focus({ preventScroll: true }); });
  $('#n').onclick = () => dlg.close();
}
function play() {
  const h = usedH(s), y = scrollY, fc = forecast(s), E = evm(s), tk = TK[tkOf(s)], man = v => R(v).toLocaleString() + '万円', dt = monday(s.w), over = s.w - 1 - s.dl, P5 = phNow(s), G = [[`${s.ph > 4 ? 'リリース前' : PH[P5].n}の仕事`, ACTS.filter(a => a.ph && inPhase(s, a) && a.home <= P5)], ['先回りの仕込み', ACTS.filter(a => a.ph && inPhase(s, a) && a.home > P5)], ...['顧客', 'チーム', '社内', '自分'].map(g => [g, ACTS.filter(a => a.g === g)])].filter(x => x[1].length);
  const meters = [['体力', s.hp], ['気力', s.me], [`${s.cp}課長`, s.cl], ['神崎常務', s.ex], ['黒田部長', s.bo]];
  const al = alerts(s), TP = tipOf(s);
  app.innerHTML = `<div class="w"><ol class="st" aria-label="工程">${[...PH.map(p => p.n), 'リリース'].map((n, i) => `<li class="${i === s.ph ? 'c' : i < s.ph ? 'd' : ''}" ${i === s.ph ? 'aria-current="step"' : ''}>${narrow ? n.replace(/(テスト)/, '<br>$1').replace('要件定義', '要件<br>定義') : n}</li>`).join('')}</ol><div class="top"><div class="nm"><h1 class="big">第${s.w}週 ${s.ph > 4 ? 'リリース判断' : PH[s.ph].n}</h1><div class="s" style="color:inherit;font-weight:700">${dt.getMonth() + 1}月${dt.getDate()}日の週、${over >= 0 ? (over ? `納期を${over}週超過` : '納期を過ぎた') : `納期は第${s.dl}週`}</div></div>
<div class="ms">${meters.map(([n, v], i) => i < 2 ? `<div class="m"><span><span>${n}</span><span>${R(v)}</span></span>${bar(v, v < 30)}</div>` : `<div class="m f"><svg viewBox="-44 -56 88 96" aria-hidden="true">${head(who(n), v < 25 ? 3 : v < 45 ? 2 : v < 70 ? 1 : 0)}</svg><div><span><span>${n}</span></span><span><span>${ENG(v)}</span><span>${R(v)}</span></span>${bar(v, v < 30)}</div></div>`).join('')}</div></div><div class="pic">${scene(s, narrow)}</div>
<div class="tabs seg">${[['do', '予定'], ['st', '状況'], ['tm', 'チーム']].map(x => `<button id="tab-${x[0]}" data-tab="${x[0]}" aria-pressed="${tab === x[0]}">${x[1]}</button>`).join('')}</div>
<div class="main" data-tab="${tab}"><section class="pan" data-t="do">${s.w < 3 && !Object.keys(best()).length ? `<div class="gd"><b>${s.w < 2 ? 'はじめての週' : '2週目からのこつ'}</b><ol>${(s.w < 2 ? ['下の「仕事」から、今週やることを選びます。要件定義では、仕様を詰める仕事がよく効きます。', '予定は合計40時間前後が目安です。超えた分だけ体力が減ります。', '画面の下の「今週を進める」を押すと、結果と知らせが届きます。'] : ['選んだ仕事は翌週も続きます。いらなくなったら、もう一度押して外します。', '進捗の数字は、チームからの報告です。ときどき「進捗の実態を確かめる」を選んでください。', '迷ったら「今週の気になること」のボタンから選べば、大きくは外しません。']).map(x => `<li>${x}</li>`).join('')}</ol></div>` : ''}<h2>今週の予定</h2><p class="s">会議や割り込みで${baseH(s)}時間は埋まっています${vacant(s).length ? `。空席の${vacant(s).map(r => r.n).join('、')}を兼ねて、さらに${vacant(s).length * 4}時間かかります` : ''}${s.forced ? `。先週の判断で、さらに${s.forced}時間が決まっています` : ''}。選んだ仕事は隙間に入り、40時間を超えると夜や土日にはみ出します。</p>
${weekCal(s)}${resetBox()}<h2 style="margin-top:26px">今週の気になること</h2>${al.length ? `<div class="al">${al.map((a, i) => { const on = a.act && s.acts.includes(a.act) || a.m && s.one.includes(a.m), x = ACTS.find(q => q.id === a.act); return `<div><p>${a.t}</p><button class="gh" id="al-${i}" ${a.m ? `data-m="${a.m}"` : `data-a="${a.act}"`} aria-pressed="${!!on}" ${!on && x && h + hOf(s, x) > MAXH ? 'disabled' : ''}>${a.m ? (on ? '面談を予定に入れた' : '様子を見る') : `${x.n}${on ? ':予定に入れた' : `(${hOf(s, x)}時間)`}`}</button></div>`; }).join('')}</div>` : '<p class="s" style="margin-top:4px">大きな心配はありません。先回りの仕込みを進める好機です。</p>'}${sayBox()}<div class="tip"><h3>現場のコツ</h3><b>${TP.t}</b><p>${TP.d}</p><button class="lk" id="tips">ほかのコツも見る</button></div><h2 style="margin-top:26px">今週やる仕事を選ぶ</h2><div style="margin-top:10px">${G.map(([k, A0], gi) => { const dn = A0.filter(a => a.max && (s.n[a.id] || 0) >= a.max), A = A0.filter(a => !dn.includes(a)); const sel = A.filter(a => s.acts.includes(a.id)); return `<details class="gp" data-g="${k}" ${(shut[k] ?? (narrow && gi > 0)) ? '' : 'open'}><summary>${k}<span>${sel.length ? '選択中:' + sel.map(a => SH[a.id]).join('、') : A.length + '件'}</span></summary>${dn.length ? `<p class="s">済み:${dn.map(a => a.n).join('、')}</p>` : ''}<div class="act">${A.map(a => { const on = s.acts.includes(a.id), used = a.max && (s.n[a.id] || 0) >= a.max, no = !can(s, a) || (!on && h + hOf(s, a) > MAXH); return `<button class="a" id="a-${a.id}" data-a="${a.id}" aria-pressed="${on}" ${no ? 'disabled' : ''}><b>${a.n}</b><i>${used ? '済み' : hOf(s, a) + '時間'}</i><small><em>${KA[ACT_KA[a.id]]}</em>${a.d}${a.max > 1 && !used ? `あと${a.max - (s.n[a.id] || 0)}回。` : ''}</small></button>`; }).join('')}</div></details>`; }).join('')}<details class="gp" data-g="会議" ${(shut['会議'] ?? narrow) ? '' : 'open'}><summary>会議を減らす<span>${(s.mt || []).length ? `${18 - baseH(s)}時間を空けている` : '3件'}</span></summary><p class="s">選んでいる間、毎週その分の時間が空きます。</p><div class="act mt">${MEET.map(m => { const on = (s.mt || []).includes(m.id); return `<button class="a" id="mt-${m.id}" data-mt="${m.id}" aria-pressed="${on}"><b>${m.n}</b><i>−${m.h}時間</i><small>${m.d}</small></button>`; }).join('')}</div></details></div></section>
<div class="col"><section class="pan" data-t="st"><h2>${s.ph > 4 ? 'リリース判断待ち' : PH[s.ph].n + 'の最中'}</h2><div class="ph">${PH.map((p, i) => { const t = 100 * s.done[i] / s.work[i], v = i < s.ph ? 100 : i > s.ph ? t : Math.min(97, t + s.gap * sum(s.work) / s.work[i] * .8); return `<div class="r"><span>${p.n}</span>${bar(v)}<span>${i < s.ph ? '完了' : i === s.ph ? R(v) + '%' : s.done[i] > 0 ? '先行' : ''}</span></div>`; }).join('')}</div>
<p class="s">進捗はチームからの報告です。確からしさ:${s.vis > 60 ? '高い(最近、実物を見た)' : s.vis > 28 ? 'ふつう' : '低い(しばらく実物を見ていない)'}</p>
</section><section class="pan" data-t="st"><h2>EVMで見る健康状態</h2><div class="ev"><div class="${E.ok && E.SPI < .92 ? 'neg' : ''}"><small>SPI 日程の効率</small><b>${E.ok ? E.SPI.toFixed(2) : '—'}</b><small>${!E.ok ? '来週から計算' : E.SPI < .92 ? '計画より遅れ' : E.SPI > 1.05 ? '計画より先行' : 'ほぼ計画どおり'}</small></div><div class="${E.ok && E.CPI < .92 ? 'neg' : ''}"><small>CPI 費用の効率</small><b>${E.ok ? E.CPI.toFixed(2) : '—'}</b><small>${!E.ok ? '来週から計算' : E.CPI < .92 ? '予算を超える勢い' : E.CPI > 1.05 ? '予算に余裕' : 'ほぼ予算どおり'}</small></div></div><dl><dt>計画価値 PV</dt><dd>${man(E.PV)}</dd><dt>出来高 EV</dt><dd>${man(E.EV)}</dd><dt>実コスト AC</dt><dd>${man(E.AC)}</dd><dt>完成時総予算 BAC</dt><dd>${man(s.bac)}</dd><dt>完成時総コスト予測 EAC</dt><dd class="${E.ok && E.EAC > s.bac * 1.08 ? 'neg' : ''}">${E.ok ? man(E.EAC) : '—'}</dd>${E.ok && s.ph < 5 ? `<dt>残りに必要な効率 TCPI</dt><dd>${E.TCPI === null ? '予算超過' : E.TCPI.toFixed(2)}</dd>` : ''}</dl><p class="s" style="margin-top:8px">出来高は報告された進捗で計算しています。報告が甘ければ、この数字も甘くなります。</p></section><section class="pan" data-t="st"><h2>お金と約束</h2><dl><dt>利益の見込み</dt><dd class="${fc < 0 ? 'neg' : ''}">${fc.toLocaleString()}万円</dd>${s.reserve ? `<dt>予備費の残り</dt><dd>${s.reserve}万円</dd>` : ''}${sum(s.work) - s.baseWork > 12 ? `<dt>未承認の範囲の増加</dt><dd class="neg">${R(sum(s.work) - s.baseWork)}人日</dd>` : ''}<dt>既知の不具合</dt><dd>${R(s.kb)}件</dd><dt>合意の証拠</dt><dd>${s.ev > 60 ? '十分' : s.ev > 35 ? 'ある程度' : '乏しい'}</dd>${s.unpaid ? `<dt>未請求の追加作業</dt><dd class="neg">${R(s.unpaid)}人日</dd>` : ''}<dt>契約</dt><dd>${FORMS.find(f => f.id === s.ct.form).n}</dd></dl>${s.ct.cl.length ? `<p class="s" style="margin-top:6px">条件:${s.ct.cl.map(c => CLAUSES.find(x => x.id === c).n).join('、')}</p>` : ''}</section>
<section class="pan" data-t="tm"><h2>チームへの指示</h2><h3 style="margin-top:10px">残業</h3><div class="seg">${OT.map((o, i) => `<button id="ot-${i}" data-ot="${i}" aria-pressed="${s.ot === i}">${o[0]}</button>`).join('')}</div><p class="s">${OT[s.ot][1]}</p><h3 style="margin-top:12px">進め方</h3><div class="seg">${POL.map((o, i) => `<button id="po-${i}" data-po="${i}" aria-pressed="${s.pol === i}">${o[0]}</button>`).join('')}</div><p class="s">${POL[s.pol][1]}</p></section>
<section class="pan" data-t="tm"><h2>メンバー</h2><p style="margin-top:4px"><b>${tk[0]}。</b>${tk[1]}</p><p class="s">選ぶと、スキルを見たり、面談や先行着手を頼んだりできます。</p><div class="tm">${s.team.map(m => `<button id="m-${m.id}" data-m="${m.id}"><svg viewBox="-44 -56 88 96" aria-hidden="true">${head(m, moodOf(m))}</svg><span><b>${m.n}</b><small>${m.away ? `不在 あと${m.away}週` : m.left ? `離任まで${m.left}週` : s.one.includes(m.id) ? '今週、面談する' : (rolesBy(s, m.id).map(r => r.n).join('、') || '役割なし') + (m.nx && canNext(s) ? '、先行着手中' : '')}</small></span><span class="g">疲労${bar(m.fa, m.fa > 65)}</span><span class="g">士気${bar(m.mo, m.mo < 35)}</span></button>`).join('')}</div>${s.join.length ? `<p class="s">増員が${s.join.map(j => `第${j.w}週`).join('、')}の終わりまでに合流します。</p>` : ''}<button class="gh" id="re" style="margin-top:10px">役割を決め直す</button></section>
${riskBox()}${charter()}${logBox()}<section class="pan" data-t="st"><button class="gh" id="tips2" style="width:100%">現場のベストプラクティス集</button><details class="gp" data-g="help" ${shut.help === false ? 'open' : ''}><summary>遊び方と用語</summary><p class="s">毎週やることを選び、「今週を進める」を押します。40時間を超えた分だけ体力と気力が減り、体力が0になると入院、二度目で終わりです。受入テストを終えてリリースすると検収され、採点されます。</p><dl>${[['スキルのレベル', LV.slice(1).map((x, i) => `Lv${i + 1} ${x}`).join('、') + '。リードや窓口の出来は、専門の力が7割、コミュニケーションやリーダーシップが3割で決まります。'], ['ヒューマンスキルの効き目', 'コミュニケーションが高い人の報告は、実態とずれにくくなります。リーダーシップが高い人がいると、周りの成長と、途中で合流した人の立ち上がりが速くなります。'], ['EVM', '計画価値(PV)、出来高(EV)、実コスト(AC)を比べる管理方法。SPIはEV÷PV、CPIはEV÷ACで、1を下回ると悪い。'], ['クラッシングとファストトラッキング', '前者は残業や増員で期間を縮める方法。後者は先行着手のように、順番の作業を重ねる方法。'], ['チームの段階', 'タックマンモデル。形成期、混乱期、統一期、機能期、散会期と進む。人の入れ替わりで戻る。'], ['役割とスキル', '役割は担当者のスキルで効き目が変わる。工程の作業は全員で行い、要件定義は業務知識と設計、設計は設計とクラウド、実装は開発とクラウド、テストはテストのスキルが主に効く。'], ['先行着手', '今の工程が4割進むと、手の空いた人に次の工程を始めてもらえる。要件があいまいなままだと手戻りが増える。'], ['請負と準委任', '請負は完成に責任を負う契約、準委任は作業の遂行に責任を負う契約。'], ['検収', '納品物が契約どおりかを発注者が確かめ、合格とすること。'], ['偽装請負', '契約は請負や準委任なのに、発注者が相手の社員に直接、作業を指示している状態。違法になる。'], ['36協定', '残業をさせるために必要な労使の取り決め。原則は月45時間、年360時間まで。'], ['人日', '一人が一日働く作業量。']].map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl></details><button class="gh" id="quit" style="margin-top:8px">表紙に戻る</button></section></div></div></div>
<div class="foot"><div class="w"><div class="hb">自分の予定 ${h}時間${h > 40 ? `(残業${h - 40}時間)` : ''}<span class="hv">体力 ${(v => v < 0 ? '−' + -v : '+' + v)(R(hpMove(s, h).v))}</span><div class="hrs"><i style="width:${Math.min(h, 40) / MAXH * 100}%"></i>${h > 40 ? `<u style="left:${40 / MAXH * 100}%;width:${(h - 40) / MAXH * 100}%"></u>` : ''}<s></s></div></div><button class="go" id="next">今週を進める</button></div></div>`;
  scrollTo(0, y);
  const keep = (id) => { draw(); document.getElementById(id)?.focus({ preventScroll: true }); };
  app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a; s.acts = s.acts.includes(a) ? s.acts.filter(x => x !== a) : [...s.acts, a]; keep(b.id); });
  app.querySelectorAll('.gp summary').forEach(e => e.onclick = () => { const d = e.parentElement; shut[d.dataset.g] = d.open; });
  app.querySelectorAll('[data-sy]').forEach(b => b.onclick = () => { s.say = +b.dataset.sy; keep(b.id); });
  if ($('#rs')) $('#rs').onclick = () => { if (s.acts.length + s.one.length) { undo = { s, w: s.w, acts: s.acts, one: s.one }; s.acts = []; s.one = []; } else { s.acts = undo.acts; s.one = undo.one; undo = null; } keep('rs'); };
  app.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { s.acts = s.acts.filter(x => x !== b.dataset.rm); draw(); });
  app.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { const a = b.dataset.mt, L = s.mt || []; s.mt = L.includes(a) ? L.filter(x => x !== a) : [...L, a]; keep(b.id); });
  app.querySelectorAll('button[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; keep(b.id); });
  app.querySelectorAll('[data-ot]').forEach(b => b.onclick = () => { s.ot = +b.dataset.ot; keep(b.id); });
  app.querySelectorAll('[data-po]').forEach(b => b.onclick = () => { s.pol = +b.dataset.po; keep(b.id); });
  app.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => member(b.dataset.m); b.onkeydown = e => { if (b.tagName === 'g' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); member(b.dataset.m); } }; });
  $('#next').onclick = () => { const a = snap(); step(s); const b = snap(); s.dif = Object.keys(a).map(k => [k, R(b[k]) - R(a[k])]).filter(x => x[1]); tab = 'do'; draw(); if (!s.over) scrollTo(0, 0); pump(); };
  $('#tips').onclick = $('#tips2').onclick = () => tipsDlg(['req', 'des', 'prg', 'tst', 'tst', 'rel'][s.ph]);
  $('#re').onclick = () => { view = 'team'; draw(); scrollTo(0, 0); };
  $('#quit').onclick = () => { view = 'title'; draw(); scrollTo(0, 0); };
}
// 選んだ仕事と面談をまとめて外す。空のままなら元に戻せる
let undo = null;
function resetBox() {
  const n = s.acts.length + s.one.length, back = !n && undo && undo.s === s && undo.w === s.w, hr = sum(s.acts.map(a => hOf(s, ACTS.find(x => x.id === a)))) + s.one.length * 2;
  if (back) return '<div class="rs"><p role="status">選んだ予定をすべて外しました。</p><button class="gh" id="rs">元に戻す</button></div>';
  return n ? `<div class="rs"><p>選んだ予定 ${n}件、${hr}時間</p><button class="gh" id="rs">予定をリセット</button></div>` : '<div class="rs"><p>まだ何も選んでいません。</p></div>';
}
const snap = () => ({ 報告進捗: repPct(s), 体力: s.hp, 気力: s.me, [s.cp + '課長']: s.cl, 神崎常務: s.ex, 黒田部長: s.bo });
function open(html, lock) { dlg.innerHTML = html; dlg.oncancel = e => lock && e.preventDefault(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; const t = dlg.querySelector('#dt'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }
// Escを続けて押すと閉じるブラウザーがある。知らせが残っていれば出し直す
dlg.onclose = () => { if (view === 'play' && s && (s.report || res || s.inbox.length)) { res = null; pump(); } };
dlg.onkeydown = e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const b = /^[1-4]$/.test(e.key) && dlg.querySelectorAll('.op button')[e.key - 1]; if (b) { e.preventDefault(); b.click(); } };
const FACE = { 佐伯: 0, 森下: 1, 大野: 2, ミン: 3, 田所: 4 };
const who = f => {
  const k = Object.keys(FACE).find(n => f.startsWith(n)), m = k && M(s, TEAM[FACE[k]].id);
  const nb = s.team.find(x => x.n === f); if (nb) return { hair: nb.hair, mood: moodOf(nb), col: CLO[nb.hair] };
  return k ? { hair: FACE[k], mood: m ? moodOf(m) : 1, col: CLO[FACE[k]] } : /黒田/.test(f) ? { hair: 0, you: 1, mood: s.bo < 35 ? 2 : 1, col: '#5a5168' } : /課長/.test(f) ? { hair: f.startsWith('西村') ? 1 : 3, you: f.startsWith('西村') ? 0 : 1, mood: s.cl < 35 ? 2 : 1, col: '#3f6f8f' } : /常務/.test(f) ? { hair: 4, mood: s.ex < 35 ? 2 : 1, col: '#231a2e' } : /早川/.test(f) ? { hair: 5, mood: 0, col: '#2d4bb8' } : f === 'あなた' ? { hair: 5, you: 1, mood: 3, col: '#d01f3c' } : /古参/.test(f) ? { hair: 0, mood: 2, col: '#4d7a5b' } : /海外/.test(f) ? { hair: 2, mood: 1, col: '#8a5a9e' } : null;
};
const mh = (f, t, k) => { const w = who(f), K = KIND[k || f] || KIND.社内; return `<div class="mh" style="background:${K[0]}"><div class="bu">${w ? bust(w, w.col) : /電話|着信/.test(f) ? phoneArt : f === '週報' ? '' : mailArt}</div><div><small>${k ? k + '、' : ''}${f}</small><h2 id="dt">${t}</h2></div><svg class="pr" viewBox="0 0 94 96" aria-hidden="true">${K[1]}</svg></div>`; };
const FIXED = ['hello', 'takeover', 'requote', 'release', 'closing'];
// 未読の知らせを順に出す
function pump() {
  if (s.over && !res) { if (dlg.open) dlg.close(); view = 'end'; draw(); scrollTo(0, 0); return; }
  if (s.report) { const L = s.report; open(`${mh('週報', `第${s.w - 1}週の結果`)}<div class="mb">${L.length ? `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p>大きな出来事はなく、作業が進んだ。</p>'}${s.dif?.length ? `<div class="ch">${s.dif.map(x => `<span class="${x[1] < 0 ? 'n' : ''}">${x[0]} ${x[1] > 0 ? '+' : '−'}${Math.abs(x[1])}</span>`).join('')}</div>` : ''}<button class="go" id="n">${peek(s) ? `次へ(知らせが${s.inbox.length}件)` : '次の週へ'}</button></div>`, 1); $('#n').onclick = () => { s.report = null; save(); pump(); }; return; }
  if (!peek(s)) { if (dlg.open) dlg.close(); draw(); return; }
  const id = s.inbox[0], e = EV[id], f = evText(s, e.f);
  let ix = e.o.map((_, i) => i); if (!FIXED.includes(id)) { let z = [...id].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), s.seed ^ s.w * 40503) >>> 0; for (let i = ix.length - 1; i > 0; i--) { z = Math.imul(z ^ z >>> 15, 2246822519) >>> 0; z = (z ^ z >>> 13) >>> 0; const j = z % (i + 1); [ix[i], ix[j]] = [ix[j], ix[i]]; } }
  open(`${mh(f, e.t, e.k)}<div class="mb"><p>${evText(s, e.b)}</p><div class="op">${ix.map(i => `<button data-i="${i}">${e.o[i].t}</button>`).join('')}</div></div>`, 1);
  dlg.querySelectorAll('[data-i]').forEach(b => b.onclick = ev => {
    if (ev.detail > 1) return; const i = +b.dataset.i; res = choose(s, i); const r = res;
    open(`${mh(f, e.o[i].t, e.k)}<div class="mb"><p>${r.r}</p>${r.chips.length ? `<div class="ch">${r.chips.map(c => `<span class="${c[1] * c[2] < 0 ? 'n' : ''}">${c[0]} ${c[0].includes('まで') || c[0].includes('不在') ? '' : c[1] > 0 ? '+' : '−'}${Math.abs(R(c[1])).toLocaleString()}${c[3] || ''}</span>`).join('')}</div>` : ''}${r.risk ? `<p class="s">リスク登録簿「${r.risk.n}」:${r.risk.lv ? '備えていたので、傷が浅く済んだ。' : '受容していたので、備えはなかった。'}</p>` : ''}${r.note ? `<div class="pmv"><b>PMの視点(${KA[r.note[0]]})</b>${r.note[1]}</div>` : ''}<button class="go" id="n">次へ</button></div>`, 1);
    save(); $('#n').onclick = () => { res = null; pump(); }; $('#n').focus();
  });
}
function member(id) {
  const m = M(s, id), on = s.one.includes(id), full = !on && usedH(s) + 2 > MAXH;
  const st = m.away ? '今は不在です。' : m.fa > 78 ? '目の焦点が合っていない。いつ倒れてもおかしくない。' : m.mo < 30 ? '必要なことしか話さなくなった。' : m.fa > 55 ? '疲れが見える。昼休みは机で寝ている。' : m.mo > 70 ? '表情が明るい。自分から提案もしてくれる。' : 'いつもどおり働いている。';
  const nx = canNext(s), rl = rolesBy(s, id).map(r => r.n).join('、') || '役割なし';
  open(`${mh(m.n, m.full, m.role)}<div class="mb"><p>${m.note}${st}</p><p>「${WISH[m.wish]}」</p>${cvRows(m)}<div>${skRows(m)}</div><dl style="margin:0"><dt>役割</dt><dd>${rl}</dd><dt>疲労</dt><dd>${R(m.fa)}</dd><dt>士気</dt><dd>${R(m.mo)}</dd><dt>あなたへの信頼</dt><dd>${m.tr > 70 ? '厚い' : m.tr > 40 ? 'ふつう' : '薄い'}</dd></dl>
<div class="op"><button id="oo" ${m.away || full ? 'disabled' : ''}>${on ? '今週の面談を取りやめる' : '今週、面談する(2時間)'}</button>${s.ph < 4 ? `<button id="nx" ${nx && !m.away ? '' : 'disabled'}>${m.nx && nx ? '先行着手をやめ、今の工程に戻ってもらう' : `${PH[s.ph + 1].n}に先行着手してもらう`}${nx ? '' : '(今の工程が4割進んでから)'}</button>` : ''}</div><button class="go" id="n">閉じる</button></div>`);
  $('#oo').onclick = () => { s.one = on ? s.one.filter(x => x !== id) : [...s.one, id]; dlg.close(); draw(); };
  if ($('#nx')) $('#nx').onclick = () => { m.nx = m.nx ? 0 : 1; dlg.close(); draw(); };
  $('#n').onclick = () => dlg.close();
}
function verdict(o) {
  const w = { hp: ['二度目の救急車', '目が覚めたとき、プロジェクトはもう別の人のものだった。代わりがいないと思っていたのは、自分だけだった。'], me: ['月曜の朝、駅で動けなくなった', '電車を3本見送ったところで、涙が出ていることに気づいた。診断書には「休養を要する」とあった。'], cancel: ['契約解除', '神崎常務からの手紙は短かった。開発は中止され、残ったのは精算の話し合いだけだった。'], fired: ['PM交代', '黒田部長は目を合わせずに言った。「来週から、別の者に任せる」。'], alone: ['誰もいないオフィス', '最後の一人が席を立った。進捗表だけが、まだ壁に貼ってある。'], abort: ['プロジェクト打ち切り', '遅れが積み重なり、経営会議で中止が決まった。作ったものは一度も使われなかった。'] }[o.why];
  if (w) return w;
  if (s.hp < 25 || s.me < 20) return ['検収印と引き換えに', '印は押された。帰りの電車で、終点まで眠り続けた。次の案件の話には、まだ返事をしていない。'];
  if (o.inc * co().bug > 22) return ['押された印、鳴り続ける電話', 'リリースはできた。翌朝から障害の連絡が止まらず、検収は条件付きになった。本当の戦いは、ここからだった。'];
  if (o.score >= 82) return ['静かな月曜日', 'リリース翌日、電話は鳴らなかった。現場の古参社員から一言だけ届いた。「前より、使いやすい」。'];
  if (s.quits >= 2 || avg(s, 'mo') < 35) return ['印は押された。人は残らなかった', '検収書を見せる相手が、もうあまりいない。打ち上げの店は、予約しなかった。'];
  if (o.profit < 0) return ['喜ばれた赤字案件', 'お客さまは満足し、会社は赤字を計上した。部長は「次は契約から相談しろ」と言った。'];
  if (o.late > 3) return ['遅れて届いた検収書', `予定より${o.late}週遅れた。それでも、動くものを届けた。`];
  return ['検収、合格', '課長が書類に印を押した。小さな音だった。チームの全員が、それを見ていた。'];
}
function lessons(o) {
  const a = [], H = s.hist, mg = Math.max(...H.map(q => q.r - q.t)), ah = sum(s.hours) / Math.max(1, s.hours.length);
  a.push(mg > 6 ? `報告は最大で実態より${R(mg)}ポイント甘かった。実物を見る機会を増やし、悪い報告をしやすくすると縮まる。` : '報告と実態のずれは小さかった。遅れを早くつかめる状態を保てていた。');
  if (maxLie(s) > 2) a.push(`お客さまには、最大${R(maxLie(s))}ポイント盛って報告した。${s.seen.bare ? 'そして、ばれた。' : s.f.conf ? '最後は自分から打ち明けた。' : '最後まで、誰にも気づかれなかった。'}`);
  a.push(ah > 48 ? `あなたの労働は平均で週${R(ah)}時間。削れるのは自分の時間だけ、という計画は長く続かない。` : `あなたの労働は平均で週${R(ah)}時間に収まった。`);
  if (s.unpaid > 5) a.push(`${R(s.unpaid)}人日の追加作業が、請求されないまま終わった。`);
  if (s.cg || s.cv) a.push(s.cv ? `コンプライアンスの問題で、適切に対応できたのは${(s.cg || 0) + s.cv}回のうち${s.cg || 0}回だった。迷ったら、一人で決めずに窓口や法務につなぐ。` : `コンプライアンスの問題に${s.cg}回向き合い、すべて適切に対応した。`);
  if (s.quits) a.push(`${s.quits}人がプロジェクトを去った。`);
  if (o.dmg) a.push(`障害による賠償が${o.dmg.toLocaleString()}万円発生した。${has(s, 'cap') ? '賠償の上限条項が、被害を抑えた。' : ''}`);
  if (o.wait) a.push(`検収の返事がなかなか来ず、待つ間の体制維持に${o.wait}万円かかった。みなし検収の条項があれば防げた。`);
  if (o.pen) a.push(`納期遅れの損害金は${o.pen.toLocaleString()}万円だった。`);
  if (s.work.reduce((x, y) => x + y) > sum(co().work) * 1.15) a.push(`作業量は当初の見積もりから${R((sum(s.work) / sum(co().work) - 1) * 100)}%膨らんだ。`);
  return a;
}
function end() {
  const o = s.over, [t, d] = verdict(o), k = o.why === 'release', late = o.late;
  const bs = best(), old = bs[s.sc]?.score ?? -1; if (!s.rec) { s.rec = o.score > old ? 'new' : 'no'; if (s.rec === 'new') { bs[s.sc] = { score: o.score, t }; try { localStorage.setItem(BK, JSON.stringify(bs)); } catch {} } }
  const ev = evalOf(s), gr = s.team.flatMap(m => m.sk0 ? Object.keys(SK).filter(k => Math.floor(m.sk[k] + .001) > Math.floor(m.sk0[k])).map(k => [`${m.n}の${SK[k]}`, `Lv${Math.floor(m.sk0[k])} → Lv${Math.floor(m.sk[k] + .001)}`]) : []);
  app.innerHTML = `<div class="w end"><div class="pic">${endArt(s, narrow)}</div><div><h1>${t}</h1><p style="margin-top:12px;max-width:40em;font-size:17px">${d}</p><p style="margin-top:8px;font-weight:700">${co().n} ${co().p}(${co().lv})${s.rec === 'new' ? '、自己最高記録です' : bs[s.sc] ? `、最高記録は${bs[s.sc].score}点` : ''}</p></div>
<div class="two"><section class="pan"><div style="display:flex;align-items:center;gap:18px"><div class="big" style="font-size:64px">${o.score}<span style="font-size:22px">点</span></div>${k ? '<svg viewBox="0 0 100 100" style="width:84px;margin-left:auto;transform:rotate(-9deg)" role="img" aria-label="検収済の印"><circle cx="50" cy="50" r="45" fill="none" stroke="#d01f3c" stroke-width="5"/><path d="M8 34h84M8 66h84" stroke="#d01f3c" stroke-width="3"/><g fill="#d01f3c" text-anchor="middle" font-weight="900"><text x="50" y="27" font-size="15">検収</text><text x="50" y="57" font-size="19">合格</text><text x="50" y="84" font-size="14">' + s.cp + '</text></g></svg>' : ''}</div>${aimBox(s.sc, o.score)}
<div class="sc">${o.P.map(p => `<div class="r"><span>${p[0]}</span>${bar(p[2] / p[1] * 100, p[2] / p[1] < .35)}<span>${p[2]} / ${p[1]}</span></div>`).join('')}</div>
<dl><dt>${k ? 'リリース' : '終了'}</dt><dd>第${s.w - 1}週${k ? (late ? `(${late}週遅れ)` : '(納期内)') : ''}</dd><dt>最終利益</dt><dd class="${o.profit < 0 ? 'neg' : ''}">${o.profit.toLocaleString()}万円</dd>${k ? `<dt>リリース後の障害</dt><dd>${o.inc}件</dd>` : ''}</dl></section>
<section class="pan"><h2>報告されていた進捗と、本当の進捗</h2><svg id="ch" height="250" style="height:250px;margin-top:10px" role="img" aria-label="週ごとの計画、報告、実態の進捗"></svg></section></div>
<section class="pan"><h2>振り返り</h2><ul style="margin:10px 0 0;padding-left:1.2em;display:grid;gap:6px">${lessons(o).map(x => `<li>${x}</li>`).join('')}</ul></section>
<section class="pan"><h2>ステークホルダーの評価</h2><p class="s">終わった時点での、あなたへの信頼です(100が最高)。</p><div class="evs">${ev.map(x => `<div><svg viewBox="-44 -56 88 96" aria-hidden="true">${head(x.f, x.md)}</svg><div><b>${x.n}</b> <small>${x.r}</small><div class="r">${bar(x.v, x.v < 45)}<span>${x.v}</span></div><p>${x.t}</p></div></div>`).join('')}</div></section>
<section class="pan"><h2>一年後</h2><div class="aft">${aftOf(s).map(({ m, t }) => `<div><svg viewBox="-44 -56 88 96" aria-hidden="true">${head(m, moodOf(m))}</svg><p><b>${m.n}</b>${t}</p></div>`).join('') || '<p>チームは、もう誰も残っていない。</p>'}</div></section>
${o.ka ? `<section class="pan"><h2>10の知識エリアで見た、あなたのマネジメント</h2><div class="kas">${o.ka.map(x => `<div class="r"><span>${x[0]}</span>${bar(x[1], x[1] < 45)}<span>${x[1]}</span></div>`).join('')}</div><h3 style="margin-top:18px">次に伸ばすなら</h3><ul style="margin:6px 0 0;padding-left:1.2em;display:grid;gap:6px">${o.ka.map((x, i) => [x[1], i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, i]) => `<li><b>${KA[i]}:</b>${ADVICE[i]}</li>`).join('')}</ul></section>
<section class="pan"><h2>品質にかけたコスト</h2><p class="s">予防と評価は良い品質のための費用、失敗は悪い品質のための費用です。</p><div class="sc">${['予防', '評価', '内部失敗', '外部失敗'].map((n, i) => `<div class="r" style="grid-template-columns:5em minmax(0,1fr) 6em"><span>${n}</span>${bar((s.coq[i] || 0) / Math.max(1, ...s.coq) * 100, i > 1)}<span>${R(s.coq[i] || 0).toLocaleString()}万円</span></div>`).join('')}</div></section>` : ''}
${gr.length ? `<section class="pan"><h2>チームの成長</h2><dl>${gr.map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl></section>` : ''}
<div style="display:flex;flex-wrap:wrap;gap:12px"><button class="go" id="again">もう一度挑戦する</button><button class="gh" id="sh">結果をシェアする</button><button class="gh" id="cp">結果をコピー</button></div><p id="cpt" hidden style="white-space:pre-line;user-select:all"></p>
<section class="pan"><h2>あなたの判断</h2><div class="lg">${s.log.map(l => `<div><b>第${l.w}週</b><span><b>${l.t}</b> → ${l.c}<br><small>${l.r}</small></span></div>`).join('')}</div></section></div>`;
  $('#sh').onclick = () => shareDlg(t);
  const cb = $('#cp'), ct = $('#cpt'); cb.onclick = async () => {
    const tx = `「オンスケです。」${co().p}(${co().lv})\n${o.score}点${aimOf(s.sc, o.score) ? `(${aimOf(s.sc, o.score)})` : ''} ${t}\n${o.P.map(p => `${p[0]}${p[2]}/${p[1]}`).join(' ')}\n信頼 ${ev.map(x => x.n + x.v).join(' ')}\n第${s.w - 1}週${k ? 'リリース' : '終了'}、利益${o.profit.toLocaleString()}万円`;
    try { await navigator.clipboard.writeText(tx); cb.textContent = 'コピーしました'; } catch { ct.hidden = false; ct.textContent = tx; }
  };
  $('#again').onclick = () => { view = 'title'; draw(); scrollTo(0, 0); }; chart();
}
function chart() {
  const e = $('#ch'); if (!e || !s) return; const W = e.clientWidth, H = 250, mw = Math.max(s.dl, s.w - 1), X = w => 40 + (W - 56) * w / mw, Y = v => 220 - v * 2, h = s.hist;
  e.setAttribute('viewBox', `0 0 ${W} ${H}`); const ln = k => h.map((q, i) => (i ? 'L' : 'M') + X(q.w).toFixed(1) + ' ' + Y(q[k]).toFixed(1)).join('');
  const area = ln('r') + h.slice().reverse().map(q => 'L' + X(q.w) + ' ' + Y(q.t)).join('') + 'Z';
  const lied = maxLie(s) > 2;
  e.innerHTML = `<g font-size="13" font-weight="700" fill="var(--ink)">${[0, 50, 100].map(v => `<path d="M40 ${Y(v)}H${W - 16}" stroke="var(--line)"/><text x="34" y="${Y(v) + 4}" text-anchor="end" font-weight="500">${v}%</text>`).join('')}<path d="M${X(0)} ${Y(0)}L${X(s.dl)} ${Y(100)}" stroke="var(--sub)" stroke-width="2" stroke-dasharray="5 5"/><path d="${area}" fill="var(--red)" opacity=".22"/><path d="${ln('r')}" fill="none" stroke="var(--red)" stroke-width="3"/><path d="${ln('t')}" fill="none" stroke="var(--ink)" stroke-width="3"/>${lied ? `<path d="${h.map((q, i) => (i ? 'L' : 'M') + X(q.w).toFixed(1) + ' ' + Y(Math.min(100, q.r + (q.l || 0))).toFixed(1)).join('')}" fill="none" stroke="var(--blue)" stroke-width="2.5" stroke-dasharray="2 4"/>` : ''}
<g transform="translate(52 30)"><path d="M0 0h20" stroke="var(--red)" stroke-width="3"/><text x="26" y="5">報告</text><path d="M0 20h20" stroke="var(--ink)" stroke-width="3"/><text x="26" y="25">実態</text><path d="M0 40h20" stroke="var(--sub)" stroke-width="2" stroke-dasharray="5 5"/><text x="26" y="45">計画</text>${lied ? '<path d="M0 60h20" stroke="var(--blue)" stroke-width="2.5" stroke-dasharray="2 4"/><text x="26" y="65">顧客へ</text>' : ''}</g><text x="40" y="242" font-weight="500">開始</text><text x="${W - 16}" y="242" text-anchor="end" font-weight="500">第${mw}週</text></g>`;
}
addEventListener('resize', () => { const n = innerWidth < 640; if (n !== narrow) { narrow = n; if (view !== 'contract') draw(); } else if (view === 'end') chart(); });
const start = d => { if (d && d.view) { s = migrate(d.s); view = d.view; setup = d.setup || setup; } draw(); if (view === 'play' && s && (s.inbox.length || s.report || s.over)) pump(); };
const hot = window.claude?.hot; if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
