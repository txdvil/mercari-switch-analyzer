// Komentar listing Mercari: baca komentar, kenali maksud balasan penjual, siapkan template balasan (JP).
// Pembacaan DOM berbasis POLA (waktu "3時間前", lencana "出品者", tautan profil) — bukan class CSS — karena class Mercari berubah-ubah.
// Modul ini TIDAK PERNAH mengirim komentar; hanya mengisi kolom komentar / menyalin teks.
(function (root) {
  'use strict';

  const TIME_RE = /^(?:たった今|\d+\s*秒前|\d+\s*分前|\d+\s*時間前|\d+\s*日前|\d+\s*週間前|\d+\s*(?:か|ヶ|ケ)月前|\d+\s*年前)$/;
  const BADGE_RE = /^出品者$/;
  const JUNK_LINE = /^(?:返信|通報|削除|報告|コメントする|いいね!?|違反を報告)$/;

  const fmtYen = (n) => Number(n).toLocaleString('en-US');

  // ---------- baca komentar dari DOM ----------
  function textLines(el) {
    const out = [];
    const w = el.ownerDocument.createTreeWalker(el, 4 /* NodeFilter.SHOW_TEXT */);
    let n;
    while ((n = w.nextNode())) {
      const t = (n.nodeValue || '').replace(/\s+/g, ' ').trim();
      if (t) out.push(t);
    }
    return out;
  }

  function parseComments(doc) {
    doc = doc || document;
    const body = doc.body || doc;
    // 1. semua simpul teks waktu relatif
    const timeEls = [];
    const walker = doc.createTreeWalker(body, 4);
    let n;
    while ((n = walker.nextNode())) {
      const t = (n.nodeValue || '').trim();
      if (t && t.length <= 12 && TIME_RE.test(t) && n.parentElement && !n.parentElement.closest('#mca-host')) timeEls.push(n.parentElement);
    }
    const items = [];
    timeEls.forEach((tEl) => {
      // 2. naik ke ancestor terbesar yang hanya memuat SATU waktu, dengan batas wajar
      let el = tEl;
      for (let i = 0; i < 7 && el.parentElement; i++) {
        const p = el.parentElement;
        const cnt = timeEls.filter((x) => p.contains(x)).length;
        const txt = p.textContent || '';
        if (cnt > 1 || txt.length > 900 || /商品の説明|商品の情報/.test(txt) || p.querySelector('h1,textarea')) break;
        el = p;
      }
      const lines = textLines(el);
      const timeText = (tEl.textContent || '').trim();
      const profile = el.querySelector('a[href*="/user/profile/"]');
      const name = profile ? (profile.textContent || '').trim() : '';
      const isSeller = lines.some((l) => BADGE_RE.test(l)) || /出品者/.test(name);
      const textParts = lines.filter((l) => l !== timeText && !BADGE_RE.test(l) && l !== name && !JUNK_LINE.test(l) && !TIME_RE.test(l));
      // baris pertama sering nama pengguna bila tautan profil tidak ketemu
      if (!profile && textParts.length > 1 && textParts[0].length <= 20) textParts.shift();
      const text = textParts.join('\n').trim();
      if (!text) return;
      items.push({ name, time: timeText, isSeller, text, hasProfile: !!profile, loose: !profile && !isSeller });
    });
    // Utamakan item yang punya tautan profil / lencana 出品者 (kemungkinan besar komentar sungguhan);
    // item tanpa keduanya hanya dipakai bila tidak ada yang lain (struktur halaman tak terduga).
    const strict = items.filter((c) => !c.loose);
    const pool = strict.length ? strict : items.filter((c) => c.text.split('\n').length >= 1 && c.text.length >= 4);
    // buang duplikat (ancestor yang sama dihitung dua kali)
    const seen = new Set();
    return pool.filter((c) => {
      const k = c.name + '|' + c.time + '|' + c.text;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  // ---------- kenali maksud komentar ----------
  function extractYen(text) {
    const t = String(text || '').normalize('NFKC').replace(/,/g, '');
    const found = [];
    let m;
    const re1 = /(\d{3,6})\s*(?:円|えん|yen)/gi;
    const re2 = /[¥￥]\s*(\d{3,6})/g;
    while ((m = re1.exec(t))) found.push([m.index, +m[1]]);
    while ((m = re2.exec(t))) found.push([m.index, +m[1]]);
    found.sort((a, b) => a[0] - b[0]); // urut menurut posisi di teks; ambil yang TERAKHIR
    return found.length ? found[found.length - 1][1] : 0;
  }

  const RX = {
    dedicated: /専用(?:出品|ページ|にし(?:ました|ます|て)|に(?:いたし|致し)(?:ました|ます)|で出品)|専用に変更|出品し直し|値下げ(?:しました|いたしました|致しました)|お値下げ(?:しました|いたしました)|変更しました|価格を変更/,
    decline: /(?:値下げ|お値下げ|値引き|お値引き|交渉|お値引).{0,8}(?:不可|できません|出来ません|お断り|難しい|ご遠慮|NG|ng|対応しておりません|しておりません|申し訳)|(?:これ以上|このお値段が限界|限界).{0,6}(?:下げ|値下げ|難しい|です)|申し訳ありません.{0,20}(?:値下げ|お値引き|このお値段|価格|お断り)/,
    offer: /(?:でしたら|なら|までなら|でいかが|ではいかが|で(?:お譲り|大丈夫|OK|ok)|までお値下げ|まで値下げ|まで下げ|にします|にいたします|に致します|可能です|いかがでしょう)/,
    agree: /(?:承知|了解|かしこまり|大丈夫です|OKです|okです|いいですよ|可能です|問題ありません|お受け|対応(?:いたし|致し|し)ます|お値下げ可能|値下げ可能)/,
    ship: /(?:発送|梱包|配送|何日|いつ|翌日|当日|到着|匿名配送|らくらくメルカリ便|ゆうパック|ネコポス)/,
    ask: /(?:[?？]|でしょうか|ますか|ませんか|いかがですか|お願いします)/
  };

  // Mengembalikan {intent, label, price}
  function classify(text) {
    const t = String(text || '').normalize('NFKC');
    const price = extractYen(t);
    const neg = /(?:値下げ|お値下げ|値引き|お値引き|交渉|お値段|価格|コメント|ありがとう)/.test(t);
    if (RX.dedicated.test(t)) return { intent: 'dedicated', label: 'penjual sudah/akan membuat halaman khusus (専用)', price };
    if (RX.decline.test(t)) return { intent: 'decline', label: 'penjual menolak nego', price };
    if (price && (RX.offer.test(t) || /値下げ|お値引き|値引き/.test(t))) return { intent: 'offer', label: `penjual menawarkan ¥${fmtYen(price)}`, price };
    if (RX.agree.test(t) && (neg || t.length < 40)) return { intent: 'agree', label: 'penjual menyetujui harga yang Anda ajukan', price };
    if (RX.ship.test(t)) return { intent: 'ship', label: 'soal pengiriman', price };
    if (RX.ask.test(t)) return { intent: 'question', label: 'pertanyaan / permintaan', price };
    return { intent: 'other', label: 'komentar lain', price };
  }

  // ---------- template balasan ----------
  // jp(p): teks Jepang; id: arti (Bahasa Indonesia). p = {offer, counter, open}
  const P = (p) => (p && p.offer ? `${fmtYen(p.offer)}円で` : 'そのお値段で');
  const TEMPLATES = [
    {
      id: 'ask_discount', label: 'Minta diskon (pesan pertama)',
      jp: (p) => `はじめまして。商品を拝見し、購入を検討しております。\nもしよろしければ、${fmtYen(p.open || 0)}円でお譲りいただくことは可能でしょうか。\nご承諾いただけましたら、すぐに購入手続きをいたします。\nご検討のほど、よろしくお願いいたします。`,
      idn: () => 'Perkenalan, minta harga lebih rendah, dan berjanji langsung membeli bila disetujui.'
    },
    {
      id: 'agree_dedicated', label: 'Setuju + minta halaman khusus (専用)',
      jp: (p) => `コメントありがとうございます。${P(p)}承知いたしました。\nお手数ですが、専用出品をお願いできますでしょうか。\n出品いただけましたら、すぐに購入手続きをいたします。\nよろしくお願いいたします。`,
      idn: (p) => `Terima kasih. ${p && p.offer ? 'Harga ¥' + fmtYen(p.offer) : 'Harga itu'} disetujui. Mohon dibuatkan listing khusus (専用); begitu terbit langsung saya beli.`
    },
    {
      id: 'buy_now', label: 'Terima kasih, langsung saya beli',
      jp: () => `ご対応ありがとうございます。\nただいま購入手続きをいたします。\nよろしくお願いいたします。`,
      idn: () => 'Terima kasih atas penyesuaiannya. Saya beli sekarang.'
    },
    {
      id: 'ship_fast', label: 'Apa bisa segera dikirim?',
      jp: () => `ご購入後、できるだけ早めの発送は可能でしょうか。\nお手数をおかけしますが、よろしくお願いいたします。`,
      idn: () => 'Setelah saya beli, apakah bisa dikirim secepatnya? Mohon bantuannya.'
    },
    {
      id: 'counter', label: 'Tawar balik',
      jp: (p) => `ご返信ありがとうございます。\n${fmtYen(p.counter || 0)}円でしたらいかがでしょうか。\nご検討のほど、よろしくお願いいたします。`,
      idn: (p) => `Terima kasih atas balasannya. Bagaimana kalau ¥${fmtYen(p.counter || 0)}? Mohon dipertimbangkan.`
    },
    {
      id: 'accept_orig', label: 'Tetap beli di harga semula',
      jp: () => `ご回答ありがとうございます。\n承知いたしました。では、そのままの価格で購入させていただきます。\nよろしくお願いいたします。`,
      idn: () => 'Baik, saya beli di harga semula.'
    },
    {
      id: 'thanks', label: 'Terima kasih / baik, saya tunggu',
      jp: () => `ご返信ありがとうございます。\n承知いたしました。\nよろしくお願いいたします。`,
      idn: () => 'Terima kasih atas balasannya, dimengerti.'
    },
    {
      id: 'photo', label: 'Minta foto tambahan (terminal kaset)',
      jp: () => `恐れ入ります。\nソフトの端子部分の写真を追加していただくことは可能でしょうか。\nお手数をおかけしますが、よろしくお願いいたします。`,
      idn: () => 'Mohon tambahkan foto bagian terminal (kontak emas) kaset.'
    },
    {
      id: 'condition', label: 'Tanya kondisi & fungsi',
      jp: () => `ご質問です。\n動作確認はされていますでしょうか。\nまた、カセットやケースに目立つ傷や汚れはありますでしょうか。\nよろしくお願いいたします。`,
      idn: () => 'Apakah sudah dites berfungsi? Adakah goresan/kotoran mencolok pada kaset atau case?'
    },
    {
      id: 'pay_soon', label: 'Akan segera bayar',
      jp: () => `本日中にお支払いいたしますので、よろしくお願いいたします。`,
      idn: () => 'Saya akan membayar hari ini.'
    },
    {
      id: 'skip', label: 'Batal dengan sopan',
      jp: () => `ご回答ありがとうございます。\n検討いたしましたが、今回は見送らせていただきます。\nご対応いただきありがとうございました。`,
      idn: () => 'Terima kasih; setelah dipertimbangkan, kali ini saya lewati.'
    }
  ];

  // Urutan template yang disarankan menurut maksud komentar penjual terakhir
  const SUGGEST = {
    none: ['ask_discount', 'condition', 'photo', 'ship_fast'],
    dedicated: ['buy_now', 'ship_fast', 'thanks'],
    decline: ['accept_orig', 'counter', 'skip'],
    offer: ['agree_dedicated', 'counter', 'ship_fast', 'skip'],
    agree: ['agree_dedicated', 'ship_fast', 'pay_soon'],
    ship: ['ship_fast', 'thanks', 'pay_soon'],
    question: ['thanks', 'photo', 'condition'],
    other: ['thanks', 'ship_fast', 'condition']
  };

  function suggestedTemplates(intent) {
    const order = SUGGEST[intent] || SUGGEST.other;
    const byId = new Map(TEMPLATES.map((t) => [t.id, t]));
    const first = order.map((id) => byId.get(id)).filter(Boolean);
    const rest = TEMPLATES.filter((t) => !order.includes(t.id));
    return { suggested: first, others: rest };
  }

  // ---------- isi kolom komentar (TIDAK mengirim) ----------
  function fillCommentBox(text, doc) {
    doc = doc || document;
    const cands = [...doc.querySelectorAll('textarea')].filter((t) => !t.closest('#mca-host'));
    const box =
      cands.find((t) => /コメント|comment/i.test((t.getAttribute('placeholder') || '') + (t.getAttribute('aria-label') || '') + (t.name || ''))) ||
      cands[0];
    if (!box) return false;
    const win = doc.defaultView || window;
    const setter = Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype, 'value').set;
    setter.call(box, text);
    box.dispatchEvent(new win.Event('input', { bubbles: true }));
    box.dispatchEvent(new win.Event('change', { bubbles: true }));
    try { box.scrollIntoView({ block: 'center' }); box.focus(); } catch (e) {}
    return true;
  }

  // Potongan HTML area komentar untuk debug (dibersihkan: tanpa atribut berisiko, dipotong)
  function debugSnapshot(doc) {
    doc = doc || document;
    const comments = parseComments(doc);
    const first = [...doc.querySelectorAll('*')].find((e) => !e.children.length && TIME_RE.test((e.textContent || '').trim()) && !e.closest('#mca-host'));
    let html = '';
    if (first) {
      let el = first;
      for (let i = 0; i < 4 && el.parentElement; i++) el = el.parentElement;
      html = el.outerHTML.replace(/\s(?:style|srcset|data-[\w-]*(?:token|key)[\w-]*)="[^"]*"/g, '').replace(/https?:\/\/[^"'\s)]+/g, (u) => u.slice(0, 60)).slice(0, 12000);
    }
    return JSON.stringify({ parsed: comments, htmlNearFirstTime: html }, null, 1);
  }

  const api = { parseComments, extractYen, classify, TEMPLATES, suggestedTemplates, fillCommentBox, debugSnapshot, fmtYen };
  root.MercariComments = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
