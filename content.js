// Panel analisis di halaman listing Mercari (jp.mercari.com/item/... dan /shops/product/...)
(() => {
  'use strict';
  const A = globalThis.MercariAnalyzer;
  const HOST_ID = 'mca-host';

  let settings = { ...A.DEFAULT_SETTINGS };
  let games = globalThis.MCA_DEFAULT_GAMES;
  let collapsed = false;
  let lastSig = '';
  const C = globalThis.MercariComments;
  let selTpl = null;       // id template terpilih
  let tplText = '';        // teks (bisa diedit) template terpilih
  let tplItem = '';        // listing tempat selTpl dipilih
  let tplMore = false;     // tampilkan template lain
  let tplMsg = '';         // pesan status isi/salin
  let timer = null;
  let hasKey = false;
  let isGemini = false;
  let webStatus = '';
  let webStatusId = '';
  let autoPhoto = false;
  const photoCache = {};   // itemId -> hasil baca foto (atau null bila belum ada)
  const photoLoading = {}; // itemId -> true | 'error:...' saat proses
  let lastData = null;
  let autoEnglish = true;
  let fxRate = null;       // {idr, src, date, at} dari background
  let fxTried = false;
  const enCache = {};      // norm(judul JP) -> {en, confidence} (en boleh '' = AI tidak yakin)
  const enRequested = {};  // norm -> true|'error:...'
  let enVer = 0;

  // ---------- util ----------
  const txt = (el) => (el ? (el.innerText ?? el.textContent ?? '') : '');
  const isItemPage = () => /^\/(item\/m\d+|shops\/product\/[\w-]+)/.test(location.pathname);
  const itemId = () => (location.pathname.match(/\/(?:item|shops\/product)\/([\w-]+)/) || [])[1] || '';

  const fmtYen = (n) => '¥' + Math.round(n).toLocaleString('en-US');
  function fmtRp(n) {
    const sign = n < 0 ? '−' : '';
    const a = Math.abs(n);
    if (a >= 1e6) return sign + 'Rp' + (a / 1e6).toFixed(2).replace('.', ',') + ' jt';
    return sign + 'Rp' + Math.round(a / 1000) + ' rb';
  }
  const fmtPct = (m) => (m * 100 >= 0 ? '+' : '−') + Math.abs(m * 100).toFixed(0) + '%';

  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') e.className = v;
      else if (k === 'on') for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn);
      else e.setAttribute(k, v);
    }
    kids.flat().forEach((c) => {
      if (c == null || c === false) return;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return e;
  }

  // ---------- ekstraksi data halaman ----------
  function jsonLd() {
    for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const d = JSON.parse(s.textContent);
        const arr = Array.isArray(d) ? d : [d];
        for (const x of arr) if (x && (x['@type'] === 'Product' || x.offers)) return x;
      } catch (e) {}
    }
    return null;
  }


  // Chrome Translate mengganti teks di halaman (h1, deskripsi, "送料込み" dst), tapi isi <script> (JSON-LD / __NEXT_DATA__)
  // TIDAK diterjemahkan -> di situ teks asli Jepang masih ada.
  function isTranslated() {
    const de = document.documentElement;
    return /translated-(?:ltr|rtl)/.test(de.className || '') || !!document.querySelector('font[style*="vertical-align: inherit"]');
  }
  function originalFromScripts(ld) {
    const out = { name: '', description: '' };
    if (ld) { out.name = String(ld.name || ''); out.description = String(ld.description || ''); }
    try {
      const nd = document.getElementById('__NEXT_DATA__');
      if (nd) {
        const seen = new Set();
        const walk = (o, depth) => {
          if (!o || typeof o !== 'object' || depth > 14 || seen.has(o)) return;
          seen.add(o);
          if (typeof o.description === 'string' && typeof o.name === 'string' && o.description.length > out.description.length && o.description.length < 6000) {
            out.name = o.name; out.description = o.description;
          }
          for (const k in o) walk(o[k], depth + 1);
        };
        walk(JSON.parse(nd.textContent), 0);
      }
    } catch (e) {}
    return out;
  }

  function extract() {
    const body = txt(document.body);
    const ld = jsonLd();

    const orig = originalFromScripts(ld);
    const translated = isTranslated();
    const shownTitle = txt(document.querySelector('h1')).trim() || (ld && ld.name) || document.title || '';
    // judul = teks tampilan + teks asli Jepang (bila beda) -> dicocokkan keduanya
    const title = orig.name && orig.name !== shownTitle ? shownTitle + '\n' + orig.name : shownTitle;

    // Harga
    let priceYen = 0;
    const priceEl = document.querySelector('[data-testid="price"]');
    if (priceEl) priceYen = parseInt(txt(priceEl).replace(/[^\d]/g, ''), 10) || 0;
    if (!priceYen && ld && ld.offers) {
      const off = Array.isArray(ld.offers) ? ld.offers[0] : ld.offers;
      priceYen = parseInt(String((off && off.price) || '').replace(/[^\d]/g, ''), 10) || 0;
    }
    if (!priceYen) {
      const m = body.match(/[¥￥]\s*([\d,]{3,9})/);
      if (m) priceYen = parseInt(m[1].replace(/,/g, ''), 10) || 0;
    }

    // Deskripsi
    let description = txt(document.querySelector('[data-testid="description"]')).trim();
    if (!description) {
      const parts = body.split('商品の説明');
      if (parts.length > 1) description = parts[1].split('商品の情報')[0].trim();
    }
    if (!description && ld && ld.description) description = String(ld.description);
    const origFound = !!(orig.description || orig.name);
    if (orig.description && orig.description !== description) description = description ? description + '\n' + orig.description : orig.description;

    // Kurs: Mercari menampilkan "≈ Rp 2.168.682" di samping harga
    let rate = 0;
    const rm = body.match(/≈\s*Rp\s*([\d.,]+)/);
    if (rm && priceYen) {
      const rp = parseInt(rm[1].replace(/[.,]/g, ''), 10);
      const r = rp / priceYen;
      if (r > 50 && r < 300) rate = r;
    }

    let domesticIncluded = null;
    if (/送料込み/.test(body.slice(0, 4000)) || /送料込み|送料無料/.test(orig.description.slice(0, 300))) domesticIncluded = true;
    else if (/着払い/.test(body.slice(0, 4000))) domesticIncluded = false;

    const likeM = body.match(/いいね！?\s*(\d+)/) || [];
    const manyLikes = (parseInt(likeM[1], 10) || 0) >= 8;
    const noSplit = /バラ売り不可|ばら売り不可|バラ売りできません|セット売り|not (?:be )?sold separately|cannot be sold separately|sold as a set/i.test(title + '\n' + description);

    return { title, priceYen, description, rate, domesticIncluded, manyLikes, noSplit, translated, origFound, images: photoUrls(ld) };
  }

  // Kumpulkan URL foto listing. Tiap foto = daftar kandidat URL (versi resolusi besar dicoba dulu).
  function photoUrls(ld) {
    const byKey = new Map();
    const add = (u) => {
      if (!u || typeof u !== 'string') return;
      let abs;
      try { abs = new URL(u, location.href).href; } catch (e) { return; }
      if (!/mercdn\.net/.test(abs)) return;
      const m = abs.match(/(m\d+_\d+)\.(?:jpe?g|png|webp)/i);
      if (!m) return; // bukan foto produk (ikon, avatar, dsb)
      const key = m[1];
      const orig = `https://static.mercdn.net/item/detail/orig/photos/${key}.jpg`;
      if (!byKey.has(key)) byKey.set(key, [orig, abs]);
    };
    const id = itemId();
    document.querySelectorAll('img, source').forEach((el) => {
      add(el.currentSrc || el.getAttribute('src'));
      (el.getAttribute('srcset') || '').split(',').forEach((x) => add(x.trim().split(/\s+/)[0]));
    });
    if (ld && ld.image) (Array.isArray(ld.image) ? ld.image : [ld.image]).forEach((x) => add(typeof x === 'string' ? x : x && x.url));
    document.querySelectorAll('meta[property="og:image"]').forEach((el) => add(el.content));
    // Hanya foto milik item ini (m<id>_N)
    const own = [...byKey.entries()].filter(([k]) => !id || k.startsWith(id + '_'));
    const list = (own.length ? own : [...byKey.entries()]).sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }));
    return list.map((e) => e[1]).slice(0, 8);
  }

  // ---------- styling ----------
  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans JP", sans-serif; }
    .card { position: fixed; top: 72px; width: 330px; max-height: calc(100vh - 90px); overflow: auto; z-index: 2147483000;
      background: #1c1c1e; color: #f2f2f3; border: 1px solid #3a3a3e; border-radius: 12px; font-size: 12px; line-height: 1.45;
      box-shadow: 0 8px 28px rgba(0,0,0,.45); }
    .card.right { right: 12px; } .card.left { left: 12px; }
    .hd { display: flex; align-items: center; gap: 8px; padding: 10px 12px; cursor: pointer; position: sticky; top: 0; background: #1c1c1e; border-bottom: 1px solid #2c2c30; }
    .hd b { font-size: 12px; flex: 1; }
    .chip { padding: 3px 9px; border-radius: 999px; font-weight: 700; font-size: 11px; color: #fff; }
    .ambil { background: #16a34a; } .pas { background: #d97706; } .skip { background: #dc2626; } .cek { background: #6b7280; }
    .bd { padding: 10px 12px 12px; }
    .sum { font-size: 13px; font-weight: 600; margin-bottom: 8px; }
    .muted { color: #a1a1a8; }
    table { width: 100%; border-collapse: collapse; margin: 6px 0 8px; }
    td, th { padding: 3px 4px; text-align: left; vertical-align: top; border-bottom: 1px solid #2c2c30; }
    th { color: #a1a1a8; font-weight: 600; font-size: 11px; }
    td.r, th.r { text-align: right; white-space: nowrap; }
    td.no, th.no { width: 18px; padding-right: 2px; color: #a1a1a8; text-align: right; }
    .pos { color: #4ade80; } .neg { color: #f87171; }
    .lang { font-size: 10px; padding: 1px 5px; border-radius: 4px; background: #2c2c30; white-space: nowrap; }
    a.lang { text-decoration: none; }
    .lang.yes, .lang.likely { color: #86efac; } .lang.unknown { color: #fbbf24; } .lang.no { color: #fca5a5; }
    .box { background: #26262a; border-radius: 8px; padding: 8px 10px; margin: 8px 0; }
    .box div { margin: 2px 0; }
    .warn { color: #fbbf24; margin: 3px 0; overflow-wrap: anywhere; word-break: break-word; }
    .u { padding: 4px 0; border-top: 1px dashed #3a3a40; }
    .u:first-child { border-top: 0; }
    textarea { width: 100%; height: 44px; background: #26262a; color: #f2f2f3; border: 1px solid #3a3a3e; border-radius: 6px; padding: 5px; font-size: 11px; resize: vertical; }
    .btns { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
    button { background: #2f2f35; color: #f2f2f3; border: 1px solid #45454b; border-radius: 6px; padding: 5px 9px; font-size: 11px; cursor: pointer; }
    button:hover { background: #3a3a41; }
    .ph { background: #26262a; border-radius: 8px; padding: 8px 10px; margin: 8px 0; }
    .ph .t { margin: 2px 0; } .conf-low { color: #fbbf24; }
    a.lnk { color: #7dd3fc; font-size: 10px; text-decoration: none; } a.lnk:hover { text-decoration: underline; }
    .cm { background: #26262a; border-radius: 8px; padding: 8px 10px; margin: 8px 0; }
    .cm .c { margin: 3px 0; font-size: 11px; } .cm .sel { color: #86efac; }
    .cm button.sug { border-color: #3b82f6; } .cm button.on { background: #1d4ed8; }
    .cm textarea { height: 92px; margin-top: 6px; }
    .foot { margin-top: 8px; font-size: 10px; color: #8b8b93; }
  `;

  const VERDICT = {
    ambil: ['AMBIL', 'Layak diambil'],
    pas: ['PAS-PASAN', 'Tawar dulu / hati-hati'],
    skip: ['SKIP', 'Lewati di harga ini'],
    cek: ['CEK MANUAL', 'Judul belum terbaca']
  };

  const cleanTitle = (label) => label.replace(/\s*\[foto\]$/, '').replace(/\s*\(.*\)$/, '').trim();

  // Cari judul Inggris resmi (AI, satu panggilan teks per batch). Hasil di-cache per judul di chrome.storage.local.
  // Status enRequested[k]: undefined = belum pernah disentuh | 'loading' | 'idle' (sengaja tidak diminta) | 'done' | 'error:...'
  // Status TIDAK PERNAH di-reset ke undefined -> tidak ada pengulangan otomatis. Pengaman tambahan:
  //  - maks 2 permintaan otomatis per halaman, - setelah error, tidak ada permintaan otomatis selama 5 menit.
  const EN_BATCH = 8;
  let enAutoCalls = 0;
  let enErrorAt = 0;
  const enAutoAllowed = () => hasKey && autoEnglish && enAutoCalls < 2 && Date.now() - enErrorAt > 5 * 60 * 1000;

  function requestEnglish(titles, manual) {
    const todo = [...new Set(titles)].filter((t) => manual || enRequested[A.norm(t)] !== 'loading').slice(0, EN_BATCH);
    if (!todo.length) return;
    if (!manual) enAutoCalls++;
    todo.forEach((t) => (enRequested[A.norm(t)] = 'loading'));
    const finish = (r) => {
      if (r && r.ok) {
        const save = {};
        const regs = [];
        todo.forEach((t, i) => {
          const it = (r.items || []).find((x) => A.norm(x.jp) === A.norm(t)) || (r.items || [])[i] || {};
          const v = { en: it.en || '', confidence: it.confidence || 'low', at: Date.now() };
          if (v.en && v.confidence !== 'low') regs.push({ jp: t, en: v.en, lang: it.lang, low: it.low, high: it.high });
          enCache[A.norm(t)] = v;
          enRequested[A.norm(t)] = 'done';
          save['en:' + A.norm(t)] = v;
        });
        try { chrome.storage.local.set(save); } catch (e) {}
        autoRegister(regs);
      } else {
        enErrorAt = Date.now();
        const msg = String((r && r.error) || 'gagal').slice(0, 160);
        todo.forEach((t) => (enRequested[A.norm(t)] = 'error:' + msg));
      }
      enVer++; lastSig = ''; run();
    };
    try {
      chrome.runtime.sendMessage({ type: 'translateTitles', titles: todo }, (r) => {
        finish(chrome.runtime.lastError ? { ok: false, error: chrome.runtime.lastError.message } : r);
      });
    } catch (e) { finish({ ok: false, error: String((e && e.message) || e) }); }
  }


  // Judul hasil AI langsung masuk daftar judul: (a) bila judul Inggrisnya cocok dengan entri yang ada -> teks listing
  // ditambahkan sebagai alias entri itu; (b) bila baru -> dibuat entri baru (bahasa & harga = PERKIRAAN AI, ditandai).
  function autoRegister(regs) {
    if (!regs || !regs.length) return;
    try {
      chrome.storage.local.get('gameOverrides', (l) => {
        const arr = (l && l.gameOverrides) || [];
        const byId = new Map(arr.map((g) => [g.id, g]));
        regs.forEach((r) => {
          const hit = A.matchGames(r.en, games);
          if (hit.length === 1) {
            const g = hit[0];
            const prev = byId.get(g.id) || { id: g.id };
            const al = new Set([...(prev.aliases || g.aliases || []), r.jp]);
            byId.set(g.id, Object.assign({}, prev, { aliases: [...al] }));
          } else if (!hit.length) {
            const id = 'user-' + A.norm(r.jp).slice(0, 40);
            const low = r.low > 0 && r.high >= r.low ? r.low : Math.round(settings.unknownLow / 1000);
            const high = r.low > 0 && r.high >= r.low ? r.high : Math.round(settings.unknownHigh / 1000);
            byId.set(id, { id, name: r.en, aliases: [r.jp, r.en], low, high, lang: r.lang || 'unknown', userAdded: true, aiGuess: true });
          }
        });
        chrome.storage.local.set({ gameOverrides: [...byId.values()] });
      });
    } catch (e) {}
  }

  function checkWeb(titles) {
    if (webStatus === 'loading') return;
    webStatus = 'loading'; webStatusId = itemId(); lastSig = ''; run();
    try {
      chrome.runtime.sendMessage({ type: 'checkLangWeb', titles }, (r) => {
        if (!r || !r.ok) { webStatus = '⚠ ' + ((r && r.error) || chrome.runtime.lastError?.message || 'gagal'); lastSig = ''; run(); return; }
        const ok = (r.items || []).filter((x) => x.lang !== 'unknown');
        const yes = ok.filter((x) => x.lang === 'yes').length;
        webStatus = `Cek web: ${yes} punya EN, ${ok.length - yes} JP saja, ${(r.items || []).length - ok.length} belum jelas${r.error ? ' · berhenti: ' + r.error : ''}.`;
        if (!ok.length) { lastSig = ''; run(); return; }
        chrome.storage.local.get('gameOverrides', (l) => {
          const byId = new Map(((l && l.gameOverrides) || []).map((g) => [g.id, g]));
          ok.forEach((x) => {
            const prev = byId.get(x.id) || { id: x.id };
            byId.set(x.id, Object.assign({}, prev, { lang: x.lang, verified: true, src: x.src, via: 'web', webNote: x.note }));
          });
          chrome.storage.local.set({ gameOverrides: [...byId.values()] });
        });
      });
    } catch (e) { webStatus = '⚠ ' + (e.message || e); lastSig = ''; run(); }
  }

  function ensureEnglish(unknown) {
    const titles = [...new Set((unknown || []).map(cleanTitle).filter((t) => t.length >= 3))];
    const need = titles.filter((t) => !(A.norm(t) in enCache) && enRequested[A.norm(t)] === undefined);
    if (!need.length) return;
    need.forEach((t) => (enRequested[A.norm(t)] = 'loading')); // ditandai SINKRON, sebelum callback async apa pun
    try {
      chrome.storage.local.get(need.map((t) => 'en:' + A.norm(t)), (l) => {
        const miss = [];
        need.forEach((t) => {
          const v = l && l['en:' + A.norm(t)];
          if (v) { enCache[A.norm(t)] = v; enRequested[A.norm(t)] = 'done'; }
          else { enRequested[A.norm(t)] = 'idle'; miss.push(t); }
        });
        if (miss.length && enAutoAllowed()) requestEnglish(miss, false);
        else { enVer++; lastSig = ''; run(); }
      });
    } catch (e) { need.forEach((t) => (enRequested[A.norm(t)] = 'idle')); }
  }

  // Tambah judul tak dikenal ke tabel (disimpan sebagai override) langsung dari panel
  function addForm(label) {
    const title = cleanTitle(label);
    const k = A.norm(title);
    const info = enCache[k];
    const en = info && info.en ? info.en : '';
    const q = encodeURIComponent((en || title) + ' nintendo switch');
    const box = h('div', { class: 'muted u' });
    const line = h('div', {}, label, ' ');
    const btn = h('button', { style: 'padding:1px 6px;font-size:10px;', title: 'Tambahkan judul ini ke tabel harga' }, '+ tambah judul');
    if (en) line.append(h('div', {}, '→ ', h('b', {}, en), info.confidence === 'low' ? ' (AI ragu)' : ' (AI)'));
    const st = enRequested[k];
    if (typeof st === 'string' && st.startsWith('error:')) line.append(h('div', { class: 'warn', title: st.slice(6) }, '⚠ gagal cari judul Inggris (coba lagi)'));
    else if (!en && st === 'done') line.append(h('div', {}, '(AI tidak yakin judul Inggrisnya)'));
    else if (!en && st === 'loading') line.append(h('div', {}, 'mencari judul Inggris…'));
    if (!en && hasKey && st !== 'loading') {
      line.append(h('button', { style: 'padding:1px 6px;font-size:10px;margin-right:4px;', on: { click: () => requestEnglish([title], true) } }, 'cari judul Inggris (AI)'));
    }
    line.append(btn, ' ',
      h('a', { class: 'lnk', href: 'https://www.tokopedia.com/search?q=' + q, target: '_blank', rel: 'noopener' }, 'Tokopedia'), ' · ',
      h('a', { class: 'lnk', href: 'https://shopee.co.id/search?keyword=' + q, target: '_blank', rel: 'noopener' }, 'Shopee'), ' · ',
      h('a', { class: 'lnk', href: 'https://www.google.com/search?q=' + encodeURIComponent(title + ' jp switch has english language?'), target: '_blank', rel: 'noopener', title: 'Cari di Google: apakah versi JP punya bahasa Inggris' }, 'Google EN?'));
    const form = h('div', { style: 'display:none;margin:3px 0 5px;' });
    const lg = h('select', {}, h('option', { value: 'no' }, 'JP saja'), h('option', { value: 'yes' }, 'EN ada'), h('option', { value: 'unknown' }, 'EN ?'));
    const hint = h('span', { class: 'muted' });
    const range = () => {
      const S = settings;
      if (lg.value === 'yes') return [S.defEnLowK, S.defEnHighK];
      if (lg.value === 'no') return [S.defJpLowK, S.defJpHighK];
      return [Math.round(S.unknownLow / 1000), Math.round(S.unknownHigh / 1000)];
    };
    const showHint = () => { const [a, b] = range(); hint.textContent = ` Rp${a}–${b} rb`; };
    lg.addEventListener('change', showHint);
    showHint();
    const ok = h('button', { style: 'padding:1px 6px;font-size:10px;' }, 'Simpan');
    ok.addEventListener('click', () => {
      const [low, high] = range();
      const e2 = (enCache[k] && enCache[k].en) || '';
      const entry = { id: 'user-' + k.slice(0, 40), name: e2 || title, aliases: [title, e2].filter(Boolean), low, high, lang: lg.value, userAdded: true };
      try {
        chrome.storage.local.get('gameOverrides', (l) => {
          const arr = ((l && l.gameOverrides) || []).filter((g) => g.id !== entry.id);
          arr.push(entry);
          chrome.storage.local.set({ gameOverrides: arr });
        });
      } catch (e) {}
    });
    btn.addEventListener('click', () => { form.style.display = form.style.display === 'none' ? '' : 'none'; });
    form.append(lg, hint, ' ', ok);
    box.append(line, form);
    return box;
  }

  function rateLine(res) {
    const srcName = { mercari: 'Mercari', online: fxRate && fxRate.src ? 'online ' + fxRate.src : 'online', manual: 'manual', cadangan: 'cadangan' }[res.rateSrc] || res.rateSrc;
    let t = `kurs Rp${res.rate.toFixed(1)}/¥ (${srcName}${res.settings.rateMarkupPct && res.rateSrc !== 'manual' ? ' +' + res.settings.rateMarkupPct + '%' : ''})`;
    const other = res.rateSrc === 'mercari' ? res.rateFx : res.rateSrc === 'online' ? res.rateChip : 0;
    if (other) t += ` · ${res.rateSrc === 'mercari' ? 'online' : 'Mercari'} Rp${other.toFixed(1)}`;
    return t + ` · target margin ${settings.targetMargin}%`;
  }

  function loadFx() {
    try {
      chrome.storage.local.get('fxRate', (l) => {
        fxRate = (l && l.fxRate) || null;
        const stale = !fxRate || Date.now() - fxRate.at > 6 * 3600 * 1000;
        if (stale && !fxTried) {
          fxTried = true;
          chrome.runtime.sendMessage({ type: 'refreshFx' }, (r) => {
            if (chrome.runtime.lastError) return;
            if (r && r.fxRate) { fxRate = r.fxRate; lastSig = ''; run(); }
          });
        }
        lastSig = ''; run();
      });
    } catch (e) {}
  }

  // ---------- render ----------
  function getHost() {
    let host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = HOST_ID;
      host.attachShadow({ mode: 'open' });
      document.documentElement.appendChild(host);
    }
    return host;
  }
  const removeHost = () => document.getElementById(HOST_ID)?.remove();

  function render(res, data, manualText, photo, cm) {
    const host = getHost();
    const root = host.shadowRoot;
    root.textContent = '';
    root.append(h('style', {}, CSS));

    const [vLabel, vNote] = VERDICT[res.verdict];
    const card = h('div', { class: 'card ' + (settings.side === 'left' ? 'left' : 'right') });

    const hd = h(
      'div',
      { class: 'hd', on: { click: () => { collapsed = !collapsed; try { chrome.storage.local.set({ collapsed }); } catch (e) {} bd.style.display = collapsed ? 'none' : ''; } } },
      h('span', { class: 'chip ' + res.verdict }, vLabel),
      h('b', {}, vNote),
      h('span', { class: 'muted' }, '▾')
    );
    card.append(hd);

    const bd = h('div', { class: 'bd' });
    bd.style.display = collapsed ? 'none' : '';

    bd.append(
      h(
        'div',
        { class: 'sum' },
        `${fmtYen(res.priceYen)} ≈ ${fmtRp(res.itemRp)} · ${res.n} kaset`,
        res.n > 0
          ? h('div', { style: 'font-weight:600;font-size:12px' },
              `Terbaca ${res.n - res.unknownCarts} dari ${res.n} kaset`,
              h('span', { class: 'muted', style: 'font-weight:400' }, ` · ${res.matched.length} judul dikenal${res.unknownCarts > 0 ? ` · ${res.unknownCarts} belum dikenal` : ' · semua kaset terbaca'}`))
          : null,
        res.n > 0 && res.priceYen > 0
          ? h('div', { style: 'font-weight:600;font-size:12px' },
              `Rata-rata per judul: ${fmtYen(res.priceYen / res.n)} ≈ ${fmtRp(res.itemRp / res.n)}`,
              res.scen ? h('span', { class: 'muted', style: 'font-weight:400' }, ` · modal tiba ≈ ${fmtRp(res.scen.mid.cost / res.n)} (ongkir+bea, skenario tengah)`) : null)
          : null,
        h('div', { class: 'muted', style: 'font-weight:400' }, rateLine(res))
      )
    );

    // Tabel judul
    const langChip = (g) => {
      const label = g.verified
        ? { yes: 'EN ✓', likely: 'EN ✓', unknown: 'EN ?', no: 'JP saja ✓' }[g.lang]
        : { yes: 'EN ±', likely: 'EN ±', unknown: 'EN ?', no: 'JP saja ?' }[g.lang];
      const cls = 'lang ' + (g.lang === 'likely' ? 'yes' : g.lang);
      const tip = g.verified ? (g.via === 'web' ? 'Dicek lewat pencarian web AI (klik untuk sumber): ' + (g.webNote || '') : g.src ? 'Terverifikasi (klik untuk sumber)' : 'Dari daftar bahasa Anda') : 'Perkiraan, belum terverifikasi';
      if (g.verified && g.src) return h('a', { class: cls, href: g.src, target: '_blank', rel: 'noopener', title: tip }, label);
      return h('span', { class: cls, title: tip }, label);
    };
    const rows = res.matched.map((g, i) =>
      h('tr', {}, h('td', { class: 'no' }, String(i + 1)), h('td', { title: g.aiGuess ? 'Judul ditambahkan otomatis dari AI; bahasa & harga hanya perkiraan AI — cek lalu koreksi di Pengaturan' : '' }, g.name + (g.qty > 1 ? ' ×' + g.qty : '') + (g.aiGuess ? ' (perkiraan AI)' : '')), h('td', { class: 'r', title: g.priced ? 'Harga dari listing bekas Tokopedia (dicek 2026-11-21), sudah dipotong ' + res.settings.jpDiscountPct + '% utk kaset JP' : 'Perkiraan' }, `${g.low * (g.qty || 1)}–${g.high * (g.qty || 1)} rb${g.priced ? ' ✓' : ''}`), h('td', {}, langChip(g)))
    );
    if (res.unknownCarts > 0) {
      rows.push(
        h(
          'tr',
          {},
          h('td', { class: 'no' }, String(res.matched.length + 1)),
          h('td', {}, `Tidak dikenal ×${res.unknownCarts}`, res.unknown.map((u) => addForm(u))),
          h('td', { class: 'r' }, `${Math.round(res.settings.unknownLow / 1000)}–${Math.round(res.settings.unknownHigh / 1000)} rb`),
          h('td', {}, h('span', { class: 'lang unknown' }, '?'))
        )
      );
    }
    const enErrs = [...new Set((res.unknown || []).map((u) => enRequested[A.norm(cleanTitle(u))]).filter((v) => typeof v === 'string' && v.startsWith('error:')).map((v) => v.slice(6)))];
    if (rows.length) {
      bd.append(h('table', {}, h('tr', {}, h('th', { class: 'no' }, '#'), h('th', {}, 'Judul'), h('th', { class: 'r' }, 'Jual (kaset only)'), h('th', {}, 'Bahasa')), rows));
    }
    if (enErrs.length) bd.append(h('div', { class: 'warn' }, '⚠ Pencarian judul Inggris gagal: ' + enErrs[0].slice(0, 140)));

    if (res.scen) {
      const sc = res.scen;
      const line = (label, s) =>
        h(
          'tr',
          {},
          h('td', {}, label),
          h('td', { class: 'r' }, fmtRp(s.sales)),
          h('td', { class: 'r' }, fmtRp(s.cost)),
          h('td', { class: 'r ' + (s.profit >= 0 ? 'pos' : 'neg') }, fmtRp(s.profit)),
          h('td', { class: 'r ' + (s.profit >= 0 ? 'pos' : 'neg') }, fmtPct(s.margin))
        );
      bd.append(
        h(
          'table',
          {},
          h('tr', {}, h('th', {}, 'Skenario'), h('th', { class: 'r' }, 'Jual'), h('th', { class: 'r' }, 'Biaya'), h('th', { class: 'r' }, 'Untung'), h('th', { class: 'r' }, '%')),
          line('Konservatif', sc.cons),
          line('Tengah', sc.mid),
          line('Baik', sc.good),
          sc.min ? line(`Jual @${fmtRp(sc.min.perCart).replace('Rp', 'Rp ')}/kaset`, sc.min) : null
        )
      );
      // input cepat harga jual minimum + kebutuhan harga per kaset
      const minIn = h('input', { type: 'number', step: '10', min: '0', value: settings.minSellK || '', placeholder: 'mis. 350', style: 'width:64px' });
      const saveMin = () => { try { chrome.storage.sync.set({ minSellK: Math.max(0, parseFloat(minIn.value) || 0) }); } catch (e) {} };
      minIn.addEventListener('change', saveMin);
      minIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveMin(); });
      bd.append(h('div', { class: 'muted', style: 'margin:4px 0' }, 'Jika dijual min. Rp ', minIn, ' rb/kaset (semua kaset) → baris terakhir tabel. '));
      bd.append(h('div', { class: 'muted' }, `Per kaset agar impas: ${fmtRp(sc.needBreakeven)} · agar margin ${settings.targetMargin}%: ${fmtRp(sc.needTarget)} (skenario tengah, fee ${settings.feePct}%)`));

      const box = h('div', { class: 'box' });
      box.append(h('div', {}, `Harga maks (margin ${settings.targetMargin}%): `, h('b', {}, fmtYen(res.maxYen))));
      box.append(h('div', { class: 'muted' }, `Impas: konservatif ${fmtYen(res.beCons)} · tengah ${fmtYen(res.beMid)}`));
      if (res.openYen > 0) {
        box.append(
          h(
            'div',
            {},
            res.limitYen >= res.priceYen ? 'Tawar opsional: ' : 'Tawar mulai ',
            h('b', {}, fmtYen(res.openYen)),
            ' · batas ',
            h('b', {}, fmtYen(res.limitYen))
          )
        );
      }
      bd.append(box);
    }

    res.warnings.forEach((w) => bd.append(h('div', { class: 'warn' }, '⚠ ' + w)));

    renderComments(bd, res, cm);

    // Foto (AI) — judul/jumlah kaset yang terbaca dari foto listing
    const id = itemId();
    const ph = h('div', { class: 'ph' });
    ph.append(h('div', { class: 'muted' }, `Foto listing: ${data.images.length} terdeteksi di halaman`));
    if (photo && photo.titles) {
      photo.titles.forEach((t) =>
        ph.append(h('div', { class: 't' + (t.confidence === 'low' ? ' conf-low' : '') }, '📷 ' + [t.jp, t.en].filter(Boolean).join(' / '), t.confidence === 'low' ? ' (ragu)' : ''))
      );
      ph.append(h('div', { class: 'muted' }, `Jumlah kaset di foto: ${photo.count == null ? 'tidak jelas' : photo.count} · ${photo.images} foto dibaca`));
      if (photo.notes) ph.append(h('div', { class: 'muted' }, photo.notes));
    }
    const st = photoLoading[id];
    if (st === true) ph.append(h('div', { class: 'muted' }, 'Membaca foto…'));
    else if (typeof st === 'string') ph.append(h('div', { class: 'warn' }, '⚠ ' + st));
    if (st !== true) {
      ph.append(
        h('div', { class: 'btns' }, h('button', { on: { click: () => readPhotos(true) } }, photo ? 'Baca ulang foto (AI)' : 'Baca foto (AI)'))
      );
    }
    if (!hasKey) ph.append(h('div', { class: 'muted' }, 'Perlu API key (Gemini atau Claude) di Pengaturan. Tanpa itu, isi judul manual di bawah.'));
    bd.append(ph);

    if (data.translated) {
      bd.append(h('div', { class: 'muted', style: 'margin-top:6px' }, data.origFound
        ? 'Chrome Translate aktif — teks asli Jepang dibaca dari data halaman dan dicocokkan bersama teks terjemahan.'
        : '⚠ Chrome Translate aktif dan teks asli Jepang tidak ditemukan di data halaman: pencocokan hanya pakai teks terjemahan (kurang akurat). Matikan terjemahan untuk hasil terbaik.'));
    }
    if (res.residual && res.residual.length) {
      bd.append(
        h('div', { class: 'muted', style: 'margin-top:6px' }, 'Teks di listing yang tidak cocok dengan judul mana pun (mungkin judul baru): ', h('b', {}, res.residual.join(' · ')))
      );
    }

    // Input manual
    const ta = h('textarea', { placeholder: 'Judul belum terbaca? Tulis di sini (pisahkan koma), mis: Mario Kart 8, ゼルダ BOTW' });
    ta.value = manualText || '';
    bd.append(h('div', { class: 'muted', style: 'margin-top:8px' }, 'Tambah judul manual'), ta);

    const copyBtn = h('button', {
      on: {
        click: async () => {
          const open = res.openYen || Math.floor((res.priceYen * 0.9) / 100) * 100;
          try { await navigator.clipboard.writeText(A.negotiationComment(open)); copyBtn.textContent = 'Tersalin ✓'; }
          catch (e) { copyBtn.textContent = 'Gagal menyalin'; }
          setTimeout(() => (copyBtn.textContent = 'Salin komentar nego (JP)'), 1800);
        }
      }
    }, 'Salin komentar nego (JP)');

    const toCheck = res.matched.filter((g) => !g.verified).map((g) => ({ id: g.id, name: g.name }));
    const webBtn = toCheck.length && isGemini
      ? h('button', { title: 'Gemini + Google Search: cek apakah kaset Jepang punya opsi bahasa Inggris, lengkap dengan sumber', on: { click: () => checkWeb(toCheck) } }, webStatus === 'loading' ? 'Mencari…' : `Cek bahasa (web) ×${toCheck.length}`)
      : null;
    if (webStatus && webStatus !== 'loading' && webStatusId === itemId()) bd.append(h('div', { class: 'muted' }, webStatus));

    bd.append(
      h(
        'div',
        { class: 'btns' },
        h('button', { on: { click: () => { try { sessionStorage.setItem('mca-manual:' + itemId(), ta.value); } catch (e) {} lastSig = ''; run(); } } }, 'Hitung ulang'),
        copyBtn,
        webBtn,
        h('button', { on: { click: () => { try { chrome.runtime.sendMessage({ type: 'openOptions' }); } catch (e) {} } } }, 'Pengaturan')
      )
    );
    bd.append(h('div', { class: 'foot' }, 'Perkiraan berdasarkan tabel harga yang bisa Anda edit — bukan jaminan. Cek bahasa di eShop Jepang dan kondisi kaset sebelum membeli.'));

    card.append(bd);
    root.append(card);
  }

  // ---------- komentar & balasan ----------
  const cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

  function tplParams(res, cm) {
    const offer = cm && cm.info && ['offer', 'dedicated', 'agree'].includes(cm.info.intent) ? cm.info.price || 0 : 0;
    const open = res.openYen || Math.floor(((res.priceYen || 0) * 0.9) / 100) * 100;
    let counter = 0;
    if (offer) {
      const cap = res.maxYen > 0 ? res.maxYen : res.limitYen > 0 ? res.limitYen : 0;
      counter = cap && cap < offer ? Math.floor(cap / 100) * 100 : Math.floor((offer * 0.95) / 100) * 100;
    } else counter = open;
    return { offer, counter, open };
  }

  function renderComments(bd, res, cm) {
    if (!C || !cm) return;
    const box = h('div', { class: 'cm' });
    const list = cm.comments;
    box.append(h('div', { style: 'font-weight:600' }, 'Komentar & balasan'));
    if (!list.length) {
      box.append(h('div', { class: 'muted' }, 'Belum ada komentar yang terbaca (atau struktur halaman belum dikenali). Template tetap bisa dipakai.'));
    } else {
      box.append(h('div', { class: 'muted' }, `${list.length} komentar terbaca · tampil 3 terakhir`));
      list.slice(-3).forEach((c) =>
        box.append(h('div', { class: 'c' + (c.isSeller ? ' sel' : '') }, (c.isSeller ? 'Penjual' : c.name || 'Pembeli') + ' · ' + c.time + ': ', cut(c.text.replace(/\s+/g, ' '), 110)))
      );
      if (cm.info) box.append(h('div', { class: 'c' }, '→ Balasan penjual terakhir: ', h('b', {}, cm.info.label)));
    }
    if (cm.offerRes) {
      const o = cm.offerRes;
      const under = res.maxYen > 0 && cm.info.price <= res.maxYen;
      box.append(
        h('div', { class: 'c' + (under ? ' sel' : ' warn') },
          `Jika beli di ¥${C.fmtYen(cm.info.price)}: margin tengah ${fmtPct(o.scen.mid.margin)}, konservatif ${fmtPct(o.scen.cons.margin)} → `,
          h('b', {}, o.verdict === 'ambil' ? 'AMBIL' : o.verdict === 'pas' ? 'PAS-PASAN' : o.verdict === 'cek' ? 'CEK MANUAL' : 'SKIP'),
          res.maxYen > 0 ? (under ? ' (di bawah harga maks ✓)' : ` (di atas harga maks ¥${C.fmtYen(res.maxYen)})`) : '')
      );
    }

    const params = tplParams(res, cm);
    const intent = cm.info ? cm.info.intent : 'none';
    const { suggested, others } = C.suggestedTemplates(intent);
    const chip = (t, sug) =>
      h('button', {
        class: (sug ? 'sug' : '') + (selTpl === t.id ? ' on' : ''),
        title: t.idn(params),
        on: { click: () => { selTpl = t.id; tplItem = itemId(); tplText = t.jp(params); tplMsg = ''; lastSig = ''; run(); } }
      }, t.label);
    box.append(h('div', { class: 'muted', style: 'margin-top:6px' }, 'Balasan cepat (bahasa Jepang) — disarankan:'));
    box.append(h('div', { class: 'btns' }, suggested.map((t) => chip(t, true))));
    if (tplMore) box.append(h('div', { class: 'btns' }, others.map((t) => chip(t, false))));
    box.append(h('div', { class: 'btns' }, h('button', { on: { click: () => { tplMore = !tplMore; lastSig = ''; run(); } } }, tplMore ? 'sembunyikan lainnya ▴' : 'template lainnya ▾')));

    const chosen = selTpl && tplItem === itemId() ? C.TEMPLATES.find((t) => t.id === selTpl) : null;
    if (chosen) {
      const ta2 = h('textarea', {});
      ta2.value = tplText;
      ta2.addEventListener('input', () => (tplText = ta2.value));
      const msg = h('div', { class: 'muted' }, tplMsg);
      box.append(ta2, h('div', { class: 'muted' }, 'Artinya: ' + chosen.idn(params)));
      box.append(
        h('div', { class: 'btns' },
          h('button', { on: { click: () => {
            const ok = C.fillCommentBox(tplText);
            tplMsg = ok ? 'Teks diisi ke kolom komentar — periksa lalu tekan kirim sendiri.' : 'Kolom komentar tidak ditemukan; gunakan Salin lalu tempel manual.';
            msg.textContent = tplMsg;
          } } }, 'Isi ke kolom komentar'),
          h('button', { on: { click: async () => {
            try { await navigator.clipboard.writeText(tplText); tplMsg = 'Tersalin ✓'; } catch (e) { tplMsg = 'Gagal menyalin'; }
            msg.textContent = tplMsg;
          } } }, 'Salin')
        ),
        msg,
        h('div', { class: 'muted' }, 'Tidak pernah terkirim otomatis. Ubah angka/teks bila perlu. Di Mercari, setelah penjual setuju biasanya ia membuat listing khusus (専用) — beli setelah itu terbit.')
      );
    }
    box.append(
      h('div', { class: 'btns' }, h('button', { title: 'Salin hasil baca komentar + potongan HTML untuk perbaikan bila komentar tidak terbaca', on: { click: async () => {
        try { await navigator.clipboard.writeText(C.debugSnapshot(document)); tplMsg = 'Data debug komentar tersalin ✓'; } catch (e) { tplMsg = 'Gagal menyalin debug'; }
        lastSig = ''; run();
      } } }, 'Salin data debug komentar'))
    );
    bd.append(box);
  }

  // ---------- loop utama ----------
  function run() {
    if (!isItemPage()) { removeHost(); lastSig = ''; return; }
    const data = extract();
    if (!data.priceYen && !data.description) return; // halaman belum selesai dimuat
    let manualText = '';
    try { manualText = sessionStorage.getItem('mca-manual:' + itemId()) || ''; } catch (e) {}

    lastData = data;
    const id = itemId();
    ensurePhoto(id);
    const photo = photoCache[id] || null;
    const aopts = {
      photo,
      fxRate: fxRate && fxRate.idr,
      title: data.title,
      description: data.description,
      manualText,
      enMap: Object.fromEntries(Object.entries(enCache).filter(([, v]) => v && v.en).map(([k, v]) => [k, v.en])),
      priceYen: data.priceYen,
      rate: data.rate,
      domesticIncluded: data.domesticIncluded,
      manyLikes: data.manyLikes,
      noSplit: data.noSplit,
      settings,
      games
    };
    const res = A.analyze(aopts);

    // komentar: baca, kenali maksud balasan penjual terakhir, hitung ulang bila penjual menawarkan harga
    let cm = null;
    if (C) {
      const comments = C.parseComments(document);
      const lastSeller = [...comments].reverse().find((c) => c.isSeller) || null;
      const info = lastSeller ? C.classify(lastSeller.text) : null;
      let offerRes = null;
      if (info && info.price >= 300 && info.price !== data.priceYen && ['offer', 'dedicated', 'agree'].includes(info.intent) && info.price < data.priceYen * 1.5) {
        offerRes = A.analyze({ ...aopts, priceYen: info.price });
      }
      cm = { comments, info, offerRes };
    }
    if (tplItem && tplItem !== id) { selTpl = null; tplText = ''; tplMsg = ''; }
    const sig = JSON.stringify([location.pathname, data.translated, data.origFound, data.priceYen, manualText, res.verdict, res.n, res.scen && res.scen.mid.profit, res.warnings, collapsed, settings.side, photo && photo.at, photoLoading[id], hasKey, isGemini, webStatus, data.images.length, res.residual, enVer, res.rateSrc, res.unknown, fxRate && fxRate.at, cm && cm.comments.map((c) => c.name + c.time + c.text), selTpl, tplMore, tplMsg]);
    if (sig === lastSig && document.getElementById(HOST_ID)) return;
    lastSig = sig;
    render(res, data, manualText, photo, cm);
    ensureEnglish(res.unknown);
  }

  function ensurePhoto(id) {
    if (!id || id in photoCache || photoCache['_l' + id]) return;
    photoCache['_l' + id] = true;
    try {
      chrome.storage.local.get('photo:' + id, (l) => {
        photoCache[id] = (l && l['photo:' + id]) || null;
        lastSig = '';
        if (!photoCache[id] && autoPhoto && hasKey) readPhotos(false);
        else run();
      });
    } catch (e) { photoCache[id] = null; }
  }

  function readPhotos(manual) {
    const id = itemId();
    if (!lastData || photoLoading[id] === true) return;
    if (!hasKey) { photoLoading[id] = 'Isi API key dulu di Pengaturan (bagian Baca foto).'; lastSig = ''; run(); return; }
    if (!lastData.images.length) { photoLoading[id] = 'Tidak ada foto yang terdeteksi di halaman. Muat ulang halaman lalu coba lagi.'; lastSig = ''; run(); return; }
    photoLoading[id] = true;
    lastSig = '';
    run();
    try {
      const dc = A.detectCount ? A.detectCount(lastData.title, lastData.description) : { title: 0, desc: 0 };
      chrome.runtime.sendMessage({ type: 'readPhotos', images: lastData.images, listingTitle: lastData.title, dense: Math.max(dc.title, dc.desc) >= 8 }, (r) => {
        if (chrome.runtime.lastError) r = { ok: false, error: chrome.runtime.lastError.message };
        if (r && r.ok) {
          photoCache[id] = r.photo;
          photoLoading[id] = false;
          try { chrome.storage.local.set({ ['photo:' + id]: r.photo }); } catch (e) {}
        } else {
          photoLoading[id] = (r && r.error) || 'Gagal membaca foto.';
        }
        lastSig = '';
        run();
      });
    } catch (e) { photoLoading[id] = String(e.message || e); lastSig = ''; run(); }
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(run, 700);
  }

  function loadConfig(cb) {
    try {
      chrome.storage.sync.get(null, (s) => {
        settings = { ...A.DEFAULT_SETTINGS, ...(s || {}) };
        chrome.storage.local.get(['gameOverrides', 'collapsed', 'apiKey', 'autoPhoto', 'provider', 'geminiKey', 'autoEnglish'], (l) => {
          games = A.mergeGames(globalThis.MCA_DEFAULT_GAMES, l && l.gameOverrides);
          collapsed = !!(l && l.collapsed);
          hasKey = !!(l && (l.provider === 'gemini' ? l.geminiKey : l.apiKey));
          isGemini = !!(l && l.provider === 'gemini' && l.geminiKey);
          autoPhoto = !!(l && l.autoPhoto);
          autoEnglish = !(l && l.autoEnglish === false);
          cb && cb();
        });
      });
    } catch (e) { cb && cb(); }
  }

  loadConfig(() => {
    run();
    loadFx();
    new MutationObserver((muts) => {
      const host = document.getElementById(HOST_ID);
      if (host && muts.every((m) => host.contains(m.target))) return; // abaikan perubahan dari panel sendiri
      schedule();
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  });

  try {
    chrome.storage.onChanged.addListener(() => loadConfig(() => { lastSig = ''; run(); }));
  } catch (e) {}
})();
