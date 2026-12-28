/* =====================================================================
   SINGLE SOURCE OF TRUTH — No Home For A Stranger (Nod-Krai Moonlit)
   Berisi seluruh data siklus, 8 mode Beat_to_Prose, peta skrip,
   dialog & lore Columbina, template Markdown, kata jangkar, dan CLI.
   ===================================================================== */
window.NHFAS_DATA = {
  SCHEMA_VERSION: "2.0.0",

  /* Kunci localStorage: 4 lama dipertahankan utuh + 3 baru */
  STORAGE_KEYS: {
    STATE: "nhfas_pipeline_state_v1",
    NOTE: "nhfas_pipeline_session_note_v1",
    MOTION: "nhfas_pipeline_reduce_motion_v1",
    COLUMBINA_MODE: "nhfas_columbina_sticker_mode_v1",
    CHAPTERS: "nhfas_pipeline_chapters_v1",
    SCRATCHPAD: "nhfas_pipeline_scratchpad_v1",
    TIMER: "nhfas_pipeline_timer_v1"
  },

  /* Path Proyek Windows & Perintah Salin Aset PowerShell */
  PROJECT_PATHS: {
    root: 'C:\\Users\\lenovo\\Downloads\\Writing Room\\StoryLine\\No Home For A Stranger',
    pythonFallback: '"C:\\Users\\lenovo\\AppData\\Local\\Python\\pythoncore-3.15-64\\python.exe"',
    psCopyAssets: '$dst=".\\assets"; New-Item -ItemType Directory -Force -Path $dst | Out-Null; @("Chibi_Columbina.gif","element_anemo.png","element_geo.jpg","element_electro.png","Element_Dendro.svg","Element_Hydro.svg","element_pyro.png","element_cryo.png") | ForEach-Object { $f=Join-Path "$env:USERPROFILE\\Downloads" $_; if(Test-Path $f){ Copy-Item $f $dst -Force } else { Write-Host "Tidak ditemukan: $_" -ForegroundColor Yellow } }'
  },

  /* 7 Elemen — Urutan & Kapitalisasi File Persis ./assets/ */
  ELEMENTS: [
    { key: "anemo",   label: "Anemo",   file: "element_anemo.png",   blackBg: false, color: "#7eb0a2" },
    { key: "geo",     label: "Geo",     file: "element_geo.jpg",     blackBg: true,  color: "#bfa675" },
    { key: "electro", label: "Electro", file: "element_electro.png", blackBg: false, color: "#9d8cb8" },
    { key: "dendro",  label: "Dendro",  file: "Element_Dendro.svg",  blackBg: true,  color: "#8ea672" },
    { key: "hydro",   label: "Hydro",   file: "Element_Hydro.svg",   blackBg: false, color: "#77a8bf" },
    { key: "pyro",    label: "Pyro",    file: "element_pyro.png",    blackBg: false, color: "#bd8475" },
    { key: "cryo",    label: "Cryo",    file: "element_cryo.png",    blackBg: false, color: "#8cb7bd" }
  ],

  /* Aset Chibi Columbina */
  COLUMBINA_ASSET: {
    primary: "./assets/Chibi_Columbina.gif",
    fallback: "./assets/Chibi_Columbina.jpg",
    label: "Chibi_Columbina.gif"
  },

  /* Fase Langit Circadian (jam lokal 0–23) */
  CIRCADIAN_PHASES: [
    { key: "dini-hari",    label: "Dini Hari",       start: 0,  end: 4  },
    { key: "fajar",        label: "Fajar Pucat",     start: 5,  end: 7  },
    { key: "siang-kelabu", label: "Siang Kelabu",    start: 8,  end: 15 },
    { key: "senja",        label: "Senja Lembayung", start: 16, end: 18 },
    { key: "malam-perak",  label: "Malam Perak",     start: 19, end: 23 }
  ],

  /* 8 Mode Beat_to_Prose (Single Source of Truth) */
  BEAT_MODES: [
    {
      name: "Beat_to_Prose_Action_Combat",
      short: "Action / Combat",
      tone: "gold",
      desc: "Duel personal, kejar-kejaran, skirmish jarak dekat/sempit; mengunci posisi tangan, pijakan, senjata, luka, dan aturan kekuatan."
    },
    {
      name: "Beat_to_Prose_Domestic_Banter",
      short: "Domestic / Banter",
      tone: "rose",
      desc: "Interaksi sehari-hari, keluarga, candaan kering, momen santai dengan ritme dialog ringan dan detail kecil ruang."
    },
    {
      name: "Beat_to_Prose_Emotional_Sacred",
      short: "Emotional / Sacred",
      tone: "neutral",
      desc: "Pengakuan emosional, kehilangan, momen sakral atau kosmik, bobot atmosfer tanpa melodrama berlebihan."
    },
    {
      name: "Beat_to_Prose_Exploration",
      short: "Exploration",
      tone: "jade",
      desc: "Penjelajahan lingkungan baru, perjalanan, observasi lanskap, arsitektur, cuaca, dan atmosfer dunia."
    },
    {
      name: "Beat_to_Prose_Intrigue_World",
      short: "Intrigue / World",
      tone: "cyan",
      desc: "Politik, negosiasi, pengungkapan lore, dialog berlapis, pengamatan sistem magitech dan struktur sosial."
    },
    {
      name: "Beat_to_Prose_Romantic_Intimacy",
      short: "Romantic / Intimacy",
      tone: "rose",
      desc: "Kedekatan emosional/romantis, ketegangan halus, gestur kecil, subtext keintiman yang terkendali dan membumi."
    },
    {
      name: "Beat_to_Prose_Suspense_Survival",
      short: "Suspense / Survival",
      tone: "danger",
      desc: "Infiltrasi, ancaman mengintai, bahaya lingkungan, keterbatasan sumber daya, ritme tempo ketat."
    },
    {
      name: "Beat_to_Prose_Warfare",
      short: "Warfare",
      tone: "cyan",
      desc: "Pertempuran skala besar lintas lapisan (pasukan darat, kendaraan berat, udara, pengepungan, armada kosmik, atau benturan entitas raksasa)."
    }
  ],

  /* Bisikan Rutin Chibi Columbina (tanpa emoji) */
  WHISPERS: [
    "“Malam yang tenang... sudah hapus blok konteks di atas = belum?”",
    "“Selesaikan revisi bab dulu baru jalankan sync_memory.bat agar hemat API.”",
    "“Jangan lupa review manual canon_propose sebelum canon_apply, ya.”",
    "“Tutup tab kartu di StoryLine saat canon_apply.bat sedang menulis file.”",
    "“Tiga file .state*.json itu memori bulan... jangan disunting manual.”",
    "“Tambahkan 3–5 kata jangkar untuk properti yang rawan tertukar.”",
    "“Habis retcon bab lama? Wajib jalankan sync --rebuild-ledger ya.”",
    "“Tutup 1 Act? Waktunya buat backup .zip penuh berlabel nama Act.”",
    "“Jangan lupa menyimpan backup JSON secara berkala bila berpindah perangkat.”",
    "“Bantal ini nyaman... tapi bahu dan matamu juga perlu jeda sebentar.”"
  ],

  /* Dialog Kontekstual Columbina */
  CONTEXTUAL_LINES: {
    retconCaution: "“Hati-hati... bekukan cadangan bab lama dulu sebelum menjalankan rebuild ledger.”",
    humanGate: {
      "c3b-7": "“Gerbang tinjauan manual selesai. Canon dan kartu Codex tetap bersih di tanganmu.”",
      "cr-4": "“Rekonstruksi retcon selesai ditinjau. Tidak ada fakta ganda yang dibiarkan lolos.”"
    },
    lateNight: "“Sudah dini hari di bawah langit perak... selesaikan satu baris kecil saja, lalu istirahat ya.”",
    timerStartFocus: "“Timer fokus berjalan. Satu adegan tenang dalam satu waktu.”",
    timerFocusDone: "“Sesi fokus tuntas. Regangkan tangan sebentar, lalu tarik napas dalam.”",
    timerBreakStart: "“Waktu istirahat dimulai. Alihkan pandanganmu dari layar sejenak.”",
    timerBreakDone: "“Istirahat selesai. Siap kembali merangkai kata di bawah cahaya bulan?”"
  },

  /* 18 Fakta Lore Teyvat & Three Moons (diacak tanpa pengulangan langsung) */
  LORE_FACTS: [
    "Aria, Canon, dan Sonnet adalah Tiga Saudari Bulan yang dahulu mengatur irama orbit langit serta pasang surut Teyvat.",
    "Sebelum tahta surgawi turun, Nibelung sang Raja Naga menata Teyvat dan meminjam kekuatan dari luar batas dunia.",
    "Langit yang terlihat dari Teyvat hanyalah langit palsu — tirai bintang yang dibangun di depan reruntuhan purba.",
    "Di Nod-Krai, sisa cahaya bulan kuno mengendap sebagai kuuvahki yang bergetar pelan di antara kabut perak.",
    "Kaum Frostmoon Scions menjaga doa dan silsilah lama di bawah cahaya sabit yang tidak pernah benar-benar padam.",
    "Dalam catatan kuno, bencana besar menumbangkan para saudari bulan hingga hanya tersisa bayangan pucat di malam panjang.",
    "Ay-Khanoum, Kota Bulan di bawah padang pasir Sumeru, didirikan sebagai kenangan lembut atas kemuliaan tiga bulan.",
    "Konon suara Sonnet adalah yang paling lirih, tetapi gemanya masih menyusup lewat kaca observatorium retak saat tengah malam.",
    "Canon menjaga aturan orbit serta ukuran waktu; saat cincinnya pecah, ingatan sejarah pun dapat mengalir tidak seragam.",
    "Nyanyian Aria dahulu menuntun pengembara melewati malam kelabu ketika rasi bintang utara kehilangan arah.",
    "Sebagian pecahan bulan yang jatuh ke permukaan bumi tidak mati — ia tertidur di dalam kristal menunggu namanya dipanggil.",
    "Irminsul mencatat memori di dalam akar bumi, sementara cahaya bulan menyimpan gema peristiwa yang sempat terhapus.",
    "Masyarakat perbatasan utara percaya sinar bulan Nod-Krai sanggup membedakan janji tulus dari kebohongan halus.",
    "Di balik tujuh elemen masa kini, dahulu terdapat tatanan energi purba yang erat kaitannya dengan pasang, gravitasi, dan bintang.",
    "Legenda menyebut Nibelung kembali dari balik cakrawala membawa kuasa terlarang yang meretakkan perjanjian istana langit.",
    "Banyak menara observatorium tua di utara sengaja dibiarkan tanpa atap agar pengamat bisa memandang celah langit palsu.",
    "Seperti kuuvahki yang hanya terasa ketika angin benar-benar sunyi, kalimat terbaik sering lahir setelah layar dirapikan.",
    "Ada peribahasa lama tentang bulan sabit: ia tidak kehilangan separuh dirinya, ia hanya menunggu giliran untuk kembali purnama."
  ],

  /* Hierarki Canon 4 Tingkat */
  HIERARCHY: [
    "<strong>Keputusan terbaru penulis</strong> (prioritas tertinggi)",
    "<strong>Scenes</strong> (Revised Canon)",
    "<strong>Codex</strong> (tersinkron)",
    "<strong>Outline / draf lama</strong> (hanya bila tidak konflik)"
  ],

  /* 7 Siklus & Seluruh 35 ID Checkbox Lama */
  CYCLES: [
    {
      id: "cycle-0",
      elKey: "anemo",
      flowLabel: "0. Pra-Siklus",
      title: "Tahap 0 — Pra-Siklus &amp; Pengaman Vault",
      elBadge: "Anemo • Hembusan Bersih",
      metaBadge: "Sekali / Awal Arc",
      metaTone: "",
      subtitle: "Menjaga RAG, indeks, dan penamaan canon tetap bersih sebelum mulai produksi.",
      tagline: "“Seperti angin utara Nod-Krai — bersihkan arsip pengganggu sebelum langkah pertama.”",
      resetLabel: "Reset Tahap 0",
      defaultCollapsed: true,
      steps: [
        {
          id: "c0-1",
          title: "Pegang hierarki canon 4 tingkat",
          desc: "Pastikan keputusan penulis terbaru, <em>Story Bible</em>, serta <em>Evergreen Bible &amp; Power Codex</em> menjadi acuan. Jangan biarkan draf atau outline lama menimpa ketiga tingkat di atasnya."
        },
        {
          id: "c0-2",
          title: "Rapikan zona indeks RAG di LLM Hub",
          desc: "Kecualikan folder sementara/sistem seperti <code>_backups</code>, <code>.codex_proposals_unwanted_child</code>, catatan konteks tempelan, dan draf arsip lama agar RAG tidak tercemar duplikasi atau spoiler lintas fase."
        },
        {
          id: "c0-3",
          title: "Standarisasi nama &amp; marga hasil retcon",
          desc: "Pastikan nama/marga lama yang sudah direvisi tidak tersisa di dokumen induk atau kartu Codex aktif sebelum memulai Arc baru."
        }
      ]
    },
    {
      id: "cycle-1",
      elKey: "geo",
      flowLabel: "1. Arc Baru",
      title: "Siklus 1 — Level Arc Baru (Makro)",
      elBadge: "Geo • Pondasi Arc",
      metaBadge: "Output: Arc Overview",
      metaTone: "gold",
      subtitle: "Gambaran besar Arc &amp; alur tiap Act — belum masuk rincian nomor chapter.",
      tagline: "“Pilar batu cerita: kunci konflik inti, batas rahasia, dan pembagian 2+ Act.”",
      resetLabel: "Reset Siklus 1",
      defaultCollapsed: false,
      steps: [
        {
          id: "c1-1",
          title: "Brainstorming Arc",
          desc: "Tetapkan konflik inti, tema, pergeseran status tokoh, batas pengetahuan &amp; rahasia yang <em>belum boleh terbuka</em>, serta pembagian menjadi 2 Act atau lebih. Jika lanjutan dari Arc sebelumnya, jadikan <code>Auto_Ledger.md</code> dan <code>Arc_Memory_Log.md</code> sebagai titik berangkat agar <em>open threads</em> tidak tercecer."
        },
        {
          id: "c1-2",
          title: "Outlining Arc",
          desc: "Susun alur besar dari pembuka hingga penutup Arc, <em>turning point</em> antar-Act, serta <em>setup–payoff</em> lintas Act. Tahan diri dari merinci nomor chapter dulu."
        },
        {
          id: "c1-3",
          title: "Canon &amp; Continuity Check",
          desc: "Uji di LLM Hub RAG menggunakan <em>Canon Checklist</em> 16 poin dan aturan <em>Power Codex</em> (asal kekuatan, batas kemampuan, skala era, konsekuensi politik/kosmologi). Jika ada dua draf pembanding, pilih tulang punggung paling logis lalu petik momen terbaik dari versi lain."
        },
        {
          id: "c1-4",
          title: "Revisi &amp; Kunci <em>Arc Overview</em>",
          desc: "Selesaikan semua konflik logika di sini. Bila lahir keputusan retcon yang mengubah fakta dunia atau sejarah, <strong>perbarui Story Bible terlebih dulu</strong> sebelum turun ke level Act."
        }
      ]
    },
    {
      id: "cycle-2",
      elKey: "electro",
      flowLabel: "2. Act &amp; Pre-Flight",
      title: "Siklus 2 — Level Act (Meso)",
      elBadge: "Electro • Cetak Biru Act",
      metaBadge: "Output: Master Blueprint Act",
      metaTone: "",
      subtitle: "Diulang untuk tiap Act dalam Arc. Berisi jumlah chapter target &amp; detail tiap scene.",
      tagline: "“Ketajaman sinapsis: siapkan stub Codex just-in-time untuk Act ini saja.”",
      resetLabel: "Reset Siklus 2",
      defaultCollapsed: false,
      steps: [
        {
          id: "c2-1",
          title: "Brainstorming Act",
          desc: "Kunci jumlah chapter yang ditargetkan, ritme emosi Act, karakter/lokasi baru yang dibutuhkan, serta <em>foreshadowing</em> dan <em>callback</em> ke Arc/Act sebelumnya."
        },
        {
          id: "c2-2",
          title: "Outlining Act (Detail per Scene)",
          desc: "Tulis poin padat berperspektif <em>sutradara</em> untuk tiap chapter &amp; scene: tujuan tokoh, <em>subtext</em>, pergeseran emosi, properti aktif, lokasi, tokoh hadir, serta label 1 dari 8 mode <code>Beat_to_Prose</code>: <code>Beat_to_Prose_Action_Combat</code>, <code>Beat_to_Prose_Domestic_Banter</code>, <code>Beat_to_Prose_Emotional_Sacred</code>, <code>Beat_to_Prose_Exploration</code>, <code>Beat_to_Prose_Intrigue_World</code>, <code>Beat_to_Prose_Romantic_Intimacy</code>, <code>Beat_to_Prose_Suspense_Survival</code>, atau <code>Beat_to_Prose_Warfare</code>."
        },
        {
          id: "c2-3",
          title: "Canon &amp; Continuity Check",
          desc: "Periksa kronologi usia–musim, logika pengawasan/ruang, pengetahuan karakter (siapa tahu apa), estetika/teknologi latar (supaya diksi modern tidak nyasar ke latar fantasi/magitech), dan celah nasib properti atau tokoh sampingan."
        },
        {
          id: "c2-4",
          title: "Revisi &amp; Kunci <em>Master Blueprint Act</em>",
          desc: "Bekukan dokumen ini sebagai kompas produksi harian selama menulis Act tersebut."
        },
        {
          id: "c2-5",
          kind: "warn",
          badge: { text: "Sering Terlupa", tone: "gold" },
          title: "Pre-Flight Act",
          desc: "Lengkapi properti YAML (khususnya <code>voice</code>, <code>aliases</code>, ciri fisik tetap, pakaian, relasi, batas kemampuan) <strong>hanya untuk entri yang muncul di Act ini</strong>. Buat folder &amp; file kerangka di <code>Unwanted Child\\Scenes\\Act X\\</code> dengan pola nomor urut konsisten (<code>01-01 ...</code>, <code>01-02 ...</code>) dan pastikan metadata YAML terbaca normal di StoryLine."
        }
      ]
    },
    {
      id: "cycle-3a",
      elKey: "dendro",
      flowLabel: "3A. Loop Scene",
      title: "Siklus 3A — Loop Penulisan Per Scene (Mikro)",
      elBadge: "Dendro • Tunas Prosa",
      metaBadge: "Rutinitas Harian",
      metaTone: "rose",
      subtitle: "Ulangi untuk setiap scene hingga 1 chapter utuh selesai.",
      tagline: "“Dari benih beat &amp; [[wikilink]], tumbuhkan prosa — lalu pangkas sisa konteks di atas =.”",
      resetLabel: "Reset Loop Scene",
      defaultCollapsed: false,
      steps: [
        {
          id: "c3a-1",
          title: "1. Tulis Beat Scene di Obsidian",
          desc: "Boleh bahasa Indonesia. Bungkus tokoh/lokasi/item penting dengan <code>[[wikilink]]</code> agar Text Generator menarik properti Codex. Tambahkan 3–5 kata jangkar untuk properti rawan tertukar (contoh: <em>handuk bersih</em>, bukan sekadar <em>handuk</em>)."
        },
        {
          id: "c3a-2",
          badge: { text: "Pilih Satu, Jangan Dobel", tone: "cyan" },
          title: "2. Kemas Konteks",
          desc: "<strong>Default:</strong> Salin bullet beat (<code>Ctrl+C</code>) → klik-ganda <code>director_pack.bat</code> → ketik kode scene (mis. <code>01-01</code> pembuka bab, atau <code>01-02</code> + opsi prosa penuh bab aktif) → <code>Ctrl+V</code> ke file scene. Pastikan diakhiri satu baris tunggal <code>=</code> lalu beat aslimu.<br/><strong>Cadangan 0-token:</strong> <code>bridge_chapter.bat</code> (awal buku / hemat Director) atau <code>pack_chapter.bat</code> (lanjut dalam bab sama)."
        },
        {
          id: "c3a-3",
          title: "3. Generate Prosa (Text Generator)",
          desc: "Pilih 1 dari 8 template mode <code>Beat_to_Prose</code> (<code>Action_Combat</code>, <code>Domestic_Banter</code>, <code>Emotional_Sacred</code>, <code>Exploration</code>, <code>Intrigue_World</code>, <code>Romantic_Intimacy</code>, <code>Suspense_Survival</code>, atau <code>Warfare</code>) sesuai label di <em>Roadmap Act</em>. Blok dari baris pertama konteks hingga bullet beat terakhir, lalu jalankan."
        },
        {
          id: "c3a-4",
          kind: "warn",
          badge: { text: "KRITIS", tone: "danger" },
          title: "4. Triage Cepat + Bersihkan File",
          desc: "Baca sebagai <em>showrunner</em>: pastikan AI tidak menulis ulang scene sebelumnya, cek fisik utama (tangan, luka, baju, posisi, saku, pengetahuan tokoh), dan rapikan 1–2 baris dialog kunci. <strong>Wajib:</strong> setelah prosa oke, <strong>hapus blok konteks tempelan di atas <code>=</code> dan bullet beat mentah</strong> agar file di <code>Scenes\\</code> murni prosa!"
        }
      ],
      callout: {
        tone: "danger",
        html: "<strong>Kenapa wajib dibersihkan?</strong> Jika blok konteks lama tertinggal di atas baris <code>=</code>, teks tersebut bisa terbaca ganda oleh <code>chapter_packer.py</code>, <code>scene_delta_log.py</code>, maupun <code>story_memory.py</code> pada bab berikutnya."
      }
    },
    {
      id: "cycle-3b",
      elKey: "hydro",
      flowLabel: "3B. Tutup Chapter",
      title: "Siklus 3B — Finalisasi 1 Chapter Utuh (Tutup Chapter)",
      elBadge: "Hydro • Aliran Memori",
      metaBadge: "Human Gate",
      metaTone: "gold",
      subtitle: "Selesaikan revisi prosa SEBELUM menjalankan rantai pipeline memori agar tidak bayar API dua kali.",
      tagline: "“Satukan arus adegan &amp; cerminkan perubahan canon dengan jernih sebelum menyinkron Codex.”",
      resetLabel: "Reset Tutup Chapter",
      defaultCollapsed: false,
      steps: [
        {
          id: "c3b-1",
          title: "A. Prose Revision Pass (1 Chapter Utuh)",
          desc: "Baca berurutan dari scene pertama ke terakhir: cek transisi, pacing, ritme pembuka/penutup, variasi suara karakter. Pakai <strong>Copilot inline editing</strong> untuk memangkas frasa berulang (<code>already</code>, <code>eased</code>, <code>squarely</code>, <code>for a moment</code>, <code>little</code>) — hindari <em>regenerate</em> utuh berulang agar tidak kena <em>template locking</em>."
        },
        {
          id: "c3b-2",
          title: "B. Canon &amp; Continuity Check (1 Chapter Utuh)",
          desc: "Audit bab utuh terhadap <em>Roadmap Act</em>, batas pengetahuan tokoh, 5 pemeriksaan <em>Final Writer Rule</em> Power Codex, nama/alias, dan properti lintas-scene."
        },
        {
          id: "c3b-3",
          kind: "warn",
          title: "C. Pastikan Revisi Besar Sudah Selesai",
          desc: "Kunci prosa sebelum menyentuh skrip memori agar hash SHA-256 tidak memaksa pemrosesan ulang API dua kali."
        },
        {
          id: "c3b-4",
          title: "1. Jalankan <code>scene_delta_log.py</code>",
          desc: "Memperbarui <code>Arc_Memory_Log.md</code>. Cek daftar <strong>Entitas Belum Ada di Codex</strong>; bila ada nama/alias baru spontan, buat file atau tambahkan <code>aliases</code> di <code>Codex/</code> sebelum lanjut.",
          commands: ["py scene_delta_log.py", "py scene_delta_log.py --dry-run"]
        },
        {
          id: "c3b-5",
          title: "2. Klik-ganda <code>sync_memory.bat</code>",
          desc: "Membangun <em>Chapter Digest</em> baru dan memperbarui <code>Unwanted Child\\Notes\\Auto_Ledger.md</code>."
        },
        {
          id: "c3b-6",
          title: "3. Klik-ganda <code>canon_propose.bat</code>",
          desc: "Membuat draf usulan revisi field Codex di folder <code>.codex_proposals_unwanted_child</code>."
        },
        {
          id: "c3b-7",
          kind: "human-gate",
          badge: { text: "HUMAN GATE", tone: "rose" },
          title: "4. Tinjau Manual",
          desc: "Periksa setiap proposal yang muncul: setujui yang akurat; tolak atau sunting usulan yang membocorkan spoiler lintas fase, menyalahi fakta tetap, atau mencampur status sementara ke field permanen."
        },
        {
          id: "c3b-8",
          title: "5. Klik-ganda <code>canon_apply.bat</code>",
          desc: "Menerapkan usulan yang disetujui ke kartu <code>Codex/</code> (cadangan otomatis masuk <code>_backups</code>). <strong>Pastikan tab kartu yang sama tidak sedang diedit aktif di UI StoryLine</strong>, lalu cek cepat hasilnya di StoryLine bahwa YAML terbaca utuh."
        },
        {
          id: "c3b-9",
          badge: { text: "Opsional", tone: "" },
          title: "6. Sinkron Kecil <em>Roadmap Act</em>",
          desc: "Jika muncul <em>hook</em> baru atau penyesuaian detail kecil selama menulis chapter ini, beri catatan singkat di <em>Roadmap Act</em> sebelum pindah bab."
        }
      ]
    },
    {
      id: "cycle-4",
      elKey: "pyro",
      flowLabel: "4. Tutup Act / Arc",
      title: "Siklus 4 — Penutupan Act &amp; Penutupan Arc / Volume",
      elBadge: "Pyro • Penempaan Rilis",
      metaBadge: "Milestone",
      metaTone: "jade",
      subtitle: "Audit jangka panjang, backup .zip penuh, sinkronisasi balik ke Bible, dan persiapan rilis.",
      tagline: "“Tutup Act dengan api hangat yang terukur — backup .zip penuh &amp; satukan kembali canon.”",
      resetLabel: "Reset Siklus 4",
      defaultCollapsed: true,
      steps: [
        {
          id: "c4-1",
          title: "[Act] Cold Read &amp; Audit Ledger",
          desc: "Lakukan <em>cold read</em> ringan 1 Act penuh dan bandingkan <code>Auto_Ledger.md</code> + <code>Arc_Memory_Log.md</code> (<em>Props &amp; Luka Aktif</em>, <em>Open Threads</em>, <em>Knowledge Locks</em>) terhadap rencana Act berikutnya."
        },
        {
          id: "c4-2",
          title: "[Act] Buat Backup <code>.zip</code> Penuh Proyek",
          desc: "Simpan arsip <code>.zip</code> seluruh folder proyek berlabel nama Act sebagai pengaman jangka panjang di luar folder <code>_backups</code> otomatis per eksekusi."
        },
        {
          id: "c4-3",
          title: "[Act] Segarkan <em>Arc Overview</em> Bila Bergeser",
          desc: "Revisi gambaran besar Arc jika perkembangan Act ini memengaruhi arah Act selanjutnya."
        },
        {
          id: "c4-4",
          title: "[Volume] Sinkron Balik ke Dokumen Induk",
          desc: "Pindahkan perubahan permanen yang lahir selama penulisan dari <code>Codex/</code> dan <code>Auto_Ledger.md</code> kembali ke <strong>Story Bible</strong>, <strong>Evergreen Bible</strong>, dan <strong>Power Codex</strong> agar tidak tercipta dua versi canon."
        },
        {
          id: "c4-5",
          title: "[Volume] Uji Kompilasi &amp; Bersihkan Naskah Terbit",
          desc: "Kompilasi memakai plugin Document Exporter / Noveler. Cek sisa YAML, wikilink, komentar, serta susun halaman depan/belakang (termasuk pengait volume berikutnya)."
        },
        {
          id: "c4-6",
          title: "[Volume] Catat Status Deklarasi AI Platform",
          desc: "Bila menerbitkan di platform seperti Amazon KDP, sesuaikan status pengungkapan AI (mis. <em>Entire work, with extensive editing</em> untuk alur draf AI + penyuntingan serius darimu)."
        }
      ]
    },
    {
      id: "cycle-retcon",
      elKey: "cryo",
      flowLabel: "Darurat Retcon",
      title: "Jalur Darurat — Retcon / Edit Bab Lama",
      elBadge: "Cryo • Preservasi &amp; Rebuild",
      metaBadge: "Rebuild Ledger",
      metaTone: "danger",
      subtitle: "Menjaga Auto_Ledger.md dan kartu Codex bebas entri basi/duplikat sesudah revisi bab lama.",
      tagline: "“Dingin, presisi, tanpa panik: bekukan cadangan bab lama lalu bangun ulang ledger.”",
      resetLabel: "Reset Retcon",
      defaultCollapsed: false,
      steps: [
        {
          id: "cr-1",
          title: "1. Update Canon Tertinggi &amp; Backup File Terdampak",
          desc: "Perbarui Story Bible / dokumen induk lebih dulu dan cadangkan bab lama yang akan dirombak."
        },
        {
          id: "cr-2",
          title: "2. Revisi Prosa Bab Lama → Jalankan <code>scene_delta_log.py</code>",
          desc: "Karena memakai hash SHA-256, hanya adegan yang benar-benar berubah yang akan memanggil API ulang.",
          commands: ["py scene_delta_log.py"]
        },
        {
          id: "cr-3",
          title: "3. Bangun Ulang <code>Auto_Ledger.md</code> dari Nol",
          desc: "Wajib pakai flag <code>--rebuild-ledger</code> agar entri basi/duplikat dari versi sebelum retcon terhapus bersih.",
          commands: ["py story_memory.py sync --rebuild-ledger"]
        },
        {
          id: "cr-4",
          kind: "human-gate",
          badge: { text: "HUMAN GATE", tone: "rose" },
          title: "4. <code>canon_propose.bat</code> → Review Manual → <code>canon_apply.bat</code>",
          desc: "Selaraskan kembali kartu Codex dan pastikan tidak ada versi fakta ganda tersisa."
        }
      ]
    }
  ],

  /* 6 Kartu Contekan Cepat (sinkron dengan 8 mode Beat_to_Prose) */
  QUICK_CARDS: [
    {
      title: "Mulai Arc Baru",
      badge: "Geo • Makro",
      elKey: "geo",
      steps: [
        "Brainstorm konflik inti, tema, batas rahasia, pembagian 2+ Act.",
        "Susun <em>Arc Overview</em> (flow tiap Act, belum per chapter).",
        "Cek RAG / Canon Checklist 16 poin + Power Codex.",
        "Kunci &amp; perbarui Story Bible bila ada retcon baru."
      ]
    },
    {
      title: "Mulai Act Baru",
      badge: "Electro • Meso",
      elKey: "electro",
      steps: [
        "Brainstorm jumlah chapter, ritme emosi, &amp; callback.",
        "Susun <em>Master Blueprint Act</em> (detail tiap scene + label 1 dari 8 mode).",
        "Cek kronologi, ruang, pengetahuan, estetika latar.",
        "Kunci → lengkapi stub Codex <em>just-in-time</em> → buat file scene <code>Act X\\</code>."
      ]
    },
    {
      title: "Nulis Scene Baru (Rutin)",
      badge: "Dendro • Mikro",
      elKey: "dendro",
      steps: [
        "Tulis beat dengan <code>[[wikilink]]</code> + 3–5 kata jangkar properti.",
        "Copy beat → klik-ganda <code>director_pack.bat</code> → paste di file scene.",
        "Pilih 1 dari 8 mode <code>Beat_to_Prose</code> (Action_Combat, Domestic_Banter, Emotional_Sacred, Exploration, Intrigue_World, Romantic_Intimacy, Suspense_Survival, atau Warfare) → blok konteks s.d. beat → generate.",
        "Triage cepat → <strong>hapus blok konteks di atas <code>=</code> &amp; beat mentah!</strong>"
      ]
    },
    {
      title: "Selesai 1 Chapter Utuh",
      badge: "Hydro • Gate",
      elKey: "hydro",
      steps: [
        "Revisi prosa (Copilot inline) → cek canon bab utuh.",
        "Jalankan <code>py scene_delta_log.py</code> (cek entitas baru).",
        "Klik-ganda <code>sync_memory.bat</code> → <code>canon_propose.bat</code>.",
        "<strong>Review manual</strong> proposal → klik-ganda <code>canon_apply.bat</code>."
      ]
    },
    {
      title: "Retcon / Ubah Bab Lama",
      badge: "Cryo • Darurat",
      elKey: "cryo",
      steps: [
        "Update canon tertinggi + backup bab terdampak.",
        "Edit prosa bab lama → <code>py scene_delta_log.py</code>.",
        "<code>py story_memory.py sync --rebuild-ledger</code>.",
        "<code>canon_propose.bat</code> → review manual → <code>canon_apply.bat</code>."
      ]
    },
    {
      title: "Selesai 1 Act / Volume",
      badge: "Pyro • Milestone",
      elKey: "pyro",
      steps: [
        "Cold read ringan &amp; audit <code>Auto_Ledger.md</code>.",
        "Buat backup <code>.zip</code> penuh proyek berlabel nama Act.",
        "<em>(Per Volume)</em> Sinkron balik ke Story/Evergreen Bible &amp; Power Codex.",
        "Uji ekspor naskah (Noveler / Document Exporter) + deklarasi AI bila rilis."
      ]
    }
  ],

  /* 13 Baris Peta Skrip & File */
  SCRIPTS_DATA: [
    { cat: "main",   file: "<code>director_pack.bat</code> + <code>story_memory.py</code>", status: "Alur Utama", tone: "cyan", when: "Sebelum nulis scene", role: "Menyusun konteks scene baru: <code>[LONG-RANGE RECALL]</code> + <code>[PRIOR CHAPTER BRIDGE]</code> + opsi prosa penuh bab aktif + <code>=</code> + beat asli. Output pratinjau: <code>Notes\\_Last_Director_Recall.md</code>." },
    { cat: "main",   file: "<code>scene_delta_log.py</code>", status: "Alur Utama", tone: "cyan", when: "Tutup chapter / habis retcon", role: "Mengekstrak <em>Exit State</em>, perubahan pengetahuan, <em>hooks</em>, dan entitas baru (pencocokan Codex 0 token) ke <code>Unwanted Child\\Notes\\Arc_Memory_Log.md</code>." },
    { cat: "main",   file: "<code>sync_memory.bat</code> + <code>story_memory.py</code>", status: "Alur Utama", tone: "cyan", when: "Tutup chapter (sesudah delta)", role: "Membangun <em>Chapter Digest</em> dan menyusun <code>Unwanted Child\\Notes\\Auto_Ledger.md</code> (Props &amp; Luka Aktif, Open Threads, Knowledge Locks)." },
    { cat: "main",   file: "<code>canon_propose.bat</code> + <code>codex_canon_updater.py</code>", status: "Alur Utama", tone: "cyan", when: "Tutup chapter (sesudah sync)", role: "Membuat draf usulan revisi field Codex di <code>.codex_proposals_unwanted_child</code> (wajib review manual sebelum apply)." },
    { cat: "main",   file: "<code>canon_apply.bat</code> + <code>_backups</code>", status: "Alur Utama", tone: "cyan", when: "Sesudah review manual", role: "Menerapkan usulan yang disetujui ke kartu <code>Codex/</code> sekaligus menyimpan cadangan otomatis di <code>_backups</code>." },
    { cat: "backup", file: "<code>bridge_chapter.bat</code>", status: "Cadangan Ringan", tone: "jade", when: "Awal buku / hemat Director", role: "Jembatan ringkas 1 bab sebelumnya saja ke clipboard (mode lintas-bab, diakhiri <code>=</code>)." },
    { cat: "backup", file: "<code>pack_chapter.bat</code> + <code>chapter_packer.py</code>", status: "Cadangan 0-Token", tone: "jade", when: "Lanjut dalam bab sama / Director gangguan", role: "Mengemas prosa penuh adegan dalam bab yang sama (0 token API) ke <code>Notes\\_Active_Chapter_Context.md</code> + clipboard." },
    { cat: "opt",    file: "<code>codex_to_ai_profile.py</code> + <code>.codex_profile_state.json</code>", status: "Opsional", tone: "", when: "Bila memakai cabang <code>ai_profile</code>", role: "Sinkron profil ringkas. Tidak wajib bila template <code>Beat_to_Prose</code> terbaru membaca frontmatter langsung." },
    { cat: "opt",    file: "<code>nararouter_models.json</code>", status: "Referensi", tone: "", when: "Saat ganti model / cek rute", role: "Referensi katalog model &amp; tarif NaraRouter." },
    { cat: "opt",    file: "<code>Workflow_Checklist.md</code>", status: "Pinned Note", tone: "", when: "Selalu terbuka di tab Obsidian", role: "Template ceklis ringkas 1 halaman di <code>Unwanted Child\\Notes\\</code>." },
    { cat: "state",  file: "<code>.scene_delta_state_*.json</code>", status: "Jangan Edit", tone: "danger", when: "Otomatis oleh skrip", role: "Memori hash SHA-256 &amp; delta ter-cache untuk <code>scene_delta_log.py</code> (khusus buku aktif)." },
    { cat: "state",  file: "<code>.story_memory_state_*.json</code>", status: "Jangan Edit", tone: "danger", when: "Otomatis oleh skrip", role: "Memori internal <em>Chapter Digest</em> dan ledger untuk <code>story_memory.py</code>." },
    { cat: "state",  file: "<code>.codex_canon_state_*.json</code>", status: "Jangan Edit", tone: "danger", when: "Otomatis oleh skrip", role: "Memori hash internal untuk <code>codex_canon_updater.py</code>." }
  ],

  /* 7 Perintah Perawatan PowerShell */
  MAINTENANCE_COMMANDS: [
    { label: "Cek antrean adegan baru/berubah (dry-run)", cmd: "py scene_delta_log.py --dry-run", tone: "primary" },
    { label: "Uji kering sinkronisasi Chapter Digest & Auto_Ledger", cmd: "py story_memory.py sync --dry-run", tone: "primary" },
    { label: 'Rebuild daftar "Entitas Belum Ada di Codex" setelah tambah kartu/alias', cmd: "py scene_delta_log.py --rebuild-only", tone: "primary" },
    { label: "Bersihkan state file adegan yang sudah dihapus/dipindah", cmd: "py scene_delta_log.py --prune", tone: "primary" },
    { label: "Kosongkan _Active_Chapter_Context.md saat pindah bab", cmd: "py chapter_packer.py --clear", tone: "primary" },
    { label: "Rebuild total Auto_Ledger.md setelah retcon bab lama (API hanya bab berubah)", cmd: "py story_memory.py sync --rebuild-ledger", tone: "rose" },
    { label: "Masuk folder proyek di PowerShell", cmd: 'cd "C:\\Users\\lenovo\\Downloads\\Writing Room\\StoryLine\\No Home For A Stranger"', tone: "" }
  ],

  /* Template Markdown (Kerangka Scene memuat seluruh 8 mode) */
  TEMPLATES: {
    arcOverview: `# Arc Overview — [Nama Arc]
- **Konflik Inti:** ...
- **Tema:** ...
- **Pergeseran Status Tokoh:** ...
- **Batas Pengetahuan / Rahasia Terkunci:** ...
- **Open Threads Masuk (dari Auto_Ledger):** ...

## Flow Antar-Act
- **Act X:** tujuan besar → turning point → exit state
- **Act Y:** tujuan besar → turning point → setup ke Arc berikut

## Checklist Kunci Arc
- [ ] Uji Canon Checklist 16 poin & Power Codex di RAG
- [ ] Update Story Bible dulu bila ada retcon baru`,

    sceneBlueprint: `### [01-01] Judul Scene
- **Mode Beat_to_Prose:** Beat_to_Prose_Action_Combat | Beat_to_Prose_Domestic_Banter | Beat_to_Prose_Emotional_Sacred | Beat_to_Prose_Exploration | Beat_to_Prose_Intrigue_World | Beat_to_Prose_Romantic_Intimacy | Beat_to_Prose_Suspense_Survival | Beat_to_Prose_Warfare
- **Lokasi & Waktu:** [[Nama Lokasi]] — ...
- **Tokoh Hadir:** [[Tokoh A]], [[Tokoh B]]
- **Tujuan Tokoh & Subtext:** ...
- **Pergeseran Emosi:** awal → akhir
- **Properti Aktif (pakai jangkar):** ...
- **Batas Pengetahuan / Hook:** ...`,

    caraA: `[BLOK KONTEKS HASIL director_pack.bat / bridge_chapter.bat / pack_chapter.bat]

=
- Beat 1 dengan [[Tokoh]] dan [[Lokasi]] (tambahkan kata jangkar properti rawan tertukar)
- Beat 2 ...
- Beat 3 ...`
  },

  /* Daftar Kata Benda Rawan Tertukar & Kata Penjelas untuk Detektor Kata Jangkar */
  ANCHOR_NOUNS: [
    "pedang", "sword", "blade", "surat", "letter", "liontin", "pendant",
    "handuk", "towel", "kunci", "key", "cincin", "ring", "botol", "bottle",
    "pisau", "knife", "dagger", "tas", "bag", "satchel", "jubah", "cloak", "coat",
    "dokumen", "document", "berkas", "cangkir", "cup", "mug", "buku", "book",
    "jurnal", "journal", "peta", "map", "gelang", "bracelet", "topeng", "mask",
    "kalung", "necklace", "cermin", "mirror", "lentera", "lantern", "kertas", "paper",
    "amplop", "envelope", "saputangan", "handkerchief", "selimut", "blanket",
    "tongkat", "staff", "cane", "perisai", "shield", "sepatu", "boot", "boots",
    "sarung tangan", "glove", "gloves", "syal", "scarf", "gelas", "glass", "piala", "goblet",
    "koin", "coin", "pistol", "gun", "tombak", "spear", "busur", "bow", "panah", "arrow",
    "kotak", "box", "peti", "chest", "lilin", "candle", "segel", "seal", "bunga", "flower"
  ],

  ANCHOR_MODIFIERS: [
    // Indonesia
    "bersih", "kotor", "robek", "basah", "kering", "lama", "baru", "tua", "kuno",
    "hitam", "putih", "merah", "biru", "hijau", "kuning", "emas", "perak", "ungu",
    "cokelat", "kelabu", "abu", "pucat", "gelap", "terang", "karat", "berkarat",
    "retak", "patah", "pecah", "rusak", "utuh", "kecil", "besar", "panjang", "pendek",
    "tipis", "tebal", "lebar", "sempit", "berat", "ringan", "kusam", "mengilap", "lusuh",
    "kayu", "besi", "baja", "kaca", "kulit", "sutra", "kain", "linen", "beludru",
    "perunggu", "tembaga", "kuningan", "batu", "giok", "gading", "obsidian",
    "berukir", "tersegel", "kosong", "penuh", "terlipat", "terbuka", "tertutup",
    "kiri", "kanan", "cadangan", "berdarah", "bernoda", "berdebu", "dingin", "hangat",
    "panas", "tajam", "tumpul", "palsu", "asli", "pribadi", "rahasia", "kembar",
    "pinjaman", "pemberian", "peninggalan", "retak", "misterius", "kusut", "rapi",
    "pertama", "kedua", "terakhir", "kuningan", "perak", "perunggu", "hangus",
    // English
    "clean", "dirty", "torn", "ripped", "wet", "damp", "dry", "old", "new", "ancient",
    "black", "white", "red", "crimson", "blue", "green", "yellow", "gold", "golden",
    "silver", "purple", "violet", "brown", "grey", "gray", "pale", "dark", "bright",
    "rusted", "rusty", "cracked", "broken", "shattered", "intact", "small", "tiny",
    "large", "big", "long", "short", "thin", "thick", "wide", "narrow", "heavy", "light",
    "dull", "polished", "shiny", "worn", "faded", "frayed", "wooden", "wood", "iron",
    "steel", "glass", "leather", "silk", "cloth", "linen", "velvet", "bronze", "copper",
    "brass", "stone", "jade", "ivory", "obsidian", "engraved", "carved", "sealed",
    "empty", "full", "folded", "open", "closed", "left", "right", "spare", "extra",
    "bloodied", "bloody", "stained", "dusty", "cold", "warm", "hot", "sharp", "blunt",
    "fake", "real", "private", "secret", "twin", "borrowed", "gifted", "heirloom",
    "crushed", "charred", "burnt", "crumpled", "neat", "first", "second", "last",
    "brass", "wax", "cracked", "silvered", "gilded", "plain", "ornate"
  ]
};