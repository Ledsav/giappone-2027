/*
  GIAPPONE 2027 · the itinerary
  =============================
  This is the only file you need to edit to change the trip. Edit it on GitHub
  (open the file, click the pencil, "Commit changes") and the site republishes
  itself in about a minute. If something is wrong (a missing comma, an unknown
  hotel, a stop outside Japan) the check stops the publish and the old site
  stays online: open the "Actions" tab to read what to fix.

  A STOP looks like this (only n is required):
    {t:"07:30", t2:"–09:00", n:"Arashio-beya", j:"荒汐部屋", k:"催",
     p:[35.6890,139.7878], x:"A note", ok:1, q:1, ap:1, g:"search text",
     to:{m:"rail", leg:"hnd-ugu", x:"How to get there"}, l:[["Label","https://…"]]}

    t   time shown in the left column ("07:30", "sera", "~14:10")
    t2  second line under the time ("–09:00")
    n   name                       j   Japanese name (optional)
    k   category stamp: one of the keys in `kinds` below (寺 社 景 街 …)
    p   [latitude, longitude]: right-click a place in Google Maps to copy them.
        A stop without p is listed but not drawn (meals, reminders).
    x   note                       l   links: [["Label","https://…"], …]
    ok  1 = booked (shows "Prenotato ✓")
    q   1 = still to decide (shows "da decidere")
    ap  1 = approximate position (shows ≈)
    g   text for the Google Maps link (default: Japanese name, else name)
    to  how you reach this stop from the previous one:
          m    one of the keys in `modes` (rail, shin, bus, walk, metro, shuttle)
          x    the text shown
          leg  optional: draw the real track. Must be a key of "legs" in
               geo.json (see tools/build_geo.py to add new ones):
               hnd-ugu, ugu-shinjuku, shinjuku-shimoyoshida,
               shimoyoshida-kawaguchiko, mishima-kyoto, kyoto-tokyo,
               kawaramachi-umeda, kawaramachi-katsura, inari-kyoto, kyoto-nara,
               nara-kyoto, umeda-kawaramachi
          path 1 = draw `busRoute` (the Kawaguchiko → Mishima bus)

  A DAY: id "dMMDD" (also the page address, e.g. …/#d1228), y m d, dow, full,
  city, code (2 letters on the station box), c colour (tk red, fj blue,
  ky purple, fl grey), rise / set (sunrise, sunset), hotel (where you sleep,
  a key of `bases`), start (where the day starts), fly ("out" / "back" shows
  that flight), s (the stops), notes (optional list of lines).
*/
window.TRIP = {
title: "Giappone 2027",
subtitle: "26 dic 2026 – 7 gen 2027 · Tokyo, Fuji, Kyoto, Osaka, Nara",
intro: "Tokyo, una notte in ryokan sul lago Kawaguchi, poi Kyoto con le gite a Osaka e Nara.",

// Hotels. The key (hideout, mizu, tavinos) is what days use in `hotel` and `start`.
bases: {
hideout:{n:"The Hideout Tokyo",j:"ザ・ハイドアウト東京",p:[35.7197,139.7812],ap:1,c:"tk",x:"1-13-3 Shitaya, Taito-ku · 5 min a piedi da JR Uguisudani e da Iriya (Hibiya Line)",when:"27 → 31 dic",nights:4,city:"Tokyo"},
mizu:{n:"Lake Land Hotel Mizunosato",j:"レイクランドホテルみずのさと",p:[35.5040,138.7560],ap:1,c:"fj",x:"1070 Kodachi, Fujikawaguchiko · navetta per la stazione di Kawaguchiko",when:"31 dic → 1 gen",nights:1,city:"Fujikawaguchiko"},
tavinos:{n:"HOTEL TAVINOS Kyoto",j:"ホテルタビノス京都",p:[34.9970,135.7681],ap:1,c:"ky",x:"612 Azuchichō, Kawaramachi-dōri Gojō agaru, Shimogyō · 3 min da Keihan Kiyomizu-Gojō, 10 min da Hankyu Kyoto-Kawaramachi",when:"1 → 6 gen",nights:5,city:"Kyoto"}},

// Days, in order. See the top of this file for every field.
days: [
{id:"d1226",y:2026,m:12,d:26,dow:"Sab",full:"Sabato 26 dicembre",city:"Partenza",code:"FL",c:"fl",fly:"out",s:[],
 notes:["Cagliari → Roma → Helsinki → Tokyo Haneda. Arrivo domenica 27 alle 14:25 ora di Tokyo."]},
{id:"d1227",y:2026,m:12,d:27,dow:"Dom",full:"Domenica 27 dicembre",city:"Tokyo",code:"TK",c:"tk",set:"16:34",hotel:"hideout",s:[
 {t:"14:25",n:"Haneda Airport T3",j:"羽田空港第3ターミナル",k:"空",p:[35.5446,139.7683],x:"Arrivo da Helsinki. Passaporto, dogana e bagagli: circa 1 h."},
 {t:"16:30",t2:"–17:00",n:"The Hideout Tokyo",j:"ザ・ハイドアウト東京",k:"宿",p:[35.7197,139.7812],ap:1,x:"Check-in. Tramonto alle 16:34.",to:{m:"rail",leg:"hnd-ugu",x:"Keikyu Airport Line (Airport Limited Express, dir. Narita Airport T1) fino a Shinagawa, poi JR Yamanote antiorario o JR Tokaido Line (Local, dir. Kagohara) · circa 40 min"}},
 {t:"sera",n:"Akihabara",j:"秋葉原",k:"街",p:[35.6995,139.7713],x:"Giro del quartiere: manga, anime, elettronica.",to:{m:"metro",x:"JR da Uguisudani, 3 fermate"}},
 {n:"Super Potato",j:"スーパーポテト 秋葉原店",k:"買",p:[35.7003,139.7706],ap:1,x:"Videogiochi retrò su più piani."},
 {t:"notte",n:"Asakusa by night",j:"浅草",k:"寺",p:[35.7148,139.7967],x:"Sensō-ji e Nakamise illuminati.",to:{m:"metro",x:"Ginza Line da Suehirochō o Ueno-hirokōji"}},
 {n:"Cena",k:"食"}]},
{id:"d1228",y:2026,m:12,d:28,dow:"Lun",full:"Lunedì 28 dicembre",city:"Tokyo",code:"TK",c:"tk",rise:"06:49",set:"16:35",hotel:"hideout",start:"hideout",s:[
 {n:"Colazione?",k:"食"},
 {t:"07:30",t2:"–09:00",n:"Arashio-beya",j:"荒汐部屋",k:"催",p:[35.6890,139.7878],ap:1,x:"Allenamento di sumo, si guarda dalla strada. Controlla il calendario degli allenamenti il giorno prima.",l:[["Mappa","https://goo.gl/maps/rta7pHToMoS5MCbJ8"],["Altra scuderia","https://maps.app.goo.gl/jgwhEvq1ND4PkY6KA"],["Guida","https://warmcheaptrips.com/vedere-sumo-tokyo/"],["Sumo tours","https://share.google/2QarcFSwNk30R2LE4"]]},
 {t:"09:00",n:"Miotsukushi Yokocho",j:"人形町",g:"Miotsukushi Yokocho Ningyocho",k:"買",p:[35.6866,139.7826],ap:1,x:"Comprare il quadernino per i timbri: apre alle 9."},
 {t:"10:00",t2:"–11:00",n:"Tokyo Tower",j:"東京タワー",k:"景",p:[35.6586,139.7454],x:"Minato, passeggiata."},
 {n:"Zōjō-ji",j:"増上寺",k:"寺",p:[35.6575,139.7483],x:"Tempio ai piedi della torre."},
 {t:"11:30",n:"Meiji Jingu",j:"明治神宮",k:"社",p:[35.6764,139.6993],x:"Santuario e parco, 06:40–16:00."},
 {n:"Takeshita-dōri",j:"竹下通り",k:"街",p:[35.6712,139.7037]},
 {t:"–13:30",n:"HISEKI Harajuku",j:"原宿",g:"HISEKI Harajuku",k:"買",p:[35.6709,139.7049],ap:1,x:"Anello fatto da monete. 11:00–19:00 · VIA Harajuku 104, 1-15-1 Jingumae."},
 {t:"14:00",t2:"–16:00",n:"Shinjuku Gyoen",j:"新宿御苑",k:"園",p:[35.6852,139.7101],x:"Oggi è aperto: chiude dal 29/12 al 3/1."},
 {t:"16:30",t2:"–18:30",n:"Kōenji second hand",j:"高円寺",k:"買",p:[35.7053,139.6497],x:"Odoriba Vintage, Small Change, 2nd STREET, BoobyTrap, Top of the Hill; Momotaro Jeans nella stessa zona. Tramonto 16:35.",to:{m:"rail",x:"JR Chuo Line da Shinjuku · circa 20 min"},l:[["mujin.furugi","https://www.instagram.com/mujin.furugi.999"]]},
 {t:"19:00",n:"Gallery 2 (sport)",j:"渋谷",g:"Gallery 2 Shibuya",k:"買",p:[35.6625,139.6996],ap:1,x:"Negozio sportivo: chiude alle 20, quindi passa qui per primo.",to:{m:"rail",x:"JR Chuo/Yamanote via Shinjuku · circa 25 min"}},
 {n:"Shibuya Crossing",j:"渋谷スクランブル交差点",k:"街",p:[35.6595,139.7005]},
 {n:"Shibuya Sky · Starbucks · 109",j:"渋谷スカイ",k:"景",p:[35.6584,139.7022],x:"Shibuya Sky in cima a Scramble Square, poi Starbucks e Shibuya 109."},
 {t:"–24:00",n:"Taito Station Shibuya",j:"タイトーステーション",k:"遊",p:[35.6603,139.6990],ap:1,x:"Sala giochi, chiude a mezzanotte."},
 {n:"Cena a Shibuya",k:"食"}]},
{id:"d1229",y:2026,m:12,d:29,dow:"Mar",full:"Martedì 29 dicembre",city:"Tokyo",code:"TK",c:"tk",rise:"06:49",set:"16:35",hotel:"hideout",start:"hideout",s:[
 {t:"07:30",n:"Colazione?",k:"食"},
 {n:"Kabukichō · Godzilla",j:"歌舞伎町 ゴジラヘッド",k:"景",p:[35.6950,139.7019],x:"Passeggiata per Kabukichō.",to:{m:"rail",x:"JR Yamanote fino a Shinjuku · circa 30 min"}},
 {n:"Golden Gai",j:"新宿ゴールデン街",k:"街",p:[35.6939,139.7046]},
 {n:"Macchina fotografica",k:"買",x:"Negozi di fotografia a Shinjuku."},
 {t:"11:00",t2:"–14:00?",n:"Tattoo",k:"体",q:1},
 {t:"14:00",t2:"–15:30",n:"Kōenji second hand",j:"高円寺",k:"買",p:[35.7053,139.6497],x:"Secondo giro per i negozi usati.",to:{m:"rail",x:"JR Chuo Line · circa 20 min"}},
 {t:"16:00",n:"Odaiba Marine Park",j:"お台場海浜公園",k:"園",p:[35.6295,139.7756],x:"Tramonto alle 16:35 sulla baia.",to:{m:"rail",x:"Fino a Shimbashi, poi Yurikamome · circa 1 h"}},
 {t:"17:15",t2:"ingresso 17:30",n:"Tim Burton's Labyrinth",j:"CREVIA BASE Tokyo",g:"CREVIA BASE Tokyo",k:"催",p:[35.6447,139.7849],ap:1,ok:1,x:"Arrivare 15 min prima, visita di circa 1 h. Toyosu 6-4-25, è lo stesso edificio della mostra Pixar · Yurikamome Shijō-mae, 3 min.",to:{m:"rail",x:"Yurikamome da Odaiba-kaihinkōen a Shijō-mae · circa 15 min"},l:[["Biglietto","https://share.google/UM6YXlP4BJIDdFRYw"]]},
 {t:"19:00",t2:"–19:30",n:"teamLab Planets TOKYO",j:"チームラボプラネッツ",k:"催",p:[35.6491,139.7898],ok:1,x:"Ingresso tra le 19:00 e le 19:30. Si può mangiare ramen vegano.",to:{m:"walk",x:"A piedi dalla mostra · circa 10 min"}}]},
{id:"d1230",y:2026,m:12,d:30,dow:"Mer",full:"Mercoledì 30 dicembre",city:"Tokyo",code:"TK",c:"tk",rise:"06:50",set:"16:36",hotel:"hideout",start:"hideout",s:[
 {n:"Colazione",k:"食"},
 {n:"Parco di Ueno",j:"上野恩賜公園",k:"園",p:[35.7156,139.7745],x:"Parco e passeggiata, a 10 min a piedi dall'hotel.",to:{m:"walk",x:"A piedi"}},
 {n:"(Akihabara)",j:"秋葉原",k:"街",p:[35.6995,139.7713],q:1},
 {n:"Asakusa Hanayashiki",j:"浅草花やしき",k:"遊",p:[35.7156,139.7946],x:"Il luna park più antico del Giappone."},
 {n:"Sensō-ji",j:"浅草寺",k:"寺",p:[35.7148,139.7967]},
 {n:"Nakamise-dōri",j:"仲見世通り",k:"買",p:[35.7118,139.7964]},
 {n:"(Tokyo Skytree) Donguri Republic",j:"東京ソラマチ どんぐり共和国",k:"買",p:[35.7101,139.8107],q:1,x:"Negozio Ghibli al 2° piano di Solamachi."},
 {n:"Spedire le valigie a Kyoto",k:"荷",x:"Takkyūbin dall'hotel, da consegnare all'HOTEL TAVINOS Kyoto (arrivo 1/1 verso le 14)."}]},
{id:"d1231",y:2026,m:12,d:31,dow:"Gio",full:"Giovedì 31 dicembre",city:"Fuji",code:"FJ",c:"fj",rise:"06:50",set:"16:42",hotel:"mizu",start:"hideout",s:[
 {t:"06:30",n:"Uscire dall'hotel",k:"宿",x:"Al massimo alle 6:30. Colazione da portare."},
 {t:"07:30",n:"Shinjuku · Fuji Excursion",j:"新宿駅",k:"駅",p:[35.6905,139.7004],x:"Treno diretto per Shimoyoshida. Ritirare il biglietto ⚠️ alla biglietteria JR (Midori-no-Madoguchi) o alla macchinetta Reserved Seat Ticket: passaporto, carta usata per pagare, QR.",to:{m:"rail",leg:"ugu-shinjuku",x:"JR Yamanote da Uguisudani · circa 30 min"}},
 {t:"09:11",n:"Shimoyoshida",j:"下吉田駅",k:"駅",p:[35.49797,138.80376],to:{m:"rail",leg:"shinjuku-shimoyoshida",x:"Fuji Excursion 7:30–9:11 · 1 h 40 min"},l:[["Orari stazione","https://www.fujikyu-railway.jp/en/station/timetable.php?no=14"]]},
 {n:"Chūreitō Pagoda",j:"忠霊塔",k:"景",p:[35.5012,138.8016],x:"10 min dalla stazione, poi la scalinata nel parco Arakurayama."},
 {n:"Arakura Fuji Sengen",j:"新倉富士浅間神社",k:"社",p:[35.4994,138.8008],ap:1},
 {n:"Honchō-dōri",j:"本町通り",k:"景",p:[35.4925,138.8032],ap:1,x:"La strada con il Fuji in fondo, 8 min a piedi dalla stazione."},
 {t:"13:31",n:"Kawaguchiko · pranzo",j:"河口湖駅",k:"駅",p:[35.49798,138.76938],x:"Mangiare qualcosa. Dalla stazione: Sightseeing bus Red Line.",to:{m:"rail",leg:"shimoyoshida-kawaguchiko",x:"Fujisan Express 13:18 · posti lato destro"},l:[["Fujisan Express","https://www.fujikyu-railway.jp/en/train/fujisan_express.php"],["Fujisan View Express","https://www.fujikyu-railway.jp/en/train/fujisan_view_express.php"]]},
 {n:"Mt. Fuji Panoramic Ropeway",j:"河口湖〜富士山パノラマロープウェイ",k:"景",p:[35.5022,138.7713],ap:1,l:[["Punti foto","https://kawaguchiko.net/recommend/fujisan-satsuei/"]]},
 {n:"Oishi Park",j:"大石公園",k:"園",p:[35.5228,138.7458],ap:1,q:1,to:{m:"bus",x:"Sightseeing bus Red Line"}},
 {n:"Kawaguchi Asama · Tenkū no Torii",j:"河口浅間神社 · 天空の鳥居",g:"河口浅間神社",k:"社",p:[35.5290,138.7640],ap:1,q:1,x:"Santuario e Mount Fuji Distant Worship Site. Tramonto alle 16:42."},
 {t:"18:00",n:"Ryokan: relax",j:"レイクランドホテルみずのさと",k:"宿",p:[35.5040,138.7560],ap:1,x:"Bagno privato fino alle 23 (2.750 ¥, prenotare all'arrivo). Cena in struttura 4.400 ¥ in totale per 2, da pagare lì."}]},
{id:"d0101",y:2027,m:1,d:1,dow:"Ven",full:"Venerdì 1 gennaio",city:"Kyoto",code:"KY",c:"ky",rise:"06:53",set:"16:55",hotel:"tavinos",start:"mizu",s:[
 {n:"Colazione",k:"食"},
 {t:"08:30",t2:"o 09:00",n:"Navetta → Kawaguchiko",j:"河口湖駅",k:"駅",p:[35.49798,138.76938],x:"Navetta hotel 8:30, 9:00, 9:30, 10:00. Lawson della stazione: foto e pranzo al sacco.",to:{m:"shuttle",x:"Navetta dell'hotel"}},
 {t:"10:50",n:"Mishima",j:"三島駅",k:"駅",p:[35.12671,138.90969],ok:1,x:"Cambio: pullman → shinkansen.",to:{m:"bus",path:1,x:"Pullman Fujikyu 9:20–10:50 ✅ · percorso indicativo"},l:[["Pullman","https://bus.fujikyu.co.jp/en/highway/mishima/"]]},
 {t:"13:37",n:"Kyoto Station",j:"京都駅",k:"駅",p:[34.98566,135.75858],ok:1,to:{m:"shin",leg:"mishima-kyoto",x:"Shinkansen Hikari 709, 11:46–13:37 ✅"}},
 {t:"~14:10",n:"HOTEL TAVINOS Kyoto",j:"ホテルタビノス京都",k:"宿",p:[34.9970,135.7681],ap:1,x:"Check-in e valigie spedite da Tokyo.",to:{m:"walk",x:"A piedi · circa 20 min"}},
 {t:"15:15",n:"Hatsumōde: Kiyomizu-dera",j:"清水寺",k:"寺",p:[34.9949,135.7850],q:1,x:"Prima visita dell'anno: scegliere dove andare."},
 {n:"Yasaka-jinja",j:"八坂神社",k:"社",p:[35.0037,135.7785],q:1,x:"Tramonto alle 16:55."},
 {n:"Cena",k:"食"}]},
{id:"d0102",y:2027,m:1,d:2,dow:"Sab",full:"Sabato 2 gennaio",city:"Kyoto",code:"KY",c:"ky",rise:"07:05",set:"16:56",hotel:"tavinos",start:"tavinos",s:[
 {n:"Colazione",k:"食"},
 {n:"Ginkaku-ji",j:"銀閣寺",k:"寺",p:[35.0270,135.7982],to:{m:"metro",x:"Bus da Kawaramachi o taxi"}},
 {n:"Hōnen-in",j:"法然院",k:"寺",p:[35.0216,135.7966]},
 {n:"Tetsugaku-no-michi",j:"哲学の道",k:"街",p:[35.0200,135.7942],x:"Il Sentiero del Filosofo lungo il canale."},
 {n:"Eikan-dō",j:"永観堂",k:"寺",p:[35.0147,135.7942]},
 {n:"Nanzen-ji",j:"南禅寺",k:"寺",p:[35.0112,135.7934]},
 {n:"Heian-jingū",j:"平安神宮",k:"社",p:[35.0160,135.7824]},
 {t:"–16:41",n:"Kyo-train Garaku?",j:"京都河原町駅",k:"駅",p:[35.00378,135.76872],q:1,x:"Pezzettino di treno fino a Katsura: solo weekend e festivi (oggi è sabato), ultimo alle 16:41."},
 {n:"Katsura",j:"桂駅",k:"駅",p:[34.9787,135.70324],q:1,to:{m:"rail",leg:"kawaramachi-katsura",x:"Hankyu Kyoto Line"}},
 {n:"Cena",k:"食"}]},
{id:"d0103",y:2027,m:1,d:3,dow:"Dom",full:"Domenica 3 gennaio",city:"Osaka",code:"OS",c:"ky",rise:"07:05",set:"16:59",hotel:"tavinos",start:"tavinos",s:[
 {n:"Colazione",k:"食"},
 {n:"Kyoto-Kawaramachi",j:"京都河原町駅",k:"駅",p:[35.00378,135.76872],x:"Kyo-train Garaku (weekend e festivi, 410 ¥ con Suica, senza prenotazione), ma con gli orari forse non ci siamo. In alternativa Hankyu (410 ¥) o Keihan.",to:{m:"walk",x:"A piedi · 10 min"}},
 {n:"Osaka-Umeda",j:"大阪梅田駅",k:"駅",p:[34.70562,135.49858],to:{m:"rail",leg:"kawaramachi-umeda",x:"Hankyu Kyoto Line · circa 45 min"}},
 {n:"Castello di Osaka",j:"大阪城",k:"景",p:[34.6873,135.5262]},
 {n:"Shitennō-ji",j:"四天王寺",k:"寺",p:[34.6536,135.5164],x:"Tempio buddista con pagoda a 5 piani. 08:30–16:00.",l:[["Accesso","https://www.shitennoji.or.jp/access.html"]]},
 {n:"Tsūtenkaku",j:"通天閣",k:"景",p:[34.6525,135.5063],x:"C'è anche lo scivolo della torre.",l:[["Guida (PDF)","http://tsutenkaku.co.jp/Guide-pdf/mishiranguide_english.pdf"]]},
 {n:"Sumiyoshi Taisha",j:"住吉大社",k:"社",p:[34.6127,135.4934],x:"Santuario shintoista. Il 3 gennaio è tra i più affollati per l'hatsumōde."},
 {t:"17:05",t2:"–19 circa",n:"Pallavolo · Asue Arena Osaka",j:"Asueアリーナ大阪",g:"Asue Arena Osaka",k:"催",p:[34.6631,135.4506],ok:1,x:"3-1-40 Tanaka, Minato-ku · Osaka Metro Chūō Line, Asashiobashi uscita 2-A, 3 min. Tramonto 16:59."},
 {n:"Shinsaibashi-suji",j:"心斎橋筋商店街",k:"買",p:[34.6727,135.5014]},
 {n:"Amerika-mura",j:"アメリカ村",k:"街",p:[34.6722,135.4983]},
 {n:"Dōtonbori",j:"道頓堀",k:"街",p:[34.6688,135.5013],x:"Insegne al neon."},
 {n:"Namba · cena",j:"なんば",k:"食",p:[34.6655,135.5013]},
 {n:"Round1",j:"ラウンドワン",g:"Round1 Osaka",k:"遊",p:[34.6665,135.5045],ap:1,q:1,x:"Sede da verificare dal link. Ultimi treni per Kyoto verso mezzanotte.",l:[["Link","https://share.google/nCuGelPLS8ghxPq6J"]]}]},
{id:"d0104",y:2027,m:1,d:4,dow:"Lun",full:"Lunedì 4 gennaio",city:"Kyoto · Nara",code:"NR",c:"ky",rise:"07:05",set:"16:58",hotel:"tavinos",start:"tavinos",s:[
 {t:"08:00",t2:"–12:00",n:"Fushimi Inari Taisha",j:"伏見稲荷大社",k:"社",p:[34.9671,135.7727],x:"Circa 4 h di visita tra i torii.",to:{m:"rail",x:"Keihan da Kiyomizu-Gojō a Fushimi-Inari"}},
 {t:"12:55",n:"Kyoto Station · Aoniyoshi",j:"京都駅",k:"駅",p:[34.98461,135.75834],x:"Sightseeing Limited Express Aoniyoshi per Nara, 36 min. Prenotabile 1 mese prima; alternativa alle 14:55.",to:{m:"rail",leg:"inari-kyoto",x:"JR Nara Line da Inari · circa 7 min"}},
 {t:"13:31",n:"Kintetsu-Nara",j:"近鉄奈良駅",k:"駅",p:[34.68397,135.82785],to:{m:"rail",leg:"kyoto-nara",x:"Aoniyoshi 12:55–13:31"}},
 {n:"Parco di Nara",j:"奈良公園",k:"園",p:[34.6851,135.8430],x:"I cervi. Tramonto alle 16:58."},
 {n:"Rientro a Kyoto",k:"駅",x:"Kintetsu Kyoto Line."},
 {n:"Cena",k:"食"}],
 notes:["Oppure unire Nara con qualcos'altro."]},
{id:"d0105",y:2027,m:1,d:5,dow:"Mar",full:"Martedì 5 gennaio",city:"Kyoto",code:"KY",c:"ky",rise:"07:05",set:"16:59",hotel:"tavinos",start:"tavinos",s:[
 {n:"Colazione",k:"食"},
 {n:"Otagi Nenbutsu-ji",j:"愛宕念仏寺",k:"寺",p:[35.0286,135.6598],x:"Le statue di pietra. Chiuso il sabato: oggi è martedì.",to:{m:"metro",x:"Bus o taxi verso Saga-Toriimoto"}},
 {n:"Giō-ji",j:"祇王寺",k:"寺",p:[35.0237,135.6683]},
 {n:"Saga-Toriimoto",j:"嵯峨鳥居本",k:"街",p:[35.0262,135.6634],x:"Strada storica conservata."},
 {n:"Adashino Nenbutsu-ji",j:"化野念仏寺",k:"寺",p:[35.0261,135.6656],x:"Piccolo bosco di bambù, meno affollato dell'altro: prima qui, poi si vede."},
 {n:"Monkey Park Iwatayama",j:"嵐山モンキーパークいわたやま",k:"園",p:[35.0098,135.6779]},
 {n:"Bosco di bambù di Arashiyama",j:"竹林の小径",k:"園",p:[35.0170,135.6717]},
 {n:"Ryōan-ji",j:"龍安寺",k:"寺",p:[35.0345,135.7183],to:{m:"rail",x:"Randen (Keifuku) Arashiyama → Ryōanji"}},
 {n:"Kinkaku-ji",j:"金閣寺",k:"寺",p:[35.0394,135.7292],x:"Padiglione d'oro. Tramonto alle 16:59."},
 {n:"Kichi Kichi Omurice?",j:"きちきちオムライス",k:"食",p:[35.0090,135.7713],ap:1,q:1,x:"Cena."}]},
{id:"d0106",y:2027,m:1,d:6,dow:"Mer",full:"Mercoledì 6 gennaio",city:"Tokyo · volo",code:"TK",c:"tk",rise:"07:05",set:"16:42",start:"tavinos",fly:"back",s:[
 {t:"07:45",n:"Kyoto Station",j:"京都駅",k:"駅",p:[34.98461,135.75834],ok:1,x:"Shinkansen Nozomi 74.",to:{m:"walk",x:"Taxi o a piedi"}},
 {t:"09:57",n:"Tokyo Station",j:"東京駅",k:"駅",p:[35.6812,139.7671],ok:1,x:"Lasciare le valigie in stazione.",to:{m:"shin",leg:"kyoto-tokyo",x:"Nozomi 74, 7:45–9:57 ✅"}},
 {n:"Ginza",j:"銀座",k:"買",p:[35.6717,139.7650],x:"Giro negozi e giretti vari."},
 {n:"Kabuki-za",j:"歌舞伎座",k:"催",p:[35.6694,139.7678],q:1,x:"Guardare quando ci sono gli spettacoli; ci sono i biglietti per un solo atto.",l:[["Kabuki-za","https://www.kabuki-za.co.jp/"],["Biglietti 1 atto","https://www.kabukiweb.net/about/ticket/single-act-tickets/4thlevel/"]]},
 {t:"12:00",n:"Daruma jeans",k:"買",q:1,x:"Da confermare.",l:[["Mappa","https://maps.app.goo.gl/BPtK3tY74YoHqwKa6"]]},
 {t:"19:00",n:"Haneda Airport",j:"羽田空港",k:"空",p:[35.5446,139.7683],x:"Prima: ritirare le valigie a Tokyo Station. In aeroporto: rimborso tasse (anche con Visit Japan Web). Volo 21:55 per Helsinki.",to:{m:"rail",x:"Keikyu o monorail · circa 30–40 min"}}]}
],

// Flights: [from, to, departure, its UTC offset, day (0 = first day), arrival, its UTC offset, day]
flights: {
out:{h:"Andata · sab 26 → dom 27 dic",s:[["CAG","FCO","06:30",1,0,"07:40",1,0],["FCO","HEL","10:40",1,0,"15:10",2,0],["HEL","HND","18:00",2,0,"14:25",9,1]]},
back:{h:"Ritorno · mer 6 → gio 7 gen",s:[["HND","HEL","21:55",9,0,"04:00",2,1],["HEL","FCO","07:25",2,1,"09:55",1,1],["FCO","CAG","13:00",1,1,"14:10",1,1]]}},

// Checklist. id must be unique (ticks are remembered by id in the browser).
// w: when, o: [y,m,d] booking opens (shows a countdown), ok: 1 already booked, l: link
todo: [
{id:"vjw",t:"Visit Japan Web: QR per immigrazione e dogana",w:"prima del 26/12",l:"https://share.google/LgTCkaw9rRJzfqzci"},
{id:"fex",t:"Fuji Excursion 31/12 Shinjuku 7:30 → Shimoyoshida, posto A lato sinistro",w:"aperta dal 1/12",o:[2026,12,1],x:"JR-EAST Train Reservation. Biglietto cartaceo da ritirare, oppure supplemento online e Suica."},
{id:"fse",t:"Fujisan Express 31/12 13:18 Shimoyoshida → Kawaguchiko, lato destro",o:[2026,12,1],x:"A Mt. Fuji il treno cambia senso di marcia: il lato destro diventa il sinistro e si vede meglio il Fuji."},
{id:"aon",t:"Aoniyoshi 4/1 Kyoto 12:55 → Nara",o:[2026,12,4],x:"Prenotabile 1 mese prima; alternativa alle 14:55."},
{id:"ghm",t:"Museo Ghibli (solo il 6/1)",o:[2026,12,10],l:"https://www.ghibli-museum.jp/en/tickets/#calendar"},
{id:"kab",t:"Kabuki-za 6/1: orari e biglietti per un atto",l:"https://www.kabukiweb.net/about/ticket/single-act-tickets/4thlevel/"},
{id:"hai",t:"Mostra Haikyu!! a Roppongi: biglietti a data fissa su e+",x:"Fino all'11/1, 10:00–20:00."},
{id:"bag",t:"Spedire le valigie a Kyoto",w:"30/12"},
{id:"ryo",t:"Ryokan: prenotare il bagno privato all'arrivo",w:"31/12",x:"2.750 ¥. Cena 4.400 ¥ in totale per 2, da pagare lì."},
{id:"tax",t:"Rimborso tasse in aeroporto",w:"6/1"},
{id:"tbu",t:"Tim Burton's Labyrinth 29/12 17:30",ok:1},
{id:"tlp",t:"teamLab Planets 29/12 19:00",ok:1},
{id:"bus",t:"Pullman Kawaguchiko → Mishima 1/1 9:20",ok:1},
{id:"hik",t:"Shinkansen Hikari 709 1/1 11:46",ok:1},
{id:"vol",t:"Partita di pallavolo, Asue Arena 3/1 17:05",ok:1},
{id:"noz",t:"Shinkansen Nozomi 74 6/1 7:45",ok:1}],

// Ideas not yet in a day. With p they can be shown on the map.
ideas: [
{n:"Mostra Haikyu!! · Challengers",j:"ハイキュー!!展 挑戦者たち",p:[35.6605,139.7292],x:"Mori Arts Center Gallery, Roppongi Hills 52F. 10:00–20:00, fino all'11/1.",l:[["Mappa","https://maps.app.goo.gl/bNuHriFotPTnKaQp8"],["Sito","https://share.google/1oAw1ZDPxLub8YHLl"]]},
{n:"Museo Ghibli",j:"三鷹の森ジブリ美術館",p:[35.6962,139.5704],x:"Solo il 6/1, prenotabile dal 10/12.",l:[["Biglietti","https://www.ghibli-museum.jp/en/tickets/#calendar"]]},
{n:"Ghibli Park",j:"ジブリパーク",p:[35.1710,137.0880],ap:1,x:"Solo il 4/1 (Aichi)."},
{n:"Kyudo Experience Cafe Kyoto",j:"弓道体験",p:[35.0047,135.7716],ap:1,x:"Gion Shinsei Bldg 6F. 10:00–19:00, 30/45 min, 3.000/4.000 ¥ se vestiti."},
{n:"HISEKI Osaka",j:"心斎橋",p:[34.6702,135.4967],ap:1,x:"Anello da monete: Preview Bldg B1F, 2-10-24 Nishi-Shinsaibashi."},
{n:"Laboratorio bacchette",x:"Workshop con degustazione.",l:[["GetYourGuide","https://www.getyourguide.com/tokyo-l193/tokyo-chopstick-making-workshop-with-japanese-food-tasting-t1167486"]]},
{n:"Fare un kimono"},
{n:"Daruma jeans",x:"27/12 o 6/1.",l:[["Mappa","https://maps.app.goo.gl/BPtK3tY74YoHqwKa6"]]},
{n:"Jeans · Betty Smith",l:[["Sito","https://betty.co.jp/en/village/yebisukobo/"]]},
{n:"glänta · anelli fatti a mano"},
{n:"Fotocamere e obiettivi",l:[["Guida","https://share.google/AEOumilh9btAW6B3Z"]]},
{n:"Sumo: alternative",l:[["Guida","https://warmcheaptrips.com/vedere-sumo-tokyo/"],["BuySumoTickets","https://share.google/2QarcFSwNk30R2LE4"]]}],

apps: [["Visit Japan Web","login e QR d'ingresso","https://share.google/LgTCkaw9rRJzfqzci"],["MarcoMaps","i posti salvati","https://www.marcomaps.com/it/map/jp/?pref=aedd94d8a2c9511d52e43d69"],["Japan Travel by Navitime","treni e percorsi"],["Stamp quest","timbri delle stazioni"],["Bounce","deposito bagagli"],["Luup","monopattini a noleggio"],["Payke","info prodotti"],["Mymizu","acqua gratis"],["Tabelog","ristoranti locali"],["Happy Cow","ristoranti veg"],["Flush","bagni pubblici"],["Rugby Calendar","partite di dicembre 2026"]],

// Grey labels drawn on the overview map: [name, date, [lat, lng]]
overviewLabels: [["Osaka","3 gen",[34.6873,135.5262]],["Nara","4 gen",[34.6851,135.8430]],["Shimoyoshida","31 dic",[35.4980,138.8038]],["Mishima","1 gen",[35.1267,138.9097]]],

// Station labels shown when zoomed in: [Japanese, name, lat, lng]
stations: [["新宿","Shinjuku",35.6905,139.7004],["渋谷","Shibuya",35.659,139.7016],["原宿","Harajuku",35.6702,139.7027],["東京","Tokyo",35.6812,139.7671],["上野","Ueno",35.7138,139.7773],["鶯谷","Uguisudani",35.72145,139.77803],["秋葉原","Akihabara",35.6984,139.7731],["浅草","Asakusa",35.711,139.7978],["品川","Shinagawa",35.6285,139.7387],["高円寺","Kōenji",35.70533,139.64972],["市場前","Shijō-mae",35.64569,139.78565],["お台場海浜公園","Odaiba-kaihinkōen",35.6298,139.77853],["人形町","Ningyōchō",35.6861,139.7825],["銀座","Ginza",35.6717,139.764],["押上","Oshiage",35.7102,139.8124],["浜松町","Hamamatsuchō",35.65541,139.75713],["大月","Ōtsuki",35.61308,138.94215],["下吉田","Shimoyoshida",35.49797,138.80376],["河口湖","Kawaguchiko",35.49798,138.76938],["富士山","Fujisan",35.48359,138.79484],["三島","Mishima",35.12671,138.90969],["御殿場","Gotemba",35.29995,138.93422],["京都","Kyoto",34.9856,135.7586],["京都河原町","Kyoto-Kawaramachi",35.00378,135.76872],["清水五条","Kiyomizu-Gojō",34.99656,135.7687],["稲荷","Inari",34.96675,135.77074],["嵯峨嵐山","Saga-Arashiyama",35.01879,135.68131],["桂","Katsura",34.9787,135.70324],["大阪梅田","Ōsaka-Umeda",34.70554,135.49807],["難波","Namba",34.66594,135.50021],["心斎橋","Shinsaibashi",34.6744,135.50035],["朝潮橋","Asashiobashi",34.66076,135.44869],["天王寺","Tennōji",34.64675,135.51562],["住吉大社","Sumiyoshitaisha",34.61257,135.49019],["近鉄奈良","Kintetsu-Nara",34.68397,135.82785],["奈良","Nara",34.6805,135.81885],["羽田空港","Haneda",35.54498,139.76707]],

// Sea and lake labels: [Japanese, name, lat, lng, zoom classes: lo (far) m (middle) h (close)]
waterLabels: [["東京湾","Baia di Tokyo",35.47,139.86,"m lo"],["相模湾","Baia di Sagami",35.13,139.38,"lo"],["駿河湾","Baia di Suruga",34.92,138.62,"lo"],["大阪湾","Baia di Osaka",34.55,135.22,"lo m"],["琵琶湖","Lago Biwa",35.25,136.08,"lo m"],["河口湖","Lago Kawaguchi",35.5145,138.7480,"h"],["隅田川","Sumida",35.703,139.8005,"h"],["伊勢湾","Baia di Ise",34.85,136.75,"lo"]],

// Category stamps and travel modes (key: label)
kinds: {"寺":"tempio","社":"santuario","景":"vista","街":"quartiere","買":"negozi","食":"cibo","園":"parco","催":"evento","遊":"svago","駅":"stazione","空":"aeroporto","宿":"hotel","荷":"bagagli","体":"esperienza"},
modes: {rail:"Treno",shin:"Shinkansen",bus:"Pullman",walk:"A piedi",metro:"Metro / treno",shuttle:"Navetta"},

// Indicative road for the Kawaguchiko → Mishima bus, [lat, lng] points
busRoute: [[35.4880,138.7790],[35.4836,138.7948],[35.4560,138.8380],[35.4135,138.8740],[35.3850,138.8930],[35.3300,138.9250],[35.2999,138.9342],[35.2300,138.9200],[35.1737,138.9065]]
};
