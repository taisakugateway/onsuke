// ゲームの計算部分。画面には触らない。
const PH = [
  { id: 'req', n: '要件定義', k: 'd' }, { id: 'des', n: '設計', k: 'd' }, { id: 'imp', n: '実装', k: 'i' },
  { id: 'it', n: '結合テスト', k: 't' }, { id: 'uat', n: '受入テスト', k: 't' }];

const SCEN = [
  { id: 'std', n: 'まるよし食品', p: '受発注システム刷新', lv: '標準', d: '20年使った基幹を作り直す。要件はたいてい「今と同じで」。',
    dl: 24, price: 5000, work: [66, 140, 286, 118, 74], amb: 84, cl: 55, ex: 55, bo: 60, bug: 1 },
  { id: 'fin', n: 'みなと信用組合', p: '口座アプリ開発', lv: '難しい', d: '品質の基準が高く、開発の一部は海外チーム。英語での調整も要る。',
    dl: 26, price: 5700, work: [79, 163, 304, 141, 93], amb: 80, cl: 50, ex: 45, bo: 60, bug: 1.2 },
  { id: 'fire', n: 'まんなか総合病院', p: '予約システム再建', lv: '炎上中', d: '前任のPMが倒れた案件を途中から引き継ぐ。契約はもう変えられない。',
    dl: 16, price: 3300, work: [40, 90, 240, 104, 68], done: [40, 90, 40, 0, 0], ph: 2, amb: 56, cl: 43, ex: 45, bo: 55, bug: 1.1, hb: 30, gap: 9, lock: 1 }];

const FORMS = [
  { id: 'uke', n: '一括請負', c: 0, d: '金額固定で完成を約束する。早く終われば利益、膨らめば全部こちらの赤字。' },
  { id: 'jun', n: '準委任', c: 3, d: 'かかった工数で請求する。赤字になりにくいが利益は薄く、お客さまは「いつ終わるのか」と不安がる。' },
  { id: 'dan', n: '多段階契約', c: 2, d: '要件定義は準委任、開発は請負。要件が固まった時点で見積もり直せる。' }];
const CLAUSES = [
  { id: 'chg', n: '変更管理条項', c: 2, d: '仕様変更は書面で合意し、追加費用を協議する。' },
  { id: 'dep', n: '発注者の協力義務', c: 1, d: '資料提供や確認の期限を、お客さま側の責任として明記する。' },
  { id: 'dee', n: 'みなし検収', c: 1, d: '期限内に合否の通知がなければ、合格とみなす。検収が長引く費用を防ぐ。' },
  { id: 'cap', n: '賠償の上限', c: 1, d: 'リリース後の障害による賠償を、契約金額の5%までに抑える。' },
  { id: 'pen', n: '遅延損害金を外す', c: 1, d: '納期遅れの1日0.1%の損害金をなくす。' },
  { id: 'buf', n: '納期を2週間延ばす', c: 3, d: '最初から余裕を持った日程にする。' },
  { id: 'prc', n: '価格を6%上げる', c: 2, d: 'リスク分を見積もりに乗せる。' }];

// スキルは1から5。3で一人前。英語は点数でなく経歴に書く(m.en は計算用)
const SK = { biz: '業務知識', des: '要件定義・設計', prg: '開発', tst: 'テスト・品質管理', cld: 'インフラ・クラウド', com: 'コミュニケーション', led: 'リーダーシップ' };
const SKG = [['テクニカルスキル', ['biz', 'des', 'prg', 'tst', 'cld']], ['ヒューマンスキル', ['com', 'led']]];
const LV = ['', '指導があればできる', '一部は一人でできる', '一人で任せられる', '人に教えられる', '社内の第一人者'];
const JOB = { ...SK, com: 'お客さまとの調整役', led: 'チームのまとめ役' };
// 工程ごとに、どのスキルが効くか
const NEED = [{ biz: .6, des: .4 }, { des: .7, cld: .3 }, { prg: .75, cld: .25 }, { tst: .8, prg: .2 }, { tst: .5, biz: .5 }];
const ROLES = [
  { id: 'biz', sk: 'biz', hs: 'com', n: '業務担当', d: '要件のあいまいさを毎週減らす。' },
  { id: 'arc', sk: 'des', hs: 'led', n: '設計リード', d: '設計の不具合を減らし、実装を楽にする。' },
  { id: 'dev', sk: 'prg', hs: 'led', n: '実装リード', d: '実装の速さと質を左右する。' },
  { id: 'qa', sk: 'tst', n: '品質担当', d: 'テストで不具合を見つける力になる。' },
  { id: 'cld', sk: 'cld', n: '基盤担当', d: '環境を整え、全員の手待ちを減らす。' },
  { id: 'eng', sk: 'eng', hs: 'com', n: '海外チーム窓口', d: '英語で海外の開発チームと調整する。', only: 'fin' }];
const rolesOf = s => ROLES.filter(r => !r.only || r.only === s.sc);
const sk = (biz, des, prg, tst, cld, com, led) => ({ biz, des, prg, tst, cld, com, led });
const TEAM = [
  { id: 'saeki', n: '佐伯', full: '佐伯 健', role: 'ベテラン社員', sk: sk(4, 5, 4, 3, 2, 3, 2), en: 2, cv: { 経験: '22年', 主な案件: '基幹系システムの設計と運用', 資格: 'データベーススペシャリスト', 英語: '読み書きは辞書があれば' }, wish: ['cld', 'biz'], no: 'des', hon: .7, mo: 60, fa: 25, hair: 0, note: '頼まれると断らない。限界でも「大丈夫です」としか言わない。' },
  { id: 'mori', n: '森下', full: '森下 あかり', role: '中堅社員', sk: sk(4, 3, 3, 3, 2, 4, 3), en: 4, cv: { 経験: '8年', 主な案件: '販売管理の開発、サブリーダー経験あり', 資格: '応用情報技術者', 英語: 'TOEIC 850点。会議で話せる' }, wish: ['led', 'des'], no: 'tst', hon: .95, mo: 66, fa: 15, hair: 1, note: '悪い報告ほど早く上げてくれる。理不尽には黙っていない。' },
  { id: 'ono', n: '大野', full: '大野 拓', role: '2年目社員', sk: sk(2, 1, 2, 2, 3, 1, 1), en: 2, cv: { 経験: '2年目', 主な案件: 'Javaの開発を1年', 資格: '基本情報技術者、AWS認定クラウドプラクティショナー', 英語: 'TOEIC 480点' }, wish: ['prg', 'des'], no: 'biz', hon: .3, mo: 66, fa: 15, hair: 2, note: '遅れを抱え込みがち。進捗はいつも「9割できてます」。' },
  { id: 'min', n: 'ミン', full: 'グエン・ミン', role: '協力会社', sk: sk(1, 3, 5, 3, 3, 2, 2), en: 5, cv: { 経験: '7年', 主な案件: 'Webサービスと業務システムの開発', 資格: 'Oracle認定Javaプログラマ Gold', 英語: '海外チームでの開発経験あり' }, wish: ['des', 'com'], no: 'tst', hon: .75, mo: 63, fa: 15, hair: 3, pt: 1, note: '手がとにかく速い。あいまいな指示は、そのまま作ってしまう。' },
  { id: 'tado', n: '田所', full: '田所 ひろみ', role: '協力会社', sk: sk(3, 3, 2, 5, 2, 3, 2), en: 1, cv: { 経験: '12年', 主な案件: '金融、流通のテスト設計', 資格: 'JSTQB Advanced Level', 英語: '仕事で使ったことはない' }, wish: ['biz', 'cld'], no: 'prg', hon: .8, mo: 60, fa: 20, hair: 4, pt: 1, note: '細かい違和感を見逃さない。田所が渋い顔をしたら、たいてい当たる。' }];
