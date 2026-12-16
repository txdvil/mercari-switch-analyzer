// Service worker: buka pengaturan + baca FOTO listing dengan Claude vision (opsional, butuh API key sendiri).
const API = 'https://api.anthropic.com/v1/messages';
// Router Claude (mis. Classai: https://router.classai.id): alamat tanpa /v1 di ujung. Kosong = API resmi Anthropic.
function claudeUrl(base) {
  const b = String(base || '').trim().replace(/\/+$/, '').replace(/\/v1(\/messages)?$/i, '');
  return !b || /api\.anthropic\.com/i.test(b) ? API : b + '/v1/messages';
}
const DEFAULT_MODEL = 'claude-haiku-5-5';
const GEMINI_DEFAULT_MODEL = 'gemini-2.5-flash';
const MAX_SIDE = 1280;
const MAX_SIDE_DENSE = 2048; // foto padat (banyak kaset): resolusi lebih tinggi

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === 'openOptions') chrome.runtime.openOptionsPage();
  if (msg && msg.type === 'resolveTitles') {
    resolveTitles(msg).then(sendResponse, (e) => sendResponse({ ok: false, error: String((e && e.message) || e) }));
    return true;
  }
  if (msg && msg.type === 'refreshFx') {
    refreshFx().then(sendResponse, (e) => sendResponse({ ok: false, error: String((e && e.message) || e) }));
    return true;
  }
  if (msg && msg.type === 'translateTitles') {
    translateTitles(msg).then(sendResponse, (e) => sendResponse({ ok: false, error: String((e && e.message) || e) }));
    return true;
  }
  if (msg && msg.type === 'checkLangWeb') {
    checkLangWeb(msg).then(sendResponse, (e) => sendResponse({ ok: false, error: String((e && e.message) || e) }));
    return true;
  }
  if (msg && msg.type === 'readPhotos') {
    readPhotos(msg).then(sendResponse, (e) => sendResponse({ ok: false, error: String((e && e.message) || e) }));
    return true; // respons async
  }
});

function b64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// Unduh gambar (coba tiap kandidat URL), kecilkan ke <=1280px JPEG supaya murah & di bawah batas ukuran API.
async function fetchImage(cands, wantTiles) {
  let lastErr = 'tidak ada URL';
  for (const url of cands) {
    try {
      const r = await fetch(url, { credentials: 'omit' });
      if (!r.ok) { lastErr = `HTTP ${r.status}`; continue; }
      const type = r.headers.get('content-type') || 'image/jpeg';
      const buf = await r.arrayBuffer();
      try {
        const bmp = await createImageBitmap(new Blob([buf], { type }));
        const sc = Math.min(1, (wantTiles ? MAX_SIDE_DENSE : MAX_SIDE) / Math.max(bmp.width, bmp.height));
        const w = Math.max(1, Math.round(bmp.width * sc));
        const h = Math.max(1, Math.round(bmp.height * sc));
        const cv = new OffscreenCanvas(w, h);
        cv.getContext('2d').drawImage(bmp, 0, 0, w, h);
        const out = await cv.convertToBlob({ type: 'image/jpeg', quality: 0.85 });
        const res = { media: 'image/jpeg', data: b64(await out.arrayBuffer()) };
        if (wantTiles && bmp.width >= 400 && bmp.height >= 400) {
          // foto padat (banyak kaset kecil): potong jadi 4 kuadran (tumpang tindih 8%) dan perbesar agar label terbaca
          res.tiles = [];
          const tw = Math.round(bmp.width * 0.54), th = Math.round(bmp.height * 0.54);
          for (const [fx, fy] of [[0, 0], [0.46, 0], [0, 0.46], [0.46, 0.46]]) {
            const sx = Math.round(bmp.width * fx), sy = Math.round(bmp.height * fy);
            const k = Math.min(2.5, 1280 / Math.max(tw, th));
            const cw = Math.round(tw * k), ch = Math.round(th * k);
            const c2 = new OffscreenCanvas(cw, ch);
            c2.getContext('2d').drawImage(bmp, sx, sy, tw, th, 0, 0, cw, ch);
            const o2 = await c2.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
            res.tiles.push({ media: 'image/jpeg', data: b64(await o2.arrayBuffer()) });
          }
        }
        return res;
      } catch (e) {
        if (buf.byteLength < 4.5e6 && /^image\/(jpeg|png|webp|gif)/.test(type)) return { media: type.split(';')[0], data: b64(buf) };
        lastErr = 'gagal memproses gambar';
      }
    } catch (e) {
      lastErr = String((e && e.message) || e);
    }
  }
  throw new Error('Foto tidak bisa diunduh: ' + lastErr);
}

