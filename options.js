(() => {
  const D = globalThis.MercariAnalyzer.DEFAULT_SETTINGS;
  const keys = Object.keys(D);
  const $ = (id) => document.getElementById(id);
  const say = (t) => { $('msg').textContent = t; setTimeout(() => ($('msg').textContent = ''), 2000); };

  function fill(s, games) {
    keys.forEach((k) => { if ($(k)) $(k).value = s[k]; });
    $('games').value = JSON.stringify(games, null, 1);
  }

  const A = globalThis.MercariAnalyzer;
  chrome.storage.sync.get(null, (s) => {
    chrome.storage.local.get(['gameOverrides', 'apiKey', 'model', 'autoPhoto', 'provider', 'geminiKey', 'geminiModel', 'autoEnglish', 'photoModel', 'claudeBase'], (l) => {
      // tabel lama v0.3 (customGames) berisi salinan penuh data lama -> dibuang agar data baru tidak tertimpa
      chrome.storage.local.remove('customGames');
      fill({ ...D, ...(s || {}) }, A.mergeGames(globalThis.MCA_DEFAULT_GAMES, l.gameOverrides));
      $('provider').value = l.provider || 'gemini';
      $('geminiKey').value = l.geminiKey || '';
      $('geminiModel').value = l.geminiModel || '';
      $('photoModel').value = l.photoModel || '';
      $('apiKey').value = l.apiKey || '';
      $('model').value = l.model || '';
      $('claudeBase').value = l.claudeBase || '';
      $('autoPhoto').checked = !!l.autoPhoto;
      $('autoEnglish').checked = l.autoEnglish !== false;
    });
  });

  $('clearPhotos').onclick = () => {
    chrome.storage.local.get(null, (all) => {
      const ks = Object.keys(all).filter((k) => k.startsWith('photo:') || k.startsWith('en:'));
      chrome.storage.local.remove(ks, () => say(`${ks.length} cache (foto & judul Inggris) dihapus ✓`));
    });
  };

  // Router Claude selain Classai: minta izin akses ke alamatnya (harus dari klik pengguna).
  function routerPermission(base) {
    let origin = '';
    try { origin = base ? new URL(base).origin : ''; } catch (e) { return Promise.resolve(false); }
    if (!origin || origin === 'https://router.classai.id' || /api\.anthropic\.com$/i.test(origin)) return Promise.resolve(true);
    return chrome.permissions.request({ origins: [origin + '/*'] }).catch(() => false);
  }

  $('save').onclick = () => {
    $('err').textContent = '';
    const claudeBase = $('claudeBase').value.trim().replace(/\/+$/, '');
    routerPermission(claudeBase).then((ok) => { if (!ok) $('err').textContent = 'Base URL Claude tidak valid atau izin aksesnya ditolak — baca foto lewat router tidak akan jalan.'; });
    let games;
    try {
      games = JSON.parse($('games').value);
      if (!Array.isArray(games)) throw new Error('Tabel harus berupa array JSON.');
      games.forEach((g, i) => {
        if (!g.id || !g.name || !Array.isArray(g.aliases) || typeof g.low !== 'number' || typeof g.high !== 'number')
          throw new Error(`Entri #${i + 1} tidak lengkap (butuh id, name, aliases[], low, high).`);
      });
    } catch (e) { $('err').textContent = 'JSON tidak valid: ' + e.message; return; }

    const s = {};
    keys.forEach((k) => {
      const el = $(k);
      if (!el) return;
      s[k] = el.tagName === 'SELECT' ? el.value : parseFloat(el.value);
      if (el.tagName !== 'SELECT' && !Number.isFinite(s[k])) s[k] = D[k];
    });
    const base = new Map(globalThis.MCA_DEFAULT_GAMES.map((g) => [g.id, JSON.stringify(g)]));
    const overrides = games.filter((g) => base.get(g.id) !== JSON.stringify(g));
    chrome.storage.sync.set(s, () =>
      chrome.storage.local.set(
        { gameOverrides: overrides, provider: $('provider').value, geminiKey: $('geminiKey').value.trim(), geminiModel: $('geminiModel').value.trim(), photoModel: $('photoModel').value.trim(), apiKey: $('apiKey').value.trim(), model: $('model').value.trim(), claudeBase, autoPhoto: $('autoPhoto').checked, autoEnglish: $('autoEnglish').checked },
        () => say('Tersimpan ✓')
      )
    );
  };

  $('reset').onclick = () => {
    chrome.storage.local.remove(['customGames', 'gameOverrides'], () => {
      $('games').value = JSON.stringify(globalThis.MCA_DEFAULT_GAMES, null, 1);
      say('Tabel dikembalikan ke bawaan ✓');
    });
  };

  // ---------- update judul massal ----------
  const Bk = globalThis.MercariBulk;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const lget = (k) => new Promise((r) => chrome.storage.local.get(k, r));
  const lset = (o) => new Promise((r) => chrome.storage.local.set(o, r));
  const ask = (m) => new Promise((res) => chrome.runtime.sendMessage(m, (r) => res(chrome.runtime.lastError ? { ok: false, error: chrome.runtime.lastError.message } : r)));
  const bmsg = (t) => { $('bulkMsg').textContent = ' ' + t; };
  let bulkRows = [];

  $('bulkRun').onclick = async () => {
    const yes = Bk.parseLines($('bulkYes').value).map((x) => ({ ...x, lang: 'yes' }));
    const no = Bk.parseLines($('bulkNo').value).map((x) => ({ ...x, lang: 'no' }));
    const seen = new Set();
    const conflicts = [];
    const items = [];
    [...yes, ...no].forEach((it) => {
      const k = A.norm(it.title);
      if (seen.has(k)) { conflicts.push(it.title); return; }
      seen.add(k);
      items.push(it);
    });
    if (!items.length) { bmsg('Daftar kosong.'); return; }
    $('bulkRun').disabled = true;
    try {
      const { gameOverrides } = await lget('gameOverrides');
      const games = A.mergeGames(globalThis.MCA_DEFAULT_GAMES, gameOverrides);
      const defLow = parseFloat($('bulkLow').value) || 150;
      const defHigh = parseFloat($('bulkHigh').value) || 300;
      const needAI = items.filter((it) => !Bk.findExisting(it.title, games));
      const resolved = {};
      let aiError = '';
      if (!$('bulkNoAI').checked && needAI.length) {
        for (let i = 0; i < needAI.length; i += 20) {
          const batch = needAI.slice(i, i + 20);
          bmsg(`Mencari judul Jepang… ${Math.min(i + batch.length, needAI.length)}/${needAI.length}`);
          const r = await ask({ type: 'resolveTitles', titles: batch.map((b) => b.title) });
          if (!r || !r.ok) {
            aiError = (r && r.error) || 'gagal';
            needAI.slice(i).forEach((it) => (resolved[it.title] = { error: aiError }));
            break;
          }
          r.items.forEach((x) => (resolved[x.en] = x));
          await sleep(600);
        }
      }
      bulkRows = Bk.buildRows(items, resolved, { games, defLow, defHigh });
      renderBulk(conflicts, aiError);
      bmsg('');
    } finally { $('bulkRun').disabled = false; }
  };

  function renderBulk(conflicts, aiError) {
    const box = $('bulkPreview');
    box.textContent = '';
    const el = (tag, props, ...kids) => {
      const e = document.createElement(tag);
      Object.entries(props || {}).forEach(([k, v]) => (k === 'class' ? (e.className = v) : e.setAttribute(k, v)));
      kids.flat().forEach((c) => c != null && e.append(c.nodeType ? c : document.createTextNode(String(c))));
      return e;
    };
    const nUp = bulkRows.filter((r) => r.status === 'update').length;
    const nNew = bulkRows.length - nUp;
    box.append(el('p', {}, `${bulkRows.length} judul: ${nUp} sudah ada di tabel (hanya bahasa yang diubah), ${nNew} baru.`));
    if (conflicts.length) box.append(el('p', { class: 'hint', style: 'color:#b45309' }, 'Dilewati karena muncul di kedua daftar: ' + conflicts.join(', ')));
    if (aiError) box.append(el('p', { style: 'color:#b91c1c' }, 'Pencarian judul Jepang berhenti: ' + aiError + ' — baris tanpa judul Jepang bisa diisi manual atau diproses ulang nanti.'));

    const table = el('table', { class: 'bk' });
    table.append(el('tr', {}, ['Simpan', 'Judul Inggris', 'Status', 'Bahasa', 'Judul Jepang (bisa diedit)', 'Variasi lain (pisah koma)', 'Harga rb (min–maks)', 'Keyakinan AI'].map((h) => el('th', {}, h))));
    bulkRows.forEach((r, i) => {
      const cb = el('input', { type: 'checkbox' }); cb.checked = true;
      const lang = el('select', {}, el('option', { value: 'yes' }, 'EN ada'), el('option', { value: 'no' }, 'JP saja')); lang.value = r.lang;
      const jp = el('input', { type: 'text', value: r.jp || '' }); if (r.status === 'update') { jp.disabled = true; jp.value = '(sudah ada: ' + r.existingName + ')'; }
      const alts = el('input', { type: 'text', value: (r.alts || []).join(', ') }); if (r.status === 'update') alts.disabled = true;
      const lo = el('input', { type: 'number', value: r.low || '', style: 'width:60px', placeholder: r.status === 'update' ? 'tetap' : '' });
      const hi = el('input', { type: 'number', value: r.high || '', style: 'width:60px', placeholder: r.status === 'update' ? 'tetap' : '' });
      const conf = r.status === 'update' ? '—' : r.error ? 'gagal' : r.jp ? r.confidence : 'tidak ada';
      const tr = el('tr', { class: r.error ? 'er' : r.status === 'baru' && (!r.jp || r.confidence === 'low') ? 'lo' : '', title: r.error || '' },
        el('td', {}, cb), el('td', {}, r.title), el('td', {}, r.status === 'update' ? 'update' : 'baru'), el('td', {}, lang), el('td', {}, jp), el('td', {}, alts), el('td', {}, lo, ' – ', hi), el('td', {}, conf));
      tr._get = () => ({ on: cb.checked, lang: lang.value, jp: r.status === 'update' ? '' : jp.value.trim(), alts: r.status === 'update' ? [] : alts.value.split(/[,、，]/).map((x) => x.trim()).filter(Boolean), low: parseFloat(lo.value) || 0, high: parseFloat(hi.value) || 0 });
      table.append(tr);
    });
    box.append(table);
    box.append(el('p', { class: 'hint' }, 'Baris kuning = AI ragu / judul Jepang kosong (tetap dikenali lewat judul Inggris saja). Periksa judul Jepang sebelum menyimpan; AI bisa keliru.'));
    const saveBtn = el('button', { type: 'button' }, 'Simpan yang dicentang');
    const cancelBtn = el('button', { type: 'button' }, 'Batal');
    cancelBtn.onclick = () => { box.textContent = ''; bulkRows = []; };
    saveBtn.onclick = async () => {
      const trs = [...table.querySelectorAll('tr')].slice(1);
      const entries = [];
      let skipped = 0;
      trs.forEach((tr, i) => {
        const v = tr._get();
        if (!v.on) return;
        const row = { ...bulkRows[i], lang: v.lang, jp: v.jp, alts: v.alts, low: v.low, high: v.high };
        if (row.status === 'baru' && !(row.low > 0 && row.high >= row.low)) { skipped++; return; }
        entries.push(Bk.rowToEntry(row));
      });
      const { gameOverrides } = await lget('gameOverrides');
      const map = new Map((gameOverrides || []).map((g) => [g.id, g]));
      entries.forEach((e) => map.set(e.id, Object.assign({}, map.get(e.id) || {}, e)));
      const merged = [...map.values()];
      await lset({ gameOverrides: merged });
      $('games').value = JSON.stringify(A.mergeGames(globalThis.MCA_DEFAULT_GAMES, merged), null, 1);
      box.textContent = '';
      bulkRows = [];
      bmsg(`${entries.length} judul disimpan ✓` + (skipped ? ` (${skipped} dilewati: harga min/maks belum valid)` : '') + ' — muat ulang halaman Mercari untuk memakainya.');
    };
    box.append(saveBtn, cancelBtn);
  }
})();
