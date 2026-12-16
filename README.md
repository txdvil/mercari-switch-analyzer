# Mercari Switch Resale Analyzer (v0.1)

Panel analisis untung/rugi di halaman listing jp.mercari.com untuk resale kaset Switch ke Indonesia.

## Pasang
1. Ekstrak zip ke satu folder (jangan dihapus setelah dipasang).
2. Buka chrome://extensions → aktifkan "Developer mode" (kanan atas).
3. Klik "Load unpacked" → pilih folder hasil ekstrak.
4. Buka listing Mercari, mis. https://jp.mercari.com/item/m56315710588 — panel muncul di kanan.
5. Setelah mengubah kode, klik ikon refresh pada kartu ekstensi lalu muat ulang halaman Mercari.

## Cara kerja
- Membaca judul, harga, deskripsi, dan kurs "≈ Rp" yang ditampilkan Mercari di halaman yang sedang Anda buka.
- Mencocokkan judul game dengan tabel harga (bisa diedit di Pengaturan).
- Menghitung 3 skenario (konservatif/tengah/baik), harga maks untuk margin target, titik impas, dan saran tawar.
- Tidak ada data yang dikirim ke mana pun; tidak ada crawling otomatis.

## Batasan
- Judul yang hanya ada di foto tidak terbaca; tambahkan lewat kotak "Tambah judul manual".
- Angka harga bawaan adalah perkiraan; ganti dengan harga terjual nyata dari Tokopedia/Shopee.
- Selector halaman Mercari bisa berubah sewaktu-waktu; ekstensi punya cadangan (teks halaman + JSON-LD).
- Bahasa Inggris tiap judul adalah perkiraan; cek eShop Jepang (対応言語).

## Tes
`node test.js` — menjalankan analyzer terhadap 7 listing contoh.

## v0.2 — Bahasa terverifikasi
Judul dengan bahasa yang sudah dicek (GameTDB / NintendoSoup, 2026-11-21) ditandai "EN ✓" atau "JP saja ✓" di panel dan
punya tautan sumber (klik chip). Judul tanpa tanda ✓ masih perkiraan. Daftar ada di blok VERIFIED di data.js.
Bahasa tiap judul di tabel yang Anda edit lewat Pengaturan bisa diberi `"verified": true` dan `"src": "<url>"` juga.

## v0.3 — Harga Tokopedia + lebih banyak bahasa terverifikasi
- 29 judul punya bahasa terverifikasi (✓); 15 judul punya harga dari listing bekas Tokopedia (✓ di kolom harga, dicek 2026-11-21).
- Harga Tokopedia adalah HARGA PASANG (bukan harga terjual) dan mayoritas kaset region USA/Asia, jadi dipotong
  "Potongan harga jual kaset JP" (default 10%, bisa diubah di Pengaturan). Judul tanpa ✓ masih perkiraan.
- Shopee belum bisa dicek (tidak terbaca oleh alat pencarian saya).

## v0.9.0: Classai Router — di Pengaturan → Baca foto, penyedia Claude kini punya kolom **Base URL Claude**. Isi `https://router.classai.id` (pakai API key & nama model dari Classai) untuk baca foto, tebak judul Inggris, dan terjemahan lewat Classai; kosong = API resmi Anthropic. Router lain yang mendukung format `/v1/messages` juga bisa (Chrome meminta izin akses sekali). Izin baru: router.classai.id.

## v0.7.0: update judul massal di Pengaturan — tempel daftar judul Inggris (1 baris 1 judul, opsional "| min-maks" harga) ke kolom "ADA bahasa Inggris" atau "HANYA bahasa Jepang"; judul yang sudah ada hanya diubah bahasanya, judul baru dicarikan judul Jepang + variasi oleh AI (20 judul per permintaan), ada pratinjau yang bisa diedit sebelum disimpan. File baru: bulk.js. Tes: node test_bulk.js.

## v0.6.0: komentar & balasan — membaca komentar listing (pola waktu "3時間前", lencana "出品者", tautan profil), mengenali maksud balasan penjual terakhir (tawar harga / setuju / 専用 / tolak / pengiriman / pertanyaan), menghitung ulang margin bila penjual menawar harga, 11 template balasan JP (saran menurut maksud) yang bisa diisi ke kolom komentar atau disalin. TIDAK PERNAH mengirim otomatis. Tes: node test_comments.js. File baru: comments.js.

## v0.5.0: kurs otomatis — sumber Mercari (label ≈Rp) atau online (Frankfurter, cadangan ExchangeRate-API; cache 6 jam), tampil di panel beserta pembanding, + markup %. Izin baru: api.frankfurter.dev, open.er-api.com.

## v0.4.5: perbaikan bug pengulangan permintaan AI (lingkaran ensureEnglish) — sekarang maks 2 permintaan otomatis per halaman, jeda 5 menit setelah error, 429 tidak di-retry.