const PROMPT = `Ini foto-foto sebuah listing Mercari Jepang yang menjual game Nintendo Switch bekas (kaset/cartridge, kadang beserta box).
Tugas: daftar SEMUA judul game Switch yang terlihat atau bisa dikenali dari foto — dari teks di box/cover, artwork cover, atau label kaset.
Aturan:
- Jangan menebak judul yang tidak terlihat. Bila label kaset tidak terbaca, jangan karang judulnya; cukup hitung jumlah kaset.
- Satu judul cukup sekali walau muncul di banyak foto.
- "jp" = judul dalam bahasa Jepang bila terbaca, "en" = judul Inggris/resmi bila Anda yakin. Isi salah satu minimal.
- confidence: "high" bila teks judul terbaca jelas, "medium" bila dikenali dari artwork, "low" bila ragu.
- cartridge_count = jumlah kaset/box game yang terlihat di semua foto (angka, atau null bila tidak jelas).
- Bila kaset tersusun dalam grid, baca berurutan baris demi baris, kiri ke kanan, dan isi "pos" (mis. "B1K3" = baris 1 kolom 3) agar tidak ada yang terlewat atau terhitung dua kali.
- Label kaset Switch Jepang memuat kode model (mis. LA-H-xxxxx-JPN): bila terbaca jelas, isi "code" sebagai petunjuk tambahan; jangan mengarang kode.
- Kaset yang labelnya tidak bisa diidentifikasi: tetap masukkan dengan jp & en kosong dan confidence "low" (jangan menebak satu judul), supaya jumlahnya tetap terhitung.
Balas HANYA JSON valid tanpa teks lain:
{"titles":[{"pos":"","jp":"","en":"","code":"","confidence":"high"}],"cartridge_count":null,"notes":""}`;

// fetch dengan percobaan ulang untuk error server sementara (500/502/503/504/529)
async function fetchRetry(url, opt) {
  let r;
  for (let i = 0; i < 4; i++) {
    r = await fetch(url, opt);
    if (![500, 502, 503, 504, 529].includes(r.status)) return r; // 429 (kuota/rate limit) TIDAK diulang: percuma & memperparah
    await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
  }
  return r;
}


// Panggil penyedia AI terpilih (teks, dengan/ tanpa gambar). Mengembalikan {ok,text} atau {ok:false,error}.
async function callAI({ provider, apiKey, model, prompt, imgs, maxTokens, claudeBase }) {
  imgs = imgs || [];
  if (provider === 'gemini') {
    const parts = [];
    imgs.forEach((im, i) => {
      parts.push({ text: `Foto ${i + 1}:` });
      parts.push({ inline_data: { mime_type: im.media, data: im.data } });
    });
    parts.push({ text: prompt });
    const r = await fetchRetry(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 8192 } })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, error: `Gemini ${r.status}: ${(j.error && j.error.message) || 'gagal'}` };
    const cand = (j.candidates || [])[0];
    const text = ((cand && cand.content && cand.content.parts) || []).map((p) => p.text || '').join('');
    if (!text) return { ok: false, error: 'Gemini tidak memberi jawaban' + (cand && cand.finishReason ? ' (' + cand.finishReason + ')' : '') + '.' };
    return { ok: true, text, finish: (cand && cand.finishReason) || '' };
  }
  const content = [];
  imgs.forEach((im, i) => {
    content.push({ type: 'text', text: `Foto ${i + 1}:` });
    content.push({ type: 'image', source: { type: 'base64', media_type: im.media, data: im.data } });
  });
  content.push({ type: 'text', text: prompt });
  const url = claudeUrl(claudeBase);
  const viaRouter = url !== API;
  const headers = { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' };
  if (viaRouter) headers.authorization = 'Bearer ' + apiKey; // sebagian router membaca kunci dari sini
  const r = await fetchRetry(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ model, max_tokens: maxTokens || 1000, messages: [{ role: 'user', content }] })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, error: `${viaRouter ? 'Router Claude' : 'Claude API'} ${r.status}: ${(j.error && (j.error.message || j.error)) || 'gagal'}` };
  // Sebagian router membalas format OpenAI (choices[0].message.content).
  const text = ((j.content || []).find((c) => c.type === 'text') || {}).text || (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
  return { ok: true, text };
}


