## KULIKIN v2.8.7 — Metronom Piano Game

Ketukan di Game dan Dengar Contoh menggunakan output audio yang sama dengan Grand Piano, dengan suara klik lebih jelas dan Tes Ketukan. Volume Contoh dan urutan tangan v2.8.6 juga disertakan. Baca `PETUNJUK_METRONOM_v2_8_7.md`.

## KULIKIN v2.8.4 — latihan tanpa loop palsu
- Ode to Joy: tema lengkap 16 birama dari sumber public domain, bukan potongan yang diputar empat kali.
- Semua stage tidak lagi mengulang fragmen secara otomatis; stage selain Ode masih dinyatakan sebagai cuplikan.
- Iringan Ode: gerak empat bagian orkestra dari partitur SATB, bukan nada piano.
- Catatan: ini bukan gerakan 4 Beethoven Symphony No.9 sepanjang 20+ menit.

## KULIKIN v2.8.3 — Kelas Piano Game dengan MP3 string + Dengar Contoh

- **Dengar Contoh** memutar melodi piano lewat sound piano KULIKIN bersama MP3 iringan string; skor tidak dihitung.
- **Mulai game** hanya berbunyi piano saat user memainkan MIDI controller atau tuts layar, sementara iringan MP3 tetap jalan.
- Metronom game dipertegas, volume ketukan bisa dipilih 20–200%.
- Enam stage klasik berupa cuplikan latihan yang diulang menjadi sekitar 48–95 detik, bukan rekaman lengkap karya asli.
- MP3 di `assets/classical-strings/`, dirender dari SoundFont TimGM6mb GPL-2.0; sumber dan lisensi dijelaskan di `PETUNJUK_AUDIO_STRING_DAN_DEMO_v2_8_3.md`.
- Mode 50%, 75%, 100% mengubah playbackRate MP3 dengan pengawetan pitch di browser yang mendukung.

## v2.8.2 — respons MIDI live lebih cepat

Jalur USB MIDI low-latency: tanpa lookahead compressor, attack lebih cepat, pemeriksaan audio buffer Chrome, dan memilih konteks audio yang lebih cepat bila tersedia. Lihat PETUNJUK_LOW_LATENCY_v2_8_2.md.

## KULIKIN v2.8.1

Perbaikan kestabilan suara dan latihan piano. EZkeys mode Web MIDI eksternal sementara nonaktif agar suara browser Concert Grand, Piano Roll, dan preview rekaman dapat dipakai sebagai satu jalur. Volume ketukan 40–200%, ketukan saat dengar bisa dihidupkan/dimatikan, rekam dengan birama (1/1, 2/4, 3/4, 4/4, 6/8), dan enam kelas Piano Game dari Basic hingga Expert dengan petunjuk jari dan string sintesis baru.

Lihat `PETUNJUK_UPDATE_AUDIO_DAN_KELAS_v2_8_1.md`.

KULIKIN v2.7.8: fix preview MIDI rekaman & metronom melalui EZkeys/VST virtual MIDI, re-arm Concert Grand saat kembali ke internal, menjaga fitur lama.

# KULIKIN v2.7.7

- Saat Jeda rekaman MIDI, klik **Dengar rekaman** untuk memeriksa hasil sebelum rekam ulang. Geser garis waktu, mundur 3 detik, kemudian **Rekam dari sini**.
- Tetap mendukung pilihan output Live MIDI: Grand Piano KULIKIN atau MIDI ke EZkeys/VST Windows via loopMIDI (dari v2.7.6). Preview rekaman menggunakan Grand Piano KULIKIN.

# KULIKIN v2.7.6 — Suara EZkeys lewat MIDI Windows

- Sumber suara opsional: Concert Grand KULIKIN (bawaan) atau EZkeys / VST di Windows.
- MIDI lewat Web MIDI Output menuju loopMIDI, kemudian ke EZkeys standalone/DAW.
- Mode eksternal tidak memainkan suara piano internal; scoring Game dan rekaman tetap menerima input controller.
- File EZkeys dan sampel berlisensi tidak disertakan. Baca PETUNJUK_EZKEYS_v2_7_6.md.

# KULIKIN v2.7.5 — MIDI Recording BPM + Piano Game Refresh