## v0.4.4: judul tak dikenal otomatis dicarikan judul Inggris resmi (AI, di-cache) + tautan Tokopedia/Shopee + tombol "+ isi harga" untuk menyimpannya ke tabel.

## v0.4.1: Gemini bisa dipakai untuk baca foto (Pengaturan → Penyedia AI). Izin baru: generativelanguage.googleapis.com.

## v0.4 — pengenalan judul dari judul, deskripsi, DAN foto
- **Foto**: tombol "Baca foto (AI)" di panel mengirim foto listing ke Claude vision (API key Anda sendiri, diisi di Pengaturan → Baca foto). Hasilnya (judul + jumlah kaset) ikut dihitung dan disimpan per listing. Opsi "baca otomatis" tersedia. Foto yang gagal diunduh/diproses akan dilaporkan di panel.
- **Judul/deskripsi**: normalisasi katakana↔hiragana, huruf lebar/kecil, tanda ー; ratusan alias singkatan baru (マリカ8, スマブラ, ブレワイ, ティアキン, ドラクエ11S, …); database 71 → 101 judul (judul baru = harga perkiraan saya, belum dicek di marketplace).
- **Teks sisa**: potongan teks listing yang tidak cocok dengan judul mana pun ditampilkan sebagai petunjuk judul baru (tidak ikut dihitung nilainya).
- **Perbaikan bug**: tabel yang disimpan di Pengaturan dulu menimpa SEMUA data bawaan. Sekarang hanya perubahan Anda yang disimpan (override per id), jadi update ekstensi tetap membawa harga/bahasa baru. Tabel lama v0.3 diabaikan.
- Izin baru: akses ke *.mercdn.net (unduh foto) dan api.anthropic.com. Setelah update, buka chrome://extensions → muat ulang ekstensi (atau klik ikon refresh).
- Tes: `node test.js` (verdict 7 listing), `node test_match.js` (pengenalan judul, foto, merge).

