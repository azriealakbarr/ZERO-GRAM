# ZERO-GRAM

**ZERO-GRAM** adalah aplikasi web interaktif dan *Progressive Web App* (PWA) trilingual (**English**, **Bahasa Indonesia**, **한국어**) untuk sistem akuntabilitas sampah makanan rumah tangga perkotaan berbasis **QRIS**, **timbangan IoT komunitas RT/RW (*Scale-Bin*)**, biokonversi sirkular **Black Soldier Fly (BSF)**, serta formalisasi pemulung menjadi **Waste Guardians**.

Seluruh antarmuka terhubung pada satu *state* simulasi bersama di sisi klien, sehingga setiap setoran warga, verifikasi kemurnian petugas, hingga persetujuan pembebasan retribusi pemerintah daerah langsung tersinkronisasi lintas peran secara *real-time*.

---

## Fitur Utama

### 1. Portal Ekosistem & Simulasi Kebijakan (`/`)
- **Bola Dunia Telemetri 3D (`Planetary.js`)**: Visualisasi perbandingan sistem referensi global (mis. Seoul RFID PAYT) dan klaster pilot Indonesia.
- **Simulator Kalori & Insentif 3 Fase**: Simulasi perhitungan berat sampah organik murni, estimasi ekuivalensi kalori (`1.32 kcal/g`), *micro-cashback* QRIS, dan ambang reduksi rumah tangga (`≥10%`).
- **Pratinjau Terminal *Tidesend Glow***: Simulasi interaktif layar autentikasi dan penimbangan pintar bergaya SwiftUI.
- **Dukungan Trilingual & Tema**: Pengalih bahasa instan (`EN` / `ID` / `KO`) serta mode tampilan Terang dan Gelap.

### 2. PWA Aplikasi Warga (`/resident`)
- **Setoran QRIS & Validasi Penirisan**: Simulasi pindai QRIS Dinamis untuk membuka kunci *Scale-Bin* dengan kunci pengaman konfirmasi penirisan air/kuah (*pre-disposal draining*) sebelum penimbangan.
- **Pelacakan Progres Bulanan (`/resident/progres`)**: Pemantauan akumulasi berat padatan terhadap *baseline* ukuran keluarga dan target reduksi rumah tangga `≥10%`.
- **Dompet Insentif & Sertifikat Bebas Retribusi (`/resident/insentif`)**: Rincian saldo *micro-cashback* e-wallet serta status kelayakan pembebasan tarif retribusi sampah (Perda Provinsi DKI Jakarta No. 1 Tahun 2024).
- **Privasi Kriptografi UU PDP (`/resident/profil`)**: Kalkulator *live* `SHA-256` berbasis Web Crypto API yang mendemonstrasikan pemisahan identitas kependudukan/pembayaran dari buku besar telemetri lingkungan (`#ZG-XXXX`) sesuai UU No. 27 Tahun 2022.

### 3. PWA Waste Guardian Console (`/guardian`)
- **Operasi Klaster & Sinkronisasi *Offline-First* (`/guardian`)**: Pemantauan kapasitas tong RT/RW, peringatan jemput prioritas (`≥80%`), dan penarikan antrean transaksi *offline* (`ESP32 Flash Ring-Buffer`) melalui hotspot petugas.
- **Inspeksi Kemurnian & Akses Inklusif (`/guardian/inspeksi`)**: Validasi kemurnian organik (`≥85%` bebas plastik/B3) serta pencatatan setoran warga lansia/non-*smartphone* menggunakan kartu NFC/QR *Proxy*.
- **Serah Terima Hilir BSF (`/guardian/bsf`)**: Pencatatan manifes tonase organik murni ke unit biokonversi maggot BSF dan rumah kompos.
- **Kesejahteraan Koperasi (`/guardian/koperasi`)**: Transparansi komponen gaji tetap bulanan, bonus kemurnian, APD, dan status aktif BPJS Ketenagakerjaan dari skema *blended revenue*.

### 4. Dashboard Pemerintah Daerah / DLH (`/gov` atau `/dlh`)
- **Ringkasan KPI Multi-Klaster (`/gov`)**: Pemantauan target KPI pilot klaster (`≥15.0%` reduksi agregat), tren tonase, serta pemilih cakupan wilayah (*Tebet RW 07*, *Setiabudi RW 04*, *Coblong RW 11*).
- **Peta Radar Telemetri RT/RW (`/gov/peta`)**: Status perangkat *Scale-Bin*, tingkat keterisian, baterai cadangan LiFePO4, dan waktu sinkronisasi terakhir.
- **Persetujuan Pembebasan Retribusi (`/gov/waiver`)**: Daftar token rumah tangga anonim beserta verifikasi otomatis kelayakan tarif `Rp0` yang ikut diperbarui saat simulasi setoran dilakukan.
- **Ekonomi Sirkular, Koperasi & Audit Kriptografi (`/gov/sirkular`, `/gov/koperasi`, `/gov/audit`)**: Neraca pengalihan beban TPA (*avoided tipping-fee*), alokasi pendanaan koperasi *Waste Guardian*, dan aliran log telemetri bertanda tangan `HMAC-SHA256`.

### 5. Kesiapan PWA & *Offline Fallback*
- Dilengkapi `manifest.json` (`standalone` + pintasan cepat ke Warga, Guardian, dan DLH), registrasi Service Worker (`sw.js`), indikator status jaringan, serta halaman `offline.html` saat perangkat kehilangan koneksi.