const NEWBIES = [
  { id: 'kudo', n: '工藤', full: '工藤 なお', role: '増員・社員', sk: sk(3, 3, 3, 3, 4, 3, 3), en: 3, cv: { 経験: '10年', 主な案件: 'クラウド移行、社内基盤の運用', 資格: 'AWS認定ソリューションアーキテクト', 英語: 'メールのやり取りはできる' }, wish: ['des', 'led'], no: 'tst', hon: .7, mo: 60, fa: 30, hair: 5, note: '別案件が終わってすぐの合流。業務知識はこれから。' },
  { id: 'arai', n: '新井', full: '新井 そら', role: '増員・協力会社', sk: sk(2, 2, 3, 3, 3, 3, 1), en: 3, cv: { 経験: '4年', 主な案件: 'Webシステムの開発とテスト', 資格: '基本情報技術者', 英語: '技術文書は読める' }, wish: ['prg', 'cld'], no: 'biz', hon: .7, mo: 62, fa: 20, hair: 1, pt: 1, note: '飲み込みが早い。立ち上がれば強い戦力。' }];
const WISH = { biz: 'お客さまの業務を、自分の言葉で語れるようになりたい。', des: '言われた物を作るだけでなく、設計から任されたい。', prg: 'もっとコードを書いて、腕を上げたい。', tst: '品質のことを、きちんと学びたい。', cld: 'クラウドを触れるようになりたい。資格も取りたい。', com: 'お客さまと、直接話して決められるようになりたい。', led: 'そろそろ、チームをまとめる役を任されたい。' };
const NOPE = { biz: '人と話す役は、正直しんどい。', des: '設計ばかり続いて、少し飽きている。', prg: 'コードを書く仕事からは離れたい。', tst: 'テストばかりの担当は避けたい。', cld: '基盤の夜間対応はもう嫌だ。' };
const mkMember = (s, m, x) => ({ ...m, sk: { ...m.sk }, sk0: { ...m.sk }, wish: m.wish[rnd(s) < .6 ? 0 : 1], tr: 50, away: 0, left: 0, ramp: 1, ...x });

// ph: できる工程 / home: 本来の工程。それより前なら「先回り」 / max: 回数の上限
const ACTS = [
  { id: 'hear', ph: [0, 1, 2], home: 0, n: '仕様を詰める打ち合わせ', h: 8, d: '要件のあいまいさを減らす。早い工程ほど効く。' },
  { id: 'obs', ph: [0, 1], home: 0, max: 2, n: '現場の一日に密着する', h: 9, d: '誰も言わない手順が見つかる。現場の信頼も得る。' },
  { id: 'proto', ph: [0, 1], home: 0, max: 3, n: '画面の試作を触ってもらう', h: 7, d: 'プロトタイプ。「思っていたのと違う」を今のうちに出す。' },
  { id: 'prio', ph: [0, 1], home: 0, max: 3, n: '要望に優先順位をつける', h: 5, d: '必須から見送りまで4段階に分け(MoSCoW)、実装の作業量を減らす。' },
  { id: 'read', ph: [0], home: 0, n: '要件定義書を読み合わせる', h: 5, d: 'あいまいさを減らし、合意の証拠も残る。' },
  { id: 'rtm', ph: [0, 1], home: 0, max: 1, n: '要求と成果物の対応表を作る', h: 5, d: '要求事項トレーサビリティ・マトリックス。受入での「漏れ」を減らす。' },
  { id: 'nfr', ph: [0, 1], home: 0, max: 1, n: '性能と停止時間の目標を決める', h: 5, d: '後で「遅い」と揉めるのを防ぐ。' },
  { id: 'poc', ph: [0, 1], home: 1, max: 1, n: '難しい技術を先に試す', h: 8, d: '実装での手戻りを減らす。' },
  { id: 'rvd', ph: [1], home: 1, n: '設計書をレビューする', h: 7, d: '実装前に間違いを見つける。直す費用が一番安い。' },
  { id: 'arch', ph: [1], home: 1, max: 2, n: '共通部品と作り方を決める', h: 8, d: '同じ物を何度も作らずに済み、実装が減る。' },
  { id: 'ifs', ph: [1, 2], home: 1, max: 1, n: '連携先と接続仕様を固める', h: 5, d: '仕様待ちや作り直しを防ぐ。' },
  { id: 'tplan', ph: [1, 2], home: 2, max: 1, n: 'テスト計画を作る', h: 6, d: 'テストで不具合を見つけやすくなる。' },
  { id: 'rev', ph: [2, 3], home: 2, n: 'コードをレビューする', h: 8, d: '隠れた不具合を早く安く見つける。' },
  { id: 'ci', ph: [1, 2, 3], home: 2, n: '自動テストを整備する', h: 8, d: '重ねるほど不具合が混ざりにくい。早い投資が得。' },
  { id: 'code', ph: [2, 3], home: 2, n: '自分でも手を動かす', h: 12, d: '作業は進む。ただしPMの仕事は誰もしない。' },
  { id: 'demo', ph: [2], home: 2, n: '途中の画面を顧客に見せる', h: 6, d: '認識のずれを減らし、進捗の実態もつかめる。' },
  { id: 'env', ph: [1, 2], home: 3, max: 1, n: 'テスト環境を早めに手配する', h: 4, d: '結合テスト初日の待ちぼうけを防ぐ。' },
  { id: 'mig', ph: [1, 2, 3], home: 3, max: 1, n: '移行データを調べる', h: 6, d: '古いデータの乱れを先に洗い出す。' },
  { id: 'tri', ph: [3, 4], home: 3, n: '不具合の優先順位をさばく', h: 5, d: '今週の不具合修正が3割速くなる。' },
  { id: 'rca', ph: [3], home: 3, n: '不具合の根本原因を分析する', h: 6, d: '普通のテストでは出ない不具合まで掘り当てる。' },
  { id: 'load', ph: [3], home: 3, max: 1, n: '本番並みの負荷をかける', h: 6, d: '遅さや同時利用の不具合を見つける。' },
  { id: 'man', ph: [2, 3, 4], home: 4, max: 1, n: '手順書と操作研修を用意する', h: 7, d: '受入テストが進みやすくなり、利用者の不安が減る。' },
  { id: 'reh', ph: [3, 4], home: 4, max: 2, n: '移行と切り替えを予行する', h: 8, d: 'リリース後の障害を減らす。' },
  { id: 'side', ph: [4], home: 4, n: '利用者のテストに立ち会う', h: 8, d: 'その場で疑問を解き、指摘を不満に変えない。' },
  { id: 'back', ph: [4], home: 4, max: 1, n: '切り戻しの手順を作る', h: 4, d: '障害が起きたときの賠償を半分にする。' },
  { id: 'gono', ph: [3, 4], home: 4, max: 1, n: 'リリースの判定基準を合意する', h: 3, d: '合否の物差しを先に決め、役員の不安を減らす。' },
  { id: 'min', g: '顧客', n: '議事録を残して合意を取る', h: 3, d: '「言った、言わない」になったときの証拠になる。' },
  { id: 'exec', g: '顧客', n: '役員へ状況を説明する', h: 4, d: '神崎常務の信頼を得る。気疲れする。' },
  { id: 'chg', g: '顧客', n: '追加分の変更見積を出す', h: 4, d: 'ただ働きになっている分を請求する。', ok: s => s.unpaid > 0 },
  { id: 'ccb', g: '顧客', n: '変更管理委員会を開く', h: 5, d: '増えた範囲を承認してもらい、基準の計画を引き直す。合意の証拠か担当者の信頼が要る。', ok: s => sum(s.work) - s.baseWork > 12 || s.dl !== (s.blDl || s.dl0) },
  { id: 'ext', g: '顧客', n: '納期の延長を交渉する', h: 6, d: '第5週から1回だけ。早めに、証拠と信頼があるほど通る。', ok: s => s.w >= 5 && !s.f.ext },
  { id: 'prog', g: 'チーム', n: '進捗の実態を確かめる', h: 5, d: '成果物を直接見る。報告と実態のずれが分かる。' },
  { id: 'plan', g: 'チーム', n: '計画と課題表を引き直す', h: 5, d: '手待ちや重複が減り、数週間効率が上がる。' },
  { id: 'cp', g: 'チーム', n: 'クリティカルパスを分析する', h: 5, d: '遅らせられない作業に人を寄せる。4週間、作業が6%速くなる。', ok: s => s.ph < 5 && !(s.f.cp && s.w - s.f.cp < 4) },
  { id: 'risk', g: 'チーム', n: 'リスク登録簿を見直す', h: 4, d: '備えの薄いリスク1件に、対応策を1段足す。', ok: s => RISKS.some(r => (s.pl.risk[r.id] || 0) < 2) },
  { id: 'less', g: 'チーム', n: 'ふりかえりで教訓を残す', h: 3, d: '教訓登録簿を更新する。4回目まで、不具合の混入が3%ずつ減る。', ok: s => s.les < 4 },
  { id: 'pair', g: 'チーム', n: '二人組で教え合う時間を作る', h: 4, d: '今週は全員の成長が2倍。士気も少し上がる。' },
  { id: 'know', g: 'チーム', n: '知識を共有する会を開く', h: 4, d: '誰かが抜けたときの打撃を和らげる。' },
  { id: 'boss', g: '社内', n: '部長に根回しする', h: 3, d: '黒田部長の信頼を得る。増員も通りやすくなる。' },
  { id: 'hire', g: '社内', n: '増員を要請する', h: 4, d: '採用費70万円。部長の信頼が50以上(2人目は68以上)で通る。戦力になるまで2か月、教える側の手も取られる。', ok: s => s.hired < 2 },
  { id: 'buy', g: '社内', n: '予備費で応援を頼む', h: 3, d: 'コンティンジェンシー予備から120万円を使い、12人日の応援を得る。', ok: s => s.reserve >= 120 && s.ph < 5 },
  { id: 'rest', g: '自分', n: '有休を1日取る', h: 8, d: '体力と気力がまとまって戻る。' },
  { id: 'gym', g: '自分', n: '運動と睡眠の時間を守る', h: 3, d: '少しずつ体力が戻る。続けやすい。' }];
