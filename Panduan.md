# Panduan Lengkap Alur Sistem dan Infrastruktur ZERO-GRAM

**Rekayasa Ulang Sistem Akuntabilitas Sampah Makanan Berbasis QRIS, IoT Komunitas RT/RW, dan Formalisasi Pemulung (*Waste Guardians*) untuk Kedaruratan Sampah Perkotaan Indonesia**

---

## 1. Pemetaan Hasil yang Diharapkan ke Komponen Sistem dan Keluarannya

Tabel berikut memetakan setiap klaim inovasi utama pada esai **ZERO-GRAM** ke komponen perangkat keras/lunak serta keluaran (*output*) terukur yang dihasilkan sistem.

| **Hasil pada Esai / Tujuan Sistem** | **Komponen Sistem Utama** | **Keluaran (*System Output*)** |
| :--- | :--- | :--- |
| **(1) Akuntabilitas Berat Sampah Makanan Rumah Tangga Tanpa Kartu RFID Mahal** | Terminal Timbangan Komunitas RT/RW (*Scale-Bin*): Mikrokontroler ESP32, sensor berat *Load Cell* 50 kg + *amplifier* HX711 (akurasi ±5g), kunci elektrik *Solenoid*, layar QRIS Dinamis, dan pembaca NFC/QR *Proxy Card* | Data berat bersih sampah organik padat (dalam gram) per transaksi rumah tangga; pembukaan kunci tong terautentikasi; inklusi warga lansia/non-*smartphone* |
| **(2) Penimbangan Padatan Akurat & Pencegahan Bau / Lindi di Permukiman** | Mekanika *Dual-Layer Perforated Drainage Tray* (nampan saring stainless berlubang di atas tangki tampung lindi/*greywater* terpisah + filter karbon aktif) | Berat tercatat murni padatan sisa makanan (bukan air kuah); air lindi terpisah untuk dikuras harian; bebas bau menyengat di titik kumpul RT/RW |
| **(3) Ketahanan Jaringan di Kampung Padat (*Offline-First Telemetry*)** | Memori lokal ESP32 (*SPIFFS/LittleFS Flash Ring-Buffer*), tanda tangan kriptografi perangkat, modul MQTT/HTTPS TLS 1.3, dan *fallback Wi-Fi hotspot* HP *Waste Guardian* | *Zero data loss* saat sinyal 4G terputus; sinkronisasi *batch* otomatis saat koneksi pulih (*target uptime* sinkronisasi ≥95%) |
| **(4) Perlindungan Privasi Warga Sesuai UU PDP No. 27 Tahun 2022** | Modul *One-Way Hashing* (SHA-256 + *salt*) di sisi *edge* & pemisahan basis data *Cloud PII Payment Vault* dari *Environmental Telemetry Ledger* | Dashboard RT/RW dan Dinas Lingkungan Hidup (DLH) hanya menerima ID ter-tokenisasi (`#ZG-XXXX`), tonase agregat, dan status biner kelayakan *waiver* (tanpa profil konsumsi pribadi) |
| **(5) Perubahan Perilaku Bertahap (*Reward-First* sebelum *Micro-Fee*)** | *3-Stage Behavioral Rule Engine* & *QRIS Webhook Service* (terhubung ke dompet digital GoPay/OVO/DANA/m-Banking melalui agregator resmi berizin Bank Indonesia) | **Bulan 1–3:** Profil *baseline* bulanan per KK; **Bulan 4–6:** *Micro-cashback* QRIS & sertifikat digital bebas retribusi Perda DKI No. 1/2024 (jika turun ≥10%); **Bulan 7+:** Potongan *micro-fee* transparan per 100g khusus kelebihan kuota |
| **(6) Formalisasi Pemulung & Sirkularitas Hilir (BSF / Kompos)** | Aplikasi *Waste Guardian Console*, Portal Koperasi Pemulung, modul serah terima unit *Black Soldier Fly* (BSF)/kompos, dan *Blended Revenue Ledger* | Kemurnian organik terverifikasi ≥85%; manifes tonase diversi dari TPA Bantar Gebang; pencairan gaji tetap koperasi + bagi hasil penjualan BSF/kompos + *avoided tipping-fee* + dana EPR + status aktif BPJS Ketenagakerjaan |

---

## 2. Alur Proses Sistem (*End-to-End Process Flow*)

![Gambar 1. Alur Proses Sistem ZERO-GRAM dari Hulu ke Hilir](visuals_panduan/Gambar1_Alur_EndToEnd.png)

*Gambar 1. Alur proses sistem ZERO-GRAM dari hulu (dapur rumah tangga) hingga hilir (unit biokonversi BSF dan integrasi kebijakan pemerintah daerah).*

Alur kerja operasional ZERO-GRAM berjalan secara deterministik dari persiapan di rumah tangga hingga pengolahan sirkular dan pelaporan kebijakan melalui **9 tahapan berurutan**:

1. **Pemilahan Hulu & Penirisan Air di Rumah (*Pre-Disposal*):** Warga memisahkan sisa makanan (nasi, sayur, buah, tulang/sisa lauk) dari sampah anorganik di dapur, lalu meniriskan kuah/air berlebih menggunakan saringan wastafel (mengadaptasi pedoman resmi distrik Gangseo-gu, Seoul agar bobot air tidak membebani timbangan dan mencegah pembusukan anaerobik cepat).
2. **Autentikasi Sesi di Hub RT/RW (*QRIS atau Fallback Proxy*):**
   * **Jalur Utama (*Smartphone*):** Warga memindai kode **QRIS Dinamis** pada layar hemat daya di unit *Scale-Bin* menggunakan aplikasi *ZERO-GRAM Resident* atau aplikasi *e-wallet*/perbankan yang sudah ditautkan.
   * **Jalur Inklusif (*Fallback Non-Smartphone*):** Bagi lansia atau warga tanpa ponsel pintar, petugas **Waste Guardian** (atau kader RT pada jam layanan) menempelkan **Kartu NFC/QR Proxy** resmi milik rumah tangga tersebut melalui *Waste Guardian Console*.
3. **Pembukaan Kunci Pintar & Penimbangan Padatan Bersih:** Setelah sesi tervalidasi (< 2 detik), kunci *solenoid* tutup tong terbuka otomatis. Warga menuangkan sampah organik ke atas **nampan saring berlubang (*perforated tray*)**. Sisa cairan menetes ke tangki *greywater* di dasar tong, sementara sensor **Load Cell + HX711** membaca berat bersih padatan dalam satuan gram dan menampilkannya secara *real-time* di layar tong serta ponsel warga. Tutup dikunci kembali setelah selesai.
4. **Verifikasi Kemurnian Fisik oleh *Waste Guardian* (*Human-in-the-Loop*):** Petugas *Waste Guardian* (pemulung terformalisasi yang mengelola klaster 4–5 RT) memeriksa kemurnian organik secara berkala dan saat jadwal pengangkutan harian:
   * **Jika Lolos (Kemurnian ≥85%, bebas plastik/kaca/B3):** Transaksi dan *batch* disahkan untuk memperoleh hak poin reduksi/*cashback* dan siap dikirim ke pengolahan sirkular.
   * **Jika Terkontaminasi (Ditemukan saset plastik, karet, kaca, baterai):** Transaksi ditandai (*flagged*), poin insentif sesi tersebut dibatalkan (`0 poin`), dan warga menerima notifikasi edukasi beserta panduan pilah ulang tanpa denda uang di fase awal.
5. **Tokenisasi *Edge* & Penyimpanan *Offline-First*:** Sebelum data meninggalkan mikrokontroler **ESP32**, identitas rumah tangga diubah menjadi *one-way cryptographic token* (`SHA-256`). Apabila jaringan seluler 4G/Wi-Fi di lingkungan kampung sedang gangguan, data transaksi yang telah ditandatangani secara kriptografis disimpan di memori internal **Flash Ring-Buffer** ESP32. Saat jadwal angkut harian, aplikasi *Waste Guardian* otomatis menarik antrean log *offline* tersebut melalui koneksi *Wi-Fi hotspot* ponsel petugas.
6. **Pencatatan *Cloud Telemetry* & Pemisahan Privasi (Kepatuhan UU PDP):** Server pusat menerima paket data melalui protokol **MQTT/HTTPS (TLS 1.3)**. Sesuai prinsip *privacy-by-design* **UU No. 27 Tahun 2022 (UU PDP)**, informasi akun pembayaran/identitas warga disimpan terpisah di *Payment Identity Vault*, sedangkan *Environmental Telemetry Ledger* hanya menyimpan token anonim, bobot gram, stempel waktu, dan kode klaster RT/RW.
7. **Evaluasi Mesin Aturan Perilaku 3 Fase (*Behavioral Rule Engine*):** Di setiap akhir siklus bulanan, sistem membandingkan akumulasi berat sampah makanan rumah tangga terhadap *baseline* ukuran keluarganya:
   * **Fase 1 — Kalibrasi *Baseline* (Bulan 1–3):** Pencatatan murni tanpa biaya maupun penalti untuk menghitung rata-rata timbulan organik wajar tiap rumah tangga (disesuaikan jumlah anggota keluarga) sekaligus membangun kebiasaan memilah.
   * **Fase 2 — Aktivasi *Reward-First* (Bulan 4–6):** Rumah tangga yang menjaga kemurnian pemilahan dan menurunkan berat organik bulanan **≥10% di bawah *baseline*** otomatis memperoleh pencairan *micro-cashback* ke saldo e-wallet/QRIS serta lencana/sertifikat digital kelayakan **pembebasan retribusi sampah Perda Provinsi DKI Jakarta No. 1 Tahun 2024**.
   * **Fase 3 — Akuntabilitas Mikro Terukur (Bulan 7+):** Setelah kebiasaan terbentuk dan kepercayaan warga terbangun, pembuangan di bawah batas wajar (*free tier*) tetap gratis, sedangkan kelebihan berat di atas batas wajar dikenakan **micro-fee transparan per 100 gram** via QRIS.
8. **Umpan Balik *Real-Time* ke Rumah Tangga:** Warga menerima rincian gram setoran, grafik tren penghematan sampah bulanan, saldo *cashback*, dan bukti status bebas retribusi daerah langsung di ponselnya.
9. **Valorisasi Sirkular Hilir (BSF/Kompos) & Distribusi Pendapatan Campuran:** *Waste Guardian* mengangkut sampah organik murni ke unit biokonversi **Black Soldier Fly (BSF)** atau rumah kompos tingkat kelurahan/kecamatan dan memindai QR serah terima. Pendapatan penjualan larva BSF (pakan ternak/ikan berprotein tinggi) dan pupuk kompos/*frass*, ditambah realokasi penghematan biaya angkut/tipping-fee TPA Pemda serta dana kemitraan EPR/ESG korporasi, masuk ke kas koperasi untuk membayar **gaji bulanan tetap, insentif kemurnian, APD, dan iuran BPJS Ketenagakerjaan** para *Waste Guardian*. Sementara *micro-fee* QRIS dikhususkan untuk biaya pemeliharaan sensor IoT dan cadangan *cashback* warga.

---

## 3. Arsitektur & Layering Infrastruktur Sistem

![Gambar 2. Arsitektur Layering Infrastruktur Sistem ZERO-GRAM](visuals_panduan/Gambar2_Layering_Infrastruktur.png)

*Gambar 2. Arsitektur lima lapis (5-layer stack) sistem ZERO-GRAM dari perangkat keras di tingkat RT/RW hingga aplikasi ekosistem kebijakan dan ekonomi sirkular.*

Infrastruktur teknis ZERO-GRAM dirancang menggunakan arsitektur **5 lapis modular (*5-Tier Architecture*)** agar hemat biaya modal (*low capex*), tangguh menghadapi kendala lapangan di Indonesia, dan mudah dibangun mulai dari prototipe kampus (*TRL-5*) hingga skala kota:

### Lapis 1: *Physical & Edge IoT Hardware Layer* (Perangkat Fisik di Titik RT/RW)
Satu unit **Community Scale-Bin** melayani bersama **40–60 rumah tangga** dalam satu RT, menekan biaya perangkat per rumah tangga secara drastis dibanding kios RFID apartemen Korea Selatan.
* **Unit Komputasi & Sensor Berat:** Mikrokontroler **ESP32 Dual-Core** (dilengkapi Wi-Fi/BLE terintegrasi) yang terhubung ke sensor **Load Cell jembatan regangan (*strain gauge*) kapasitas 50 kg** dan modul konverter ADC 24-bit **HX711** dengan resolusi pembacaan efektif ±5 gram serta fitur *auto-tare* saat tutup dibuka.
* **Mekanisme Akses & Antarmuka Fisik:** Kunci pengait elektrik **Solenoid 12V DC** (terkunci di luar sesi terautentikasi untuk mencegah pembuangan liar/campur), sensor magnetik penutup (*reed switch*), layar **e-Paper / LCD hemat daya** penampil QRIS Dinamis & angka berat langsung, serta modul **NFC/RFID Reader (PN532/RC522)** untuk membaca *Proxy Card* warga non-*smartphone*.
* **Rekayasa Mekanik Penirisan & Anti-Bau:** Ruang dalam tong terbagi dua tingkat—bagian atas berupa wadah saring berlubang (*perforated food-grade HDPE/stainless tray*) yang menahan padatan makanan, dan bagian bawah berupa kompartemen penampung cairan lindi (*sump*) dilengkapi keran kuras luar serta kartrid **filter karbon aktif** pada ventilasi tutup guna meredam bau asam organik.
* **Catu Daya & Pelindung:** Catu daya utama dari listrik kas pos RT/gardu warga dengan baterai cadangan **LiFePO4 12V** (tahan hingga 48 jam saat listrik padam) atau opsi panel surya atap **20Wp**, dibungkus pelindung berstandar **IP65** tahan hujan tropis, tikus, dan korosi asam organik.

### Lapis 2: *Connectivity & Offline Sync Layer* (Komunikasi Data & Ketahanan Sinyal)
* **Jalur Utama (*MQTT over TLS 1.3*):** Mengirimkan paket JSON berukuran sangat kecil (< 512 byte per transaksi) melalui modem seluler 4G LTE-M/GSM atau Wi-Fi komunitas, ditambah sinyal *heartbeat* tiap 15 menit yang melaporkan persentase kapasitas tong, tegangan baterai, dan status sensor.
* **Penyimpanan Lokal (*Store-and-Forward Flash Ring-Buffer*):** Memanfaatkan partisi memori *flash* lokal ESP32 (*LittleFS*) yang sanggup menampung ribuan log penimbangan lengkap dengan *timestamp* RTC (modul DS3231) ketika sinyal seluler terputus.
* **Jalur *Fallback Hotspot* Petugas:** Jika titik RT berada di gang padat yang minim sinyal seluler, ESP32 dikonfigurasi mengenali SSID terenkripsi milik ponsel *Waste Guardian* saat petugas datang mengangkut sampah harian, sehingga seluruh log tertunda otomatis tersinkronisasi (*idempotent batch upload* bebas duplikasi).

### Lapis 3: *Security, Privacy & API Gateway Layer* (Keamanan & Kepatuhan UU PDP)
* **Tokenisasi Satu Arah (*One-Way Hashing*):** Mematuhi **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)** dengan memisahkan identitas finansial/kependudukan dari telemetri lingkungan. ID warga di-*hash* (`SHA-256` + *secret salt*) menjadi token pseudonim sebelum dikirim ke jaringan analitik.
* **Tanda Tangan Kriptografi Perangkat (*Payload Signing*):** Setiap catatan berat ditandatangani oleh kunci unik perangkat ESP32 (*HMAC-SHA256*) untuk mencegah pemalsuan angka timbangan atau klaim *cashback* fiktif.
* **Manajemen Akses Berbasis Peran (*RBAC API Gateway*):** Otentikasi berbasis **OAuth 2.0 / JWT** yang membatasi hak akses secara ketat antara Warga, *Waste Guardian*, Pengurus RT/Bank Sampah, Operator BSF, dan Admin Pemerintah Daerah (DLH).

### Lapis 4: *Cloud Core & Fintech Services Layer* (Mesin Pemrosesan & Integrasi QRIS)
* **Basis Data Terpisah (*Decoupled Databases*):** Menggunakan **TimescaleDB / PostgreSQL** untuk deret waktu tonase sampah per RT/RW dan basis data terenkripsi terpisah untuk pemetaan pembayaran/dompet warga.
* **Mesin Aturan Perilaku (*3-Stage Behavioral Engine*):** Menjalankan pekerjaan terjadwal (*cron/worker*) penghitung *baseline* 90 hari, penentu kelayakan insentif reduksi ≥10%, pemberi tanda (*binary flag*) pembebasan retribusi Perda, serta kalkulator *micro-fee* kelebihan kuota.
* **Layanan *QRIS Webhook & Payment Settlement*:** Terhubung ke API *payment gateway*/agregator QRIS berizin Bank Indonesia untuk menghasilkan QR sesi, mencairkan saldo *micro-cashback* instan, dan memproses rekonsiliasi *micro-fee* secara transparan.
* **Buku Besar Ekonomi Sirkular (*Blended Revenue & Cooperative Ledger*):** Mengelola pembukuan terpisah antara kolam dana perawatan perangkat IoT (dari *micro-fee*) dan kolam dana kesejahteraan *Waste Guardian* (dari hasil penjualan BSF/kompos, pengalihan *avoided landfill tipping-fee* Pemda, dan kontribusi EPR/ESG korporasi).

### Lapis 5: *Presentation & Ecosystem Applications Layer* (Antarmuka Multi-Aktor)
Terdiri atas **Progressive Web App (PWA) / Aplikasi Mobile Warga**, **Aplikasi Android ringan *Waste Guardian Console*** (mendukung mode *offline* penuh), **Web Dashboard Pemerintah Daerah (DLH)**, serta **Portal Koperasi Pemulung & Mitra Pengolah BSF**.

---

## 4. Matriks Keputusan Sistem dan Penanganan Kondisi Khusus

Sistem menggunakan matriks keputusan otomatis berikut untuk mengeksekusi insentif, biaya mikro, peringatan operasional, dan protokol *fallback* secara konsisten tanpa intervensi manual yang rumit.

| **Kondisi / Fase Sistem** | **Pemicu (*System Trigger*)** | **Tindakan Otomatis Sistem** | **Keluaran Finansial / Operasional** |
| :--- | :--- | :--- | :--- |
| **Fase 1: Kalibrasi Awal** *(Bulan 1–3)* | Transaksi penimbangan organik lolos cek kemurnian (≥85%) | Catat bobot bersih harian; hitung rata-rata bergerak (*moving baseline*) sesuai jumlah jiwa dalam KK; kirim tip edukasi dapur | Biaya Rp0; warga melihat grafik kesadaran berat sampah mingguan |
| **Fase 2: *Reward-First*** *(Bulan 4–6)* | Total berat bulanan turun **≥10%** dari *baseline* KK **DAN** rasio setoran murni ≥85% | Aktifkan *webhook* pencairan *micro-cashback*; kirim status `ELIGIBLE = TRUE` ke antrean pembebasan retribusi Perda DKI No. 1/2024 | Saldo *e-wallet* warga bertambah; tagihan retribusi sampah bulanan Pemda dibebaskan (Rp0) |
| **Fase 3: Kuota Aman** *(Bulan 7+)* | Total berat bulanan berada **di bawah atau sama dengan** batas *free tier* rumah tangga | Pertahankan pembebasan biaya pembuangan; berikan poin loyalitas pemilahan apabila reduksi tetap terjaga | Biaya Rp0; partisipasi harian terjaga tanpa beban finansial |
| **Fase 3: Kelebihan Berat** *(Bulan 7+)* | Akumulasi berat bulanan **melebihi** batas *free tier* rumah tangga | Hitung selisih gram di atas batas gratis; tampilkan pemberitahuan transparan sebelum potong *micro-fee* per 100g via QRIS | Dana masuk ke *IoT Maintenance & Cashback Pool* komunitas |
| **Kontaminasi Anorganik** *(Kapan Saja)* | *Waste Guardian* menandai adanya plastik, kaca, logam, atau limbah B3 pada setoran | Batalkan poin hadiah transaksi terkait; kirim panduan visual pemilahan ke aplikasi/WA warga; jika berulang ≥3x, jadwalkan pendampingan kader RT/Bank Sampah | Kemurnian bahan baku pakan maggot BSF di hilir tetap terjaga ≥85% |
| **Kapasitas Tong Hampir Penuh** | Beban kumulatif di *Scale-Bin* mencapai **≥80% kapasitas** (≥40 kg) sebelum jadwal reguler | Kirim notifikasi prioritas jemput (*dispatch alert*) ke *Waste Guardian* terdekat dengan target respons SLA < 2 jam | Mencegah tong meluap atau warga menaruh bungkusan sampah di luar tong |
| **Gangguan Sinyal / Listrik Padam** | Koneksi MQTT terputus > 15 menit atau daya utama AC terputus | Alihkan suplai ke baterai cadangan LiFePO4; simpan seluruh transaksi terenkripsi di *Flash Ring-Buffer*; sinkronkan via hotspot *Waste Guardian* | Layanan buka-tutup dan timbang tetap berjalan 100% normal bagi warga |

---

## 5. Struktur Menu dan Fitur Lengkap Sistem

Sistem ZERO-GRAM memiliki **tiga antarmuka perangkat lunak utama** yang disesuaikan dengan tingkat literasi digital dan kebutuhan kerja masing-masing pengguna:

### 5.1 Aplikasi Warga — *ZERO-GRAM Resident App* (Mobile / PWA)
Dirancang sederhana, cepat (< 15 detik di depan tong), dan transparan:
1. **Menu Beranda & Scan Cepat (`▣ Beranda`):**
   * **Pemindai QRIS Sesi:** Kamera pemindai kode QR pada layar *Scale-Bin* untuk membuka kunci tutup tong secara instan.
   * **Indikator *Live Gram Counter*:** Tampilan angka berat bersih padatan secara langsung saat sampah dituangkan, lengkap dengan indikator sisa kuota gratis (*free tier*) bulan berjalan.
   * **Panduan Singkat Pra-Buang:** Pengingat visual 3 langkah (tiriskan kuah, bilas bumbu asin berlebih, pastikan bebas plastik).
2. **Menu Progres & Statistik (`◈ Progres`):**
   * **Grafik *Baseline* vs Aktual:** Perbandingan berat sampah organik bulan ini terhadap *baseline* rumah tangga (dalam kg dan persentase penurunan).
   * **Jejak Dampak Lingkungan Keluarga:** Konversi tonase organik yang berhasil dipilah menjadi estimasi pengurangan emisi gas metana (CH₄) dan kilogram kompos/pakan BSF yang dihasilkan.
   * **Riwayat Transaksi & Status Kemurnian:** Daftar tanggal, jam, berat gram, dan status verifikasi petugas (*Murni ✓* atau *Terkontaminasi ✕*).
3. **Menu Dompet Insentif & Waiver Perda (`★ Insentif`):**
   * **Saldo *Micro-Cashback* QRIS:** Rincian insentif yang terkumpul beserta tombol pencairan instan ke dompet digital pilihan (GoPay, OVO, DANA, ShopeePay, atau rekening bank pendukung QRIS).
   * **Sertifikat Digital Bebas Retribusi (Perda DKI No. 1/2024):** Bukti resmi terverifikasi sistem atas kepatuhan memilah di sumber yang otomatis tersambung ke pembebasan tarif retribusi kebersihan daerah, lengkap dengan fitur unduh PDF.
   * **Rincian *Micro-Fee* (Aktif Bulan 7+):** Kalkulator transparan yang menampilkan rincian biaya per 100 gram hanya jika rumah tangga melewati kuota bebas biaya.
4. **Menu Profil, Proxy & Privasi Data (`⚙ Profil`):**
   * **Manajemen Anggota & Kartu Proxy:** Pengaturan jumlah penghuni rumah (terverifikasi Ketua RT) dan pengajuan kartu fisik NFC/QR Proxy tambahan bagi lansia atau asisten rumah tangga.
   * **Pusat Kendali Privasi (UU PDP):** Pengaturan persetujuan data (*consent*), tampilan kode *Token Anonim* rumah tangga, serta jaminan tertulis bahwa rincian transaksi finansial tidak pernah dibagikan ke pihak kelurahan/DLH.

### 5.2 Aplikasi Operator Lapangan — *Waste Guardian Console* (Android Offline-Ready)
Dirancang dengan tombol berukuran besar, kontras tinggi untuk penggunaan luar ruang, dan mampu bekerja tanpa internet:
1. **Menu Operasi & Bantu Warga (`◎ Operasi`):**
   * **Daftar *Scale-Bin* Klaster Tugasan:** Menampilkan status kapasitas tiap tong RT (persentase penuh, suhu/baterai, status *online/offline*) beserta penunjuk rute jemput prioritas.
   * **Pemindai Kartu NFC/QR Proxy Lansia:** Fitur satu sentuhan bagi petugas untuk membukakan kunci timbangan dan mencatat setoran atas nama warga non-*smartphone*.
2. **Menu Inspeksi Kemurnian Batch (`✓ Inspeksi`):**
   * **Formulir Cek Fisik Cepat:** Daftar periksa satu ketuk (*bebas plastik/kresek*, *bebas kaca/logam/B3*, *tangki air lindi sudah dikuras*) dan penentu persentase kemurnian *batch* (ambang lulus ≥85%).
   * **Bukti Foto Sampel & Penandaan Kontaminasi (*Flagging*):** Kamera internal untuk mengunggah foto sampel isi tong ke koperasi dan fitur menandai log warga tertentu apabila ditemukan bungkusan plastik utuh agar sistem mengirim edukasi pilah ulang.
3. **Menu Sinkronisasi & Serah Terima BSF (`♻ Kirim BSF`):**
   * **Penarik Log *Offline* ESP32 (*Hotspot Sync*):** Tombol sinkronisasi lokal untuk menyedot antrean data transaksi dari memori *flash* timbangan ke ponsel petugas saat internet lingkungan mati, lalu mengunggahnya ke *cloud* begitu ponsel mendapat sinyal.
   * **Manifes Digital & Scan QR Unit BSF/Kompos:** Mencatat total kilogram organik bersih yang diserahkan ke fasilitas pengolahan BSF/kompos lokal melalui pemindaian kode QR operator penerima (menciptakan rantai bukti *audit trail* dari RT sampai hilir).
4. **Menu Kesejahteraan Koperasi (`◆ Koperasi`):**
   * **Transparansi Penghasilan Bulanan:** Rincian gaji pokok koperasi, tambahan bagi hasil penjualan maggot BSF/kompos, serta bonus kualitas kemurnian *batch*.
   * **Status Perlindungan Kerja:** Kartu digital aktif **BPJS Ketenagakerjaan**, jadwal pembagian Alat Pelindung Diri (APD: sarung tangan, sepatu bot, masker), dan riwayat kesehatan kerja.

### 5.3 Dashboard Pemerintah Daerah (DLH) & Portal Koperasi (Web Desktop)
Dirancang untuk pengambilan keputusan berbasis data (*evidence-based policy*) tanpa melanggar privasi individu:
1. **Ringkasan Eksekutif KPI:** Kartu indikator waktu nyata mencakup total tonase organik terdiversi dari TPA, rata-rata persentase reduksi berat per rumah tangga (target ≥15%), rata-rata kemurnian organik (target ≥85%), jumlah KK penerima *waiver* Perda, dan *uptime* jaringan IoT (target ≥95%).
2. **Peta Sebaran Klaster RT/RW & Pemantauan IoT:** Peta GIS interaktif berfilter kota/kecamatan/kelurahan/RW yang memperlihatkan tingkat kepenuhan tiap *Scale-Bin*, status koneksi perangkat, serta lokasi unit pengolahan BSF/kompos terdekat.
3. **Modul Verifikasi Otomatis Retribusi Perda No. 1/2024:** Antrean persetujuan satu klik (*batch API approval*) yang mencocokkan daftar token rumah tangga berprestasi dengan sistem pembebasan retribusi kebersihan daerah secara akuntabel dan bebas pungli.
4. **Analitik Diversi TPA & Neraca Sirkular BSF:** Grafik tren penurunan beban angkut truk sampah menuju TPST Bantar Gebang serta laporan konversi sampah organik menjadi biomassa larva BSF dan kompos untuk pelaporan capaian **SIPSN KLHK** dan **Jakstrada**.
5. **Manajemen Koperasi *Waste Guardian* & Dana Campuran (*Blended Finance*):** Pemantauan jumlah pemulung yang telah terformalisasi, pencairan dana *avoided tipping-fee* berdasarkan tonase terverifikasi, kontribusi dana EPR/ESG perusahaan FMCG, dan kepatuhan jaminan sosial petugas.
6. **Audit Log & Kepatuhan UU PDP:** Jejak rekam seluruh akses API, status enkripsi tokenisasi, dan laporan audit independen pelindungan data pribadi warga.

---

## 6. Wireframe Antarmuka Sistem (Desktop & Mobile)

### 6.1 Wireframe Dashboard Pemangku Kebijakan Daerah / DLH & Koperasi (Desktop)

![Gambar 3. Wireframe Dashboard Pemangku Kebijakan Daerah / DLH dan Koperasi](visuals_panduan/Gambar3_Wireframe_Dashboard_DLH.png)

*Gambar 3. Wireframe antarmuka desktop ZERO-GRAM GOV untuk Dinas Lingkungan Hidup (DLH) dan pengelola koperasi wilayah.*

**Penjelasan Tata Letak Wireframe Desktop:**
* **Bilah Navigasi Kiri (*Sidebar*):** Memuat 8 modul tata kelola utama dari *Ringkasan Eksekutif KPI* hingga *Kalibrasi Tarif & Fase*, disertai kotak pantau kesehatan sistem regional (*jumlah sensor aktif, persentase sync uptime, dan status koneksi QRIS*).
* **Bilah Filter Wilayah & Ekspor Laporan (Atas):** Memungkinkan pejabat DLH menyaring metrik secara instan dari tingkat Kota Administrasi hingga Kecamatan dan RW, serta mengekspor laporan terstandar untuk evaluasi *Jakstrada* / *SIPSN*.
* **Empat Kartu KPI Utama:** Menampilkan empat indikator keberhasilan pilot secara menonjol (Tonase Diversi TPA, Rata-Rata Reduksi Berat/KK, Tingkat Kemurnian Organik, dan Jumlah KK Layak *Waiver* Perda).
* **Panel Peta Operasional & Grafik Sirkular (Tengah):** Sisi kiri memvisualisasikan status tiap titik RT/RW (*normal, siap angkut ≥80%, offline cache mode*) dan titik hub BSF; sisi kanan menyajikan grafik penurunan berat sampah dari masa kalibrasi (Bulan 1–3) ke masa *reward-first* (Bulan 4–6) beserta komposisi persentase sumber pendanaan gaji *Waste Guardian*.
* **Tabel Antrean Keputusan & SLA (Bawah):** Menampilkan pemicu otomatis sistem (persetujuan *waiver* Perda, *alert* tong hampir penuh, pemantauan *sync offline*, otorisasi gaji koperasi, dan tindak lanjut edukasi kontaminasi) lengkap dengan tombol eksekusi cepat.

### 6.2 Wireframe Aplikasi Mobile Warga & Konsol Petugas *Waste Guardian*

![Gambar 4. Wireframe Aplikasi Mobile Warga dan Konsol Petugas Waste Guardian](visuals_panduan/Gambar4_Wireframe_Mobile_Apps.png)

*Gambar 4. Blueprint wireframe empat layar kunci aplikasi mobile ZERO-GRAM: (a–b) antarmuka warga dan (c–d) konsol operasional Waste Guardian.*

**Penjelasan Tata Letak Wireframe Mobile:**
* **Layar (a) — Warga: Beranda & Scan QRIS:** Menonjolkan pemindai QRIS kamera di tengah layar untuk membuka tutup *Scale-Bin*, panel *Live Counter Timbangan* berangka besar (`420 gram`) beserta status sisa kuota gratis, kotak pengingat penirisan air ala panduan Seoul, dan tombol konfirmasi penguncian tong.
* **Layar (b) — Warga: Progres Baseline, Dompet & Waiver Perda:** Menampilkan bilah capaian reduksi bulanan (`-18.4%` terhadap *baseline*), panel *Dompet Insentif* berisi tombol cairkan *cashback* QRIS dan unduh bukti bebas retribusi Perda DKI No. 1/2024, daftar riwayat setoran, serta kotak *Kendali Privasi Data* sesuai UU PDP.
* **Layar (c) — Guardian: Bantu Kartu Proxy & Inspeksi Kemurnian:** Menyediakan tombol cepat pemindaian kartu NFC/QR Proxy bagi warga lansia di bagian atas, diikuti formulir cek fisik *batch* sampah organik (unggahan foto bukti, daftar periksa bebas plastik/B3/kuras lindi, *dropdown* persentase kemurnian) serta dua tombol aksi tegas (`LOLOS → SIAP BSF` atau `FLAG ISU`).
* **Layar (d) — Guardian: Sinkronisasi Offline, Manifes BSF & Koperasi:** Menampilkan status penarikan log *offline* dari memori ESP32 via *hotspot* petugas, modul pemindaian QR serah terima tonase bersih di fasilitas pengolahan BSF, serta rincian slip pendapatan bulanan transparan dan status aktif BPJS Ketenagakerjaan petugas.