---

## Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript 5.7, Vite 6
- **Styling & Animasi**: Tailwind CSS v4 (`@tailwindcss/vite`), CSS Custom Properties (`tokens.css`), Canvas 2D (`Planetary.js` & `PixelFx`)
- **Routing**: React Router v7
- **Internasionalisasi (i18n)**: `i18next`, `react-i18next`, `i18next-browser-languagedetector` (`en`, `id`, `ko`)
- **Deployment & Preview**: Cloudflare Workers Static Assets (`@cloudflare/vite-plugin`, `wrangler`)

---

## Struktur Folder

```text
wise_apps/
├── public/
│   ├── icons/                 # Ikon aplikasi & PWA (SVG, 192px, 512px, maskable)
│   ├── planetary/             # Pustaka D3, TopoJSON, Planetary.js & data peta dunia
│   ├── little-world.js        # Skrip kanvas interaktif halaman 404
│   ├── manifest.json          # Konfigurasi Web App Manifest (PWA)
│   ├── offline.html           # Halaman fallback saat luring (offline)
│   └── sw.js                  # Service Worker untuk caching aset statis
├── src/
│   ├── app/
│   │   ├── layouts/           # Shell mobile PWA (MobileShell) & layout dashboard (GovLayout)
│   │   └── router.tsx         # Definisi rute utama aplikasi
│   ├── components/            # Komponen bersama (Globe 3D, Terminal Tidesend, Logo, Animasi, Ikon)
│   ├── lib/                   # Utilitas pemformatan mata uang, angka, daya VA & konstanta kalori
│   ├── locales/               # Kamus terjemahan trilingual (en.json, id.json, ko.json)
│   ├── modules/
│   │   ├── home/              # Portal utama / landing page ekosistem (PortalPage)
│   │   ├── resident/          # Modul PWA Warga (Beranda, Progres, Insentif, Profil)
│   │   ├── guardian/          # Modul PWA Waste Guardian (Operasi, Inspeksi, BSF, Koperasi)
│   │   ├── gov/               # Modul Dashboard DLH (Overview, Peta, Waiver, Sirkular, Koperasi, Audit)
│   │   └── not-found/         # Halaman 404 interaktif (/404-drawbridge)
│   ├── pwa/                   # Registrasi Service Worker & hook status koneksi
│   ├── store/                 # State global reaktif & persistensi localStorage (zerogram-store)
│   ├── styles/                # Design tokens, tema terang/gelap & aturan dasar CSS (tokens.css)
│   ├── i18n.ts                # Inisialisasi i18next
│   └── main.tsx               # Entry point aplikasi React
├── Design.md                  # Spesifikasi sistem desain & antarmuka
├── Panduan.md                 # Dokumentasi arsitektur teknis 5 lapis & alur operasional
├── Proposal.md                # Naskah konsep inovasi & kebijakan ZERO-GRAM
├── TidesendGlow.swift         # Referensi estetika & spektrum gradien SwiftUI
├── vite.config.ts             # Konfigurasi bundler Vite & pembagian chunk
├── wrangler.jsonc             # Konfigurasi Cloudflare Workers SPA
└── package.json               # Daftar dependensi & skrip npm
```

---

## Rute Utama Aplikasi

| Rute | Antarmuka / Fungsi |
| :--- | :--- |
| `/` | Landing Portal, bola dunia telemetri, dan simulator kebijakan |
| `/resident` | PWA Aplikasi Warga (`Beranda`, `/progres`, `/insentif`, `/profil`) |
| `/guardian` | PWA Waste Guardian Console (`Operasi`, `/inspeksi`, `/bsf`, `/koperasi`) |
| `/gov` *(alias `/dlh`)* | Dashboard Pemerintah Daerah / DLH (`Overview`, `/peta`, `/waiver`, `/sirkular`, `/koperasi`, `/audit`) |
| `/404-drawbridge` | Halaman 404 kanvas interaktif |

---

## Cara Menjalankan Proyek

### 1. Prasyarat
Pastikan perangkat telah terpasang:
- **Node.js** versi `20.x` atau lebih baru
- **npm** versi `10.x` atau lebih baru

### 2. Instalasi Dependensi
Jalankan perintah berikut di direktori akar proyek:

```bash
npm install
```

### 3. Menjalankan Server Pengembangan (Development)
Untuk menjalankan aplikasi secara lokal dengan *Hot Module Replacement* (HMR):

```bash
npm run dev
```

Buka URL yang ditampilkan di terminal (umumnya `http://localhost:5173`).

### 4. Pemeriksaan Tipe & Build Produksi
Untuk memvalidasi tipe TypeScript dan membangun bundel produksi ke dalam folder `dist/`:

```bash
npm run typecheck
npm run build
```

### 5. Pratinjau Produksi & Deployment (Cloudflare Wrangler)
Untuk menguji hasil *build* menggunakan runtime lokal Cloudflare Workers atau mengunggahnya ke produksi:

```bash
# Pratinjau hasil build secara lokal
npm run preview

# Deploy ke Cloudflare Workers (membutuhkan login akun Cloudflare)
npm run deploy
```

> **Catatan Simulasi Demo:** Seluruh perubahan transaksi disimpan di `localStorage` peramban. Gunakan tombol **Reset Demo** di header Dashboard `/gov` kapan saja untuk mengembalikan seluruh metrik ke kondisi awal skenario pilot.
