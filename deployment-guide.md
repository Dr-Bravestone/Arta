# Panduan Deploy — Pipeline Menulis (No Home For A Stranger • Nod-Krai Moonlit Edition)

Proyek ini adalah aplikasi web statis modular siap deploy ke layanan hosting HTTPS seperti **Netlify**, **Vercel**, atau **Cloudflare Pages** tanpa proses *build* tambahan.

\---

## 1\. Struktur Folder Proyek

Pastikan struktur direktori lokal Anda sebelum diunggah atau di-push ke repositori Git persis seperti berikut:

```text
nhfas-pipeline-dashboard/
├── index.html
├── README\_DEPLOY.md
├── css/
│   └── styles.css
├── js/
│   ├── data.js
│   └── app.js
└── assets/
    ├── Chibi\_Columbina.gif
    ├── Chibi\_Columbina.jpg      (opsional — fallback bila .gif gagal dimuat)
    ├── element\_anemo.png
    ├── element\_geo.jpg
    ├── element\_electro.png
    ├── Element\_Dendro.svg
    ├── Element\_Hydro.svg
    ├── element\_pyro.png
    └── element\_cryo.png
```

\---

## 2\. Daftar Aset Wajib \& Peringatan Case-Sensitive (Linux)

> \*\*PERINGATAN PENTING:\*\* Server produksi Netlify dan Vercel berjalan di sistem operasi \*\*Linux yang bersifat \*case-sensitive\*\*\*. Nama file `Element\_Dendro.svg` \*\*berbeda\*\* dengan `element\_dendro.jpg`. Pastikan huruf besar dan kecil setiap file di dalam folder `./assets/` \*\*persis sama\*\* dengan tabel berikut:

|Nama File Exact di `./assets/`|Peran di Dashboard|Keterangan|
|-|-|-|
|`Chibi\_Columbina.gif`|Pendamping animasi Hero|Utama (fallback otomatis ke `Chibi\_Columbina.jpg`, lalu tombol file picker)|
|`element\_anemo.png`|Tahap 0 (Pra-Siklus)|Transparan PNG|
|`element\_geo.jpg`|Siklus 1 (Arc Baru)|Berlatar hitam — memakai `.blend-black-bg` (`mix-blend-mode: screen`)|
|`element\_electro.png`|Siklus 2 (Level Act)|Transparan PNG|
|`Element\_Dendro.svg`|Siklus 3A (Loop Scene)|**Kapital E \& D**, vektor SVG|
|`Element\_Hydro.svg`|Siklus 3B (Tutup Chapter)|**Kapital E \& H**, vektor SVG|
|`element\_pyro.png`|Siklus 4 (Tutup Act / Arc / Volume)|Transparan PNG|
|`element\_cryo.png`|Darurat Retcon|Transparan PNG|

### Perintah PowerShell Sekali Jalan (Salin Aset dari Downloads)

Jalankan perintah ini di dalam folder root proyek (`nhfas-pipeline-dashboard/`):

```powershell
$dst=".\\assets"; New-Item -ItemType Directory -Force -Path $dst | Out-Null; @("Chibi\_Columbina.gif","Chibi\_Columbina.jpg","element\_anemo.png","element\_geo.jpg","element\_electro.png","Element\_Dendro.jpg","Element\_Hydro.svg","element\_pyro.png","element\_cryo.png") | ForEach-Object { $f=Join-Path "$env:USERPROFILE\\Downloads" $\_; if(Test-Path $f){ Copy-Item $f $dst -Force; Write-Host "Disalin: $\_" } else { Write-Warning "Tidak ditemukan: $\_" } }
```

Jika ada file yang tidak cocok kapitalisasinya, perbaiki manual atau gunakan `Rename-Item` di PowerShell (pada Windows, rename kasus huruf terkadang perlu dua tahap lewat nama sementara).

\---

## 3\. Rekomendasi Konversi `element\_geo.jpg` \& `Element\_Dendro.jpg` ke PNG Transparan

Saat ini kedua aset JPG tersebut masih memiliki latar belakang hitam solid sehingga dashboard menerapkan kelas utilitas `.blend-black-bg` (`mix-blend-mode: screen`) agar latar hitamnya menyatu dengan permukaan kaca gelap.

Setelah Anda mengonversi keduanya ke PNG transparan:

1. Hapus latar hitam (mis. melalui Photopea / GIMP / Photoshop / Remove.bg) dan simpan sebagai `element\_geo.png` dan `Element\_Dendro.png`.
2. Di **`js/data.js`**, perbarui properti `file`, `src`, dan ubah `blackBg: true` menjadi `blackBg: false` pada objek `geo` dan `dendro`.
3. Di **`css/styles.css`**, Anda dapat membiarkan `.blend-black-bg` tetap ada atau mengubah `mix-blend-mode: screen;` menjadi `mix-blend-mode: normal;`.
4. Di **`README\_DEPLOY.md`** dan perintah PowerShell tab *Contekan Cepat* di **`index.html`**, sesuaikan ekstensi file bila perlu.