// Ambil objek JSON dari jawaban model (toleran: pagar ```json, teks di sekitar, koma di ujung).
function parseAiJson(text) {
  let t = String(text || '').replace(/```(?:json)?/gi, '');
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  t = t.slice(a, b + 1);
  try { return JSON.parse(t); } catch (e) { /* coba perbaiki */ }
  try { return JSON.parse(t.replace(/,\s*([}\]])/g, '$1')); } catch (e) { /* coba selamatkan item per item */ }
  return salvageList(t);
}
// Selamatkan objek-objek lengkap dari array "items"/"titles" yang JSON-nya rusak atau terpotong.
function salvageList(t) {
  for (const key of ['items', 'titles']) {
    const k = t.indexOf('"' + key + '"');
    const st = k >= 0 ? t.indexOf('[', k) : -1;
    if (st < 0) continue;
    const out = [];
    let depth = 0, from = -1, inStr = false, esc = false;
    for (let i = st + 1; i < t.length; i++) {
      const c = t[i];
      if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') inStr = true;
      else if (c === '{') { if (depth++ === 0) from = i; }
      else if (c === '}' && depth > 0 && --depth === 0) {
        try { out.push(JSON.parse(t.slice(from, i + 1).replace(/,\s*([}\]])/g, '$1'))); } catch (e) { /* lewati */ }
      }
    }
    if (out.length) return { [key]: out };
  }
  return null;
}
// Panggil AI lalu parse JSON; bila gagal, ulang sekali dengan perintah lebih tegas.
async function callAIJson(opts) {
  let last = '';
  for (let k = 0; k < 2; k++) {
    const ai = await callAI(k ? Object.assign({}, opts, { prompt: opts.prompt + '\n\nPENTING: balas HANYA objek JSON valid, tanpa penjelasan, tanpa ```.' }) : opts);
    if (!ai.ok) return ai;
    const parsed = parseAiJson(ai.text);
    if (parsed) return { ok: true, parsed };
    last = (ai.finish && ai.finish !== 'STOP' ? '[' + ai.finish + '] ' : '') + String(ai.text || '').replace(/\s+/g, ' ').slice(-70);
  }
  return { ok: false, error: 'Jawaban AI tidak bisa dibaca sebagai JSON' + (last ? ' (“' + last + '”)' : ' (kosong)') + '. Coba lagi atau ganti model.' };
}
function cleanTitleForAI(t) {
  return String(t || '').replace(/\[(?:foto|photo)\]/gi, '').replace(/\([^)]*(?:illegible|unclear|not visible|tidak jelas|\?)[^)]*\)/gi, '').replace(/\s+/g, ' ').trim();
}

async function aiSettings(forPhoto) {
  const st = await chrome.storage.local.get(['apiKey', 'model', 'provider', 'geminiKey', 'geminiModel', 'photoModel', 'claudeBase']);
  const provider = st.provider === 'gemini' ? 'gemini' : 'claude';
  const apiKey = provider === 'gemini' ? st.geminiKey : st.apiKey;
  const model = provider === 'gemini' ? st.geminiModel || GEMINI_DEFAULT_MODEL : st.model || DEFAULT_MODEL;
  return { provider, apiKey, model: forPhoto && st.photoModel ? st.photoModel : model, claudeBase: provider === 'claude' ? st.claudeBase || '' : '' };
}

