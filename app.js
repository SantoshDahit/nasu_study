/* नासु तयारी: hash-routed single page. Content comes from data/content.js (window.LESSONS), IQ from iq.js. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dev = v => String(v).replace(/\d/g, d => '०१२३४५६७८९'[d]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const iso = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const addD = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
const gap = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
/* BS dates for 2083-2084: first AD day of each BS month (checked against two calendar libraries) */
const BM = ['वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'];
const B0 = ['2026-11-17', '2026-12-16', '2027-01-15', '2027-02-13', '2027-03-15', '2027-04-14', '2027-05-15', '2027-06-15', '2027-07-17', '2027-08-17', '2027-09-17', '2027-10-17', '2027-11-16', '2027-12-16', '2028-01-14', '2028-02-13', '2028-03-14', '2028-04-13', '2028-05-14'].map((d, i) => [d, 2083 + Math.floor((i + 7) / 12), (i + 7) % 12]);
const bsAt = s => { let k = -1; B0.forEach((b, i) => { if (b[0] <= s) k = i; }); return k < 0 || k === B0.length - 1 ? null : [k, gap(B0[k][0], s) + 1]; };
const bs = s => { const a = s && bsAt(s); return a ? BM[B0[a[0]][2]] + ' ' + dev(a[1]) : ''; };
const bsOr = s => bs(s) || dev(s);

/* ---------- state ---------- */
const KEY = 'nasu_v1';
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
const init = () => { S = Object.assign({ start: iso(), exam: null, gk: '', iq: '', pre: [], best: {}, srs: {}, days: {}, tasks: {}, exams: [], cur: null }, S); };
init();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('ब्राउजरले प्रगति सुरक्षित गर्न दिएन'); } };
const today = iso;
/* a shared link can carry a date and book names: ?exam=2027-02-04&gk=...&iq=... */
{ const q = new URLSearchParams(location.search), e = q.get('exam'); if (/^\d{4}-\d\d-\d\d$/.test(e || '') && bsAt(e)) { S.exam = e; S.start = iso(); } for (const k of ['gk', 'iq']) if (q.get(k)) S[k] = q.get(k).slice(0, 80); if (location.search) { save(); history.replaceState(null, '', location.pathname + location.hash); } }
const tally = () => { S.days[today()] = (S.days[today()] || 0) + 1; };

/* ---------- content ---------- */
const ALL = window.LESSONS || [], GK = ALL.filter(l => l.id[0] === 'g'), WR = ALL.filter(l => l.id[0] === 's');
const UN = { '1.1': ['ब्रह्माण्ड र पृथ्वी', 1], '1.2': ['विश्वको भूगोल', 2], '1.3': ['नेपालको भूगोल', 4], '1.4': ['विश्वको इतिहास', 1], '1.5': ['नेपालको इतिहास', 2], '1.6': ['समाज र संस्कृति', 4], '1.7': ['आर्थिक अवस्था', 3], '1.8': ['विज्ञान र स्वास्थ्य', 3], '1.9': ['वातावरण', 3], '1.10': ['अन्तर्राष्ट्रिय सम्बन्ध', 2], '1.11': ['समसामयिक', 5], '2.1': ['शाब्दिक तर्क', 6], '2.2': ['सङ्ख्यात्मक तर्क', 8], '2.3': ['अशाब्दिक तर्क', 6] };
const QB = {}; // question id -> question
for (const l of ALL) l.cards.forEach((c, i) => c.q.forEach((q, j) => { q.id = `${l.id}.${i}.${j}`; q.unit = l.unit; q.n = l.n; QB[q.id] = q; }));
const GRP = [
  { n: 'भूगोल', c: 'var(--q-b)', u: ['1.1', '1.2', '1.3'] }, { n: 'इतिहास', c: 'var(--q-r)', u: ['1.4', '1.5'] },
  { n: 'समाज र अर्थतन्त्र', c: '#f2711c', u: ['1.6', '1.7'] }, { n: 'विज्ञान र वातावरण', c: 'var(--q-g)', u: ['1.8', '1.9'] },
  { n: 'विश्व र समसामयिक', c: 'var(--q-v)', u: ['1.10', '1.11'] }];
const SEC = [{ n: 'खण्ड क', full: 'नेपालको अवस्था · ३५ अङ्क', c: 'var(--q-b)', ids: ['s01', 's02', 's03', 's04'] }, { n: 'खण्ड ख', full: 'संविधान र सरकार · ३५ अङ्क', c: 'var(--q-r)', ids: ['s05', 's06', 's07', 's08'] }, { n: 'खण्ड ग', full: 'सार्वजनिक सेवा · ३० अङ्क', c: 'var(--q-g)', ids: ['s09', 's10', 's11'] }];
const gcol = u => (GRP.find(g => g.u.includes(u)) || { c: 'var(--q-y)' }).c;
const best = (id, i) => S.best[id + '.' + i];
/* lesson score: average of the best score of each card; a card not yet tried counts as 0 */
const score = l => { const b = l.cards.map((_, i) => best(l.id, i)); return b.every(v => v == null) ? null : Math.round(b.reduce((a, v) => a + (v || 0), 0) / b.length); };
const iqScore = id => S.best['iq.' + id];
const passed = v => v != null && v >= 80;
const due = () => Object.keys(S.srs).filter(id => QB[id] && S.srs[id].d <= today());
const unitDone = u => { if (u[0] === '1') { const ls = GK.filter(l => l.unit === u); return ls.length > 0 && ls.every(l => passed(score(l))); } const g = IQ.groups.find(g => g.unit === u); return IQ.types.filter(t => t.g === g.id).every(t => passed(iqScore(t.id))); };
const sc = v => `<span class="sc${passed(v) ? ' g' : ''}">${v == null ? '–' : dev(v) + '%'}</span>`;

/* ---------- toast ---------- */
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2600); }