## v0.7.1 — daftar perfectly-nintendo.com
- Dibaca 2026-11-22 dari https://www.perfectly-nintendo.com/nintendo-switch-list-of-games-with-english-language-option-in-japan/
- 68 entri lama diubah menjadi "Inggris ada" (verified, sumber = halaman itu) dan 126 entri baru ditambahkan (judul Jepang = pengetahuan AI, BELUM dicek sumber kedua; harga = perkiraan kasar).
- Tidak ada di daftar ≠ pasti tanpa Inggris (mis. Mario Tennis Aces, Ring Fit, Luigi's Mansion 3 tidak tercantum padahal GameTDB mencatat Inggris ada). Entri 'no' lama yang memang tidak tercantum dibiarkan.

## v0.7.2
- Perbaikan "Jawaban model bukan JSON": parser JSON toleran (pagar ```json, teks di sekitar, koma di ujung), ulang otomatis 1x, pesan error menampilkan potongan jawaban. Catatan "(… illegible)" dari foto dibuang sebelum dikirim ke AI.

## v0.7.3
- Prefill "{" dihapus: model Claude terbaru menolaknya (HTTP 400 "does not support assistant message prefill"). Diganti retry dengan perintah JSON lebih tegas.

## v0.7.4
- Daftar judul bahasa Inggris dalam satu baris ("Included titles: A, B, C") kini dibaca; jumlah dari "Number of included titles: 8", "8 titles", "8-Pack" dikenali.
- Entri baru: Paw Patrol Grand Prix, Yawaraka Atama Juku (Soft Brain School), Labo Toy-Con 04; alias "Galaxy Battle" untuk Mario + Rabbids Sparks of Hope.

## v0.7.5
- Chrome Translate: ekstensi kini juga membaca teks ASLI Jepang dari data halaman (JSON-LD / __NEXT_DATA__, tidak ikut diterjemahkan) dan mencocokkan judul dari teks terjemahan + teks asli. Panel memberi catatan bila Translate aktif.
- Deteksi "ongkir termasuk" dan "tidak dijual satuan" juga memakai teks asli / frasa Inggris.

## v0.7.6
- Satu judul, banyak salinan (mis. "[6 copies] Pokémon Violet"): bila hanya 1 judul dikenali, tidak ada judul lain, dan jumlah kaset > 1, semua kaset dianggap judul yang sama (tampil "×6", harga dikali 6, ada peringatan cek foto).
- Jumlah kaset juga dibaca dari "6 copies", "six copies", "6 pcs", "x6".

## v0.7.7
- Setelah AI menemukan judul Inggris (tombol "cari judul Inggris" atau otomatis), judul LANGSUNG masuk daftar judul terbaca: bila cocok dengan entri yang ada, teks listing ditambahkan sebagai alias (bahasa & harga entri itu langsung dipakai); bila baru, dibuat entri baru dengan bahasa Inggris + estimasi harga dari AI (ditandai "perkiraan AI", bisa dikoreksi di Pengaturan). Hanya keyakinan high/medium; yang ragu tetap manual.

## v0.7.8
- Judul tak dikenal dari deskripsi dan dari foto digabung: judul yang sama (JP vs EN, beda spasi/tanda baca, atau lewat judul Inggris hasil AI) dihitung satu, jadi jumlah kaset tidak membengkak.

## v0.7.9
- Jumlah per judul dibaca dari teks: "あつまれ どうぶつの森(3枚)", "Splatoon 3 ×2", "マリオRPG 2本" -> kaset judul itu dihitung sebanyak itu (tampil "×3", harga dikali).
- Koreksi data setelah cek ulang daftar perfectly-nintendo: Luigi's Mansion 2 HD & 3 TERCANTUM (Inggris ada); FIFA TIDAK tercantum (status dikembalikan ke belum pasti); ditambah Naruto Shippuuden UNS4 Road to Boruto (EN).

## v0.8.0
- Harga jual minimum per kaset: isi di panel (kotak kecil di bawah tabel skenario) atau Pengaturan (minSellK, ribu Rp). Tabel skenario mendapat baris "Jual @Rp350 rb/kaset" (semua kaset, biaya skenario tengah) di samping skenario pasar. Ditambah info harga per kaset agar impas dan agar mencapai target margin.

## v0.8.1
- Nomor model kaset (LA-H-xxxxx-JPN, HAC-P-xxxxx) dan kata merek saja ("Pokémon") tidak lagi dianggap judul.
- Jumlah kaset terbaca dari "set of three ... game software" / "3 game software"; bila jumlah diketahui, judul tak dikenal tidak menambah jumlah melebihi itu.

## v0.8.2
- Ringkasan paling atas panel: "Rata-rata per judul" (total ¥ dan Rp dibagi jumlah kaset) + modal tiba per kaset (skenario tengah).

## v0.8.3
- Foto padat (listing 8+ kaset): foto pertama dipotong jadi 4 kuadran yang diperbesar dan dikirim bersama foto utuh ke AI agar label kaset kecil lebih terbaca. Batas token jawaban AI untuk baca foto 1200 -> 4000 (20 judul tidak lagi terpotong), parser JSON toleran.

## v0.8.4
- Pengaturan: "Model khusus baca foto" (opsional) agar foto padat dibaca model yang lebih kuat tanpa menaikkan biaya tebak judul. Foto padat memakai resolusi hingga 2048 px (sebelumnya 1280).

## v0.8.5
- Halaman Pengaturan dirapikan: label di kiri, kolom isian di kanan, keterangan di bawah isian (sebelumnya isian menimpa keterangan).

## v0.8.6
- Tabel judul diberi nomor urut (#) dan di atas ada info "Terbaca X dari N kaset · J judul dikenal · U belum dikenal".
- Perintah baca foto: baca grid berurutan (baris/kolom), kode model kaset sebagai petunjuk, kaset tak terbaca tidak ditebak.

## v0.8.7
- Tombol "Cek bahasa (web) ×N" di panel (khusus penyedia Gemini): untuk judul yang belum terverifikasi, Gemini + Google Search grounding mengecek apakah kaset Jepang punya opsi bahasa Inggris. Hasil yes/no hanya dipercaya bila ada sumber pencarian; disimpan ke daftar judul sebagai terverifikasi-web (chip EN/JP bisa diklik ke sumber). Maks 15 judul per klik; berhenti bila kuota habis.

## v0.8.8
- Perbaikan error "Jawaban AI tidak bisa dibaca sebagai JSON": parser kini menyelamatkan item yang lengkap dari JSON rusak/terpotong, batas keluaran Gemini dinaikkan, batch cari judul Inggris 12 -> 8; pesan error menampilkan finishReason + ujung jawaban.
- Tampilan judul tak dikenal dirapikan: error tidak diulang di tiap baris (satu peringatan di bawah tabel), tiap judul dipisah garis putus-putus, teks panjang dibungkus.

## v0.8.9
- Judul tak dikenal diberi link "Google EN?" (pencarian: "<judul> jp switch has english language?").

## v0.8.10
- Tambah judul dari panel: cukup pilih bahasa (JP saja / EN ada / EN ?); harga otomatis dari kisaran default (JP 75–125 rb, EN 250–350 rb), bisa diubah di Pengaturan ("Harga default judul").

## v0.8.11
- Perbaikan: alias Mario & Sonic Tokyo 2020 tidak lagi memakai "東京2020オリンピック" saja (game SEGA "東京2020オリンピック The Official Video Game" sebelumnya salah terbaca sebagai Mario & Sonic). Alias baru: マリオ＆ソニック / マリソニ.
- Judul baru: Olympic Games Tokyo 2020 – The Official Video Game (SEGA), bahasa belum pasti, harga default 75–125 rb.

## v0.8.12
- Alias "ARMS" ditambahkan untuk judul ARMS (sebelumnya hanya アームズ, nama listing yang menulis "ARMS" tidak terbaca).
