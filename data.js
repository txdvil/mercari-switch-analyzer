// Tabel harga jual bekas (kaset only) di Indonesia, dalam RIBU rupiah.
// SEMUA ANGKA ADALAH PERKIRAAN. Ganti dengan harga terjual nyata dari Tokopedia/Shopee
// lewat halaman Pengaturan ekstensi (tabel JSON bisa diedit di sana).
//
// lang: 'yes' = Inggris ada, 'likely' = kemungkinan ada, 'unknown' = belum pasti (cek eShop JP),
//       'no' = kemungkinan hanya Jepang.
// aliases: nama Jepang/Inggris yang dicari di judul + deskripsi (spasi/tanda baca diabaikan).
(function (root) {
  const g = (id, name, aliases, low, high, lang) => ({ id, name, aliases, low, high, lang });

  root.MCA_DEFAULT_GAMES = [
    // Pokémon
    g('pkmn-sword', 'Pokémon Sword', ['ポケットモンスターソード', 'ポケモンソード', 'pokemonsword'], 520, 620, 'likely'),
    g('pkmn-shield', 'Pokémon Shield', ['ポケットモンスターシールド', 'ポケモンシールド', 'pokemonshield'], 400, 520, 'likely'),
    g('pkmn-bd', 'Pokémon Brilliant Diamond', ['ブリリアントダイヤモンド', 'brilliantdiamond'], 450, 550, 'likely'),
    g('pkmn-sp', 'Pokémon Shining Pearl', ['シャイニングパール', 'shiningpearl'], 480, 520, 'likely'),
    g('pkmn-pla', 'Pokémon Legends Arceus', ['アルセウス', 'legendsarceus'], 480, 600, 'likely'),
    g('pkmn-sc', 'Pokémon Scarlet', ['ポケットモンスタースカーレット', 'ポケモンスカーレット', 'pokemonscarlet'], 520, 620, 'likely'),
    g('pkmn-vi', 'Pokémon Violet', ['ポケットモンスターバイオレット', 'ポケモンバイオレット', 'pokemonviolet'], 520, 600, 'likely'),
    g('pkmn-za', 'Pokémon Legends Z-A', ['レジェンズza', 'legendsza'], 550, 700, 'likely'),
    g('pkmn-lg', "Pokémon Let's Go Pikachu/Eevee", ['letsgoピカチュウ', 'letsgoイーブイ', 'letsgopikachu', 'letsgoeevee'], 350, 480, 'likely'),
    g('pkmn-snap', 'New Pokémon Snap', ['ポケモンスナップ', 'pokemonsnap'], 380, 480, 'likely'),
    g('det-pika-r', 'Detective Pikachu Returns', ['帰ってきた名探偵ピカチュウ', 'detectivepikachureturns'], 350, 480, 'likely'),

    // Mario & Nintendo first-party
    g('mario-odyssey', 'Super Mario Odyssey', ['スーパーマリオオデッセイ', 'supermarioodyssey'], 520, 650, 'likely'),
    g('mario-maker2', 'Super Mario Maker 2', ['スーパーマリオメーカー2', 'supermariomaker2'], 380, 480, 'likely'),
    g('mario-wonder', 'Super Mario Bros. Wonder', ['スーパーマリオブラザーズワンダー', 'マリオワンダー', 'mariobroswonder'], 450, 560, 'likely'),
    g('mario-3dw', 'Super Mario 3D World + Bowser\'s Fury', ['マリオ3dワールド', 'supermario3dworld'], 560, 650, 'likely'),
    g('mario-kart8', 'Mario Kart 8 Deluxe', ['マリオカート8', 'mariokart8'], 520, 600, 'likely'),
    g('mario-party-ss', 'Mario Party Superstars', ['マリオパーティスーパースターズ', 'mariopartysuperstars'], 400, 520, 'likely'),
    g('mario-party-sm', 'Super Mario Party', ['スーパーマリオパーティ', 'supermarioparty'], 400, 520, 'likely'),
    g('mario-party-jb', 'Super Mario Party Jamboree', ['スーパーマリオパーティジャンボリー', 'jamboree'], 450, 580, 'likely'),
    g('mario-rpg', 'Super Mario RPG', ['スーパーマリオrpg', 'supermariorpg'], 420, 520, 'likely'),
    g('paper-mario', 'Paper Mario: The Thousand-Year Door', ['ペーパーマリオrpg', 'ペーパーマリオ千年', 'papermariothethousandyear'], 500, 600, 'likely'),
    g('paper-mario-ok', 'Paper Mario: The Origami King', ['ペーパーマリオオリガミキング', 'origamiking'], 350, 450, 'likely'),
    g('mario-tennis', 'Mario Tennis Aces', ['マリオテニスエース', 'mariotennisace'], 330, 430, 'likely'),
    g('mario-sonic-2020', 'Mario & Sonic Tokyo 2020', ['マリオ＆ソニックat東京2020', 'マリオ＆ソニック 東京2020', 'マリオ&ソニック', 'マリソニ', 'mariosonicattokyo', 'mario & sonic'], 250, 380, 'unknown'),
    g('mario-golf', 'Mario Golf: Super Rush', ['マリオゴルフスーパーラッシュ', 'mariogolfsuperrush'], 300, 420, 'likely'),
    g('mario-strikers', 'Mario Strikers: Battle League', ['マリオストライカーズバトルリーグ', 'mariostrikersbattleleague'], 320, 430, 'likely'),
    g('luigi-3', "Luigi's Mansion 3", ['ルイージマンション3', 'luigismansion3'], 400, 520, 'likely'),
    g('kirby-fl', 'Kirby and the Forgotten Land', ['カービィディスカバリー', 'forgottenland'], 420, 520, 'likely'),
    g('kirby-sa', 'Kirby Star Allies', ['スターアライズ', 'kirbystarallies'], 300, 400, 'likely'),
    g('pikmin4', 'Pikmin 4', ['ピクミン4', 'pikmin4'], 500, 580, 'likely'),
    g('acnh', 'Animal Crossing: New Horizons', ['あつまれどうぶつの森', 'あつ森', 'animalcrossingnewhorizons'], 470, 575, 'likely'),
    g('smash', 'Super Smash Bros. Ultimate', ['大乱闘スマッシュブラザーズ', 'supersmashbros'], 450, 580, 'likely'),
    g('splatoon2', 'Splatoon 2 (JP: kemungkinan Jepang saja)', ['スプラトゥーン2', 'splatoon2'], 100, 200, 'no'),
    g('splatoon3', 'Splatoon 3', ['スプラトゥーン3', 'splatoon3'], 450, 520, 'likely'),
    g('ringfit', 'Ring Fit Adventure (kaset only)', ['リングフィットアドベンチャー', 'ringfit'], 250, 350, 'likely'),
    g('fitboxing', 'Fit Boxing (JP)', ['fitboxing', 'フィットボクシング'], 100, 180, 'no'),
    g('brain-training', 'Brain Training (JP)', ['脳を鍛える大人'], 50, 120, 'no'),
    g('switch-sports', 'Nintendo Switch Sports', ['nintendoswitchsports', 'スイッチスポーツ'], 450, 600, 'likely'),
    g('zelda-botw', 'Zelda: Breath of the Wild', ['ブレスオブザワイルド', 'breathofthewild'], 450, 600, 'likely'),
    g('zelda-totk', 'Zelda: Tears of the Kingdom', ['ティアーズオブザキングダム', 'tearsofthekingdom'], 550, 700, 'likely'),
    g('zelda-la', "Zelda: Link's Awakening", ['夢をみる島', 'linksawakening'], 400, 520, 'likely'),
    g('zelda-ss', 'Zelda: Skyward Sword HD', ['スカイウォードソード', 'skywardsword'], 400, 520, 'likely'),
    g('zelda-eow', 'Zelda: Echoes of Wisdom', ['知恵のかりもの', 'echoesofwisdom'], 450, 580, 'likely'),
    g('hyrule-warriors', 'Hyrule Warriors: Age of Calamity', ['厄災の黙示録', 'ageofcalamity'], 300, 420, 'likely'),
    g('metroid-dread', 'Metroid Dread', ['メトロイドドレッド', 'metroiddread'], 400, 520, 'likely'),
    g('xeno3', 'Xenoblade Chronicles 3', ['ゼノブレイド3', 'xenoblade3'], 400, 520, 'likely'),
    g('xeno2', 'Xenoblade Chronicles 2', ['ゼノブレイド2', 'xenoblade2'], 350, 450, 'likely'),
    g('xeno1', 'Xenoblade Chronicles DE', ['ゼノブレイドディフィニティブ', 'xenobladedefinitive'], 400, 500, 'likely'),
    g('fe-3h', 'Fire Emblem: Three Houses', ['風花雪月', 'threehouses'], 380, 500, 'likely'),
    g('fe-engage', 'Fire Emblem Engage', ['ファイアーエムブレムエンゲージ', 'fireemblemengage'], 380, 480, 'likely'),
    g('dk-tf', 'Donkey Kong Country: Tropical Freeze', ['トロピカルフリーズ', 'tropicalfreeze'], 350, 450, 'likely'),
    g('mh-rise', 'Monster Hunter Rise', ['モンスターハンターライズ', 'monsterhunterrise'], 250, 400, 'likely'),

    // Third-party / JP-centric
    g('dq11s', 'Dragon Quest XI S (JP: Jepang saja)', ['ドラゴンクエストxi', 'ドラゴンクエスト11', 'ドラクエ11', 'dragonquestxi'], 120, 250, 'no'),
    g('dq-treasures', 'Dragon Quest Treasures', ['ドラゴンクエストトレジャーズ', 'ドラクエトレジャーズ', 'dragonquesttreasures'], 250, 400, 'yes'),
    g('dqm3', 'Dragon Quest Monsters 3', ['ドラゴンクエストモンスターズ3', 'ドラクエモンスターズ3', 'dragonquestmonsters3'], 150, 450, 'unknown'),
    g('p5s', 'Persona 5 Scramble (JP)', ['ペルソナ5スクランブル', 'persona5scramble'], 120, 350, 'no'),
    g('smt5', 'Shin Megami Tensei V (JP)', ['女神転生v', '女神転生5', 'shinmegamitensei'], 200, 350, 'no'),
    g('smt5-v', 'Shin Megami Tensei V: Vengeance', ['女神転生vvengeance', '女神転生5vengeance', 'smtvvengeance'], 450, 600, 'yes'),
    g('p5r', 'Persona 5 Royal (JP: Jepang saja)', ['ペルソナ5ザロイヤル', 'persona5royal'], 200, 320, 'no'),
    g('p5-tactica', 'Persona 5 Tactica', ['ペルソナ5タクティカ', 'persona5tactica'], 380, 440, 'yes'),
    g('saga-eb', 'SaGa Emerald Beyond', ['サガエメラルドビヨンド', 'sagaemeraldbeyond'], 180, 350, 'unknown'),
    g('verdina', 'Verdina C.A.R.D.S. RPG (JP)', ['ヴェルディーナ'], 80, 170, 'no'),
    g('exit8', 'The Exit 8 / Platform 8', ['8番出口', 'exit8'], 200, 350, 'likely'),
    g('beyblade-x', 'Beyblade X XONE (JP)', ['beybladex', 'ベイブレードx'], 80, 180, 'no'),
    g('minecraft-dng', 'Minecraft Dungeons', ['minecraftdungeons', 'マインクラフトダンジョンズ'], 250, 330, 'likely'),
    g('minecraft', 'Minecraft', ['minecraft', 'マインクラフト'], 250, 350, 'likely'),
    g('op-pw4', 'One Piece Pirate Warriors 4 (JP: Jepang saja)', ['海賊無双4', 'piratewarriors4'], 120, 220, 'no'),
    g('doraemon-ranch', 'Doraemon: Nobita no Bokujo Monogatari (JP)', ['のび太の牧場物語'], 200, 320, 'no'),
    g('doraemon-lunar', 'Doraemon: Nobita no Getsumen Tansaki (JP)', ['のび太の月面探査記'], 120, 220, 'no'),
    g('sakuna', 'Sakuna: Of Rice and Ruin', ['天穂のサクナヒメ', 'サクナヒメ', 'sakuna'], 350, 500, 'likely'),
    g('octopath', 'Octopath Traveler', ['オクトパストラベラー', 'octopathtraveler'], 300, 420, 'unknown')
  ];

  // ---------------------------------------------------------------------------
  // v0.4 — ALIAS TAMBAHAN (singkatan & nama lain yang lazim di judul Mercari) dan JUDUL BARU.
  // Judul baru = perkiraan harga saya sendiri (belum dicek di Tokopedia/Shopee) dan bahasa belum terverifikasi.
  // ---------------------------------------------------------------------------
  const ALIAS_EXTRA = {
    'pkmn-sword': ['ポケモン剣', 'ポケットモンスター剣', 'ポケモンsw', 'pokemon sword', 'ソード・シールド', 'ソードシールド'],
    'pkmn-shield': ['ポケモン盾', 'ポケットモンスター盾', 'ポケモンsh', 'pokemon shield'],
    'pkmn-bd': ['ポケモンbd', 'ダイパリメイク', 'ダイヤモンドパール', 'ポケットモンスターブリリアントダイヤモンド', 'ポケモンブリリアントダイヤモンド'],
    'pkmn-sp': ['ポケモンsp', 'ポケットモンスターシャイニングパール', 'ポケモンシャイニングパール'],
    'pkmn-pla': ['ポケモンレジェンズアルセウス', 'レジェンズ アルセウス', 'ポケモンpla', 'legends arceus'],
    'pkmn-sc': ['ポケモンsv', 'スカーレット', 'ポケモンスカーレットバイオレット', 'scarlet'],
    'pkmn-vi': ['バイオレット', 'violet'],
    'pkmn-lg': ['レッツゴーピカチュウ', 'レッツゴーイーブイ', 'ポケモンlgpe', "let's go pikachu", "let's go eevee"],
    'pkmn-snap': ['newポケモンスナップ', 'new pokemon snap'],
    'mario-odyssey': ['マリオオデッセイ', 'スーパーマリオ オデッセイ', 'マリオodyssey', 'super mario odyssey'],
    'mario-maker2': ['マリオメーカー2', 'マリメ2', 'super mario maker 2'],
    'mario-wonder': ['マリオブラザーズワンダー', 'マリワン', 'super mario bros wonder', 'mario wonder'],
    'mario-3dw': ['スーパーマリオ3dワールド', 'マリオ3dワールドフューリー', 'マリオ3dワールド+フューリー', 'bowsers fury', 'super mario 3d world'],
    'mario-kart8': ['マリオカート8デラックス', 'マリカ8', 'マリカー8', 'マリカ8dx', 'マリオカート8dx', 'mario kart 8', 'mk8dx', 'mk8'],
    'mario-party-ss': ['マリパスーパースターズ', 'マリパ スーパースターズ', 'マリオパーティ スーパースターズ', 'mario party superstars'],
    'mario-party-sm': ['スーパーマリオパーティ', 'スーパーマリパ', 'マリパ', 'super mario party'],
    'mario-party-jb': ['マリパジャンボリー', 'マリオパーティジャンボリー', 'mario party jamboree'],
    'mario-rpg': ['スーパーマリオrpg', 'マリオrpg', 'super mario rpg'],
    'paper-mario': ['ペーパーマリオ rpg', 'ペーパーマリオrpg', 'ペーパーマリオ 千年の扉', 'thousand year door', 'paper mario ttyd'],
    'paper-mario-ok': ['ペーパーマリオ オリガミキング', 'paper mario origami king'],
    'mario-tennis': ['マリオテニスエース', 'マリオテニス エース', 'mario tennis aces'],
    'mario-golf': ['マリオゴルフ', 'mario golf'],
    'mario-strikers': ['マリオストライカーズ', 'mario strikers'],
    'luigi-3': ['ルイージマンション 3', 'luigi mansion 3', "luigi's mansion"],
    'kirby-fl': ['星のカービィ ディスカバリー', '星のカービィディスカバリー', 'カービィ ディスカバリー', 'カービィディスカバリー', 'kirby forgotten land'],
    'kirby-sa': ['星のカービィ スターアライズ', 'カービィ スターアライズ', 'kirby star allies'],
    'pikmin4': ['ピクミン 4', 'pikmin 4'],
    'acnh': ['あつまれ どうぶつの森', 'あつもり', 'あつ森', 'どうぶつの森 あつまれ', 'animal crossing', 'acnh'],
    'smash': ['スマブラsp', 'スマブラ sp', 'スマブラ', 'スマッシュブラザーズ', '大乱闘スマッシュブラザーズ special', 'smash bros', 'smash ultimate'],
    'splatoon2': ['スプラ2', 'スプラトゥーン 2'],
    'splatoon3': ['スプラ3', 'スプラトゥーン 3'],
    'ringfit': ['リングフィット', 'リングフィットアドベンチャー', 'ring fit'],
    'switch-sports': ['スイッチスポーツ', 'nintendo switch sports', 'switch sports'],
    'zelda-botw': ['ゼルダの伝説 ブレス オブ ザ ワイルド', 'ゼルダの伝説ブレスオブザワイルド', 'ブレワイ', 'ゼルダbotw', 'zelda botw', 'breath of the wild'],
    'zelda-totk': ['ゼルダの伝説 ティアーズ オブ ザ キングダム', 'ゼルダの伝説ティアーズオブザキングダム', 'ティアキン', 'ゼルダtotk', 'tears of the kingdom'],
    'zelda-la': ['ゼルダの伝説 夢を見る島', 'ゼルダ夢をみる島', "link's awakening"],
    'zelda-ss': ['ゼルダの伝説 スカイウォードソード', 'スカウォ', 'skyward sword'],
    'zelda-eow': ['ゼルダの伝説 知恵のかりもの', 'echoes of wisdom'],
    'hyrule-warriors': ['ゼルダ無双 厄災の黙示録', 'ゼルダ無双', 'age of calamity'],
    'metroid-dread': ['メトロイド ドレッド', 'metroid dread'],
    'xeno3': ['ゼノブレイド 3', 'ゼノブレ3', 'xenoblade 3', 'xenoblade chronicles 3'],
    'xeno2': ['ゼノブレイド 2', 'ゼノブレ2', 'xenoblade 2', 'xenoblade chronicles 2'],
    'xeno1': ['ゼノブレイド ディフィニティブ', 'ゼノブレde', 'xenoblade definitive', 'xenoblade chronicles definitive'],
    'fe-3h': ['ファイアーエムブレム 風花雪月', 'fe風花雪月', 'fire emblem three houses'],
    'fe-engage': ['ファイアーエムブレム エンゲージ', 'feエンゲージ', 'fire emblem engage'],
    'dk-tf': ['ドンキーコング トロピカルフリーズ', 'donkey kong tropical freeze'],
    'mh-rise': ['モンハンライズ', 'モンスターハンター ライズ', 'mh rise', 'monster hunter rise'],
    'dq11s': ['ドラクエ11s', 'ドラクエxis', 'ドラゴンクエストxi s', 'ドラゴンクエスト11s', 'ドラクエ11 s', '過ぎ去りし時を求めて', 'dragon quest xi s', 'dq11'],
    'dq-treasures': ['ドラクエトレジャーズ', 'ドラゴンクエスト トレジャーズ', 'dragon quest treasures', 'dqt'],
    'dqm3': ['ドラクエモンスターズ3', 'ドラクエモンスターズ 3', 'dqm3', 'dragon quest monsters 3', '魔族の王子とエルフの旅'],
    'p5s': ['ペルソナ5 スクランブル', 'p5s', 'persona 5 scramble'],
    'smt5': ['真・女神転生v', '真女神転生v', '真・女神転生5', '真女神転生5', 'smt5', 'smtv', 'shin megami tensei v'],
    'smt5-v': ['真・女神転生v vengeance', '真女神転生v vengeance', '女神転生v ヴェンジェンス', 'smtv vengeance', 'smt5 vengeance'],
    'p5r': ['ペルソナ5 ザ・ロイヤル', 'ペルソナ5ロイヤル', 'p5r', 'persona 5 royal'],
    'p5-tactica': ['ペルソナ5 タクティカ', 'persona 5 tactica'],
    'saga-eb': ['サガ エメラルド ビヨンド', 'saga emerald beyond', 'サガエメラルドビヨンド'],
    'exit8': ['8番出口', '８番出口', 'the exit 8', 'exit 8', 'platform 8', '8番のりば', '８番のりば'],
    'beyblade-x': ['ベイブレードx', 'ベイブレード エックス', 'ベイブレードxone', 'beyblade x xone'],
    'sakuna': ['天穂のサクナヒメ', 'サクナヒメ', 'sakuna of rice and ruin'],
    'octopath': ['オクトパストラベラー', 'オクトパス トラベラー', 'octopath traveler', 'オクトラ'],
    'op-pw4': ['海賊無双4', 'ワンピース海賊無双4', 'one piece pirate warriors 4'],
    'doraemon-ranch': ['のび太の牧場物語', 'ドラえもん のび太の牧場物語'],
    'doraemon-lunar': ['のび太の月面探査記', 'ドラえもん のび太の月面探査記']
  };
  root.MCA_DEFAULT_GAMES.forEach((g) => {
    if (ALIAS_EXTRA[g.id]) g.aliases = Array.from(new Set(g.aliases.concat(ALIAS_EXTRA[g.id])));
  });

  const N = (id, name, aliases, low, high, lang) => root.MCA_DEFAULT_GAMES.push(g(id, name, aliases, low, high, lang));
  N('yoshi-cw', "Yoshi's Crafted World", ['ヨッシークラフトワールド', 'yoshi crafted world', 'ヨッシー クラフトワールド'], 300, 400, 'likely');
  N('captain-toad', 'Captain Toad: Treasure Tracker', ['キノピオ隊長', 'captain toad'], 280, 380, 'likely');
  N('mario-rabbids', 'Mario + Rabbids Kingdom Battle', ['マリオ+ラビッツ キングダムバトル', 'マリオ＋ラビッツ キングダムバトル', 'ラビッツ キングダムバトル', 'キングダムバトル', 'mario rabbids kingdom battle', 'mario + rabbids kingdom battle', 'kingdom battle'], 200, 300, 'unknown');
  N('mario-rabbids-sparks', 'Mario + Rabbids Sparks of Hope', ['マリオ+ラビッツ ギャラクシーバトル', 'マリオ＋ラビッツ ギャラクシーバトル', 'ラビッツ ギャラクシーバトル', 'ギャラクシーバトル', 'キャラクシーバトル', 'galaxy battle', 'sparks of hope', 'mario rabbids sparks of hope'], 250, 350, 'unknown');
  N('kirby-rtdl', "Kirby's Return to Dream Land Deluxe", ['星のカービィ wii デラックス', 'カービィ wii デラックス', 'カービィwiiデラックス', 'return to dream land deluxe'], 350, 450, 'likely');
  N('pkmn-mdx', 'Pokémon Mystery Dungeon: Rescue Team DX', ['ポケモン不思議のダンジョン 救助隊dx', '不思議のダンジョン救助隊dx', '救助隊dx', 'mystery dungeon rescue team dx'], 300, 400, 'likely');
  N('mh-stories2', 'Monster Hunter Stories 2', ['モンスターハンターストーリーズ2', 'モンハンストーリーズ2', 'monster hunter stories 2'], 250, 350, 'unknown');
  N('mh-gu', 'Monster Hunter Generations Ultimate', ['モンスターハンターダブルクロス', 'モンハンxx', 'mhxx', 'generations ultimate'], 250, 350, 'unknown');
  N('dq-builders2', 'Dragon Quest Builders 2', ['ドラゴンクエストビルダーズ2', 'ドラクエビルダーズ2', 'dragon quest builders 2'], 250, 380, 'unknown');
  N('bayonetta2', 'Bayonetta 2', ['ベヨネッタ2', 'bayonetta 2'], 250, 380, 'likely');
  N('bayonetta3', 'Bayonetta 3', ['ベヨネッタ3', 'bayonetta 3'], 400, 520, 'likely');
  N('astral-chain', 'Astral Chain', ['アストラルチェイン', 'astral chain'], 300, 420, 'likely');
  N('arms', 'ARMS', ['アームズ', 'nintendoswitcharms', 'arms'], 180, 280, 'likely');
  N('12switch', '1-2-Switch', ['1-2-switch', 'ワンツースイッチ'], 120, 200, 'likely');
  N('warioware', 'WarioWare: Get It Together!', ['ワリオウェア', 'warioware'], 300, 420, 'likely');
  N('fe-3hopes', 'Fire Emblem Warriors: Three Hopes', ['ファイアーエムブレム無双 風花雪月', '風花雪月無双', 'three hopes'], 300, 420, 'likely');
  N('triangle', 'Triangle Strategy', ['トライアングルストラテジー', 'triangle strategy'], 300, 420, 'likely');
  N('bravely2', 'Bravely Default II', ['ブレイブリーデフォルト2', 'ブレイブリーデフォルトii', 'bravely default 2', 'bravely default ii'], 250, 350, 'likely');
  N('livealive', 'Live A Live', ['ライブアライブ', 'live a live'], 300, 400, 'likely');
  N('sonic-frontiers', 'Sonic Frontiers', ['ソニックフロンティア', 'sonic frontiers'], 250, 350, 'likely');
  N('sonic-colors', 'Sonic Colors: Ultimate', ['ソニックカラーズ アルティメット', 'ソニックカラーズ', 'sonic colors'], 200, 300, 'likely');
  N('dbz-kakarot', 'Dragon Ball Z: Kakarot', ['ドラゴンボールz kakarot', 'ドラゴンボールzカカロット', 'dragon ball z kakarot'], 250, 350, 'unknown');
  N('dbfz', 'Dragon Ball FighterZ', ['ドラゴンボール ファイターズ', 'ドラゴンボールファイターズ', 'dragon ball fighterz'], 200, 300, 'unknown');
  N('xenoverse2', 'Dragon Ball Xenoverse 2', ['ドラゴンボール ゼノバース2', 'ゼノバース2', 'xenoverse 2'], 200, 300, 'unknown');
  N('naruto-uns', 'Naruto Shippuden: Ultimate Ninja Storm', ['ナルティメットストーム', 'ナルト疾風伝', 'ultimate ninja storm'], 200, 320, 'unknown');
  N('disgaea', 'Disgaea', ['ディスガイア', 'disgaea'], 200, 320, 'unknown');
  N('ace-attorney', 'Ace Attorney Trilogy', ['逆転裁判123', '逆転裁判 123', '逆転裁判', 'ace attorney'], 250, 350, 'unknown');
  N('taiko', 'Taiko no Tatsujin (JP)', ['太鼓の達人', 'taiko no tatsujin'], 250, 380, 'no');
  N('momotetsu', 'Momotaro Dentetsu (JP)', ['桃太郎電鉄', '桃鉄'], 250, 380, 'no');
  N('jump-force', 'Jump Force', ['ジャンプフォース', 'jump force'], 150, 250, 'unknown');
  N('ml-brothership', 'Mario & Luigi: Brothership', ['マリオ&ルイージrpg ブラザーシップ', 'マリオ＆ルイージrpg ブラザーシップ', 'マリオ&ルイージ rpg ブラザーシップ', 'マリルイ ブラザーシップ', 'マリオ ブラザーシップ', 'ブラザーシップ', 'mario & luigi brothership', 'mario luigi brothership'], 300, 420, 'likely');
  N('peach-showtime', 'Princess Peach: Showtime!', ['プリンセスピーチ showtime', 'プリンセスピーチshowtime', 'ピーチ showtime', 'princess peach showtime'], 300, 400, 'likely');
  N('mario-vs-dk', 'Mario vs. Donkey Kong', ['マリオvsドンキーコング', 'マリオ vs ドンキーコング', 'mario vs donkey kong'], 250, 350, 'likely');
  N('luigi-2hd', "Luigi's Mansion 2 HD", ['ルイージマンション2 hd', 'ルイージマンション2hd', "luigi's mansion 2 hd"], 350, 450, 'likely');
  N('pikmin12', 'Pikmin 1+2', ['ピクミン1+2', 'ピクミン1・2', 'ピクミン 1+2', 'pikmin 1+2'], 250, 350, 'likely');
  N('dk-returns-hd', 'Donkey Kong Country Returns HD', ['ドンキーコング リターンズ', 'ドンキーコングリターンズ', 'donkey kong country returns'], 300, 400, 'likely');
  N('xenox', 'Xenoblade Chronicles X: Definitive Edition', ['ゼノブレイドクロス ディフィニティブ', 'ゼノブレイドクロス', 'ゼノブレx', 'xenoblade chronicles x'], 400, 520, 'likely');
  N('metroid-prime4', 'Metroid Prime 4: Beyond', ['メトロイドプライム4', 'メトロイドプライム 4', 'metroid prime 4'], 400, 520, 'likely');
  N('3d-allstars', 'Super Mario 3D All-Stars', ['スーパーマリオ 3dコレクション', 'スーパーマリオ3dコレクション', 'マリオ3dコレクション', '3d all-stars', '3d allstars'], 600, 800, 'likely');
  N('lego-jurassic', 'LEGO Jurassic World', ['LEGO ジュラシック・ワールド', 'LEGOジュラシックワールド', 'レゴ ジュラシック・ワールド', 'lego jurassic world'], 150, 250, 'unknown');
  N('lego-city-uc', 'LEGO City Undercover', ['LEGO シティ アンダーカバー', 'レゴ シティ アンダーカバー', 'lego city undercover'], 150, 250, 'unknown');
  N('lego-skywalker', 'LEGO Star Wars: The Skywalker Saga', ['LEGO スター・ウォーズ スカイウォーカー・サーガ', 'スカイウォーカー・サーガ', 'skywalker saga'], 250, 350, 'unknown');
  N('lego-marvel', 'LEGO Marvel Super Heroes', ['LEGO マーベル', 'レゴ マーベル', 'lego marvel'], 150, 250, 'unknown');
  N('fifa', 'FIFA 18-23 (Switch)', ['fifa18', 'fifa19', 'fifa20', 'fifa21', 'fifa22', 'fifa23', 'fifa 23', 'eaスポーツfc', 'ea sports fc'], 100, 200, 'unknown');
  N('yokai-watch', 'Yo-kai Watch (JP)', ['妖怪ウォッチ', 'yo-kai watch'], 100, 220, 'no');

  // ---------------------------------------------------------------------------
  // BAHASA TERVERIFIKASI untuk RILISAN JEPANG (dicek 2026-11-21).
  // Sumber: halaman GameTDB per ID (kolom "languages"; regions ALL/JPN = berlaku utk kaset JP)
  // dan daftar NintendoSoup (versi Jepang). Yang tidak ada di sini = masih PERKIRAAN.
  // ---------------------------------------------------------------------------
  const GT = 'https://www.gametdb.com/Switch/';
  const NS = 'https://nintendosoup.com/?p=13605';
  const VERIFIED = {
    'pkmn-sword': ['yes', GT + 'ALZAA'],
    'pkmn-shield': ['yes', GT + 'ALZBA'],
    'pkmn-bd': ['yes', GT + 'AX7QA'],
    'pkmn-snap': ['yes', GT + 'ARFTA'],
    'acnh': ['yes', GT + 'ACBAA'],
    'kirby-fl': ['yes', GT + 'ARZGA'],
    'paper-mario': ['yes', GT + 'A9QDA'],
    'mario-tennis': ['yes', GT + 'ALERA'],
    'ringfit': ['yes', GT + 'AL3PA'],
    'mario-maker2': ['yes', GT + 'BAAQA'],
    'pkmn-pla': ['yes', GT + 'AW7KA'],
    'splatoon3': ['yes', GT + 'AV5JA'],
    'splatoon2': ['no', GT + 'AAB6A'],
    'mario-rpg': ['yes', GT + 'A8LUA'],
    'mario-wonder': ['yes', GT + 'AQMXA'],
    'mario-party-jb': ['yes', GT + 'A7HLA'],
    'det-pika-r': ['yes', GT + 'AVHMA'],
    'pikmin4': ['yes', GT + 'AMPYA'],
    'mario-odyssey': ['yes', NS],
    'mario-kart8': ['yes', NS],
    'zelda-botw': ['yes', NS],
    'xeno2': ['no', NS],
    'dq-treasures': ['yes', GT + 'A3FEA'],
    'dq11s': ['no', GT + 'ALC7A'],
    'smt5-v': ['yes', GT + 'BBXAA'],
    'p5r': ['no', GT + 'A42UA'],
    'p5-tactica': ['yes', GT + 'A97TA'],
    'sakuna': ['yes', GT + 'AUSDC'],
    'op-pw4': ['no', GT + 'ATLZA']
  };
  // HARGA dari listing BEKAS di Tokopedia (harga pasang, bukan harga terjual; mayoritas region USA/Asia), dicek 2026-11-21.
  const PRICED = ['pkmn-pla', 'acnh', 'mario-odyssey', 'pikmin4', 'splatoon3', 'mario-wonder', 'mario-kart8', 'mario-3dw', 'paper-mario', 'p5-tactica', 'pkmn-sp', 'pkmn-sword', 'pkmn-sc', 'pkmn-vi', 'switch-sports'];
  root.MCA_DEFAULT_GAMES.forEach((g) => {
    if (PRICED.includes(g.id)) { g.priced = true; g.psrc = 'Tokopedia 2026-11-21'; }
    const v = VERIFIED[g.id];
    if (v) { g.lang = v[0]; g.verified = true; g.src = v[1]; }
  });

  // ---------------------------------------------------------------------------
  // DAFTAR perfectly-nintendo.com (rilisan retail Jepang yang punya opsi bahasa Inggris), dibaca 2026-11-22.
  // Judul Inggris + kode bahasa DARI SITUS. Judul/alias Jepang = pengetahuan saya (belum dicek sumber kedua).
  // Harga di entri baru = PERKIRAAN kasar (bukan data pasar). Tidak ada di daftar != pasti tanpa Inggris.
  // ---------------------------------------------------------------------------
  const PN = 'https://www.perfectly-nintendo.com/nintendo-switch-list-of-games-with-english-language-option-in-japan/';
  const PN_EXISTING = ['pkmn-sp', 'pkmn-sc', 'pkmn-vi', 'pkmn-za', 'pkmn-lg', 'mario-3dw', 'mario-party-ss', 'mario-party-sm',
    'paper-mario-ok', 'mario-sonic-2020', 'mario-golf', 'mario-strikers', 'kirby-sa', 'smash', 'fitboxing', 'brain-training',
    'switch-sports', 'zelda-totk', 'zelda-la', 'zelda-ss', 'zelda-eow', 'metroid-dread', 'xeno3', 'xeno1', 'fe-3h', 'fe-engage',
    'dk-tf', 'mh-rise', 'dqm3', 'exit8', 'minecraft', 'octopath', 'mario-rabbids', 'mario-rabbids-sparks', 'kirby-rtdl', 'pkmn-mdx',
    'mh-stories2', 'bayonetta2', 'bayonetta3', 'astral-chain', 'arms', '12switch', 'warioware', 'fe-3hopes', 'triangle', 'bravely2',
    'livealive', 'sonic-frontiers', 'sonic-colors', 'dbz-kakarot', 'dbfz', 'xenoverse2', 'ace-attorney', 'taiko', 'jump-force',
    'ml-brothership', 'peach-showtime', 'mario-vs-dk', 'pikmin12', 'dk-returns-hd', 'xenox', 'metroid-prime4', '3d-allstars',
    'lego-jurassic', 'lego-city-uc', 'lego-skywalker', 'lego-marvel', 'fifa'];
  root.MCA_DEFAULT_GAMES.forEach((g) => {
    if (PN_EXISTING.includes(g.id) && !g.verified) { g.lang = 'yes'; g.verified = true; g.src = PN; }
  });
  const P = (id, name, aliases, low, high) => {
    const e = g(id, name, aliases, low, high, 'yes'); e.verified = true; e.src = PN; root.MCA_DEFAULT_GAMES.push(e);
  };
  // Nintendo
  P('clubhouse51', 'Clubhouse Games: 51 Worldwide Classics', ['世界のアソビ大全51', '世界のアソビ大全', 'clubhouse games 51'], 250, 350);
  P('game-builder', 'Game Builder Garage', ['ゲームビルダーガレージ', 'game builder garage'], 200, 300);
  P('sm-galaxy', 'Super Mario Galaxy 1 / 2', ['スーパーマリオギャラクシー', 'super mario galaxy'], 350, 500);
  P('miitopia', 'Miitopia', ['ミートピア', 'miitopia'], 250, 350);
  P('endless-ocean', 'Endless Ocean Luminous', ['エンドレスオーシャン ルミナス', 'endless ocean luminous'], 350, 450);
  P('another-code', 'Another Code: Recollection', ['アナザーコード リコレクション', 'another code recollection'], 300, 400);
  P('emio', 'Emio - The Smiling Man: Famicom Detective Club', ['ファミコン探偵倶楽部', '笑み男', 'emio'], 300, 400);
  P('big-brain', 'Big Brain Academy: Brain vs. Brain', ['ビッグブレインアカデミー', 'big brain academy'], 250, 350);
  P('tomodachi', 'Tomodachi Life: Living the Dream', ['トモダチコレクション わくわく生活', 'トモダチコレクション', 'tomodachi life'], 450, 600);
  P('rhythm-heaven', 'Rhythm Heaven Groove', ['リズム天国', 'rhythm heaven'], 400, 520);
  P('nwc-nes', 'Nintendo World Championships: NES Edition', ['ファミコン世界大会', 'nintendo world championships'], 250, 350);
  P('wario-moveit', 'WarioWare: Move It!', ['ワリオウェア ムーブイット', 'warioware move it'], 300, 400);
  P('snipperclips', 'Snipperclips Plus', ['スニッパークリップス', 'snipperclips'], 150, 250);
  P('pokken', 'Pokkén Tournament DX', ['ポッ拳', 'pokken'], 200, 300);
  P('bayonetta-origins', 'Bayonetta Origins: Cereza and the Lost Demon', ['ベヨネッタ オリジンズ', 'bayonetta origins'], 300, 400);
  P('muaa3', 'Marvel Ultimate Alliance 3', ['マーベル アルティメット アライアンス3', 'marvel ultimate alliance 3'], 250, 350);
  P('wonderful101', 'The Wonderful 101: Remastered', ['ワンダフル101', 'wonderful 101'], 250, 350);
  P('tms-fe', 'Tokyo Mirage Sessions #FE Encore', ['幻影異聞録', 'tokyo mirage sessions'], 300, 400);
  // Square Enix
  P('dq1-2', 'Dragon Quest I & II HD-2D Remake', ['ドラゴンクエストI&II', 'ドラゴンクエスト1&2', 'dragon quest i & ii', 'dragon quest 1 & 2'], 400, 520);
  P('dq3', 'Dragon Quest III HD-2D Remake', ['ドラゴンクエストIII そして伝説へ', 'ドラゴンクエスト3 そして伝説へ', 'dragon quest iii'], 450, 600);
  P('dq-builders1', 'Dragon Quest Builders', ['ドラゴンクエストビルダーズ アレフガルドを復活せよ', 'アレフガルドを復活せよ', 'dragon quest builders'], 200, 300);
  P('dq7r', 'Dragon Quest VII Reimagined', ['ドラゴンクエストVII Reimagined', 'ドラゴンクエスト7 reimagined', 'dragon quest vii reimagined'], 450, 600);
  P('octopath2', 'Octopath Traveler II', ['オクトパストラベラーII', 'オクトパストラベラー2', 'octopath traveler ii'], 350, 450);
  P('octopath0', 'Octopath Traveler 0', ['オクトパストラベラー0', 'octopath traveler 0'], 400, 520);
  P('ff10', 'Final Fantasy X / X-2 HD Remaster', ['ファイナルファンタジーX/X-2', 'ファイナルファンタジー10', 'final fantasy x'], 250, 350);
  P('ff12', 'Final Fantasy XII: The Zodiac Age', ['ファイナルファンタジーXII', 'ファイナルファンタジー12', 'zodiac age'], 250, 350);
  P('harvestella', 'HARVESTELLA', ['ハーヴェステラ', 'harvestella'], 200, 300);
  P('romasaga2', 'Romancing SaGa 2: Revenge of the Seven', ['ロマンシング サガ2', 'romancing saga 2'], 250, 350);
  P('trials-mana', 'Trials of Mana', ['聖剣伝説3', 'trials of mana'], 200, 300);
  P('legend-mana', 'Legend of Mana', ['聖剣伝説 legend of mana', 'legend of mana'], 200, 300);
  P('star-ocean2r', 'Star Ocean: The Second Story R', ['スターオーシャン2', 'star ocean the second story'], 250, 350);
  P('chocobo-gp', 'ChocoboGP', ['チョコボgp', 'chocobo gp'], 150, 250);
  P('crisis-core', 'Crisis Core -Final Fantasy VII- Reunion', ['クライシス コア', 'crisis core'], 300, 400);
  P('fft-ivalice', 'Final Fantasy Tactics: The Ivalice Chronicles', ['ファイナルファンタジータクティクス', 'ivalice chronicles'], 450, 600);
  P('fantasian', 'FANTASIAN Neo Dimension', ['ファンタジアン', 'fantasian'], 350, 450);
  P('neo-twewy', 'NEO: The World Ends with You', ['すばらしきこのせかい', 'neo the world ends with you'], 200, 300);
  P('infinity-strash', 'Infinity Strash: Dragon Quest The Adventure of Dai', ['ダイの大冒険', 'infinity strash'], 150, 250);
  P('theatrhythm', 'Theatrhythm Final Bar Line', ['シアトリズム ファイナルバーライン', 'theatrhythm'], 250, 350);
  P('nier', 'NieR:Automata The End of YoRHa Edition', ['ニーア オートマタ', 'nier automata'], 250, 350);
  P('saga-frontier', 'SaGa Frontier Remastered', ['サガ フロンティア リマスター', 'saga frontier'], 200, 300);
  P('diofield', 'The DioField Chronicle', ['ディオフィールドクロニクル', 'diofield'], 150, 250);
  P('setsuna', 'I am Setsuna', ['アイアムセツナ', 'i am setsuna'], 100, 200);
  // Capcom
  P('mh-stories1', 'Monster Hunter Stories', ['モンスターハンターストーリーズ', 'monster hunter stories'], 200, 300);
  P('okami', 'Okami HD', ['大神 絶景版', 'okami hd'], 200, 300);
  P('megaman11', 'Mega Man 11', ['ロックマン11', 'mega man 11'], 200, 300);
  P('megaman-x', 'Mega Man X Legacy Collection', ['ロックマンX アニバーサリー', 'mega man x legacy'], 300, 400);
  P('megaman-zero', 'Mega Man Zero/ZX Legacy Collection', ['ロックマンゼロ', 'zero zx legacy'], 300, 400);
  P('megaman-bn', 'Mega Man Battle Network Legacy Collection', ['ロックマンエグゼ', 'battle network legacy'], 350, 500);
  P('capcom-fc', 'Capcom Fighting Collection', ['カプコン ファイティング コレクション', 'capcom fighting collection'], 300, 400);
  P('capcom-fc2', 'Capcom Fighting Collection 2', ['カプコン ファイティング コレクション2', 'capcom fighting collection 2'], 350, 450);
  P('re-revelations', 'Resident Evil Revelations 1 / 2', ['バイオハザード リベレーションズ', 'resident evil revelations'], 150, 250);
  P('dragons-dogma', "Dragon's Dogma: Dark Arisen", ['ドラゴンズドグマ ダークアリズン', 'dragons dogma dark arisen'], 150, 250);
  P('onimusha', 'Onimusha: Warlords', ['鬼武者', 'onimusha'], 150, 250);
  P('ghost-trick', 'Ghost Trick: Phantom Detective', ['ゴースト トリック', 'ghost trick'], 250, 350);
  P('sf30', 'Street Fighter 30th Anniversary Collection', ['ストリートファイター 30th', 'street fighter 30th'], 200, 300);
  P('mvc-fc', 'Marvel vs. Capcom Fighting Collection', ['マーブル vs カプコン', 'marvel vs capcom fighting collection'], 300, 400);
  // Bandai Namco
  P('tales-vesperia', 'Tales of Vesperia: Definitive Edition', ['テイルズ オブ ヴェスペリア', 'tales of vesperia'], 250, 350);
  P('tales-symphonia', 'Tales of Symphonia Remastered', ['テイルズ オブ シンフォニア', 'tales of symphonia'], 250, 350);
  P('tales-berseria', 'Tales of Berseria Remastered', ['テイルズ オブ ベルセリア', 'tales of berseria'], 250, 350);
  P('tales-graces', 'Tales of Graces f Remastered', ['テイルズ オブ グレイセス', 'tales of graces'], 250, 350);
  P('tales-xillia', 'Tales of Xillia Remastered', ['テイルズ オブ エクシリア', 'tales of xillia'], 250, 350);
  P('tales-eternia', 'Tales of Eternia Remastered', ['テイルズ オブ エターニア', 'tales of eternia'], 250, 350);
  P('digimon-st', 'Digimon Story Time Stranger', ['デジモンストーリー タイムストレンジャー', 'time stranger'], 400, 520);
  P('digimon-survive', 'Digimon Survive', ['デジモンサバイブ', 'digimon survive'], 200, 300);
  P('digimon-world', 'Digimon World: Next Order', ['デジモンワールド next order', 'digimon world next order'], 250, 350);
  P('pacman-museum', 'PAC-MAN MUSEUM+', ['パックマン ミュージアム', 'pac-man museum'], 150, 250);
  P('db-sparking', 'Dragon Ball Sparking! ZERO', ['ドラゴンボール sparking zero', 'スパーキング ゼロ', 'sparking zero'], 450, 600);
  P('jjk-cc', 'Jujutsu Kaisen Cursed Clash', ['呪術廻戦 戦華双乱', 'jujutsu kaisen cursed clash'], 200, 300);
  P('jojo-asbr', "JoJo's Bizarre Adventure: All Star Battle R", ['オールスターバトルr', 'all star battle r'], 250, 350);
  P('naruto-conn', 'Naruto x Boruto Ultimate Ninja Storm Connections', ['ナルティメットストームコネクションズ', 'ultimate ninja storm connections'], 350, 500);
  P('little-nightmares', 'Little Nightmares', ['リトルナイトメア', 'little nightmares'], 150, 250);
  P('ace-combat7', 'Ace Combat 7: Skies Unknown', ['エースコンバット7', 'ace combat 7'], 250, 350);
  P('gundam-breaker4', 'Gundam Breaker 4', ['ガンダムブレイカー4', 'gundam breaker 4'], 250, 350);
  P('sd-gundam-gg', 'SD Gundam G Generation Cross Rays', ['ジージェネレーション クロスレイズ', 'g generation cross rays'], 250, 350);
  P('srw', 'Super Robot Wars (30 / V / X / Y)', ['スーパーロボット大戦', 'super robot wars', 'super robot taisen'], 200, 320);
  P('sao-lycoris', 'Sword Art Online: Alicization Lycoris', ['アリシゼーション リコリス', 'alicization lycoris'], 150, 250);
  P('sao-fd', 'Sword Art Online Fractured Daydream', ['フラクチャード デイドリーム', 'fractured daydream'], 250, 350);
  P('doraemon-sos2', 'Doraemon Story of Seasons: Friends of the Great Kingdom', ['ドラえもん のび太の牧場物語 大自然の王国とみんなの家', '大自然の王国とみんなの家', 'friends of the great kingdom'], 350, 450);
  // Sega / Konami / Koei Tecmo / Level-5 / Marvelous
  P('sonic-superstars', 'Sonic Superstars', ['ソニックスーパースターズ', 'sonic superstars'], 250, 350);
  P('sonic-origins', 'Sonic Origins Plus', ['ソニックオリジンズ', 'sonic origins'], 250, 350);
  P('team-sonic', 'Team Sonic Racing', ['チームソニックレーシング', 'team sonic racing'], 150, 250);
  P('sonic-forces', 'Sonic Forces', ['ソニックフォース', 'sonic forces'], 150, 250);
  P('sonic-shadow', 'Sonic x Shadow Generations', ['シャドウ ジェネレーションズ', 'shadow generations'], 300, 400);
  P('sonic-crossworlds', 'Sonic Racing: CrossWorlds', ['ソニックレーシング クロスワールズ', 'crossworlds'], 350, 450);
  P('puyo-tetris2', 'Puyo Puyo Tetris 2', ['ぷよぷよテトリス2', 'puyo puyo tetris 2'], 200, 300);
  P('smb-banana', 'Super Monkey Ball (Banana Mania / Blitz HD / Rumble)', ['バナナマニア', 'banana mania', 'banana blitz', 'banana rumble', 'スーパーモンキーボール'], 200, 300);
  P('shinobi-aov', 'SHINOBI: Art of Vengeance', ['復讐の斬撃', 'art of vengeance'], 350, 450);
  P('samba', 'Samba de Amigo: Party Central', ['サンバdeアミーゴ', 'samba de amigo'], 250, 350);
  P('crash-nsane', "Crash Bandicoot N. Sane Trilogy", ['ブッとび3段もり', 'n sane trilogy'], 250, 350);
  P('crash4', "Crash Bandicoot 4: It's About Time", ['クラッシュ・バンディクー4', 'crash bandicoot 4'], 250, 350);
  P('mgs-mc', 'Metal Gear Solid: Master Collection Vol.1', ['メタルギアソリッド マスターコレクション', 'metal gear solid master collection'], 400, 520);
  P('castlevania-ac', 'Castlevania Anniversary Collection', ['悪魔城ドラキュラ アニバーサリーコレクション', 'castlevania anniversary collection'], 200, 300);
  P('contra-ac', 'Contra Anniversary Collection', ['魂斗羅 アニバーサリーコレクション', 'contra anniversary collection'], 150, 250);
  P('gradius-origins', 'Gradius Origins', ['グラディウス オリジンズ', 'gradius origins'], 200, 300);
  P('bomberman-r', 'Super Bomberman R', ['スーパーボンバーマンr', 'super bomberman r'], 150, 250);
  P('bomberman-r2', 'Super Bomberman R 2', ['スーパーボンバーマンr2', 'super bomberman r 2'], 350, 450);
  P('suikoden', 'Suikoden I&II HD Remaster', ['幻想水滸伝', 'suikoden'], 400, 520);
  P('yugioh-ed', 'Yu-Gi-Oh! Early Days Collection', ['アーリーデイズコレクション', 'early days collection'], 300, 400);
  P('fatal-frame', 'Fatal Frame: Maiden of Black Water', ['濡鴉ノ巫女', 'maiden of black water'], 250, 350);
  P('ninja-gaiden-mc', 'Ninja Gaiden: Master Collection', ['ninja gaiden マスターコレクション', 'ninja gaiden master collection'], 250, 350);
  P('orochi4', 'Warriors Orochi 4 (JP: Musou Orochi 3)', ['無双orochi3', '無双オロチ3', 'warriors orochi 4'], 200, 300);
  P('ninokuni2', 'Ni no Kuni II: Revenant Kingdom', ['二ノ国ii', '二ノ国2', 'ni no kuni ii'], 200, 300);
  P('fantasy-life-i', 'Fantasy Life i', ['ファンタジーライフ i', 'fantasy life i'], 350, 450);
  P('rune-factory-ga', 'Rune Factory: Guardians of Azuma', ['ルーンファクトリー ガーディアンズ オブ アズーマ', 'guardians of azuma'], 400, 520);
  P('soseasons-gb', 'Story of Seasons: Grand Bazaar', ['風のグランドバザール', 'grand bazaar'], 350, 450);
  P('fashion-dreamer', 'Fashion Dreamer', ['ファッションドリーマー', 'fashion dreamer'], 250, 350);
  P('daemon-xm', 'Daemon X Machina', ['デモンエクスマキナ', 'daemon x machina'], 200, 300);
  P('nmh3', 'No More Heroes 3', ['ノーモアヒーローズ3', 'no more heroes 3'], 300, 400);
  // Third-party & LEGO
  P('hades2', 'Hades II', ['ハデス ii', 'ハデス2', 'hades ii'], 350, 450);
  P('hogwarts', 'Hogwarts Legacy', ['ホグワーツ・レガシー', 'ホグワーツレガシー', 'hogwarts legacy'], 300, 400);
  P('stray', 'Stray', ['stray ストレイ', 'ストレイ'], 250, 350);
  P('dead-cells', 'Dead Cells', ['デッドセルズ', 'dead cells'], 150, 250);
  P('goose', 'Untitled Goose Game', ['いたずらグース', 'untitled goose game'], 150, 250);
  P('hello-kitty-ia', 'Hello Kitty Island Adventure', ['ハローキティ アイランドアドベンチャー', 'hello kitty island adventure'], 250, 350);
  P('illusion-island', 'Disney Illusion Island', ['ディズニー イリュージョンアイランド', 'disney illusion island'], 250, 350);
  P('epic-mickey', 'Disney Epic Mickey: Rebrushed', ['エピックミッキー', 'epic mickey'], 200, 300);
  P('dave-diver', 'Dave the Diver', ['デイヴ・ザ・ダイバー', 'dave the diver'], 250, 350);
  P('umamusume-pd', 'Umamusume: Pretty Derby - Party Dash', ['ウマ娘 プリティーダービー パーティーダッシュ', 'party dash'], 300, 400);
  P('lego-worlds', 'LEGO Worlds', ['LEGO ワールド', 'lego worlds'], 100, 200);
  P('lego-horizon', 'LEGO Horizon Adventures', ['LEGO ホライゾン', 'lego horizon adventures'], 350, 450);
  P('lego-dc', 'LEGO DC Super-Villains', ['LEGO DC スーパーヴィランズ', 'lego dc super-villains'], 150, 250);
  P('lego-marvel2', 'LEGO Marvel Super Heroes 2', ['LEGO マーベル スーパー・ヒーローズ2', 'lego marvel super heroes 2'], 150, 250);
  P('lego-hp', 'LEGO Harry Potter Collection', ['LEGO ハリー・ポッター', 'lego harry potter'], 200, 300);
  P('lego-ninjago', 'LEGO Ninjago The Movie Video Game', ['LEGO ニンジャゴー', 'lego ninjago'], 100, 200);
  P('lego-incredibles', 'LEGO The Incredibles', ['LEGO インクレディブル', 'lego the incredibles'], 100, 200);
  P('lego-movie2', 'LEGO Movie 2 Videogame', ['LEGO ムービー2', 'lego movie 2'], 100, 200);
  P('paw-grandprix', 'Paw Patrol: Grand Prix', ['パウ・パトロール グランプリ', 'パウパトロール グランプリ', 'paw patrol grand prix', 'paw patrol grandprix'], 100, 200);
  N('brain-school', "Yawaraka Atama Juku: Let's Stretch Our Brains Together (JP, kemungkinan Jepang saja)", ['やわらかあたま塾 いっしょにあたまのストレッチ', 'やわらかあたま塾', 'soft brain school', 'yawaraka atama juku'], 80, 150, 'unknown');
  N('labo04', 'Nintendo Labo Toy-Con 04 (software saja, nilai rendah tanpa Toy-Con)', ['ニンテンドーラボ toy-con 04', 'labo toy-con 04', 'toy-con 04', 'toycon04', 'ラボ toy-con 04 vr'], 50, 120, 'unknown');
  // Koreksi setelah cek ulang daftar perfectly-nintendo (2026-11-25): Luigi's Mansion 2 HD & 3 TERCANTUM (EN);
  // FIFA TIDAK tercantum -> status bahasanya dikembalikan ke "belum pasti".
  root.MCA_DEFAULT_GAMES.forEach((g) => {
    if (g.id === 'luigi-3' || g.id === 'luigi-2hd') { g.lang = 'yes'; g.verified = true; g.src = PN; }
    if (g.id === 'fifa') { g.lang = 'unknown'; g.verified = false; g.src = ''; }
  });
  P('naruto-uns4', 'Naruto Shippuden: Ultimate Ninja Storm 4 Road to Boruto', ['NARUTO-ナルト- 疾風伝 ナルティメットストーム4 ROAD TO BORUTO', 'ナルティメットストーム4', 'ロード トゥ ボルト', 'road to boruto'], 200, 320);
  // Perbaikan 2026-12-16: alias Mario & Sonic sebelumnya hanya "東京2020オリンピック" sehingga game SEGA
  // "東京2020オリンピック The Official Video Game" ikut terbaca sebagai Mario & Sonic.
  N('olympic-2020', 'Olympic Games Tokyo 2020 – The Official Video Game', ['東京2020オリンピック', '東京2020オリンピック the official video game', '東京2020オリンピック 公式ビデオゲーム', 'オリンピック公式ビデオゲーム', 'official video game'], 75, 125, 'unknown');
})(globalThis);