* Rekam MIDI langsung dari USB controller dengan BPM (40–240) dan metronom.
* Jeda lalu rekam ulang mulai dari detik pilihan; bagian sebelumnya disimpan.
* 4 ketuk count-in untuk mulai dan punch-in; tempo asli tersimpan di file MIDI dan Piano Roll.
* Piano Game: tampilan lebih hidup, progress lagu, penanda register tangan, efek hit.
* Fitur lain v2.7.4 dipertahankan. Mesin Windows tidak perlu diubah.

Baca `PETUNJUK_REKAM_MIDI_DAN_GAME_v2_7_5.md` untuk pemakaian.

---

## Update v2.7.4 — Piano Game
Label nada (C3, Bb4, F#5, dst.) menempel di ujung bawah setiap falling note, termasuk not pendek. Label lepas di garis tuts dihilangkan. Tidak mengubah logika game dan pengaturan tempo.

KULIKIN v2.7.3

- Piano Game: label not muncul di garis tekan (A, A#, Bb, dst).
- Kecepatan latihan sekarang tampil jelas dan ikut dihitung di arena game.
- Teks petunjuk berikutnya diubah jadi lebih jelas: Tekan: ...

## KULIKIN v2.7.1 — Volume USB MIDI Live

Volume USB MIDI controller diperbesar lewat jalur khusus, default 220%, slider 60–320% dengan pembatas puncak. Hanya tiga file website berubah (`index.html`, `midi-live.js`, `midi-live.css`); seluruh fitur v2.7.0 termasuk Piano Game tetap ada. Lihat `PETUNJUK_VOLUME_MIDI_v2_7_1.md`.

# KULIKIN v2.7.0 — Piano Game MIDI (tambahan)

Piano Roll sekarang mempunyai **Mode Game** seperti permainan not jatuh: impor MIDI → sinkron dengan USB MIDI controller → tekan not sesuai timing untuk mendapatkan skor. Ada penalti saat salah tuts atau melewatkan not, combo, countdown, latihan 50/75/100%, serta latihan 10 detik.

Lihat `PETUNJUK_PIANO_GAME_v2_7_0.md` untuk langkah-langkah. **Semua fitur v2.6.4 tetap ada; mesin Windows tidak berubah.**

---

# KULIKIN v2.6.3 — Sinkronisasi Nada Dasar

**Baru:** eksplorasi Chord Orbit di halaman Piano Studio: 48 jenis chord, dikelompokkan empat kategori, roda animasi 12 pilihan, 17 ejaan nada dasar (12 pitch classes), inversi, dan tuts yang menyorot nada aktif. Bisa didengarkan sebagai chord atau arpeggio dan dikirim ke Studio/Jalur Chord. Tidak menambah sidebar dan tidak menyentuh mesin transkripsi Windows.

Lihat `PETUNJUK_CHORD_ORBIT_v2_6_2.md` untuk penggunaan dan pemasangan.

---

# Riwayat v2.5 — GitHub Pages (pembaruan terdahulu)

Ini **update untuk repo KULIKIN yang sudah ada**, bukan project baru. File Windows sengaja dipisahkan.

## Perubahan v2.5

- **Transkripsi piano**: tombol utama sederhana **Baca Not Piano → Piano Roll**. Saat mesin piano Windows v2.5 aktif di port 8767, analisis memakai model pembaca not piano khusus. Jika belum aktif, aplikasi memakai pembaca piano browser yang sudah ada. Posisi not mengikuti waktu rekaman dalam detik, tidak diratakan ke ketukan BPM. Pilihan teknis lama tetap disimpan untuk kompatibilitas tetapi disembunyikan dari tampilan utama.
- **Bank Lick**: hilangkan pilihan artis/referensi video; generasi frasa lebih terarah (tema → jawaban → perkembangan → resolusi) dengan jeda dan variasi ritme. Iringan drum-bass tetap audio saja, bukan bagian MIDI piano roll.
- **Buku Partitur**: masukkan simbol chord seperti `G`, `Gm`, `G#m7`, `Cmaj9`, `D7/F#` untuk menulis not bertumpuk pada paranada tanpa menggambar satu per satu. Mode fokus layar penuh menampilkan buku, bukan seluruh panel aplikasi.
- Perbaikan dilakukan pada source yang sudah ada. Tidak mengubah data/penyimpanan lama.

## Cara upload

Ekstrak ZIP ke komputer, lalu **upload seluruh isi folder ini** ke root repo GitHub `kulikin`, timpa file dengan nama sama, commit. Jangan upload file ZIP mentah. Setelah GitHub Pages terbit, tekan `Ctrl + Shift + R` dan cek label **v2.6.4**.

Jangan masukkan berkas `*.bat`, `*.py`, atau mesin Windows ke GitHub. Untuk pembacaan PDF partitur via OMR port 8766, pakai Windows OMR yang sudah ada atau paket Windows lengkap v2.5 terpisah. Untuk membaca rekaman piano dengan model khusus, gunakan paket Windows v2.5, yang berjalan di port 8767.

## Catatan penting

Buku Partitur disimpan dalam browser. Sebelum upload besar atau ganti browser, ekspor buku menggunakan **Simpan berkas**.

Transkripsi piano tidak dijamin 100% identik dengan permainan asli; nada bertumpuk, sustain pedal, suara synth, efek, dan not sangat pendek masih bisa salah baca. Mesin model Windows belum diuji menggunakan model terpasang pada PC pengguna. Hasilnya tetap bisa diedit di Piano Roll.


## v2.5.2 – Piano Roll fullscreen dan Concert Grand
- Fullscreen menggunakan browser native fullscreen dan ruang balok not dinamis; tuts tetap di bawah.
- Piano roll memakai sampel akustik Salamander Grand (Yamaha C5) bila unduhan sampel berhasil. Kalau internet/CDN bermasalah tetap memakai sound piano bawaan, tanpa merusak playback.
- Sampel baru diambil dari Tone.js saat sound diaktifkan; koneksi diperlukan pada pemakaian pertama. Setelah itu browser boleh menggunakan cache.
- MIDI tidak menyimpan suara piano; sound piano Suno tidak disalin dan preset internalnya tidak dapat dipastikan.
- Video MP4 dihasilkan oleh engine Windows tersendiri; suara dalam MP4 bisa berbeda dari preview browser.
- Kredit sampel Salamander Grand Piano: Alexander Holm, CC BY 3.0, https://github.com/sfzinstruments/SalamanderGrandPiano. MP3 hosted by Tone.js, https://tonejs.github.io/audio/salamander/.

- Playback Piano Roll memakai penjadwalan suara lebih stabil (Web Audio lookahead 220 ms) dan bus suara yang berhenti saat pause/stop; tidak menjadwalkan ribuan timer sekaligus.


## v2.5.4 — Piano Roll lebih keras

- Volume preview Piano Roll dinaikkan pada mixer audio, bukan hanya pada velocity not.
- Pengatur volume kini terlihat juga dalam fullscreen, tanpa menu tambahan.
- Kompresor untuk puncak chord bertumpuk membantu mengurangi risiko pecah/clipping.
- Perubahan hanya berlaku untuk audio preview Piano Roll; transkripsi, ekspor not dan mesin Windows tidak diubah.
- Jika terlalu keras, geser volume langsung di bagian atas Piano Roll.

## v2.5.5 — Grand Piano atau Electric Piano

- Satu pilihan Sound di toolbar Piano Roll: **Grand Piano** atau **Electric Piano (Rhodes)**.
- Pilihan tersimpan di browser; saat berganti sambil memutar, pemutaran melanjutkan dari posisi yang sama.
- Electric Piano menggunakan sintesis tine original berbasis Web Audio, dengan serangan bell, body hangat, dan tremolo halus. Tidak mengunduh atau meniru sampel komersial Rhodes.
- Grand Piano tetap menggunakan audio sampled Yamaha C5 sebelumnya; jika tidak ada internet, bank piano lama tetap menjadi cadangan.
- Not, transkripsi, timing, ekspor MIDI dan layanan Windows **tidak diubah**. File MIDI tidak mengandung suara instrumen; file video MP4 yang dibuat oleh mesin Windows dapat memakai sound berbeda.


## Sound Concert Hall v2.5.7

Pilihan Piano Roll: Grand Piano, Grand Piano · Concert Hall (Yamaha C5 + stereo room reverb, longer release), dan Electric Piano (Rhodes-style). Playback saja, MIDI tetap sama. Sumber rekaman Salamander CC BY 3.0, atribusi di KREDIT_AUDIO_GRAND_PIANO.txt.


## Pembaruan v2.6.3 — Nada dasar tersambung

- **Nada Dasar** di toolbar Piano Studio, **Nada** di Eksplorasi Chord, dan **Nada Dasar** di Warna Chord memakai satu sumber nada.
- Mengubah salah satu pilihan akan memperbarui dua pilihan lainnya, berikut nama chord, tangga nada, keyboard dan lingkaran chord.
- Penulisan enharmonik (contoh C# dan Db) dipertahankan bila dipilih dari Warna Chord.
- Saat membuka data tersimpan versi lama yang tidak selaras, nada dasar toolbar menjadi acuan.
- Pilihan terakhir tersimpan otomatis; untuk update cukup timpa `index.html` dan `app.js` di GitHub. Tidak perlu memperbarui Windows.


## Pembaruan v2.6.4 — USB MIDI Live

- **Hubungkan MIDI** di Piano Studio (Chrome/Edge desktop pada HTTPS).
- USB MIDI note-on/note-off langsung ke sampel Concert Grand Yamaha C5 (atau piano lokal cadangan), tanpa engine transkripsi/Windows.
- Mendukung velocity, sustain pedal CC64, 48 suara polifonik, deteksi perangkat saat dicolok/dicabut, dan tombol stop semua suara.
- AudioContext diminta dengan `latencyHint: 'interactive'`; suara dipicu langsung dari callback Web MIDI, sedangkan animasi tuts mengikuti frame browser.
- Rekam permainan MIDI, ekspor `.mid` dengan timestamp tidak di-quantize, atau kirim not ke Piano Roll.
- MIDI live tidak mengubah akurasi analisis audio, source lagu, sound Piano Roll, jalur chord, dan penyimpanan lama.
- Angka buffer Web Audio bukan latency total. Uji perangkat asli dibutuhkan.
- Panduan lengkap di `PETUNJUK_USB_MIDI_v2_6_4.md`.

## v2.7.2 — Piano Game fokus dan tempo MIDI
Fullscreen hanya satu arena game dan keyboard; tempo MIDI asli termasuk perubahannya kini terlihat, metronom terpisah, dan miss tidak mengeluarkan not lagu.

### v2.8.5 — Kelas piano dengan MIDI asli
Tujuh file MIDI unggahan tersedia sebagai pilihan kelas; mode latihan Dua Tangan/Kanan/Kiri; tangan pendamping otomatis memainkan track MIDI yang tidak dilatih; metronom Game lebih kencang dengan tombol Tes Ketukan. Lihat `PETUNJUK_LATIHAN_PIANO_v2_8_5.md`.


## v2.8.8
- Tampilan Expert lebih renggang: not pasif dibuat lebih tipis, lebih transparan, dan jendela jatuh adaptif saat not sedang padat.
- Fullscreen Mode Game lebih tinggi: header & panel kelas disembunyikan supaya piano roll naik ke atas, sisanya cukup skor + kontrol + area main.

## v2.8.9 — Timeline bisa digeser
Geser progress bar tepat di atas tuts Piano Game, lalu tekan Lanjut dari posisi pilihan. Game jeda otomatis; skor reset setelah melompat.

## v2.9.0
- Nama not + oktaf pada setiap batang jatuh Piano Roll biasa, termasuk not pendek dan tuts hitam.
- Sound Dengar Contoh disetarakan dengan jalur sampel/velocity dan output soft limiter MIDI live.
- Timeline Piano Game dapat digeser dari v2.8.9.


## v2.9.1 — Piano Roll Smooth Render
- Piano Roll biasa menggambar hanya not yang terlihat di layar, latar statis disimpan di cache, nama not tetap lengkap sampai oktaf.
- Piano Game Expert: kurangi pencarian semua not setiap frame dan batasi refresh status MIDI; timeline geser diterapkan saat jari/mouse dilepas agar tidak patah-patah.
- Volume Dengar Contoh tetap memakai sampel piano dan jalur penguatan v2.9.0, kontrol fullscreen dan metronom tetap tersedia.


## v2.9.2 — Materi Expert Mozart
- Menambahkan Lacrimosa Requiem dari MIDI unggahan, dengan data not lengkap dan file MIDI asli.
- Not identik yang ditumpuk pada waktu bersamaan dihitung satu not agar skor Piano Game tepat.
- Pemisahan tangan diberi label perkiraan karena MIDI ini satu track.
