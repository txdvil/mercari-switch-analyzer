// Logika analisis murni (tanpa DOM) — dipakai content.js dan tes Node.
(function (root) {
  'use strict';

  const DEFAULT_SETTINGS = {
    rateFallback: 114,     // Rp per ¥ bila kurs di halaman tidak terbaca
    rateManual: 0,         // >0 = paksa pakai kurs ini
    rateSource: 'mercari', // 'mercari' = label ≈Rp di halaman dulu, 'online' = kurs online dulu (keduanya jatuh ke yang lain bila kosong)
    rateMarkupPct: 0,      // % tambahan di atas kurs otomatis (selisih kartu/forwarder); tidak dipakai bila kurs manual
    targetMargin: 25,      // % margin target
    defJpLowK: 75,         // kisaran harga default (ribu Rp) saat menambah judul dgn pilihan "JP saja"
    defJpHighK: 125,
    defEnLowK: 250,        // ... dan "EN ada"
    defEnHighK: 350,
    minSellK: 0,           // harga jual minimum per kaset (ribu Rp); 0 = nonaktif
    shipPerCart: 25000,    // Rp ongkir internasional per kaset (skenario tengah)
    dutyPct: 8,            // % bea+pajak dari (barang + ongkir) (skenario tengah)
    feePct: 7,             // % fee marketplace + packing dari penjualan (skenario tengah)
    domesticShipYen: 900,  // ¥ ongkir dalam Jepang bila listing 着払い
    jpDiscountPct: 10,     // % potongan harga jual untuk kaset region Jepang (perkiraan; listing Tokopedia umumnya region USA)
    unknownLow: 80000,     // Rp nilai kaset tak dikenal (rendah)
    unknownHigh: 250000,   // Rp nilai kaset tak dikenal (tinggi)
    side: 'right'
  };

  // Pengali skenario relatif terhadap skenario tengah
  const SCEN = {
    cons: { shipX: 1.5, dutyX: 1.5, feeD: 1 },
    mid: { shipX: 1, dutyX: 1, feeD: 0 },
    good: { shipX: 0.7, dutyX: 0.5, feeD: -1 }
  };

  function norm(s) {
    return String(s || '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/é/g, 'e')
      .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
      .replace(/[ー\s　・･\-–—_:：.,，、。!！?？'’"“”‘()（）\[\]【】「」『』\/／&＆+＋~〜*＊★☆♪]/g, '');
  }

  function matchGames(text, games) {
    let t = norm(text);
    const entries = [];
    games.forEach((g) =>
      (g.aliases || []).forEach((a) => {
        const n = norm(a);
        if (n.length >= 2) entries.push({ g, n });
      })
    );
    entries.sort((a, b) => b.n.length - a.n.length);
    const found = new Map();
    for (const e of entries) {
      let i;
      while ((i = t.indexOf(e.n)) >= 0) {
        t = t.slice(0, i) + '\u0000'.repeat(e.n.length) + t.slice(i + e.n.length);
        if (!found.has(e.g.id)) found.set(e.g.id, e.g);
      }
    }
    return [...found.values()];
  }

  // Jumlah per judul: "あつまれ どうぶつの森(3枚)", "ポケモン x2", "Splatoon 3 ×2", "マリオRPG 2本"
  function titleQuantities(text, games) {
    const qty = {};
    String(text || '').normalize('NFKC').split(/[\n,、，;；]|\s\/\s/).forEach((seg) => {
      const m = seg.match(/[(\[]\s*(?:[x×]\s*)?(\d{1,2})\s*(?:枚|本セット|本|個|点|セット|pcs|copies|copy)?\s*[)\]]\s*$|\s[x×]\s*(\d{1,2})\s*$|^\s*[x×]\s*(\d{1,2})\s+|\s(\d{1,2})\s*(?:枚|個|本)\s*$|(?:^|\s)(\d{1,2})\s*(?:枚|個|本)\s/i);
      if (!m) return;
      const n = +(m[1] || m[2] || m[3] || m[4] || m[5]);
      if (!(n > 1 && n <= 20)) return;
      const hit = matchGames(seg.replace(m[0], ' '), games);
      if (hit.length === 1) qty[hit[0].id] = Math.max(qty[hit[0].id] || 0, n);
    });
    return qty;
  }

  const BULLET = /^[・･\-–*•■□●○◆◇▶▷▪]\s*/;
  const SKIP_WORDS = /対応|状態|本数|プラットフォーム|セット内容|収録|動作|送料|即購入|発送|コメント|値下げ|機種|ご覧|ありがとう|プロフ|nintendo\s*switch|パッケージ|ソフト|ゲーム|セット|中古|美品|新品|傷|汚れ|クリスマス|ご検討/i;

  // Ambil kandidat judul dari baris daftar (bullet / "収録タイトル:" / blok setelah "セット内容:")
  const MODEL_NO = /\b(?:LA|HAC|BEE|HAD)-[A-Z]-[A-Z0-9]{3,}(?:-[A-Z0-9]{2,4})*/gi;
  const BRAND_ONLY = /^(?:pokemon|ポケモン|ぽけもん|ぽけっともんすたー|pocketmonsters?|mario|まりお|zelda|ぜるだ|nintendo|にんてんどー|switch|animalcrossing)$/;
  function candidateParts(text, all) {
    const out = [];
    let inList = false;
    String(text || '')
      .normalize('NFKC')
      .replace(MODEL_NO, ' ')
      .split(/\n+/)
      .forEach((raw) => {
        let line = raw.trim();
        if (!line) return;
        // Daftar Inggris satu baris: "... Included titles: A, B, C. Thank you ..."
        const inl = line.match(/(?:included\s+titles?|titles?\s+included|set\s+includes?|includes?|contents?|lineup)\s*[:：]\s*(.+)$/i);
        if (inl && /,/.test(inl[1])) {
          inl[1].split(/\s[-–]\s*(?:model|compatible|condition|shipping|note)/i)[0].split(/\.\s+(?=[A-Z])/)[0].replace(/\([^)]*\)/g, '').split(/,\s*|\s+and\s+/i).forEach((p) => {
            p = p.trim().replace(/\s*thank you.*$/i, '').replace(/\.$/, '').trim();
            if (p) out.push(p);
          });
          return;
        }
        let isBullet = BULLET.test(line);
        if (isBullet) line = line.replace(BULLET, '');
        const m = line.match(/^([^:：]{1,14})[:：]\s*(.*)$/);
        let take = all || isBullet || inList;
        if (m) {
          if (/収録|セット内容|タイトル|内容|ラインナップ/.test(m[1])) {
            inList = m[2] === '';
            line = m[2];
            take = true;
          } else {
            inList = false;
            if (!all) take = false;
            else line = m[2];
          }
        }
        if (!take || !line) return;
        line.split(/[、,，\/／]/).forEach((p) => {
          p = p.trim();
          if (p) out.push(p);
        });
      });
    return out;
  }

  function unknownTitles(text, games, all) {
    const res = [];
    const seen = new Set();
    candidateParts(text, all).forEach((p) => {
      if (p.length < 3 || p.length > 60) return;
      if (matchGames(p, games).length) return;
      if (SKIP_WORDS.test(p)) return;
      if (!/[A-Za-z぀-ヿ一-鿿]/.test(p)) return;
      const k = norm(p);
      if (BRAND_ONLY.test(k)) return;
      if (seen.has(k)) return;
      seen.add(k);
      res.push(p);
    });
    return res;
  }

  const NOISE = /送料|無料|まとめ|動作|確認|ケース|付き|付属|ニンテンドー|任天堂|スイッチ|switch|カセット|ソフト|即決|匿名|お得|大量|人気|パッケージ|値下|セット|中古|美品|新品|傷汚れ|説明|状態|商品|発送|購入|プロフ|ありがとう|よろしく|お願い/i;

  // Potongan teks yang TIDAK cocok dengan judul mana pun (hanya petunjuk, tidak ikut dihitung nilainya)
  function residualSegments(text, games, limit) {
    const out = [];
    const seen = new Set();
    String(text || '')
      .normalize('NFKC')
      .split(/[\n、。,，\/／・|｜+＋×x【】「」『』()（）\[\]<>＜＞\s]+/)
      .forEach((p) => {
        p = p.trim();
        if (p.length < 4 || p.length > 40) return;
        if (!/[ァ-ヶ一-鿿A-Za-z]{4,}/.test(p)) return;
        if (/^[\d¥￥,.円]+$/.test(p) || /^https?:/i.test(p)) return;
        if (NOISE.test(p) || /[:：]$/.test(p) || /^nintendo$/i.test(p) || /する$|です$|ます$|ました$/.test(p)) return;
        if (matchGames(p, games).length) return;
        const k = norm(p);
        if (seen.has(k)) return;
        seen.add(k);
        out.push(p);
      });
    return out.slice(0, limit || 8);
  }

  // Gabungkan tabel bawaan dengan override pengguna (per id). Entri baru milik pengguna ikut ditambahkan.
  function mergeGames(defaults, overrides) {
    const map = new Map();
    (defaults || []).forEach((g) => map.set(g.id, g));
    (overrides || []).forEach((g) => map.set(g.id, Object.assign({}, map.get(g.id) || {}, g)));
    return [...map.values()];
  }

  function detectCount(title, desc) {
    const take = (t) => {
      const re = /(\d{1,3})\s*(?:本|点|個|タイトル|種)/g;
      let s = String(t || '').normalize('NFKC');
      const W = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
      s = s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?=(?:[a-zé]+\s+){0,3}(?:copies|copy|pcs|pieces|cartridges?|carts?|games?|titles?|software))/gi, (x, w) => W[w.toLowerCase()] + ' ');
      s = s.replace(/(\d{1,2})\s+(?=(?:[a-zé]+\s+){0,3}(?:game\s+software|software|games|cartridges))/gi, (x, d) => d + ' titles ');
      let m;
      let max = 0;
      const cp = /(\d{1,3})\s*(?:copies|copy|pcs|pieces|units)\b|(?:^|[\s(\[])[x×]\s*(\d{1,2})\b/gi;
      while ((m = cp.exec(s))) max = Math.max(max, +(m[1] || m[2]));
      while ((m = re.exec(s))) max = Math.max(max, +m[1]);
      // Inggris: "Number of included titles: 8", "8 titles/games/cartridges", "8-Pack", "Pack of 8"
      const en = /(?:number\s+of\s+(?:included\s+)?(?:titles?|games?|cartridges?|cards?)|included\s+titles?\s+count)\s*[:\-]?\s*(\d{1,3})|(\d{1,3})\s*(?:titles?|games|cartridges|carts)\b|(\d{1,3})\s*-?\s*pack\b|pack\s+of\s+(\d{1,3})/gi;
      while ((m = en.exec(s))) max = Math.max(max, +(m[1] || m[2] || m[3] || m[4]));
      return Math.min(max, 50);
    };
    return { title: take(title), desc: take(desc) };
  }

  function scenario(name, p) {
    const k = SCEN[name];
    const ship = p.s.shipPerCart * p.n * k.shipX;
    const base = p.itemRp + ship;
    const duty = base * ((p.s.dutyPct / 100) * k.dutyX);
    const cost = base + duty;
    const feePct = Math.max(0, p.s.feePct + k.feeD);
    const sales = p.sales[name];
    const net = sales * (1 - feePct / 100);
    const profit = net - cost;
    return { sales, net, cost, profit, margin: cost > 0 ? profit / cost : 0 };
  }

  // Harga (¥, tidak termasuk ongkir dalam negeri bila ditambahkan) agar margin = m pada skenario `name`
  function priceAtMargin(m, name, p) {
    const k = SCEN[name];
    const feePct = Math.max(0, p.s.feePct + k.feeD);
    const net = p.sales[name] * (1 - feePct / 100);
    const ship = p.s.shipPerCart * p.n * k.shipX;
    const duty = (p.s.dutyPct / 100) * k.dutyX;
    const itemRp = net / ((1 + m) * (1 + duty)) - ship;
    const yen = itemRp / p.rate - p.domesticExtraYen;
    return Math.max(0, Math.floor(yen / 100) * 100);
  }

  function analyze(o) {
    const s = Object.assign({}, DEFAULT_SETTINGS, o.settings || {});
    const games = o.games || [];
    const manual = o.manualText || '';
    const photo = o.photo && Array.isArray(o.photo.titles) ? o.photo : null;
    const photoTitles = photo ? photo.titles.filter((t) => t && (t.jp || t.en)) : [];
    const photoText = photoTitles.map((t) => [t.jp, t.en].filter(Boolean).join(' ')).join('\n');
    const fullText = [o.title, o.description, manual, photoText].join('\n');

    const jpF = 1 - (s.jpDiscountPct || 0) / 100;
    const matched = matchGames(fullText, games).map((g) => ({
      // potongan hanya untuk harga yang berasal dari listing region USA/Asia (priced); perkiraan lama sudah utk kaset JP
      ...g, lowRaw: g.low, highRaw: g.high,
      low: g.priced ? Math.round(g.low * jpF) : g.low,
      high: g.priced ? Math.round(g.high * jpF) : g.high
    }));
    const tq = titleQuantities([o.title, o.description, manual].join('\n'), games);
    matched.forEach((g) => { if (tq[g.id] > 1) g.qty = tq[g.id]; });
    // Judul tak dikenal dari deskripsi + foto digabung: yang sama (JP/EN, beda spasi/tanda baca) dihitung SATU.
    const enMap = o.enMap || {};
    const cleanLbl = (l) => String(l).replace(/\s*\[foto\]$/, '').replace(/\s*\(.*\)$/, '').trim();
    const cand = [];
    unknownTitles(o.description, games, false).concat(unknownTitles(manual, games, true)).forEach((l) => {
      const keys = [norm(l)];
      const en = enMap[norm(cleanLbl(l))];
      if (en) keys.push(norm(en));
      cand.push({ label: l, keys });
    });
    photoTitles.forEach((t) => {
      const txt = [t.jp, t.en].filter(Boolean).join(' ');
      if (matchGames(txt, games).length) return;
      const label = (t.jp || t.en) + (t.jp && t.en ? ' (' + t.en + ')' : '') + ' [foto]';
      const keys = [t.jp, t.en].filter(Boolean).map(norm);
      const en = enMap[norm(t.jp || t.en)];
      if (en) keys.push(norm(en));
      cand.push({ label, keys });
    });
    const groups = [];
    cand.forEach((c) => {
      const g = groups.find((x) => x.keys.some((k) => k && c.keys.includes(k)));
      if (g) c.keys.forEach((k) => g.keys.push(k));
      else groups.push({ label: c.label, keys: c.keys.slice() });
    });
    const unknown = groups.map((g) => g.label);
    const cnt = detectCount(o.title, o.description);
    const photoCount = photo && Number.isFinite(+photo.count) ? Math.min(+photo.count, 50) : 0;
    const count = Math.max(cnt.title, cnt.desc, photoCount);
    const residual = residualSegments([o.title, o.description].join('\n'), games, 8);

    // Satu judul saja dikenali, tidak ada judul lain, tapi jumlah kaset > 1 -> semua salinan dianggap judul yang sama
    if (matched.length === 1 && !unknown.length && count > 1) matched[0].qty = count;
    const mq = matched.reduce((a, g) => a + (g.qty || 1), 0);
    const unknownCarts = count ? Math.max(0, count - mq) : unknown.length;
    const n = mq + unknownCarts;

    // Kurs: manual > (sumber pilihan | sumber lain) > cadangan. Markup hanya untuk kurs otomatis.
    const chip = o.rate > 0 ? o.rate : 0;
    const fx = o.fxRate > 0 ? o.fxRate : 0;
    let rate;
    let rateSrc;
    if (s.rateManual > 0) { rate = s.rateManual; rateSrc = 'manual'; }
    else {
      const order = s.rateSource === 'online' ? [['online', fx], ['mercari', chip]] : [['mercari', chip], ['online', fx]];
      const pick = order.find((x) => x[1] > 0);
      if (pick) { rate = pick[1] * (1 + (s.rateMarkupPct || 0) / 100); rateSrc = pick[0]; }
      else { rate = s.rateFallback; rateSrc = 'cadangan'; }
    }
    const domesticExtraYen = o.domesticIncluded === false ? s.domesticShipYen : 0;
    const priceYen = o.priceYen || 0;
    const itemRp = (priceYen + domesticExtraYen) * rate;

    const lowSum = matched.reduce((a, g) => a + g.low * 1000 * (g.qty || 1), 0) + unknownCarts * s.unknownLow;
    const highSum = matched.reduce((a, g) => a + g.high * 1000 * (g.qty || 1), 0) + unknownCarts * s.unknownHigh;
    const sales = { cons: lowSum, mid: (lowSum + highSum) / 2, good: highSum };

    const warnings = [];
    if (cnt.title && cnt.desc && cnt.title !== cnt.desc)
      warnings.push(`Judul listing menulis ${cnt.title}本 tapi deskripsi ${cnt.desc}本 — tanyakan ke penjual.`);
    if (photoCount && Math.max(cnt.title, cnt.desc) && photoCount !== Math.max(cnt.title, cnt.desc))
      warnings.push(`Foto terlihat ${photoCount} kaset, teks listing menulis ${Math.max(cnt.title, cnt.desc)} — periksa foto.`);
    const lowConf = photoTitles.filter((t) => t.confidence === 'low');
    if (lowConf.length)
      warnings.push(`Judul dari foto berkeyakinan rendah: ${lowConf.map((t) => t.jp || t.en).join(', ')}. Periksa foto sendiri.`);
    if (matched.length === 1 && matched[0].qty > 1)
      warnings.push(`Hanya 1 judul dikenali, jumlah kaset ${matched[0].qty} → semua dianggap salinan ${matched[0].name} yang sama (cek foto).`);
    if (count && mq + unknown.length < count)
      warnings.push(`${count - mq - unknown.length} kaset belum teridentifikasi (kemungkinan hanya ada di foto). Dihitung dengan nilai perkiraan kasar.`);
    if (unknown.length)
      warnings.push(`${unknown.length} judul tidak dikenal tabel harga — tambahkan ke tabel atau isi manual.`);
    if (o.domesticIncluded === false)
      warnings.push(`Ongkir dalam Jepang tidak termasuk (着払い). Ditambah ¥${s.domesticShipYen}.`);
    if (o.domesticIncluded === null)
      warnings.push('Status ongkir dalam Jepang tidak terdeteksi — dianggap sudah termasuk.');
    if (o.noSplit) warnings.push('Penjual menulis バラ売り不可 (tidak dijual satuan).');
    const short = (g) => g.name.replace(/ \(.*?\)/, '');
    const verNo = matched.filter((g) => g.verified && g.lang === 'no');
    if (verNo.length)
      warnings.push(`Hanya bahasa Jepang (terverifikasi): ${verNo.map(short).join(', ')}.`);
    const uncertainLang = matched.filter((g) => !g.verified && (g.lang === 'unknown' || g.lang === 'no'));
    if (uncertainLang.length)
      warnings.push(
        `Bahasa Inggris BELUM terverifikasi: ${uncertainLang.map(short).join(', ')}. Cek GameTDB / eShop Jepang (対応言語).`
      );
    if (o.manyLikes) warnings.push('Banyak peminat — jangan terlalu lama menawar.');

    const base = { s, n, rate, itemRp, domesticExtraYen, sales };
    let verdict = 'cek';
    let scen = null;
    let maxYen = 0;
    let beCons = 0;
    let beMid = 0;
    let openYen = 0;
    let limitYen = 0;

    if (n > 0 && priceYen > 0) {
      scen = { cons: scenario('cons', base), mid: scenario('mid', base), good: scenario('good', base) };
      // Skenario "jual di harga minimum Anda": semua kaset dijual @minSellK (biaya = skenario tengah)
      if (s.minSellK > 0) {
        const total = n * s.minSellK * 1000;
        scen.min = scenario('mid', Object.assign({}, base, { sales: { mid: total } }));
        scen.min.perCart = s.minSellK * 1000;
      }
      // harga jual per kaset yang dibutuhkan (skenario tengah) agar impas / mencapai target margin
      const midS = scen.mid;
      const feeMid = 1 - Math.max(0, s.feePct) / 100;
      scen.needBreakeven = midS.cost / (n * feeMid);
      scen.needTarget = (midS.cost * (1 + s.targetMargin / 100)) / (n * feeMid);
      const target = s.targetMargin / 100;
      maxYen = priceAtMargin(target, 'mid', base);
      beCons = priceAtMargin(0, 'cons', base);
      beMid = priceAtMargin(0, 'mid', base);
      limitYen = priceAtMargin(0.15, 'mid', base);
      openYen = priceAtMargin(target + 0.1, 'mid', base);

      const mid = scen.mid.margin * 100;
      const cons = scen.cons.margin * 100;
      if (mid >= s.targetMargin && cons >= -15) verdict = 'ambil';
      else if (mid >= 10) verdict = 'pas';
      else verdict = 'skip';
      // Data terlalu kurang (kebanyakan kaset tak teridentifikasi): jangan beri verdict tegas
      if (matched.length === 0) verdict = 'cek';
      else if (unknownCarts * 2 > n && verdict === 'ambil') verdict = 'pas';

      // tawar: jangan lebih tinggi dari harga sekarang
      const cap = Math.floor((priceYen * 0.95) / 100) * 100;
      if (limitYen >= priceYen) {
        // harga sudah di bawah batas: tawar opsional ±10%
        limitYen = priceYen;
        openYen = Math.floor((priceYen * 0.9) / 100) * 100;
      } else {
        openYen = Math.min(openYen, cap);
      }
    }

    return {
      verdict,
      matched,
      unknown,
      residual,
      photoTitles,
      count,
      unknownCarts,
      n,
      rate,
      rateSrc,
      rateChip: chip,
      rateFx: fx,
      priceYen,
      itemRp,
      domesticExtraYen,
      sales,
      scen,
      maxYen,
      beCons,
      beMid,
      openYen,
      limitYen,
      warnings,
      settings: s
    };
  }

  function negotiationComment(openYen) {
    return (
      'はじめまして。商品を拝見し、購入を検討しております。\n' +
      `もしよろしければ、${openYen.toLocaleString('en-US')}円でお譲りいただくことは可能でしょうか。\n` +
      'ご承諾いただけましたら、すぐに購入手続きをいたします。\n' +
      'ご検討のほど、よろしくお願いいたします。'
    );
  }

  root.MercariAnalyzer = { DEFAULT_SETTINGS, norm, matchGames, titleQuantities, residualSegments, mergeGames, unknownTitles, detectCount, analyze, negotiationComment };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MercariAnalyzer;
})(typeof globalThis !== 'undefined' ? globalThis : this);