\---

## 4\. Langkah Deploy ke Static Hosting HTTPS

### Opsi A — Netlify (Drag \& Drop Paling Cepat)

1. Buka [https://app.netlify.com/](https://app.netlify.com/) dan login.
2. Pilih menu **Sites** → tarik dan lepas seluruh folder proyek (yang memuat `index.html`, `css/`, `js/`, dan `assets/`).
3. Tunggu beberapa detik hingga domain HTTPS aktif (mis. `https://nama-proyek.netlify.app`).
4. Tidak diperlukan *build command* atau *publish directory* tambahan.

### Opsi B — Netlify via Git (Direkomendasikan untuk Pembaruan Rutin)

1. Push folder proyek ke repositori GitHub / GitLab.
2. Di Netlify, pilih **Add new site** → **Import an existing project**.
3. Pengaturan build:

   * **Build command:** *(kosongkan)*
   * **Publish directory:** `.` (root)
4. Klik **Deploy site**.

### Opsi C — Vercel (Dashboard atau CLI)

1. Import repositori di [https://vercel.com/new](https://vercel.com/new):

   * **Framework Preset:** `Other`
   * **Build Command:** *(kosongkan)*
   * **Output Directory:** `.`
2. Atau deploy langsung dari folder root via CLI:

```bash
   npx vercel --prod
   ```

\---

## 5\. Pengujian Lokal Sebelum Deploy

Karena browser modern dapat membatasi beberapa fitur pada `file://`, sebaiknya uji lewat server HTTP lokal terlebih dulu:

```powershell
py -m http.server 8080
```

Kemudian buka `http://localhost:8080` di browser.

\---

## 6\. Checklist Uji Fungsi Pasca-Deploy (HTTPS)

* \[ ] **Status Aset (`./assets/`):** Buka tab **Contekan Cepat** → pastikan seluruh 8 indikator file berwarna hijau (`Dimuat: ./assets/...`), tanpa ada pesan `404` di DevTools Console / tab Network.
* \[ ] **Blending Geo \& Dendro:** Periksa kartu **Siklus 1 (Geo)** dan **Siklus 3A (Dendro)** — pastikan tidak tampak kotak hitam pekat di sekitar ikon.
* \[ ] **Kompatibilitas `localStorage`:**

  * Centang beberapa langkah, muat ulang halaman (`F5`), pastikan status centang tetap tersimpan.
  * Uji catatan sesi, Chapter Status Tracker, Beat Scratchpad, dan preferensi Mute Timer.
* \[ ] **Export \& Import JSON:**

  * Klik **Export JSON** → pastikan file `nhfas-pipeline-backup-YYYY-MM-DD.json` terunduh.
  * Uji **Import JSON** dengan file rusak (harus muncul modal error rapi, bukan `alert()`) dan dengan file backup valid (modal menampilkan pilihan **Gabungkan (Merge)** dan **Timpa Penuh (Overwrite)**).
* \[ ] **Fase Bulan Dinamis:** Pastikan bulan di pojok kanan atas berubah bertahap dari *Sabit Tipis* (0%) → *Setengah Purnama* (50%) → *Purnama Penuh* (100%) saat ceklis dicentang/dikosongkan.
* \[ ] **Reaksi Kontekstual Columbina:**

  * Hover atau buka kartu **Darurat Retcon** → bubble berganti ke peringatan `sync --rebuild-ledger`.
  * Centang Human Gate (`c3b-7` atau `cr-4`) → bubble menampilkan kalimat apresiasi.
  * Mulai / jeda / selesaikan Focus Timer → bubble menyesuaikan status timer.
* \[ ] **Focus Timer \& Web Audio:** Pastikan hitung mundur tampil di judul tab browser (`document.title`), berhenti kembali normal saat dijeda/reset, dan bunyi chime halus terdengar saat waktu habis (jika tidak di-mute).
* \[ ] **Beat Scratchpad \& Detektor Kata Jangkar:** Tulis `- Tokoh membawa handuk dan surat` (peringatan muncul), lalu ubah menjadi `- Tokoh membawa handuk katun putih bersih dan surat tua tersegel` (peringatan hilang).
* \[ ] **Command Palette (`Ctrl+K` / `Cmd+K`):** Uji pencarian, navigasi panah atas/bawah, `Enter`, dan `Escape`.
* \[ ] **Responsivitas Mobile \& Reduced Motion:** Uji tampilan pada lebar layar 375–420px (tabel scroll horizontal, navigasi tidak menutupi judul kartu saat melompat dari Flow Ribbon), lalu aktifkan tombol **Animasi: Mati** dan pastikan awan, partikel Kuuvahki, dan cincin astrolabe berhenti.
* \[ ] **Konsol Bersih:** Pastikan tidak ada error JavaScript, `ReferenceError`, atau *Mixed Content Warning* di browser console.