const TRANSLATE_PROMPT = `Berikut judul game Nintendo Switch (bahasa Jepang ATAU Inggris; bisa terpotong atau berisik, karena diambil dari listing Mercari). Jika sudah Inggris, isi "en" dengan judul resmi yang benar.
Untuk tiap judul, beri JUDUL INGGRIS RESMI hanya bila Anda yakin game itu ada di Switch dan tahu nama resminya. Bila tidak yakin, isi "en" dengan string kosong — jangan menebak atau menerjemahkan harfiah.
confidence: "high" bila sangat yakin, "medium" bila cukup yakin, "low" bila ragu.
Tambahan untuk tiap judul (isi hanya bila Anda cukup tahu, kalau ragu pakai nilai netral):
- "lang": apakah RILISAN JEPANG (kaset Jepang) game itu punya opsi bahasa Inggris di dalam game: "yes", "no", atau "unknown".
- "low" dan "high": perkiraan harga jual kaset bekas (kaset saja) di Indonesia, dalam RIBU rupiah (mis. 350 = Rp350.000); 0 dan 0 bila tidak tahu.
Balas HANYA JSON valid: {"items":[{"jp":"<judul persis seperti input>","en":"","confidence":"high","lang":"unknown","low":0,"high":0}]}

Judul:
`;

// Cek bahasa Inggris lewat Gemini + Google Search grounding (satu judul per panggilan agar sumbernya jelas).
async function checkLangOne(apiKey, model, name) {
  const prompt = `Cari di web: apakah rilisan JEPANG (kaset fisik / eShop Jepang) dari game Nintendo Switch "${name}" punya opsi bahasa Inggris di dalam game (teks/menu)?
Utamakan sumber resmi (halaman Nintendo/penerbit Jepang, kolom 対応言語 / Supported languages di eShop Jepang, perfectly-nintendo.com), lalu situs ulasan tepercaya.
Balas HANYA JSON: {"lang":"yes","note":"alasan singkat maks 15 kata"}. lang = "yes" | "no" | "unknown". Pakai "unknown" bila sumber tidak jelas atau bertentangan; jangan menebak.`;
  const r = await fetchRetry(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.1 } })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, status: r.status, error: `Gemini ${r.status}: ${(j.error && j.error.message) || 'gagal'}` };
  const cand = (j.candidates || [])[0] || {};
  const text = ((cand.content && cand.content.parts) || []).map((p) => p.text || '').join('');
  const parsed = parseAiJson(text);
  const chunks = ((cand.groundingMetadata && cand.groundingMetadata.groundingChunks) || []).map((c) => c.web).filter((w) => w && w.uri);
  let lang = parsed && ['yes', 'no'].includes(parsed.lang) ? parsed.lang : 'unknown';
  if (lang !== 'unknown' && !chunks.length) lang = 'unknown'; // tanpa sumber hasil pencarian = tidak dipercaya
  return { ok: true, lang, note: String((parsed && parsed.note) || '').slice(0, 160), src: chunks[0] ? chunks[0].uri : '', srcTitle: chunks[0] ? chunks[0].title || '' : '' };
}
async function checkLangWeb(msg) {
  const { provider, apiKey, model, claudeBase } = await aiSettings();
  if (provider !== 'gemini' || !apiKey) return { ok: false, error: 'Cek bahasa via web butuh penyedia Google Gemini + API key (Pengaturan → Baca foto).' };
  const list = (msg.titles || []).filter((t) => t && t.id && t.name).slice(0, 15);
  const items = [];
  let error = '';
  for (let i = 0; i < list.length && !error; i += 3) {
    const batch = list.slice(i, i + 3);
    const rs = await Promise.all(batch.map((t) => checkLangOne(apiKey, model, cleanTitleForAI(t.name)).catch((e) => ({ ok: false, error: String((e && e.message) || e) }))));
    rs.forEach((r, k) => {
      if (r.ok) items.push({ id: batch[k].id, lang: r.lang, note: r.note, src: r.src, srcTitle: r.srcTitle });
      else if (!error) error = r.error;
    });
  }
  if (!items.length && error) return { ok: false, error };
  return { ok: true, items, error };
}