const phNow = s => Math.min(4, s.ph);
const inPhase = (s, a) => !a.ph || a.ph.includes(phNow(s));
const can = (s, a) => inPhase(s, a) && (!a.max || (s.n[a.id] || 0) < a.max) && (!a.ok || a.ok(s));
const BASEH = 18, MAXH = 76;
// 任せたり欠席したりできる会議
const MEET = [{ id: 'std', n: '朝会をリーダーに任せる', h: 2.5, d: '報告が甘くなり、チームの士気と一体感が毎週下がる。' }, { id: 'iss', n: '課題会議を任せる', h: 1.5, d: '段取りが少しずつ崩れる。' }, { id: 'dept', n: '部会を欠席する', h: 1, d: '黒田部長の信頼が毎週3〜4下がる。' }];
const baseH = s => BASEH - sum(MEET.filter(m => (s.mt || []).includes(m.id)).map(m => m.h));
// お客さまへの報告。0:ありのまま 1:半分隠す 2:全部隠す。lieは上乗せした分、lwは盛り続けた週数
const behind = (s, w = s.w) => s.ph > 4 ? 0 : Math.max(0, planPct(s, w) - repPct(s));
const lieOf = (d, k) => d > 2 ? Math.min(40, d * [0, .5, 1][k || 0]) : 0;
const bareP = (s, l) => l > 2 ? Math.min(.6, (.03 + l * .0075) * [1, 1, 1.2, 1.6, 3, 3][s.ph] * (s.seen.bare ? 2 : 1)) : 0;
const confess = s => Math.round(2 + (s.lie || 0) * .25 + (s.lw || 0) * .9);
function report(s, L) {
  const d = behind(s), old = s.lie || 0; s.lie = lieOf(d, s.say);
  if (old > 2 && d <= 2) { s.lw = 0; s.say = 0; L.push('盛っていた数字に、実態が追いついた。嘘は、誰にも知られないまま本当になった。'); }
  else if (old > 2 && !s.say) { const v = Math.round(2 + old * .25 + (s.lw || 0) * .9); s.cl = clamp(s.cl - v); s.ex = clamp(s.ex - v); s.ev = clamp(s.ev + 5); s.me = clamp(s.me + 6); s.lw = 0; s.f.conf = s.w; L.push(`数字を${Math.round(old)}ポイント盛っていたことを、自分から打ち明けた。怒られたが、その夜はよく眠れた。`); }
  if (s.lie > 2) { s.lw = (s.lw || 0) + 1; s.me = clamp(s.me - 1 - s.lie * .06); if (s.lw === 1) L.push(`お客さまには、手元の数字より${Math.round(s.lie)}ポイント良い進捗を伝えた。`); if (rnd(s) < bareP(s, s.lie)) s.inbox.push('bare'); }
}
// 今週の働き方で体力がどう動くか
function hpMove(s, h) { const ot = Math.max(0, h - 40), run = ot > 4 ? (s.run || 0) + 1 : Math.max(0, (s.run || 0) - 2), on = a => s.acts.includes(a); return { ot, run, v: (h <= 40 ? 2 : -ot * .62 * (1 + Math.min(8, run) * .1) - Math.max(0, ot - 20) * .5) * (ot && s.pl.bg === 'ath' ? .6 : 1) - (s.hp > 75 ? 1.5 : 0) + (on('rest') ? 15 : 0) * (s.pl.bg === 'ath' ? 1.3 : 1) + (on('gym') ? 5 : 0) * (s.pl.bg === 'ath' ? 1.6 : 1) + (HOL[s.w] ? 6 : 0) }; }