/* ---------- quiz: one question at a time ---------- */
const IV = [1, 2, 4, 8, 16]; // days until a missed question returns, per correct review
function grade(q, ok, inReview) {
  tally(); if (!QB[q.id]) return;
  const r = S.srs[q.id];
  if (!ok) S.srs[q.id] = { b: 0, d: addD(today(), 1) };
  else if (r && inReview) { if (r.b >= IV.length - 1) delete S.srs[q.id]; else S.srs[q.id] = { b: r.b + 1, d: addD(today(), IV[r.b + 1]) }; }
}
const isPic = q => q.o[0].startsWith('<svg');
const optHTML = (q, ord) => `<div class="opts${isPic(q) ? ' pics' : ''}">${ord.map((k, i) => `<button type="button" data-k="${k}"><b>${'ABCD'[i]}</b>${isPic(q) ? q.o[k] : `<span>${esc(q.o[k])}</span>`}</button>`).join('')}</div>`;
function quiz(el, qs, { review = false, done, again } = {}) {
  let i = 0, right = 0; const miss = [];
  const show = () => {
    const q = qs[i], ord = shuf([0, 1, 2, 3]);
    el.innerHTML = `<div class="qtop"><span>प्रश्न ${dev(i + 1)} / ${dev(qs.length)}</span><span>सही ${dev(right)}</span></div><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div><p class="qp">${esc(q.q)}</p>${q.svg || ''}${optHTML(q, ord)}<div aria-live="polite"></div>`;
    $$('.opts button', el).forEach(b => b.onclick = () => {
      const ok = +b.dataset.k === q.a; if (ok) right++; else miss.push(q);
      grade(q, ok, review); save();
      $$('.opts button', el).forEach(x => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
      const f = el.lastElementChild; f.innerHTML = `<div class="fb${ok ? '' : ' no'}"><b>${ok ? 'सही!' : 'मिलेन'}</b>${esc(q.x)}</div><div class="row"><button type="button" class="pri">${i + 1 < qs.length ? 'अर्को प्रश्न' : 'नतिजा हेर्नुहोस्'}</button></div>`;
      const n = $('.pri', f); n.onclick = () => { i++; i < qs.length ? show() : end(); }; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
    });
  };
  const end = () => {
    const p = Math.round(right / qs.length * 100); if (done) done(p); save(); chrome();
    el.innerHTML = `<div class="res"><b class="big">${dev(right)} / ${dev(qs.length)}</b><p class="mut">${p === 100 ? 'सबै मिल्यो।' : p >= 80 ? 'राम्रो। यो खण्ड पूरा भयो।' : '८०% पुर्‍याउन माथिको तालिका एक पटक फेरि पढ्नुहोस्।'}</p><div class="row">${miss.length ? `<button type="button" class="m">छुटेका ${dev(miss.length)} फेरि गर्ने</button>` : ''}<button type="button" class="pri a">${again ? 'नयाँ प्रश्न' : 'फेरि गर्ने'}</button></div></div>`;
    $('.a', el).onclick = () => quiz(el, again ? again() : shuf(qs), { review, done, again });
    const m = $('.m', el); if (m) m.onclick = () => quiz(el, shuf(miss), { review });
  };
  show();
}

/* ---------- course screens (lessons, written, iq share one layout) ---------- */
const head = (v, h, p) => `<div class="shead v-${v}"><h2>${h}</h2><p>${p}</p></div>`;
const shell = (v, h, p, list, panel, open) => `<section class="band"><div class="wrap">${head(v, h, p)}<div class="lgrid"><div class="ulist">${list}</div><article class="card panel${open ? ' open' : ''}" id="panel">${panel}</article></div></div></section>`;
const shbar = (v, t) => `<div class="shbar"><a class="btn" href="#${v}" aria-label="बन्द गर्ने">✕</a><span>${esc(t)}</span></div>`;

function course(v, ls, groups, id, ci, h, p) {
  const l = ls.find(x => x.id === id) || ls.find(x => !passed(score(x))) || ls[0];
  if (!l) return $('#app').innerHTML = `<section class="band"><div class="wrap">${head(v, h, p)}<div class="card">यो खण्डको सामग्री अझै थपिएको छैन।</div></div></section>`;
  const list = groups.map(g => `<div class="ugrp" style="--c:${g.c}"><b>${g.n}</b>${g.sub}</div>` + g.ls.map(x => `<a href="#${v}/${x.id}"${x === l ? ' class="on" aria-current="true"' : ''}><span><small>${x.small}</small>${esc(x.n)}</span>${sc(score(x))}</a>`).join('')).join('');
  const i = Math.min(Math.max(+ci || 0, 0), l.cards.length - 1), c = l.cards[i], k = ls.indexOf(l), col = groups.find(g => g.ls.includes(l)).c;
  const go = (a, b) => `#${v}/${a}/${b}`;
  const prev = i > 0 ? [go(l.id, i - 1), l.cards[i - 1].t] : k > 0 ? [go(ls[k - 1].id, ls[k - 1].cards.length - 1), ls[k - 1].n] : null;
  const next = i < l.cards.length - 1 ? [go(l.id, i + 1), l.cards[i + 1].t, 'अर्को खण्ड'] : k < ls.length - 1 ? [go(ls[k + 1].id, 0), ls[k + 1].n, 'अर्को पाठ'] : null;
  const m = c.model;
  const panel = shbar(v, l.n) + `<p class="mut">${l.small}</p><h3>${esc(l.n)}</h3><p class="mut">${esc(l.en)}</p><div class="sum"><span>${esc(l.sum)}</span></div>
  <div class="idx" aria-label="यस पाठका खण्ड">${l.cards.map((x, j) => `<button type="button" data-go="${go(l.id, j)}" class="${j === i ? 'on' : passed(best(l.id, j)) ? 'ok' : ''}"${j === i ? ' aria-current="true"' : ''}>${dev(j + 1)}. ${esc(x.t)}</button>`).join('')}</div>
  <div class="pkf" style="--c:${col}"><p class="n">खण्ड ${dev(i + 1)} / ${dev(l.cards.length)} · ${esc(c.en)}</p><h3>${esc(c.t)}</h3>
  ${(c.facts || []).length ? `<table class="facts"><tbody>${c.facts.map(f => `<tr><th scope="row">${esc(f[0])}</th><td><span>${esc(f[1])}</span></td></tr>`).join('')}</tbody></table>` : ''}
  <ul class="pts">${c.pts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  ${c.tip ? `<p class="tip"><b>याद राख्ने:</b> ${esc(c.tip)}</p>` : ''}
  ${(c.facts || []).length ? '<div class="row" style="margin-bottom:16px"><button type="button" class="soft" id="cov" aria-pressed="false">उत्तर छोपेर सम्झने</button></div>' : ''}
  ${m ? `<div class="model" style="margin-bottom:18px"><p class="mut">सम्भावित प्रश्न · ${dev(m.marks)} अङ्क · ${m.marks === 10 ? '१५' : '७'} मिनेट</p><p class="qq1">${esc(m.q)}</p><div class="row"><button type="button" class="pri" id="wt">समय सुरु गरी लेख्ने</button><button type="button" id="wo">बुँदा हेर्ने</button><button type="button" id="wa">नमुना उत्तर हेर्ने</button><span class="tm" id="wtm" role="timer"></span></div><div id="wox" hidden><ol>${m.outline.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div><div class="ans" id="wax" hidden style="margin-top:14px">${m.ans.split(/\n+/).map(x => `<p>${esc(x)}</p>`).join('')}</div></div>` : ''}
  <div class="quiz" id="qz"></div></div>
  <div class="lnav">${prev ? `<a class="btn" href="${prev[0]}"><small>अघिल्लो</small>${esc(prev[1])}</a>` : ''}${next ? `<a class="btn nx" href="${next[0]}"><small>${next[2]}</small>${esc(next[1])}</a>` : ''}</div>
  ${(l.src || []).length ? `<details class="srcs"><summary>तथ्य कहाँबाट जाँचिएको हो${l.asof ? ` (${dev(l.asof)} सम्म)` : ''}</summary>${l.src.map(u => `<div><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 80))}</a></div>`).join('')}</details>` : ''}`;
  $('#app').innerHTML = shell(v, h, p, list, panel, !!id);
  const ix = $('.idx'), on = $('.idx .on'); ix.scrollLeft = on.offsetLeft - ix.offsetLeft - 16;
  const z = $('#qz'), b = best(l.id, i);
  z.innerHTML = `<h4>यस खण्डका ${dev(c.q.length)} प्रश्न</h4><p class="mut" style="margin-bottom:12px">${b == null ? 'पढिसकेपछि आफूलाई जाँच्नुहोस्।' : `अहिलेसम्मको उत्तम: ${dev(b)}%`}</p><button type="button" class="pri">प्रश्न सुरु गर्ने</button>`;
  $('.pri', z).onclick = () => quiz(z, shuf(c.q), { done: pct => { const key = l.id + '.' + i; S.best[key] = Math.max(S.best[key] || 0, pct); const row = $('.ulist .on .sc'); if (row) row.outerHTML = sc(score(l)); if (passed(pct)) $$('.idx button')[i].classList.add('ok'); } });
  const cv = $('#cov'), pk = $('.pkf'); if (cv) { cv.onclick = () => { const on = pk.classList.toggle('cover'); cv.setAttribute('aria-pressed', on); cv.textContent = on ? 'सबै देखाउने' : 'उत्तर छोपेर सम्झने'; $$('.facts td').forEach(t => t.classList.remove('s')); }; $('.facts').onclick = e => { const t = e.target.closest('td'); if (t) t.classList.toggle('s'); }; }
  if (m) {
    const tg = (a, b) => $(a).onclick = () => { $(b).hidden = !$(b).hidden; }; tg('#wo', '#wox'); tg('#wa', '#wax');
    $('#wt').onclick = () => { const end = Date.now() + (m.marks === 10 ? 15 : 7) * 6e4; $('#wt').textContent = 'फेरि सुरु गर्ने'; clock(() => { const el = $('#wtm'); if (!el) return false; const s = Math.max(0, Math.round((end - Date.now()) / 1000)); el.textContent = s ? mmss(s) : 'समय सकियो'; return s > 0; }); };
  }
}
let ck; function clock(f) { clearInterval(ck); if (f()) ck = setInterval(() => { if (!f()) clearInterval(ck); }, 500); }
const mmss = s => dev(String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'));

const V = {};
V.lessons = (id, i) => {
  GK.forEach(l => l.small = `एकाइ ${dev(l.unit)} · परीक्षामा ${dev(UN[l.unit][1])} प्रश्न`);
  course('lessons', GK, GRP.map(g => ({ ...g, sub: `${dev(g.u.reduce((a, u) => a + UN[u][1], 0))} प्रश्न`, ls: GK.filter(l => g.u.includes(l.unit)) })).filter(g => g.ls.length), id, i, 'सामान्य ज्ञानका पाठ', 'क्रमैसँग जानुहोस्। हरेक खण्ड पढ्नुहोस् र त्यहीँ प्रश्न गर्नुहोस्। ८०% आएपछि अर्को पाठमा जानुहोस्।');
};
V.written = (id, i) => {
  WR.forEach(l => l.small = `दोस्रो पत्र · ${dev(l.unit)}`);
  course('written', WR, SEC.map(g => ({ ...g, sub: g.full, ls: WR.filter(l => g.ids.includes(l.id)) })).filter(g => g.ls.length), id, i, 'लिखित परीक्षा: दोस्रो पत्र', 'पहिलो पत्रपछि सुरु गर्नुहोस्। पहिले आफैँ हातले लेख्नुहोस्, अनि बुँदा र नमुना उत्तरसँग दाँज्नुहोस्।');
};
V.iq = id => {
  const t = IQ.types.find(x => x.id === id) || IQ.types.find(x => !passed(iqScore(x.id))) || IQ.types[0], gc = { v: 'var(--q-b)', n: 'var(--q-g)', f: 'var(--q-v)' };
  const list = IQ.groups.map(g => `<div class="ugrp" style="--c:${gc[g.id]}"><b>${g.n}</b>${dev(g.qn)} प्रश्न</div>` + IQ.types.filter(x => x.g === g.id).map(x => `<a href="#iq/${x.id}"${x === t ? ' class="on" aria-current="true"' : ''}><span><small>${x.en}</small>${x.n}</span>${sc(iqScore(x.id))}</a>`).join('')).join('');
  const k = IQ.types.indexOf(t), nx = IQ.types[k + 1], pv = IQ.types[k - 1], ex = IQ.make(t.id);
  $('#app').innerHTML = shell('iq', 'IQ अभ्यास', 'पहिलो पत्रका ५० मध्ये २० प्रश्न यहीँबाट आउँछन्। तरिका पढ्नुहोस्, अनि दिनहुँ ३० मिनेट गर्नुहोस्। प्रश्न हरेक पटक नयाँ बन्छन्।', list,
    shbar('iq', t.n) + `<p class="mut">${t.en}</p><h3>${t.n}</h3><div class="pkf" style="--c:${gc[t.g]};margin-top:16px"><h4 style="margin-bottom:10px">कसरी गर्ने</h4><ul class="pts">${t.how.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h4>उदाहरण</h4><p class="qp" style="margin:6px 0">${esc(ex.q)}</p>${ex.svg || ''}<div class="fb" style="margin:10px 0 18px">${isPic(ex) ? ex.o[0] : `<b>उत्तर: ${esc(ex.o[0])}</b>`}${esc(ex.x)}</div><div class="quiz" id="qz"><h4>१० नयाँ प्रश्न</h4><p class="mut" style="margin-bottom:12px">${iqScore(t.id) == null ? 'परीक्षामा एउटा प्रश्नलाई ५४ सेकेन्ड मात्र मिल्छ।' : 'अहिलेसम्मको उत्तम: ' + dev(iqScore(t.id)) + '%'}</p><button type="button" class="pri">अभ्यास सुरु गर्ने</button></div></div><div class="lnav">${pv ? `<a class="btn" href="#iq/${pv.id}"><small>अघिल्लो</small>${pv.n}</a>` : ''}${nx ? `<a class="btn nx" href="#iq/${nx.id}"><small>अर्को</small>${nx.n}</a>` : ''}</div>`, !!id);
  /* small pools (analogy, relations) can repeat: keep the ten as different as possible */
  const ten = () => { const m = new Map(); for (let n = 0; m.size < 10 && n < 120; n++) { const q = IQ.make(t.id); m.set(q.q + (q.svg || '') + (isPic(q) || t.id === 'oddword' || t.id === 'oddnum' ? q.o[0] : ''), q); } return [...m.values()]; };
  $('#qz .pri').onclick = () => quiz($('#qz'), ten(), { again: ten, done: p => { S.best['iq.' + t.id] = Math.max(iqScore(t.id) || 0, p); const r = $('.ulist .on .sc'); if (r) r.outerHTML = sc(iqScore(t.id)); } });
};

/* ---------- my preparation: exam date + own books -> weekly read-then-test list ---------- */
const NOTICE = '2027-02-06'; // Paper I date in the 2083/84 notice summary (Magh 23)
/* first-paper and IQ books seen in Nepali bookshops, December 2026; any other book can be typed */
const BOOKS = {
  gk: ['नायब सुब्बा परीक्षा सारथि प्रथम चरण', 'नायब सुब्बा परीक्षा दर्पण प्रथम पत्र', 'नायब सुब्बा सफलता गुरु प्रथम चरण', 'नायब सुब्बा सुमार्गदर्शन प्रथम पत्र', 'नासुज गुरु नायब सुब्बा प्रथम पत्र', 'नायब सुब्बा मार्गदर्शन २५ सेट प्रथम चरण', 'नायब सुब्बा नमुना प्रश्नोत्तर सङ्ग्रह प्रथम पत्र'],
  iq: ['बौद्धिक परीक्षण IQ', 'शाखा अधिकृत IQ विधि', 'A Modern Approach to Verbal & Non-Verbal Reasoning'],
};
const bookPick = (k, t) => { const v = S[k], o = v && !BOOKS[k].includes(v); return `<label>${t}<select id="b-${k}"><option value="">किताब छैन</option>${BOOKS[k].map(b => `<option${b === v ? ' selected' : ''}>${esc(b)}</option>`).join('')}<option value="*"${o ? ' selected' : ''}>अर्को किताब (नाम लेख्ने)</option></select></label><input id="o-${k}" class="ob" maxlength="80" value="${o ? esc(v) : ''}" placeholder="किताबको नाम लेख्नुहोस्" aria-label="${t}: किताबको नाम" autocomplete="off"${o ? '' : ' hidden'}>`; };
const bookVal = k => { const v = $('#b-' + k).value; return v === '*' ? $('#o-' + k).value.trim() : v; };
const items = () => [...GK.map(l => ({ id: l.id, k: 'gk', t: l.n, h: '#lessons/' + l.id, v: score(l) })), ...IQ.types.map(t => ({ id: 'iq.' + t.id, k: 'iq', t: 'IQ: ' + t.n, h: '#iq/' + t.id, v: iqScore(t.id) }))];
const booked = t => !S[t.k] || !!S.tasks['b.' + t.id]; // nothing to read when no book is set
const full = t => t.k === 'x' ? t.d || !!S.tasks[t.id] : booked(t) && passed(t.v);
/* lessons and IQ fill the first three quarters, mock tests and revision the rest; finished items drop out on a re-plan */
function plan() {
  const end = S.exam && S.exam >= today() ? S.exam : addD(S.start, 48), n = Math.max(1, Math.ceil((gap(S.start, end) + 1) / 7)), rev = n > 2 ? Math.max(1, Math.round(n / 4)) : 0, L = Math.max(1, n - rev), w = Array.from({ length: n }, () => []);
  const it = items().filter(t => !S.pre.includes(t.id));
  for (const k of ['gk', 'iq']) { const a = it.filter(t => t.k === k); a.forEach((t, i) => w[Math.floor(i * L / a.length)].push(t)); }
  return w.map((a, i) => {
    const from = addD(S.start, i * 7), to = i === n - 1 ? end : addD(S.start, i * 7 + 6), c = i >= L ? 3 : i >= 1 ? 1 : 0, did = S.exams.filter(x => x.d >= from && x.d <= to).length;
    for (let k = 0; k < c; k++) a.push({ k: 'x', id: `m${from}.${k}`, t: 'नमुना परीक्षा' + (c > 1 ? ' ' + dev(k + 1) : ''), h: '#exam', d: did > k });
    if (i >= L) a.push({ k: 'x', id: 'r' + from, t: 'छुटेका प्रश्न दोहोर्‍याउने', h: '#review' }, { k: 'x', id: 'c' + from, t: 'समसामयिक फेरि पढ्ने', h: '#lessons/g16' });
    return { a, from, to };
  });
}
const replan = () => { S.start = today(); S.pre = items().filter(full).map(t => t.id); };
const taskRow = t => t.k === 'x'
  ? `<li class="${full(t) ? 'd' : ''}"><a class="tn" href="${t.h}">${esc(t.t)}</a><label class="bk"><input type="checkbox" data-t="${t.id}"${full(t) ? ' checked' : ''}${t.d ? ' disabled' : ''}>सकियो</label></li>`
  : `<li class="${full(t) ? 'd' : ''}"><a class="tn" href="${t.h}">${esc(t.t)}</a>${S[t.k] ? `<label class="bk"><input type="checkbox" data-t="b.${t.id}"${booked(t) ? ' checked' : ''}>किताब पढेँ</label>` : ''}<a class="qs${passed(t.v) ? ' g' : ''}" href="${t.h}">${t.v == null ? 'प्रश्न गर्ने' : dev(t.v) + '%'}</a></li>`;
V.plan = () => {
  const w = plan(), all = w.flatMap(x => x.a), dn = all.filter(full).length, ni = Math.max(0, w.findIndex(x => today() <= x.to)), late = w.slice(0, ni).flatMap(x => x.a).filter(t => t.k !== 'x' && !full(t)), left = S.exam ? gap(today(), S.exam) : null;
  const at = bsAt(S.exam || NOTICE), ms = B0.slice(0, -1).map((b, i) => i).filter(i => B0[i + 1][0] > today()), days = k => gap(B0[k][0], B0[k + 1][0]);
  const dopt = (k, d) => Array.from({ length: days(k) }, (_, i) => `<option value="${i + 1}"${i + 1 === d ? ' selected' : ''}>${dev(i + 1)}</option>`).join('');
  const mk = at && ms.includes(at[0]) ? at[0] : ms[0], books = [S.gk, S.iq].filter(Boolean);
  const form = `<div class="card setup" id="setup"${S.exam && left >= 0 ? ' hidden' : ''}><h3>${S.exam && left < 0 ? 'अर्को परीक्षाको मिति राख्नुहोस्' : 'आफ्नो तयारी मिलाउनुहोस्'}</h3>
   <div class="sg"><fieldset><legend>परीक्षा मिति</legend><div class="row"><select id="dm" aria-label="महिना">${ms.map(i => `<option value="${i}"${i === mk ? ' selected' : ''}>${dev(B0[i][1])} ${BM[B0[i][2]]}</option>`).join('')}</select><select id="dd" aria-label="गते">${dopt(mk, at ? at[1] : 1)}</select></div><p class="mut">${today() <= NOTICE ? '२०८३/८४ को सूचनाअनुसार पहिलो पत्र माघ २३ मा छ। आफ्नो प्रवेशपत्र हेरेर मिलाउनुहोस्।' : 'आफ्नो प्रवेशपत्रको मिति राख्नुहोस्।'}</p></fieldset>
   <fieldset><legend>तपाईंका किताब (ऐच्छिक)</legend>${bookPick('gk', 'सामान्य ज्ञान')}${bookPick('iq', 'IQ')}<p class="mut">किताब छाने हरेक पाठमा “किताब पढेँ” चिनो थपिन्छ।</p></fieldset></div>
   <div class="row"><button type="button" class="pri" id="ok">योजना बनाउने</button>${S.exam && left >= 0 ? '<button type="button" id="no">रद्द गर्ने</button>' : ''}</div></div>`;
  const sumr = S.exam && left >= 0 ? `<div class="card psum"><div class="pd"><b>${dev(left)}</b><span>दिन बाँकी</span></div><div class="pi"><h3>परीक्षा: ${bsOr(S.exam)}</h3><p class="mut">${books.length ? books.map(esc).join(' · ') : 'किताब राखिएको छैन'}</p><div class="bar" role="img" aria-label="${dev(all.length)} मध्ये ${dev(dn)} काम सकियो"><i style="width:${all.length ? dn / all.length * 100 : 0}%"></i></div><p class="mut">${dev(all.length)} मध्ये ${dev(dn)} काम सकियो</p></div><div class="pb"><button type="button" class="soft" id="ed">मिति र किताब फेर्ने</button><button type="button" id="sh">लिङ्क साझा गर्ने</button></div></div>` : '';
  const c = w[ni], wk = (x, i) => `<details class="card wkd"><summary><span><b>हप्ता ${dev(i + 1)}</b> <small class="mut">${bsOr(x.from)} – ${bsOr(x.to)}</small></span><span class="sc${x.a.every(full) ? ' g' : ''}">${dev(x.a.filter(full).length)}/${dev(x.a.length)}</span></summary><ul class="tl">${x.a.map(taskRow).join('')}</ul></details>`;
  const how = books.length ? 'किताबमा पढ्नुहोस्, चिनो लगाउनुहोस्, अनि यहाँ प्रश्न गर्नुहोस्। ८०% आए पूरा।' : 'पाठ पढ्नुहोस् र प्रश्न गर्नुहोस्। ८०% आए पूरा।';
  $('#app').innerHTML = `<section class="band"><div class="wrap">${head('plan', 'मेरो तयारी', 'परीक्षा मिति र आफ्नो किताब छान्नुहोस्। हप्तैपिच्छे के पढ्ने र के जाँच्ने, यहीँ देखिन्छ।')}${sumr}${form}
  ${S.exam && left >= 0 ? `${late.length ? `<div class="card late"><div><h4>अघिल्ला हप्ताका ${dev(late.length)} काम बाँकी छन्</h4><p>बाँकी काम आजदेखि परीक्षासम्म फेरि बाँड्न सकिन्छ।</p></div><button type="button" class="pri" id="rp">फेरि मिलाउने</button></div>` : ''}
  <div class="card nowk"><h3>यो हप्ता</h3><p class="mut">${bsOr(c.from)} – ${bsOr(c.to)}। ${how}</p><ul class="tl">${c.a.map(taskRow).join('')}</ul></div><h3 class="oh">अरू हप्ता</h3><div class="stack" style="gap:10px">${w.map((x, i) => i === ni ? '' : wk(x, i)).join('')}</div>` : ''}</div></section>`;
  $$('[data-t]').forEach(b => b.onchange = () => { if (b.checked) S.tasks[b.dataset.t] = 1; else delete S.tasks[b.dataset.t]; save(); const y = scrollY, op = $$('.wkd').map(d => d.open), id = b.dataset.t; V.plan(); $$('.wkd').forEach((d, i) => d.open = op[i]); scrollTo(0, y); const f = $(`[data-t="${id}"]`); if (f) f.focus({ preventScroll: true }); });
  $('#dm').onchange = () => { const d = Math.min(+$('#dd').value, days(+$('#dm').value)); $('#dd').innerHTML = dopt(+$('#dm').value, d); };
  for (const k of ['gk', 'iq']) $('#b-' + k).onchange = e => { const o = $('#o-' + k); o.hidden = e.target.value !== '*'; if (!o.hidden) o.focus(); };
  $('#ok').onclick = () => { const e = addD(B0[+$('#dm').value][0], +$('#dd').value - 1); if (e < today()) return toast('यो मिति बितिसक्यो। अर्को मिति छान्नुहोस्।'); const ch = e !== S.exam; S.gk = bookVal('gk'); S.iq = bookVal('iq'); S.exam = e; if (ch) replan(); save(); V.plan(); scrollTo(0, 0); toast('योजना तयार छ'); };
  if ($('#ed')) $('#ed').onclick = () => { $('#setup').hidden = false; $('#dm').focus(); };
  if ($('#no')) $('#no').onclick = () => { $('#setup').hidden = true; };
  if ($('#rp')) $('#rp').onclick = () => { replan(); save(); V.plan(); toast('बाँकी काम फेरि बाँडियो'); };
  if ($('#sh')) $('#sh').onclick = async () => { const q = new URLSearchParams({ exam: S.exam }); if (S.gk) q.set('gk', S.gk); if (S.iq) q.set('iq', S.iq); const u = location.origin + location.pathname + '?' + q + '#plan'; try { await navigator.clipboard.writeText(u); toast('यो मिति र किताब भएको लिङ्क प्रतिलिपि भयो'); } catch (e) { prompt('लिङ्क प्रतिलिपि गर्नुहोस्', u); } };
};

/* ---------- review ---------- */
V.review = () => {
  const d = due(), all = Object.keys(S.srs).filter(id => QB[id]);
  $('#app').innerHTML = `<section class="band"><div class="wrap">${head('review', 'दोहोर्‍याइ', 'छुटेका प्रश्न १, २, ४, ८ र १६ दिनमा फर्किन्छन्। पाँच पटक मिलेपछि यहाँबाट हट्छन्।')}<div class="card"><div class="stats"><div><b>${dev(d.length)}</b><span>आज गर्ने</span></div><div><b>${dev(all.length)}</b><span>जम्मा छुटेका</span></div></div>
  ${all.length ? `<div class="quiz" id="qz"><div class="row">${d.length ? `<button type="button" class="pri" data-r="d">आजका ${dev(Math.min(20, d.length))} सुरु गर्ने</button>` : '<p>आजको दोहोर्‍याइ सकियो। बाँकी प्रश्न तोकिएको दिनमा आउँछन्।</p>'}<button type="button" data-r="a">छुटेका जुनसुकै अभ्यास गर्ने</button></div></div>` : '<p>अहिले छुटेको प्रश्न छैन। पाठ वा नमुना परीक्षामा नमिलेका प्रश्न यहाँ आफैँ आउँछन्।</p><div class="row" style="margin-top:14px"><a class="btn pri" href="#lessons">पाठमा जाने</a></div>'}</div></div></section>`;
  $$('[data-r]').forEach(b => b.onclick = () => quiz($('#qz'), shuf(b.dataset.r === 'd' ? d : all).slice(0, 20).map(id => QB[id]), { review: b.dataset.r === 'd' }));
};

/* ---------- mock exam: official question count per unit, 45 minutes, 20% off per wrong answer ---------- */
function build() {
  const out = [], used = new Set(S.seen || []);
  const take = (pool, n) => { const a = shuf(pool), f = a.filter(q => !used.has(q.id)); return f.concat(a.filter(q => used.has(q.id))).slice(0, n); };
  for (const u in UN) if (u[0] === '1') {
    const pool = GK.filter(l => l.unit === u).flatMap(l => l.cards.flatMap(c => c.q)), n = UN[u][1], n2 = Math.round(n * .4);
    const b = take(pool.filter(q => q.lv === 2), n2), a = take(pool.filter(q => q.lv === 1), n - b.length);
    out.push(...a.concat(b).map(q => ({ id: q.id, ord: shuf([0, 1, 2, 3]) })));
  }
  S.seen = [...(S.seen || []), ...out.map(q => q.id)].slice(-250);
  for (const g of IQ.groups) out.push(...IQ.set(g.id, g.qn).map(q => ({ iq: q, ord: shuf([0, 1, 2, 3]) })));
  return out;
}
const Q = e => e.iq || QB[e.id];
function mark(E) { let r = 0, w = 0, b = 0; const u = {}; E.qs.forEach((e, i) => { const q = Q(e), k = u[q.unit] = u[q.unit] || [0, 0]; k[1]++; if (E.ans[i] == null) b++; else if (E.ans[i] === q.a) { r++; k[0]++; } else w++; }); return { r, w, b, u, net: Math.round((r * 2 - w * .4) * 10) / 10 }; }
function submit() {
  const E = S.cur; if (!E || E.over) return; const m = mark(E);
  E.qs.forEach((e, i) => { if (E.ans[i] != null) grade(Q(e), E.ans[i] === Q(e).a, false); });
  E.over = 1; S.exams.push({ d: today(), net: m.net, r: m.r, w: m.w, b: m.b }); S.exams = S.exams.slice(-30); save(); if (view === 'exam') { V.exam(); scrollTo(0, 0); } else toast('नमुना परीक्षाको समय सकियो। नतिजा तयार छ।');
}
V.exam = () => {
  const E = S.cur; if (E && !E.qs.every(Q)) { S.cur = null; return V.exam(); }
  if (E && !E.over) {
    $('#app').innerHTML = `<section class="band" style="padding-top:16px"><div class="wrap"><h2 style="margin-bottom:12px">नमुना परीक्षा</h2><div class="ebar"><span class="tm" id="et" role="timer"></span><div class="bar"><i id="eb"></i></div><span id="en"></span><button type="button" class="pri" id="sub">बुझाउने</button></div>
    ${E.qs.map((e, i) => { const q = Q(e); return `<div class="card eq" id="q${i}"><p class="u">${dev(i + 1)}. ${UN[q.unit][0]}</p><p class="qp">${esc(q.q)}</p>${q.svg || ''}${optHTML(q, e.ord)}</div>`; }).join('')}<div class="row"><button type="button" class="pri" id="sub2">परीक्षा बुझाउने</button></div></div></section>`;
    const upd = () => { const n = E.ans.filter(a => a != null).length; $('#en').textContent = dev(n) + '/५०'; $('#eb').style.width = n * 2 + '%'; };
    E.qs.forEach((e, i) => { const bs = $$(`#q${i} .opts button`), pt = () => bs.forEach(b => { const on = E.ans[i] === +b.dataset.k; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }); pt(); bs.forEach(b => b.onclick = () => { E.ans[i] = E.ans[i] === +b.dataset.k ? null : +b.dataset.k; save(); pt(); upd(); }); });
    upd();
    let arm = 0; $('#sub').onclick = $('#sub2').onclick = ev => { const n = E.ans.filter(a => a == null).length; if (n && Date.now() - arm > 6000) { arm = Date.now(); ev.target.textContent = 'पक्का बुझाउने?'; toast(`${dev(n)} प्रश्न बाँकी छन्। बुझाउन फेरि थिच्नुहोस्।`); setTimeout(() => { if (ev.target.isConnected) ev.target.textContent = 'बुझाउने'; }, 6000); } else submit(); };
    return clock(() => { if (S.cur !== E || E.over) return false; const s = Math.max(0, Math.round((E.end - Date.now()) / 1000)), el = $('#et'); if (el) el.textContent = mmss(s); if (!s) { submit(); return false; } return true; });
  }
  let res = '';
  if (E) {
    const m = mark(E), ok = m.net >= 45;
    res = `<div class="card" style="margin-bottom:16px"><p class="mut">तपाईंको नतिजा</p><h3 style="color:var(--${ok ? 'ok' : 'no'})">${dev(m.net)} अङ्क: ${ok ? 'उत्तीर्ण' : 'उत्तीर्ण हुन ४५ चाहिन्छ'}</h3><p style="margin:6px 0 16px">सही ${dev(m.r)} × २ = ${dev(m.r * 2)}, गलत ${dev(m.w)} × ०.४ = −${dev(Math.round(m.w * 4) / 10)}, खाली ${dev(m.b)}।</p><h4>एकाइअनुसार</h4><div class="ubars">${Object.entries(m.u).map(([u, [a, n]]) => `<div><a href="${u[0] === '1' ? '#lessons/' + (GK.find(l => l.unit === u) || {}).id : '#iq'}">${UN[u][0]}</a><span class="bar"><i style="width:${a / n * 100}%"></i></span><em>${dev(a)}/${dev(n)}</em></div>`).join('')}</div>
    <details style="margin-top:18px"><summary>सबै उत्तर र व्याख्या हेर्ने</summary><div style="margin-top:12px">${E.qs.map((e, i) => { const q = Q(e), a = E.ans[i]; return `<div class="quiz eq"><p class="u">${dev(i + 1)}. ${UN[q.unit][0]} · ${a == null ? 'खाली' : a === q.a ? 'सही' : 'गलत'}</p><p class="qp">${esc(q.q)}</p>${q.svg || ''}${optHTML(q, e.ord).replace(/<button type="button" data-k="(\d)"/g, (_, k) => `<button type="button" disabled class="${+k === q.a ? 'ok' : +k === a ? 'no' : ''}"`)}<div class="fb${a === q.a ? '' : ' no'}">${esc(q.x)}</div></div>`; }).join('')}</div></details></div>`;
  }
  const missing = Object.keys(UN).filter(u => u[0] === '1' && !GK.some(l => l.unit === u));
  $('#app').innerHTML = `<section class="band"><div class="wrap">${head('exam', 'नमुना परीक्षा', 'पहिलो पत्रजस्तै: आधिकारिक पाठ्यक्रमले तोकेको एकाइगत प्रश्नसङ्ख्या, ४५ मिनेट र गलत उत्तरमा २०% कट्टा।')}${res}
  <div class="card" style="margin-bottom:16px"><div class="stats"><div><b>५०</b><span>प्रश्न</span></div><div><b>४५</b><span>मिनेट</span></div><div><b>१००</b><span>पूर्णाङ्क</span></div><div><b>४५</b><span>उत्तीर्णाङ्क</span></div></div><ul class="pl"><li>सही उत्तर +२, गलत उत्तर −०.४, खाली छोडे ०।</li><li>क्याल्कुलेटर चलाउन पाइँदैन। हिसाबका लागि कागज राख्नुहोस्।</li><li>पेज बन्द गरे पनि समय चलिरहन्छ।</li></ul><div class="row" style="margin-top:18px"><button type="button" class="pri" id="go"${missing.length ? ' disabled' : ''}>${E ? 'नयाँ परीक्षा सुरु गर्ने' : 'परीक्षा सुरु गर्ने'}</button></div></div>
  ${S.exams.length ? `<div class="card"><h4>पहिलेका नतिजा</h4><table class="hist"><thead><tr><th>मिति</th><th>अङ्क</th><th>सही</th><th>गलत</th><th>खाली</th></tr></thead><tbody>${S.exams.slice().reverse().map(x => `<tr><td>${bsOr(x.d)}</td><td><b>${dev(x.net)}</b></td><td>${dev(x.r)}</td><td>${dev(x.w)}</td><td>${dev(x.b)}</td></tr>`).join('')}</tbody></table></div>` : ''}</div></section>`;
  $('#go').onclick = () => { S.cur = { qs: build(), ans: Array(50).fill(null), end: Date.now() + 45 * 6e4 }; save(); V.exam(); scrollTo(0, 0); };
};

/* ---------- guide ---------- */
V.guide = () => {
  $('#app').innerHTML = `<section class="band"><div class="wrap">${head('guide', 'परीक्षाको जानकारी', 'ढाँचा, नियम र आधिकारिक स्रोत एकै ठाउँमा।')}<div class="stack">
  <div class="card"><h3>परीक्षाका चरण</h3><table class="facts"><tbody><tr><th scope="row">पहिलो चरण</th><td>सामान्य ज्ञान र बौद्धिक परीक्षण: ५० प्रश्न, १०० अङ्क, ४५ मिनेट, उत्तीर्णाङ्क ४५</td></tr><tr><th scope="row">दोस्रो चरण: दोस्रो पत्र</th><td>समसामयिक अध्ययन र सार्वजनिक सेवा व्यवस्थापन: १०० अङ्क, २ घण्टा ३० मिनेट, उत्तीर्णाङ्क ४०</td></tr><tr><th scope="row">दोस्रो चरण: तेस्रो पत्र</th><td>सेवा समूहसम्बन्धी विषय: १०० अङ्क, २ घण्टा ३० मिनेट, उत्तीर्णाङ्क ४०</td></tr><tr><th scope="row">अन्तिम चरण</th><td>कम्प्युटर सीप परीक्षण १० अङ्क (१५ मिनेट) र अन्तर्वार्ता ३० अङ्क</td></tr></tbody></table><p>पहिलो चरण छनोट मात्र हो। यसको अङ्क अन्तिम नतिजामा जोडिँदैन।</p></div>
  <div class="note"><b>मिति जाँच्नुहोस्।</b> २०८३/८४ को सूचनाअनुसार अप्राविधिक नायब सुब्बाको पहिलो पत्र माघ २३, बिहान ११ बजे छ। प्रवेशपत्रको मिति हेरेर <a href="#plan">मेरो तयारी</a> मा राख्नुहोस्।</div>
  <div class="g2"><div class="card"><h4>परीक्षाको दिन</h4><ul><li>सुरुमा आउने प्रश्न गर्नुहोस्, अड्किए छोडेर अघि बढ्नुहोस्।</li><li>२५ मिनेट सामान्य ज्ञान र IQ को पहिलो फेरो, बाँकी २० मिनेट छुटेकालाई।</li><li>एक वा दुई विकल्प हटाउन सके अनुमान गर्नु फाइदाजनक हुन्छ।</li><li>उत्तरपुस्तिका र प्रश्नपत्रको निर्देशन पहिले पढ्नुहोस्।</li></ul></div>
  <div class="card"><h4>आधिकारिक र थप स्रोत</h4><ul><li><a href="https://psc.gov.np" target="_blank" rel="noopener">लोक सेवा आयोग</a>: सूचना र पाठ्यक्रम</li><li><a href="https://media.edusanjal.com/u/loksewa-subba-first-paper.pdf" target="_blank" rel="noopener">पहिलो पत्रको पाठ्यक्रम (PDF)</a></li><li><a href="https://media.edusanjal.com/u/lok-sewa-subba-second-paper.pdf" target="_blank" rel="noopener">दोस्रो र तेस्रो पत्रको पाठ्यक्रम (PDF)</a></li><li><a href="https://www.educatenepal.com/articles/detail/lok-sewa-old-exam-questions-and-answer-for-assistant-and-officer-level" target="_blank" rel="noopener">पुराना प्रश्नपत्र</a></li><li><a href="https://lawcommission.gov.np" target="_blank" rel="noopener">नेपाल कानून आयोग</a>: संविधान र ऐन</li><li><a href="https://www.gorkhapatraonline.com" target="_blank" rel="noopener">गोरखापत्र</a>: दैनिक समसामयिक</li></ul></div></div>
  <div class="card"><h4>प्रगति अर्को फोन वा कम्प्युटरमा सार्ने</h4><p class="mut" style="margin:4px 0 12px">प्रगति यही ब्राउजरमा मात्र बस्छ। कोड प्रतिलिपि गरेर अर्को ठाउँमा टाँस्नुहोस्।</p><label for="bk" class="mut">ब्याकअप कोड</label><textarea id="bk" spellcheck="false" style="min-height:90px"></textarea><div class="row" style="margin-top:10px"><button type="button" class="soft" id="bc">कोड बनाएर प्रतिलिपि गर्ने</button><button type="button" id="bl">कोडबाट फर्काउने</button></div></div></div></div></section>`;
  $('#bc').onclick = async () => { const { cur, ...r } = S; $('#bk').value = btoa(unescape(encodeURIComponent(JSON.stringify(r)))); try { await navigator.clipboard.writeText($('#bk').value); toast('कोड प्रतिलिपि भयो'); } catch (e) { $('#bk').select(); toast('कोड छानिएको छ, प्रतिलिपि गर्नुहोस्'); } };
  $('#bl').onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#bk').value.trim())))); if (!o.best || !o.srs) throw 0; S = o; init(); save(); chrome(); toast('प्रगति फर्काइयो'); } catch (e) { toast('कोड मिलेन। पूरा कोड टाँस्नुहोस्।'); } };
};

/* ---------- home ---------- */
V.home = () => {
  const n = S.exam ? gap(today(), S.exam) : -1, d = due().length, nx = GK.find(l => !passed(score(l))), les = GK.filter(l => passed(score(l))).length, iq = IQ.types.filter(t => passed(iqScore(t.id))).length;
  let st = 0, c = today(); if (!S.days[c]) c = addD(c, -1); while (S.days[c]) { st++; c = addD(c, -1); }
  const td = S.days[today()] || 0, iqT = IQ.types.find(t => !passed(iqScore(t.id))), began = Object.keys(S.days).length > 0, bx = S.exams.length ? Math.max(...S.exams.map(x => x.net)) : null;
  const cells = Object.entries(UN).flatMap(([u, [nm, k]]) => Array(k).fill(`<a href="${u[0] === '1' ? '#lessons/' + (GK.find(l => l.unit === u) || { id: '' }).id : '#iq'}" data-u="${u}" class="${unitDone(u) ? 'd' : ''}" style="--c:${gcol(u)}" aria-label="${nm}, ${dev(k)} प्रश्न"></a>`)).join('');
  $('#app').innerHTML = `<section class="band"><div class="wrap">
  <div class="hello"><div><h1>नायब सुब्बाको पहिलो पत्र, दिनको एक पाठ</h1><p>पाठ्यक्रमअनुसारका पाठ, ठ्याक्कै परीक्षाजस्ता प्रश्न र नमुना परीक्षा। निःशुल्क, खाता चाहिँदैन।</p><div class="row">${nx ? `<a class="btn pri" href="#lessons/${nx.id}">${began ? 'पाठ जारी राख्ने' : 'पहिलो पाठ सुरु गर्ने'}</a>` : ''}<a class="btn soft" href="#exam">नमुना परीक्षा</a></div></div>
  <div class="paper"><h4>परीक्षाका ५० प्रश्न कहाँबाट आउँछन्</h4><div class="pgrid" id="pg">${cells}</div><p class="pl mut" id="pl">हरेक कोठा एउटा प्रश्न हो। कोठा थिचे त्यो एकाइ खुल्छ।</p></div></div>
  <div class="dash"><div class="card"><p class="k">आजको काम</p><h3>${nx ? esc(nx.n) : 'सबै पाठ पूरा भए'}</h3><p class="mut">${nx ? `एकाइ ${dev(nx.unit)}, परीक्षामा ${dev(UN[nx.unit][1])} प्रश्न। ५ खण्ड, ३० प्रश्न।` : 'अब नमुना परीक्षा र दोहोर्‍याइमा ध्यान दिनुहोस्।'}</p><div class="row">${nx ? `<a class="btn pri" href="#lessons/${nx.id}">पाठ खोल्ने</a>` : '<a class="btn pri" href="#exam">परीक्षा दिने</a>'}${iqT ? `<a class="btn soft" href="#iq/${iqT.id}">IQ: ${iqT.n}</a>` : ''}${d ? `<a class="btn" href="#review">दोहोर्‍याइ: ${dev(d)} प्रश्न</a>` : ''}</div></div>
  <div class="card"><p class="k">आजको लक्ष्य</p><h3>${dev(td)} / ४० प्रश्न</h3><div class="bar" style="margin:10px 0"><i style="width:${Math.min(100, td / 40 * 100)}%"></i></div><p class="mut">एउटा पाठ र १० IQ प्रश्नले लक्ष्य पुग्छ।</p></div></div>
  <div class="tiles"><a class="card tile" href="#plan" style="--c:var(--q-b)">${n >= 0 ? `<span>परीक्षा ${bsOr(S.exam)}</span><b>${dev(n)}</b><span>दिन बाँकी</span>` : '<span>परीक्षा कहिले?</span><b>+</b><span>मिति राखेर योजना बनाउने</span>'}</a><div class="card tile" style="--c:var(--q-r)"><span>लगातार</span><b>${dev(st)}</b><span>दिन</span></div><div class="card tile" style="--c:light-dark(#0b8a63,#2fcf9a)"><span>पूरा भएका</span><b>${dev(les + iq)}</b><span>${dev(GK.length)} पाठ र ${dev(IQ.types.length)} IQ मध्ये</span></div><div class="card tile" style="--c:light-dark(#6a4ce6,#a08bff)"><span>उत्तम नमुना अङ्क</span><b>${bx == null ? '–' : dev(bx)}</b><span>उत्तीर्ण हुन ४५</span></div></div>
  <div class="card cmap"><h3>पाठको नक्सा</h3><p class="mut">माथिबाट तल क्रमैसँग जानुहोस्।</p>${GRP.map(g => `<div class="cm-r"><div><h4>${g.n}</h4><small class="mut">परीक्षामा ${dev(g.u.reduce((a, u) => a + UN[u][1], 0))} प्रश्न</small></div><div class="cm-n" style="--c:${g.c}">${GK.filter(l => g.u.includes(l.unit)).map(l => `<a href="#lessons/${l.id}" class="${passed(score(l)) ? 'd' : l === nx ? 'nx' : ''}">${esc(l.n)}</a>`).join('')}</div></div>`).join('')}${IQ.groups.map(g => `<div class="cm-r"><div><h4>${g.n}</h4><small class="mut">परीक्षामा ${dev(g.qn)} प्रश्न</small></div><div class="cm-n" style="--c:var(--q-y)">${IQ.types.filter(t => t.g === g.id).map(t => `<a href="#iq/${t.id}" class="${passed(iqScore(t.id)) ? 'd' : ''}">${t.n}</a>`).join('')}</div></div>`).join('')}</div></div></section>`;
  const pl = $('#pl'), base = pl.textContent, hov = u => { $$('#pg a').forEach(a => a.classList.toggle('h', a.dataset.u === u)); pl.textContent = u ? `${UN[u][0]}: ${dev(UN[u][1])} प्रश्न, ${dev(UN[u][1] * 2)} अङ्क` : base; };
  $('#pg').onmouseover = $('#pg').onfocusin = e => { if (e.target.dataset.u) hov(e.target.dataset.u); }; $('#pg').onmouseleave = () => hov(null);
};

/* ---------- navigation ---------- */
const NAV = [['home', 'top', 'गृहपृष्ठ'], ['plan', 'plan', 'मेरो तयारी'], ['lessons', 'lessons', 'पाठ'], ['iq', 'iq', 'IQ'], ['written', 'written', 'लिखित'], ['review', 'review', 'दोहोर्‍याइ'], ['exam', 'exam', 'नमुना परीक्षा'], ['guide', 'guide', 'जानकारी']];
const IC = { home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', plan: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', lessons: 'M4 5h7a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-7a2 2 0 00-2 2v13a2 2 0 012-2h7z', iq: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z', review: 'M20 12a8 8 0 11-2.3-5.6M20 4v5h-5', exam: 'M6 3h9l4 4v14H6zM9 13l2 2 4-4' };
let view = 'home';
function chrome() {
  const d = due().length, b = d ? `<b class="bdg">${dev(d > 99 ? '99+' : d)}</b>` : '';
  $('#links').innerHTML = NAV.map(([v, h, t]) => `<a href="#${h}"${v === view ? ' class="on" aria-current="page"' : ''}>${t}${v === 'review' ? b : ''}</a>`).join('');
  $('#tabbar').innerHTML = NAV.filter(x => IC[x[0]]).map(([v, h, t]) => `<a href="#${h}"${v === view ? ' class="on" aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[v]}"/></svg><span>${v === 'exam' ? 'परीक्षा' : v === 'home' ? 'गृह' : v === 'plan' ? 'तयारी' : t}</span>${v === 'review' ? b : ''}</a>`).join('');
}
let lastList = 0, prevV = '';
function route() {
  const [h, a, b] = decodeURIComponent(location.hash.slice(1)).split('/'), v = (NAV.find(x => x[1] === h) || NAV[0])[0], same = v === prevV, wide = innerWidth > 860;
  if (same && a && !$('.panel.open')) lastList = scrollY;
  const ul = $('.ulist') ? $('.ulist').scrollTop : 0;
  view = v; chrome(); $('#links').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', false);
  if (v !== 'exam') clearInterval(ck);
  V[v](a, b);
  document.title = (v === 'home' ? '' : NAV.find(x => x[0] === v)[2] + ' · ') + 'नासु तयारी';
  if (same && $('.ulist')) $('.ulist').scrollTop = ul;
  if (same && a && wide) { const p = $('.pkf') || $('#panel'), y = (b ? p : $('#panel')).getBoundingClientRect().top + scrollY - 76; scrollTo(0, y); }
  else scrollTo(0, same && ['lessons', 'iq', 'written'].includes(v) ? lastList : 0);
  prevV = v;
}
addEventListener('hashchange', route);
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) location.hash = g.dataset.go; if (!e.target.closest('#menuBtn')) { $('#links').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', false); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('.panel.open') && innerWidth <= 860) location.hash = view; $('#links').classList.remove('open'); } if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName) && view !== 'exam') { const b = $$('#qz .opts button')[e.key - 1]; if (b && !b.disabled) b.click(); } });
$('#menuBtn').onclick = () => { const o = $('#links').classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', o); };
$('#themeBtn').onclick = () => { const dark = getComputedStyle(document.documentElement).colorScheme === 'dark' || (!S.theme && matchMedia('(prefers-color-scheme:dark)').matches); S.theme = dark ? 'light' : 'dark'; document.documentElement.dataset.theme = S.theme; save(); };
if (S.cur && !S.cur.over && Date.now() > S.cur.end) submit();
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