async function translateTitles(msg) {
  const { provider, apiKey, model, claudeBase } = await aiSettings();
  if (!apiKey) return { ok: false, error: 'API key belum diisi (Pengaturan → Baca foto).' };
  const titles = (msg.titles || []).map((t) => cleanTitleForAI(t).slice(0, 120)).filter(Boolean).slice(0, 12);
  if (!titles.length) return { ok: true, items: [] };
  const r = await callAIJson({ provider, apiKey, model, claudeBase, prompt: TRANSLATE_PROMPT + titles.map((t, i) => `${i + 1}. ${t}`).join('\n'), maxTokens: 800 });
  if (!r.ok) return r;
  const parsed = r.parsed;
  const items = (Array.isArray(parsed.items) ? parsed.items : []).map((x) => ({
    jp: String(x.jp || '').trim(),
    en: String(x.en || '').trim(),
    confidence: ['high', 'medium', 'low'].includes(x.confidence) ? x.confidence : 'low',
    lang: ['yes', 'no', 'unknown'].includes(x.lang) ? x.lang : 'unknown',
    low: Math.max(0, Math.round(+x.low || 0)),
    high: Math.max(0, Math.round(+x.high || 0))
  }));
  return { ok: true, items, provider, model };
}

async function readPhotos(msg) {
  const { provider, apiKey, model, claudeBase } = await aiSettings(true);
  if (!apiKey) return { ok: false, error: `API key ${provider === 'gemini' ? 'Gemini' : 'Anthropic'} belum diisi (Pengaturan → Baca foto).` };
  const groups = (msg.images || []).slice(0, 8);
  if (!groups.length) return { ok: false, error: 'Tidak ada foto yang ditemukan di halaman.' };

  const imgs = [];
  let tiled = false;
  let okImgs = 0;
  let lastErr = '';
  for (let i = 0; i < groups.length; i++) {
    try {
      const im = await fetchImage(groups[i], msg.dense && i === 0);
      imgs.push({ media: im.media, data: im.data });
      if (im.tiles) { im.tiles.forEach((t) => imgs.push(t)); tiled = true; }
      okImgs++;
    } catch (e) {
      lastErr = e.message;
    }
  }
  if (!okImgs) return { ok: false, error: lastErr || 'Semua foto gagal diunduh.' };
  const prompt = `${msg.listingTitle ? 'Judul listing: ' + msg.listingTitle + '\n' : ''}${tiled ? 'CATATAN: setelah foto pertama, 4 gambar berikutnya adalah potongan diperbesar (kuadran kiri-atas, kanan-atas, kiri-bawah, kanan-bawah, sedikit tumpang tindih) dari foto pertama itu. Itu bagian dari foto yang sama, jangan hitung kaset dua kali.\n' : ''}${PROMPT}`;
  const ai = await callAI({ provider, apiKey, model, claudeBase, prompt, imgs, maxTokens: 4000 });
  if (!ai.ok) return ai;
  const text = ai.text;
  const parsed = parseAiJson(text);
  if (!parsed) return { ok: false, error: 'Jawaban model tidak bisa dibaca sebagai JSON: ' + String(text || '').replace(/\s+/g, ' ').slice(0, 120) };
  const titles = (Array.isArray(parsed.titles) ? parsed.titles : [])
    .map((t) => ({ pos: String(t.pos || '').trim(), code: String(t.code || '').trim(), jp: String(t.jp || '').trim(), en: String(t.en || '').trim(), confidence: ['high', 'medium', 'low'].includes(t.confidence) ? t.confidence : 'medium' }))
    .filter((t) => t.jp || t.en);
  const count = Number.isFinite(+parsed.cartridge_count) && parsed.cartridge_count !== null ? +parsed.cartridge_count : null;
  return { ok: true, photo: { titles, count, notes: String(parsed.notes || ''), images: okImgs, provider, model, at: Date.now() } };
}


