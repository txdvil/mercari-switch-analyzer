// Update judul MASSAL: daftar judul Inggris (1 baris 1 judul) + status bahasa -> entri tabel.
// Judul yang sudah ada di tabel hanya di-update bahasanya (tanpa AI); judul baru dicarikan judul Jepangnya oleh AI.
(function (root) {
  'use strict';
  const A = () => root.MercariAnalyzer;
  const MAX_LINES = 400;

  // "  1. Super Mario Odyssey | 500-650" -> {title, low, high}
  function parseLines(text) {
    const out = [];
    const seen = new Set();
    String(text || '').split(/\r?\n/).forEach((raw) => {
      let line = raw.replace(/^\s*(?:[-*・•●▪]|\d+\s*[.)、])\s*/, '').trim();
      if (!line) return;
      let title = line;
      let low = 0;
      let high = 0;
      const sep = line.search(/[|\t]/);
      if (sep > 0) {
        title = line.slice(0, sep).trim();
        const price = line.slice(sep + 1).replace(/[Rr][Pp]\.?|rb|ribu|k\b|,|\./g, '').trim();
        const m = price.match(/(\d+)\s*[-–~〜]\s*(\d+)/);
        if (m) { low = +m[1]; high = +m[2]; if (low > high) [low, high] = [high, low]; }
        else if (/^\d+$/.test(price)) { low = Math.round(+price * 0.9); high = Math.round(+price * 1.1); }
        // tabel memakai RIBU rupiah: angka >= 5000 dianggap rupiah penuh (mis. 550.000) -> 550
        if (low >= 5000) { low = Math.round(low / 1000); high = Math.round(high / 1000); }
      }
      title = title.replace(/\s+/g, ' ');
      if (title.length < 2) return;
      const k = A().norm(title);
      if (!k || seen.has(k)) return;
      seen.add(k);
      out.push({ title, low, high });
    });
    return out.slice(0, MAX_LINES);
  }

  // Cari entri tabel yang sama dengan judul ini (cocok penuh, atau satu-satunya alias yang menutup >=75% judul)
  function findExisting(title, games) {
    const norm = A().norm;
    const nt = norm(title);
    if (!nt) return null;
    let best = null;
    let bestScore = 0;
    games.forEach((g) => {
      [g.name].concat(g.aliases || []).forEach((a) => {
        const na = norm(a);
        if (na.length < 4) return;
        let score = 0;
        if (na === nt) score = 1;
        else if (nt.includes(na) && na.length / nt.length >= 0.75) score = na.length / nt.length;
        else if (na.includes(nt) && nt.length / na.length >= 0.75) score = nt.length / na.length;
        if (score > bestScore) { bestScore = score; best = g; }
      });
    });
    return bestScore >= 0.75 ? best : null;
  }

  // items: [{title, low, high, lang}] ; resolved: {[title]: {jp, alts, confidence, error}} ; opts: {games, defLow, defHigh}
  // -> baris pratinjau: {title, lang, status:'update'|'baru', id, jp, alts, confidence, low, high, error, existingName}
  function buildRows(items, resolved, opts) {
    const norm = A().norm;
    return items.map((it) => {
      const ex = findExisting(it.title, opts.games);
      if (ex) {
        return { title: it.title, lang: it.lang, status: 'update', id: ex.id, existingName: ex.name, jp: '', alts: [], confidence: 'high', low: it.low || 0, high: it.high || 0, oldLang: ex.lang };
      }
      const r = (resolved && resolved[it.title]) || {};
      return {
        title: it.title, lang: it.lang, status: 'baru', id: 'user-' + norm(it.title).slice(0, 40),
        jp: r.jp || '', alts: r.alts || [], confidence: r.confidence || (r.jp ? 'medium' : 'low'), error: r.error || '',
        low: it.low || opts.defLow, high: it.high || opts.defHigh
      };
    });
  }

  // baris pratinjau -> entri override. Baris 'update' hanya mengubah bahasa (+harga bila diisi).
  function rowToEntry(row) {
    if (row.status === 'update') {
      const e = { id: row.id, lang: row.lang, verified: true, src: '' }; // src kosong: tautan sumber lama dihapus (bisa bertentangan dgn daftar Anda)
      if (row.low > 0 && row.high >= row.low) { e.low = row.low; e.high = row.high; }
      return e;
    }
    const aliases = [row.title, row.jp].concat(row.alts || []).map((x) => String(x || '').trim()).filter(Boolean);
    return {
      id: row.id, name: row.title, aliases: Array.from(new Set(aliases)),
      low: row.low, high: row.high, lang: row.lang, verified: true, userAdded: true
    };
  }

  root.MercariBulk = { parseLines, findExisting, buildRows, rowToEntry, MAX_LINES };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MercariBulk;
})(typeof window !== 'undefined' ? window : globalThis);