const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const sum = a => a.reduce((x, y) => x + y, 0);
function rnd(s) { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ s.seed >>> 15, 1 | s.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const M = (s, id) => s.team.find(m => m.id === id);
const here = (s, id) => { const m = M(s, id); return !!m && !m.away; };
const has = (s, c) => s.ct.cl.includes(c);
const active = s => s.team.filter(m => !m.away);
const avg = (s, k) => s.team.length ? sum(s.team.map(m => m[k])) / s.team.length : 0;
const truePct = s => 100 * sum(s.done) / sum(s.work);
const repPct = s => s.ph > 4 ? 100 : Math.min(99, truePct(s) + s.gap);
const revenue = s => s.ct.form === 'jun' ? Math.min(s.price * 1.2, Math.max(0, s.cost - s.waste) * 1.17) + s.rev : s.price + s.rev;
const weekCost = s => 36 + sum(s.team.map(m => m.away && m.pt ? 0 : m.pt ? 27 : 25)) * (1 + [0, .16, .32][s.ot]);
const lateNow = s => Math.max(0, s.w - 1 - s.dl);
const penalty = s => s.ct.form !== 'jun' && !has(s, 'pen') ? lateNow(s) * s.price * .007 : 0;
// 終了時の利益見込み。報告進捗から残り週数を読むので、報告が甘いと見込みも甘い。
function forecast(s) {
  const left = s.ph > 4 ? 0 : Math.max(s.dl - s.w + 1, Math.ceil((100 - repPct(s)) / 100 * s.dl0), 1), wc = weekCost(s);
  const r = s.ct.form === 'jun' ? Math.min(s.price * 1.2, (s.cost - s.waste + left * wc) * 1.17) + s.rev : s.price + s.rev;
  return Math.round(r - s.cost - left * wc - penalty(s));
}
function monday(w) { const d = new Date(2027, 3, 5); d.setDate(d.getDate() + 7 * (w - 1)); return d; }
const HOL = { 5: ['ゴールデンウィークで稼働日が少ない。', .4], 19: ['お盆休みで人が半分しかいない。', .55], 25: ['連休で稼働日が少ない。', .6] };

function newGame(sc, form, cl, seed) {
  const S = SCEN.find(x => x.id === sc), cost = FORMS.find(f => f.id === form).c + sum(cl.map(c => CLAUSES.find(x => x.id === c).c));
  const over = S.lock ? 0 : Math.max(0, cost - 3), dl = S.dl + (cl.includes('buf') ? 2 : 0);
  const s = { v: 1, sc, seed: seed | 0, w: 1, dl, dl0: dl, price: Math.round(S.price * (cl.includes('prc') ? 1.06 : 1)), ct: { form, cl },
    work: [...S.work], done: [...(S.done || [0, 0, 0, 0, 0])], ph: S.ph || 0, amb: S.amb, hb: S.hb || 0, inj: S.hb || 0, kb: 0, bug: S.bug, gap: S.gap || 0,
    cl: S.cl - over * 3, ex: S.ex - over * 3, bo: S.bo, ev: 15, vis: 30, ord: 40, ci: 0, know: 10, unpaid: 0, rev: 0, cost: 0, waste: 0,
    hp: 85, me: 80, team: [], roles: {}, n: {}, kick: 2, hired: 0, join: [], quits: 0,
    ot: 0, pol: 1, acts: [], one: [], forced: 0, otm: [], f: {}, seen: {}, q: [], inbox: [], log: [], hist: [], downs: 0, hours: [], over: null, cp: '藤堂' };
  s.team = TEAM.map(m => mkMember(s, m)); s.roles = autoRoles(s, 'skill');
  s.pct0 = truePct(s); s.pl = planDefaults(); fillPlan(s);
  s.inbox = ['hello']; if (sc === 'fire') s.inbox.push('takeover');
  s.hist.push({ w: 0, t: s.pct0, r: repPct(s), p: 0 });
  return s;
}
// 役割の割り当て。空席はPMが兼ねる(週4時間)
// 役割の出来は、専門の力が7割、人と進める力が3割
const lvOf = (m, r) => { const v = r.sk === 'eng' ? m.en : m.sk[r.sk]; return r.hs ? v * .7 + m.sk[r.hs] * .3 : v; };
const holder = (s, r) => M(s, s.roles[r]);
const roleLv = (s, r) => { const m = holder(s, r); return m ? m.away ? 1 : lvOf(m, ROLES.find(x => x.id === r)) : 2; };
const vacant = s => rolesOf(s).filter(r => !holder(s, r.id));
const rolesBy = (s, id) => rolesOf(s).filter(r => s.roles[r.id] === id);
const fit = (s, m) => rolesBy(s, m.id).reduce((a, r) => a + (r.sk === m.wish || r.hs === m.wish ? 1 : r.sk === m.no ? -1 : 0), 0);
function autoRoles(s, by) {
  const out = {}, load = {}, P = [];
  rolesOf(s).forEach(r => s.team.forEach(m => P.push([(by === 'wish' ? r.sk === m.wish || r.hs === m.wish ? 10 : r.sk === m.no ? -10 : 0 : 0) + lvOf(m, r), r.id, m.id])));
  P.sort((a, b) => b[0] - a[0]);
  for (let lim = 1; lim < 3; lim++) P.forEach(([, r, m]) => { if (!out[r] && (load[m] || 0) < lim) { out[r] = m; load[m] = (load[m] || 0) + 1; } });
  return out;
}
const mul = v => .4 + .2 * v;
const prod = (m, ph) => sum(Object.entries(NEED[Math.min(4, ph)]).map(([k, w]) => mul(m.sk[k]) * w));
const canNext = s => s.ph < 4 && s.done[s.ph] / s.work[s.ph] >= .4;
// 以前の版で保存された途中経過を、今の形に直す
function migrate(s) {
  if (!s) return s;
  // スキル6項目(英語つき)の版から
  if (s.roles) { s.team.forEach(m => { if (m.sk.com) return; const b = [...TEAM, ...NEWBIES].find(x => x.id === m.id); for (const k of ['sk', 'sk0']) { m[k] = { ...b.sk, ...m[k], com: b.sk.com, led: b.sk.led }; delete m[k].eng; } m.en = b.en; m.cv = b.cv; }); return fillPlan(s); }
  s.n = {}; s.team = s.team.map(m => { const b = [...TEAM, ...NEWBIES].find(x => x.id === m.id); return { ...mkMember(s, b), ...m, sk: { ...b.sk }, sk0: { ...b.sk }, wish: b.wish[0], no: b.no, role: b.role, note: b.note }; });
  s.roles = autoRoles(s, 'skill'); s.acts = s.acts.filter(id => { const a = ACTS.find(x => x.id === id); return a && can(fillPlan(s), a); });
  return s;
}
const usedH = s => baseH(s) + COMM[s.pl.comm].h + vacant(s).length * 4 + s.forced + sum(s.acts.map(a => hOf(s, ACTS.find(x => x.id === a)))) + s.one.length * 2;

// 効果を適用し、画面に出してよい変化だけ返す
const VIS = { cl: '顧客の信頼', ex: '役員の信頼', bo: '部長の信頼', mo: 'チームの士気', fa: 'チームの疲労', hp: '体力', me: '気力', ev: '合意の証拠', kb: '既知の不具合' };
function apply(s, x) {
  const chips = [];
  for (const k in VIS) if (x[k]) {
    if (k === 'mo' || k === 'fa') s.team.forEach(m => m[k] = clamp(m[k] + x[k]));
    else s[k] = clamp(s[k] + x[k], 0, k === 'kb' ? 999 : 100);
    chips.push([VIS[k], x[k], (k === 'fa' || k === 'kb') ? -1 : 1]);
  }
  for (const k of ['amb', 'vis', 'ord', 'know', 'ci']) if (x[k]) s[k] = clamp(s[k] + x[k]);
  if (x.hb) s.hb = Math.max(0, s.hb + x.hb);
  if (x.gap) s.gap = Math.max(0, s.gap + x.gap);
  if (x.work) { const p = Math.min(4, x.at ?? Math.max(s.ph, 2)); s.work[p] = Math.max(s.done[p] + 1, s.work[p] + x.work); chips.push(['残り作業', x.work, -1, '人日']); }
  if (x.unpaid && s.ct.form !== 'jun') { s.unpaid += x.unpaid; chips.push(['未請求の追加作業', x.unpaid, -1, '人日']); }
  if (x.rev) { s.rev += x.rev; chips.push(['売上', x.rev, 1, '万円']); }
  if (x.cost) { s.cost += x.cost; s.waste += x.cost; chips.push(['費用', x.cost, -1, '万円']); }
  if (x.h) { s.forced += x.h; chips.push(['来週の拘束', x.h, -1, '時間']); }
  if (x.dl) { s.dl += x.dl; chips.push(['納期', x.dl, 1, '週']); }
  for (const id in x.m || {}) { const m = M(s, id); if (!m) continue; for (const k in x.m[id]) m[k] = clamp(m[k] + x.m[id][k]); if (x.m[id].mo) chips.push([m.n + 'の士気', x.m[id].mo, 1]); }
  if (x.away) { const m = M(s, x.away[0]); if (m) { m.away = Math.max(m.away, x.away[1]); chips.push([m.n + 'の不在', x.away[1], -1, '週']); } }
  if (x.quit) { const m = M(s, x.quit[0]); if (m && !m.left) { m.left = x.quit[1]; chips.push([m.n + 'の離任まで', x.quit[1], -1, '週']); } }
  if (x.stay) { const m = M(s, x.stay); if (m) m.left = 0; }
  if (x.q) x.q.forEach(([d, id]) => s.q.push({ w: s.w + d, id }));
  if (x.flag) s.f[x.flag] = s.w;
  return chips;
}

// 混ざった不具合の一部は、普通のテストでは見つからない
const findable = s => Math.max(0, s.hb - s.inj * .24 * (1 - s.ci / 160));
function runActs(s, L) {
  const on = a => s.acts.includes(a), early = [1.25, .95, .6, .4, .4][s.ph];
  if (on('hear')) { const d = Math.min(s.amb, 12 * early); s.amb -= d; s.cl = clamp(s.cl + 2); L.push(d > 6 ? '打ち合わせで、食い違っていた仕様がいくつも見つかった。' : '仕様を確認した。今からでは、変えられる範囲が狭い。'); }
  if (on('min')) { s.ev = clamp(s.ev + 14); s.amb = clamp(s.amb - 2); }
  if (on('exec')) { s.ex = clamp(s.ex + 8); s.me = clamp(s.me - 3); }
  if (on('boss')) s.bo = clamp(s.bo + 8);
  if (on('plan')) s.ord = clamp(s.ord + 25);
  if (on('know')) { s.know = clamp(s.know + 18); s.team.forEach(m => m.mo = clamp(m.mo + 1)); }
  if (on('ci')) { s.ci = clamp(s.ci + 20); L.push('自動テストの範囲が広がった。'); }
  if (on('rev')) { const f = Math.min(findable(s), 2 + s.hb * .17); s.hb -= f * .9; s.inj *= .95; s.kb += f * .5; s.amb = clamp(s.amb - 2); if (f > 2) L.push(`レビューで不具合を${Math.round(f)}件見つけた。半分はその場で直った。`); }
  if (on('prog')) {
    s.vis = clamp(s.vis + 45);
    if (s.gap > 3) { L.push(`成果物を直接確かめたところ、実際の進捗は報告より約${Math.round(s.gap * .85)}ポイント遅れていた。`); s.cl = clamp(s.cl - Math.min(5, s.gap * .25)); } else L.push('進捗を確かめた。報告と実態はほぼ合っている。');
    s.gap *= .15;
  }
  if (on('chg')) {
    const strong = has(s, 'chg') || s.ev >= 50, r = strong ? .9 : s.cl >= 60 ? .5 : 0;
    if (r) { const y = Math.round(s.unpaid * 7 * r); s.rev += y; s.cl = clamp(s.cl - 2); L.push(`変更見積${y}万円が通った。${strong ? '根拠がそろっていて、相手も反論しなかった。' : '担当者の厚意で半額ほど認められた。'}`); s.unpaid = 0; }
    else { s.cl = clamp(s.cl - 5); L.push('変更見積は突き返された。合意の記録も契約条項もなく「当初の範囲内」と言われた。'); }
  }
  if (on('ext')) {
    s.f.ext = s.w; const p = s.cl * .5 + s.ex * .3 + s.ev * .35 + (s.dl - s.w) * 2 - 48;
    if (p > 22) { s.dl += 3; s.ex = clamp(s.ex - 4); L.push('納期の延長が認められた。3週間の猶予ができた。'); }
    else if (p > 6) { s.dl += 1; s.ex = clamp(s.ex - 6); L.push('延長は1週間だけ認められた。「これが最後です」と釘を刺された。'); }
    else { s.ex = clamp(s.ex - 9); s.cl = clamp(s.cl - 5); L.push('納期の延長は断られた。信頼か証拠か、切り出す時期が足りなかった。'); }
  }
  if (on('hire')) {
    if (s.bo >= (s.hired ? 68 : 50)) { s.cost += 70; s.waste += 70; s.join.push({ w: s.w + 3, i: s.hired }); s.hired++; s.bo = clamp(s.bo - 8); L.push('増員が承認された。合流は3週間後。'); }
    else { s.bo = clamp(s.bo - 3); L.push('増員は却下された。「今の人数でなんとかしてくれ」。'); }
  }
  s.acts.forEach(a => { const k = ACT_KA[a], h = ACTS.find(x => x.id === a).h; s.kau[k] = (s.kau[k] || 0) + 1; if (['tplan', 'ci', 'arch', 'poc', 'nfr', 'rtm', 'pair', 'read', 'proto', 'less'].includes(a)) s.coq[0] += h * .7; if (['rvd', 'rev', 'demo', 'load', 'reh', 'rca'].includes(a)) s.coq[1] += h * .7; });
  if (on('ccb')) {
    if (s.ev >= 40 || s.cl >= 52) { const d = Math.round(sum(s.work) - s.baseWork); s.bl = { w: s.w, p: Math.min(98, repPct(s)) }; s.bac = Math.round(s.bac * Math.max(1, sum(s.work) / s.baseWork)); s.baseWork = sum(s.work); s.blDl = s.dl; s.ev = clamp(s.ev + 6); s.ex = clamp(s.ex - 3); L.push(`変更管理委員会で、${d > 0 ? `増えた約${d}人日と` : ''}新しい基準の計画が承認された。以後の遅れは、この計画と比べて判断される。`); }
    else { s.cl = clamp(s.cl - 3); L.push('変更管理委員会は物別れに終わった。何がいつ増えたのか、示せる記録が足りなかった。'); }
  }
  if (on('cp')) { s.f.cp = s.w; s.ord = clamp(s.ord + 5); L.push('遅らせられない作業の並びが見えた。余裕のある作業から人を寄せた。'); }
  if (on('risk')) { const r = RISKS.filter(r => (s.pl.risk[r.id] || 0) < 2).sort((a, b) => (s.pl.risk[a.id] || 0) - (s.pl.risk[b.id] || 0))[0]; if (r) { const v = s.pl.risk[r.id] = (s.pl.risk[r.id] || 0) + 1; L.push(`リスク「${r.n}」に手を打った。${v > 1 ? r.a : r.m}。`); } }
  if (on('less')) { s.les++; s.team.forEach(m => m.mo = clamp(m.mo + 2)); s.tk = clamp(s.tk + 3); }
  if (on('buy')) { s.reserve -= 120; s.cost += 120; s.waste += 120; const i = phNow(s); s.done[i] = Math.min(s.work[i], s.done[i] + 12); L.push('予備費で短期の応援を入れた。12人日分が片付いた。'); }
  const once = id => on(id) && (s.n[id] = (s.n[id] || 0) + 1);
  if (once('obs')) { s.amb = clamp(s.amb - 13 * early); s.cl = clamp(s.cl + 3); s.f.obs = 1; L.push('現場に一日ついて回った。要件書にない手順を、付箋で山ほど持ち帰った。'); }
  if (once('proto')) { s.amb = clamp(s.amb - 9); s.cl = clamp(s.cl + 1); L.push('試作の画面を触ってもらうと、会議では出なかった意見が次々に出た。'); }
  if (once('prio')) { s.work[2] = Math.max(s.done[2] + 1, s.work[2] - 7); s.cl = clamp(s.cl - 1); L.push('要望を並べ替え、一部を見送ると決めた。実装が約7人日減った。'); }
  if (on('read')) { s.amb = clamp(s.amb - 6); s.ev = clamp(s.ev + 8); }
  if (once('rtm')) { s.amb = clamp(s.amb - 6); L.push('要求ごとに、設計、画面、テストの対応を表にした。どこにもつながらない要求が5つ見つかった。'); }
  if (once('nfr')) { s.amb = clamp(s.amb - 3); s.ev = clamp(s.ev + 4); L.push('「検索は3秒以内」と書面に残した。何秒なら遅いのか、全員が初めて同じ数字を見た。'); }
  if (once('poc')) { s.work[2] = Math.max(s.done[2] + 1, s.work[2] - 9); L.push('先に試したおかげで、危ない作り方を一つ避けられた。実装が約9人日減った。'); }
  if (on('rvd')) { const f = Math.min(s.hb, 2 + s.hb * .3); s.hb -= f; s.inj *= .92; s.amb = clamp(s.amb - 3); if (f > 1) L.push(`設計書の段階で、間違いを${Math.round(f)}件つぶした。`); }
  if (once('arch')) { s.work[2] = Math.max(s.done[2] + 1, s.work[2] - 8); L.push('共通部品と書き方をそろえた。実装が約8人日減った。'); }
  if (once('ifs')) L.push('連携先と項目の一覧を確定した。あとで変わる心配はほぼない。');
  if (once('tplan')) L.push('テスト計画ができた。何を試せば終わりなのかが、はっきりした。');
  if (on('demo')) { s.amb = clamp(s.amb - 7); s.cl = clamp(s.cl + 3); s.vis = clamp(s.vis + 15); s.gap *= .7; }
  if (once('env')) L.push('テスト環境の申請を先に通した。');
  if (once('mig')) { s.hb = Math.max(0, s.hb - 3); L.push('移行データの乱れを洗い出し、直し方をお客さまと決めた。'); }
  if (on('rca')) { const f = Math.min(s.hb, 1 + s.hb * .2); s.hb -= f; s.kb += f; s.inj *= .8; if (f > 1) L.push(`不具合の出方を分析し、隠れていた${Math.round(f)}件を見つけた。`); }
  if (once('load')) { const f = s.hb * .25; s.hb -= f; s.kb += f; s.inj *= .85; L.push('本番並みの負荷をかけた。遅い処理が見つかり、直す物の一覧に載せた。'); }
  if (once('man')) { s.cl = clamp(s.cl + 5); s.work[4] = Math.max(s.done[4] + 1, s.work[4] - 6); L.push('手順書と研修を用意した。利用者の質問が目に見えて減った。'); }
  if (once('reh')) { s.hb *= .75; s.inj *= .75; L.push('切り替えを予行した。手順の抜けが見つかり、本番前に直せた。'); }
  if (on('side')) { s.cl = clamp(s.cl + 5); s.ex = clamp(s.ex + 2); s.amb = clamp(s.amb - 5); }
  if (once('back')) L.push('いざという時に元へ戻す手順ができた。');
  if (once('gono')) { s.ex = clamp(s.ex + 7); s.ev = clamp(s.ev + 6); L.push('リリースの合否を決める基準に、役員の合意をもらった。'); }
  if (on('pair')) s.team.forEach(m => m.mo = clamp(m.mo + 2));
  s.one.forEach(id => { const m = M(s, id); if (!m) return; m.mo = clamp(m.mo + 7); m.tr = clamp(m.tr + 14); m.fa = clamp(m.fa - 3); s.gap = Math.max(0, s.gap - (1 - m.hon) * 2.5); });
}

function step(s) {
  const L = [], hol = HOL[s.w], h = usedH(s), on = a => s.acts.includes(a);
  s.hours.push(h); if (behind(s, s.w - 1) <= 2 && !(s.lie > 2)) s.say = 0;
  // 疲れていると、予定した仕事がうまくいかないことがある
  const slip = Math.max(0, 55 - s.hp) / 70 + Math.max(0, 40 - s.me) / 90;
  if (slip && s.acts.length) { const lose = s.acts.filter(a => !['rest', 'gym'].includes(a) && rnd(s) < slip); if (lose.length) { s.acts = s.acts.filter(a => !lose.includes(a)); L.push(`疲れて頭が回らず、「${ACTS.find(a => a.id === lose[0]).n}」${lose.length > 1 ? `など${lose.length}件` : ''}は成果が出なかった。`); } }
  runActs(s, L);
  s.join = s.join.filter(j => { if (j.w > s.w) return true; const m = NEWBIES[j.i]; s.team.push(mkMember(s, m, { tr: 45, ramp: .2 })); s.tk = Math.min(s.tk, 24); s.team.forEach(t => t.ramp >= 1 && t.id === 'saeki' && (t.fa = clamp(t.fa + 6))); L.push(`${m.n}さんが合流した。しばらくは教える側の手も取られる。`); return false; });
  // 自分
  const mv = hpMove(s, h), ot = mv.ot; s.run = mv.run; const run = 1 + Math.min(8, s.run) * .1, sk = s.mt || [];
  if (sk.includes('std')) { s.vis = clamp(s.vis - 12); s.gap += .9; s.tk = clamp(s.tk - 2); s.team.forEach(m => m.mo = clamp(m.mo - 1.6)); } if (sk.includes('iss')) s.ord = clamp(s.ord - 3); if (sk.includes('dept')) s.bo = clamp(s.bo - 3.5);
  s.hp = clamp(s.hp + mv.v);
  s.me = clamp(s.me + (h <= 40 ? .5 : -ot * .3 * run) - 1 + (on('rest') ? 10 : 0) + (on('gym') ? 3 : 0) + (hol ? 5 : 0) - (s.cl < 30 ? 3 : 0) - (s.bo < 30 ? 2 : 0) - (s.hp < 30 ? 4 : 0) - (lateNow(s) ? 2 : 0));
  // チームの産出
  const T = active(s), n = T.length, ph = phNow(s), other = s.team.filter(m => m.ramp < 1).length;
  let cap = 0, inj = 0, nx = 0; const room = s.ph < 4 ? s.work[s.ph + 1] * .45 - s.done[s.ph + 1] : 0;
  const pv = [1.13, 1, .92][s.pol], pb = [2.4, 1, .5][s.pol], otv = [1, 1.15, 1.25][s.ot];
  T.forEach(m => {
    const go = m.nx && canNext(s) && nx < room, p = prod(m, ph + (go ? 1 : 0)), o = p * 5 * .84 * (.68 + m.mo / 210) * (1 - Math.max(0, m.fa - 45) / 130) * otv * pv * m.ramp;
    if (go) { nx += o; return; }
    cap += o; inj += o * (1 + Math.max(0, m.fa - 40) / 60) * (p < .85 ? 1.4 : 1);
  });
  const env = (.88 + s.ord / 420) * (1 - .05 * Math.max(0, n - 5)) * (1 - .1 * other) * (hol ? hol[1] : 1) * (s.hp < 25 ? .88 : 1) * (s.f.down === s.w ? .8 : 1) * TK[tkOf(s)][2] * (s.f.cp && s.w - s.f.cp < 4 ? 1.06 : 1) * (s.pl.life === 'hyb' && s.ph === 2 ? .95 : 1) * (.94 + rnd(s) * .12);
  const D = r => roleLv(s, r) - (ROLES.find(x => x.id === r).hs ? 2.6 : 3), lead = (ph === 1 ? 1 + D('arc') * .03 : ph === 2 ? 1 + D('dev') * .04 + D('arc') * .01 : ph === 3 ? 1 + D('qa') * .03 : 1 + D('biz') * .03) * (1 + D('cld') * .015) * (s.sc === 'fin' && ph === 2 ? 1 + D('eng') * .04 : 1);
  cap *= env * lead; inj *= env * lead * (ph === 1 ? 1 - D('arc') * .1 : 1 - D('dev') * .07); nx *= env;
  if (nx) { const i = s.ph + 1, u = Math.max(0, Math.min(nx, s.work[i] * .45 - s.done[i])); s.done[i] += u; s.work[i] += u * s.amb / 130; s.hb += u * .1; s.inj += u * .1; }
  if (s.pl.life === 'hyb' && ph === 2) { s.amb = clamp(s.amb - 5); s.vis = clamp(s.vis + 9); s.cl = clamp(s.cl + .8); }
  const cm = s.pl.comm; if (cm) { s.cl = clamp(s.cl + cm * .6); s.ex = clamp(s.ex + cm * .8); s.vis = clamp(s.vis + cm * 3); }
  s.tk = clamp(s.tk + 4 + (on('pair') || on('know') ? 4 : 0) + s.one.length * 1.5 - (avg(s, 'mo') < 40 ? 4 : 0));
  if (ph < 2) s.amb = clamp(s.amb - Math.max(0, roleLv(s, 'biz') - 1) * .5);
  if (s.sc === 'fin' && ph === 2 && D('eng') < 0) { s.work[2] -= D('eng') * 1.5; if (rnd(s) < .4) L.push('海外チームに仕様が正しく伝わっておらず、作り直しが出た。'); } if (on('code')) { cap += 5; s.ord = clamp(s.ord - 8); }
  if (hol) L.push(hol[0]);
  // 不具合の修正
  const fixc = [.5, .5, .5, .7, 1][Math.min(4, s.ph)], fix = Math.min(s.kb, cap * (s.ph >= 3 ? .55 : .25) / fixc * (on('tri') ? 1.3 : 1));
  s.kb -= fix; s.coq[2] += fix * fixc * 6.6; let out = cap - fix * fixc / (on('tri') ? 1.3 : 1); s.hb += fix * .1 * pb * (1 - s.ci / 160);
  if (s.ph < 5) {
    const need = s.work[s.ph] - s.done[s.ph], use = Math.min(need, out);
    s.done[s.ph] += use;
    const q = s.bug * pb * (1 - s.les * .03) * (1 - s.ci / 190) * inj / Math.max(1, cap);
    if (s.ph === 0) s.amb = clamp(s.amb - use * .5);
    if (s.ph === 1) { s.hb += use * .12 * q; s.inj += use * .12 * q; s.amb = clamp(s.amb - use * .06); }
    if (s.ph === 2) { s.hb += use * .46 * q; s.inj += use * .46 * q; }
    if (s.ph >= 1 && s.ph <= 3 && s.amb > 4) { const r = s.amb * .06; s.amb -= r; s.work[Math.max(2, s.ph)] += r * .9; }
    if (s.ph >= 3) {
      const f = findable(s) * Math.min(.6, use / s.work[s.ph] * (1.05 + s.ci / 250) * [.8, 1, 1.25][s.pol] * (1 + D('qa') * .1) * (s.n.tplan ? 1.2 : 1)); s.hb -= f; s.kb += f;
      if (f > 1) L.push(`テストで不具合が${Math.round(f)}件見つかった。`);
      if (s.ph === 4) { s.cl = clamp(s.cl - f * .35); s.ex = clamp(s.ex - f * .3); }
    }
    // 報告の甘さ
    const lie = 1 - sum(T.map(m => clamp(m.hon + (m.tr - 50) / 150 + (m.sk.com - 2.6) * .05, 0, 1))) / Math.max(1, n);
    s.gap = clamp(s.gap + 3.6 * lie * (1 - s.vis / 110) * (s.ph === 2 ? 1.5 : 1) - (s.ph >= 3 ? s.gap * .3 : 0), 0, 25);
    if (s.ph < 5 && s.done[s.ph] >= s.work[s.ph] - .01 && (s.ph < 3 || s.kb < (s.ph === 3 ? 10 : 6))) advance(s, L);
  } else { const f = s.hb * .25; s.hb -= f; s.kb += f; s.inbox.push('release'); }
  // 人。リーダーシップの高い人がいると、周りの成長と立ち上がりが速い
  const guide = m => .8 + .1 * Math.max(1, ...s.team.filter(t => t !== m && !t.away).map(t => t.sk.led));
  s.team.forEach(m => {
    if (m.away) { m.fa = clamp(m.fa - 14); m.away--; if (!m.away) { L.push(`${m.n}さんが復帰した。`); m.mo = clamp(m.mo + 4); } return; }
    m.fa = clamp(m.fa + [-7, 4, 11][s.ot] + (m.id === 'saeki' ? 1 : 0) + Math.max(0, rolesBy(s, m.id).length - 1) * 4 + (hol ? -8 : 0)); m.mo = clamp(m.mo + [.4, -1, -3.6][s.ot] - (s.pol ? 0 : .8) + (49 + clamp(fit(s, m), -1, 1) * 17 - m.mo) * .07 + (m.fa > 70 ? -3 : 0) + (lateNow(s) ? -1 : 0) - (s.vis > 85 ? 1 : 0));
    const learn = (k, v) => { const b = m.sk[k], n = Math.min(5, b + v * (m.wish === k ? 2.5 : 1) * (on('pair') ? 2 : 1) * guide(m) * (m.fa > 75 ? .3 : 1)); m.sk[k] = n; if (Math.floor(n + .001) > Math.floor(b + .001)) { m.mo = clamp(m.mo + 6); L.push(`${m.n}さんの${SK[k]}が「${LV[Math.floor(n + .001)]}」になった。`); } };
    Object.keys(NEED[Math.min(4, ph + (m.nx ? 1 : 0))]).forEach(k => learn(k, .015)); rolesBy(s, m.id).forEach(r => { if (SK[r.sk]) learn(r.sk, .03); if (r.hs) learn(r.hs, .02); });
    m.tr = clamp(m.tr - .8); if (m.ramp < 1) m.ramp = Math.min(1, m.ramp + .11 * guide(m));
    if (m.fa > 88 && rnd(s) < .4) { m.away = 4; m.fa = 80; s.know < 40 && s.ph < 5 && (s.work[Math.max(s.ph, 1)] += 8); L.push(`${m.n}さんが体調を崩し、4週間の休職に入った。${s.know < 40 ? '担当部分を分かる人がおらず、調べ直しが発生した。' : '知識を共有していたので、引き継ぎは早かった。'}`); s.team.forEach(t => t.mo = clamp(t.mo - 5)); }
    else if (m.mo < 22 && !m.left && rnd(s) < .4) { m.left = 3; L.push(`${m.n}さんから、${m.pt ? '契約を更新しない' : '退職したい'}と連絡があった。残りは3週間。`); }
  });
  const vac0 = vacant(s).length; s.team = s.team.filter(m => { if (!m.left) return true; m.left--; if (m.left) return true; s.quits++; (s.gone ??= []).push({ id: m.id, n: m.n, hair: m.hair, w: s.w }); if (s.know < 50 && s.ph < 5) s.work[Math.max(s.ph, 1)] += 10; L.push(`${m.n}さんがプロジェクトを離れた。${s.know < 50 ? '引き継ぎが足りず、作業が増えた。' : '引き継ぎは済んでいる。'}`); s.tk = Math.min(s.tk, 30); return false; });
  if (vacant(s).length > vac0) L.push(`${vacant(s).map(r => r.n).join('、')}が空席になった。決め直すまで、あなたが兼ねる。`);
  // お金と関係者
  s.cost += weekCost(s); s.otm.push([0, 10, 20][s.ot]); if (s.otm.length > 4) s.otm.shift();
  report(s, L); const diff = repPct(s) - planPct(s, s.w), dc = diff + s.lie;
  if (s.ph < 5) { if (dc < -7) { s.cl -= 1.6; s.ex -= 1.8; } else if (dc > -2) { s.cl += .3; s.ex += .2; } if (diff < -7) s.bo -= 1.4; else if (diff > -2) s.bo += .3; }
  if (s.w > s.dl) { s.cl -= 3; s.ex -= 4; s.bo -= 3; }
  if (forecast(s) < 0) s.bo -= 2;
  if (s.ct.form === 'jun' && diff < -4) s.ex -= 1;
  ['cl', 'ex', 'bo'].forEach(x => s[x] = clamp(s[x] - (x === 'bo' ? .4 : .8) * Math.min(1, s[x] / 55) - Math.max(0, s[x] - 55) * .06));
  s.vis = clamp(s.vis * .72); s.ord = clamp(s.ord - 6); s.ev = clamp(s.ev - 1);
  s.hist.push({ w: s.w, t: truePct(s), r: repPct(s), p: planPct(s, s.w), hp: s.hp, cl: s.cl, l: s.lie });
  s.forced = 0; s.acts = s.acts.filter(id => { const a = ACTS.find(x => x.id === id); return !['chg', 'ext', 'hire', 'rest', 'code'].includes(id) && !a.max && can(s, a); }); s.one = [];
  s.w++;
  checkEnd(s, L);
  if (!s.over) drawEvents(s);
  if (s.quiet) { L.push(...s.quiet); s.quiet = null; }
  s.report = L; return L;
}
function advance(s, L) {
  s.gap *= .5; s.ph++; s.team.forEach(m => m.nx = 0);
  if (s.ph === 1 && s.ct.form === 'dan') s.inbox.push('requote');
  if (s.ph === 4) { const r = s.amb * .75 * (s.n.rtm ? .6 : 1); if (r > 6) { s.work[4] += r; s.cl = clamp(s.cl - r * .3); L.push(`受入テスト初日、「こういう意味ではなかった」という指摘が並んだ。手直しは約${Math.round(r)}人日。`); } s.amb *= .15; }
  if (s.ph === 5) { s.inbox.push('release'); L.push('受入テストを終えた。残るはリリースの判断だけ。'); }
  else L.push(`${PH[s.ph - 1].n}が終わり、${PH[s.ph].n}に入った。`);
}
function checkEnd(s, L) {
  if (s.hp <= 0) {
    if (s.downs++) return finish(s, 'hp');
    s.hp = 42; s.me = clamp(s.me + 10); s.ord = clamp(s.ord - 25); s.cl = clamp(s.cl - 6); s.bo = clamp(s.bo - 4); s.forced += 10; s.f.down = s.w;
    L.push('朝、立ち上がれなかった。救急外来で点滴を受け、数日入院した。次に倒れたら、もう戻れない。');
  }
  if (s.me <= 0) return finish(s, 'me');
  if (s.cl <= 0 || s.ex <= 0) return finish(s, 'cancel');
  if (s.bo <= 0) return finish(s, 'fired');
  if (!s.team.length) return finish(s, 'alone');
  if (s.w > s.dl + 13) return finish(s, 'abort');
}
const HARA = ['powa', 'seku', 'drink', 'kasu', 'yell'];
function drawEvents(s) {
  s.q = s.q.filter(q => { if (q.w > s.w) return true; const e = EV[q.id]; if (!e.c || e.c(s)) s.inbox.push(q.id); return false; });
  let n = s.inbox.length >= 2 ? 0 : rnd(s) < .4 && !s.inbox.length ? 2 : 1;
  while (n-- > 0) {
    const P = Object.entries(EV).filter(([id, e]) => e.wt && !s.seen[id] && !(s.soft && HARA.includes(id)) && !s.inbox.includes(id) && (!TEAM.some(m => m.n === e.f) || here(s, TEAM.find(m => m.n === e.f).id)) && (!e.c || e.c(s)));
    if (!P.length) return; const W = ([id, e]) => { const k = riskOf(id); return e.wt * (k ? 1.3 : 1) * (e.cx ? (s.w - (s.cxw || 0) >= 5 ? 5 : .08) : 1); }; let r = rnd(s) * sum(P.map(W));
    const id = (P.find(p => (r -= W(p)) <= 0) || P[0])[0], k = riskOf(id);
    if (k && rnd(s) > RW[s.pl.risk[k.id] || 0]) { s.seen[id] = s.w; s.saved = (s.saved || 0) + 1; s.cl = clamp(s.cl + 1.5); s.ord = clamp(s.ord + 5); (s.quiet ??= []).push(`リスク「${k.n}」の兆しがあったが、備えのおかげで大事にならなかった。`); continue; }
    if (EV[id].cx) s.cxw = s.w; s.inbox.push(id);
  }
}
// 次に見せる知らせ。先の判断で成り立たなくなったものは捨てる
function peek(s) {
  while (s.inbox.length) { const e = EV[s.inbox[0]]; if (e && (!e.wt || !e.c || e.c(s)) && (!TEAM.some(m => m.n === e.f) || !e.wt || here(s, TEAM.find(m => m.n === e.f).id))) return s.inbox[0]; s.inbox.shift(); }
  return null;
}
const evText = (s, x) => typeof x === 'function' ? x(s) : x;
function choose(s, i) {
  const id = s.inbox.shift(), e = EV[id], c = e.o[i], r = { ...(typeof c.go === 'function' ? c.go(s) : c.go) };
  s.seen[id] = s.w; const k = riskOf(id), lv = k ? s.pl.risk[k.id] || 0 : -1;
  if (lv > 0) for (const x of ['work', 'unpaid', 'cost', 'hb', 'amb']) if (r[x] > 0) r[x] = Math.round(r[x] * .5);
  // 起きたリスクそのものの影響。備えが薄いほど大きい
  if (lv === 0) { s.hits++; r.work = (r.work || 0) + 8; r.h = (r.h || 0) + 2; } else if (lv === 1) r.work = (r.work || 0) + 2;
  const risk = k ? { n: k.n, lv } : null, note = NOTE[id];
  const chips = apply(s, { ...r });
  s.log.push({ w: s.w, id, t: e.t, c: c.t, r: r.r }); if (id === 'closing') finish(s, 'release'); if (s.over) return { r: r.r, chips, risk, note };
  const L = []; checkEnd(s, L); return { r: r.r + (L.length ? ' ' + L.join(' ') : ''), chips, risk, note };
}
function finish(s, why) {
  if (s.over) return; const S = SCEN.find(x => x.id === s.sc), ok = why === 'release', late = Math.max(0, s.w - 1 - s.dl);
  const inc = Math.round(s.hb * .75 + s.kb), pen = penalty(s); let dmg = 0;
  if (ok && inc > 22 / S.bug) dmg = s.price * (has(s, 'cap') ? .05 : .14) * (s.n.back ? .5 : 1);
  const wait = ok && s.ct.form !== 'jun' && !has(s, 'dee') && s.cl < 60 ? Math.round(80 + (60 - s.cl) * 5) : 0;
  s.coq[3] = ok ? Math.round(dmg + inc * 9) : 0;
  const rev = ok ? revenue(s) : why === 'cancel' ? revenue(s) * (s.ct.form === 'jun' ? .8 : .3) * Math.min(1, truePct(s) / 60) : revenue(s) * truePct(s) / 100 * .8;
  const profit = Math.round(rev - s.cost - pen - dmg - wait), mg = profit / Math.max(1, rev), mo = avg(s, 'mo');
  const grow = s.team.length ? sum(s.team.map(m => sum(Object.keys(SK).map(k => m.sk[k] - m.sk0[k])))) : 0;
  const P = [['納期', 20, ok ? clamp(20 - late * 3, 0, 20) : 0], ['品質', 20, ok ? clamp(22 - inc * .75 * S.bug, 0, 20) : 0], ['利益', 20, clamp(5 + mg * 90, 0, 20)],
    ['顧客', 15, ok ? clamp((s.cl + s.ex) / 2 / 5, 0, 15) : 0], ['チーム', 15, clamp(mo / 7 + Math.min(4, grow * .5) - s.quits * 4, 0, 15)], ['自分', 10, clamp((s.hp + s.me) / 15 - s.downs * 4, 0, 10)]].map(([n, m, v]) => { const M2 = ['納期', '品質', '利益'].includes(n) ? (n === s.pl.pri ? 28 : 16) : m; return [n, M2, Math.round(v / m * M2)]; });
  s.over = { ka: areaScores(s, { why, late, inc, profit, rev }), why, late, inc, profit, rev: Math.round(rev), pen: Math.round(pen), dmg: Math.round(dmg), wait, P, score: sum(P.map(p => p[2])) }; s.inbox = [];
}