// Kurs online JPY->IDR (tanpa API key). Sumber 1: Frankfurter (kurs referensi bank sentral), cadangan: open.er-api.com.
// Hasil disimpan di chrome.storage.local.fxRate; dianggap segar selama 6 jam.
const FX_TTL = 6 * 3600 * 1000;
async function refreshFx() {
  const { fxRate } = await chrome.storage.local.get('fxRate');
  if (fxRate && fxRate.idr > 0 && Date.now() - fxRate.at < FX_TTL) return { ok: true, fxRate, cached: true };
  const tries = [
    ['Frankfurter', async () => {
      const r = await fetch('https://api.frankfurter.dev/v2/rate/JPY/IDR');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      return { idr: +j.rate, date: j.date || '' };
    }],
    ['ExchangeRate-API', async () => {
      const r = await fetch('https://open.er-api.com/v6/latest/JPY');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      if (j.result && j.result !== 'success') throw new Error('result ' + j.result);
      return { idr: +(j.rates && j.rates.IDR), date: j.time_last_update_utc || '' };
    }]
  ];
  let lastErr = '';
  for (const [src, fn] of tries) {
    try {
      const v = await fn();
      // sanity: 1 JPY harus di kisaran Rp 50–300
      if (!(v.idr > 50 && v.idr < 300)) throw new Error('nilai tidak masuk akal: ' + v.idr);
      const out = { idr: v.idr, src, date: v.date, at: Date.now() };
      await chrome.storage.local.set({ fxRate: out });
      return { ok: true, fxRate: out };
    } catch (e) { lastErr = src + ': ' + (e.message || e); }
  }
  return { ok: false, error: lastErr, fxRate: fxRate || null };
}


// Judul Inggris -> judul Jepang resmi + variasi pendek (untuk update judul massal di Pengaturan).
const RESOLVE_PROMPT = `Berikut judul game Nintendo Switch dalam bahasa Inggris.
Untuk tiap judul beri:
- "jp": judul Jepang resmi sebagaimana dijual di Jepang (aksara Jepang asli, seperti yang biasa ditulis penjual di Mercari).
- "alts": maksimal 3 variasi PENDEK yang lazim dipakai penjual Jepang di judul listing (singkatan, tanpa subjudul, ejaan katakana lain) — hanya bila Anda yakin.
Aturan: bila game tidak dirilis di Jepang atau Anda tidak yakin judul Jepangnya, isi "jp" dengan string kosong. Jangan menebak dan jangan menerjemahkan harfiah.
confidence: "high" bila sangat yakin, "medium" bila cukup yakin, "low" bila ragu.
Balas HANYA JSON valid: {"items":[{"en":"<persis seperti input>","jp":"","alts":[],"confidence":"high"}]}

Judul:
`;

async function resolveTitles(msg) {
  const { provider, apiKey, model, claudeBase } = await aiSettings();
  if (!apiKey) return { ok: false, error: 'API key belum diisi (bagian Baca foto di atas).' };
  const titles = (msg.titles || []).map((t) => cleanTitleForAI(t).slice(0, 150)).filter(Boolean).slice(0, 25);
  if (!titles.length) return { ok: true, items: [] };
  const r = await callAIJson({ provider, apiKey, model, claudeBase, prompt: RESOLVE_PROMPT + titles.map((t, i) => `${i + 1}. ${t}`).join('\n'), maxTokens: 3000 });
  if (!r.ok) return r;
  const parsed = r.parsed;
  const raw = Array.isArray(parsed.items) ? parsed.items : [];
  const items = titles.map((t, i) => {
    const x = raw.find((r) => String(r.en || '').trim().toLowerCase() === t.toLowerCase()) || raw[i] || {};
    return {
      en: t,
      jp: String(x.jp || '').trim(),
      alts: (Array.isArray(x.alts) ? x.alts : []).map((v) => String(v || '').trim()).filter(Boolean).slice(0, 3),
      confidence: ['high', 'medium', 'low'].includes(x.confidence) ? x.confidence : 'low'
    };
  });
  return { ok: true, items, provider, model };
}
