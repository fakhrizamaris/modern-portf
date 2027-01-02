# Portofolio Fakhri

Gunakan Node.js 24 dan npm. Jalankan `npm ci`, salin `.env.example` ke `.env.local` jika belum ada, lalu jalankan `npm run dev`. Untuk pratinjau produksi, jalankan `npm run build` lalu `npm start`.

- Halaman utama tersedia pada /id dan /en. Indeks mendukung /id/projects?focus=ml dan halaman detail mengikuti pola /id/projects/fruch.
- Data asli ada di data/projects.json dan data/certificates.json. Pemetaan slug, ringkasan, dan pengalaman ada di data/portfolio.ts.
- Komponen di components/portfolio memuat scene.js terpisah saat pembuka terlihat. Aset ada di public/workspace. Jika mode pengurangan gerak, hemat data atau WebGL tidak tersedia, gunakan tautan filter di bawah poster. Kode aplikasi tidak memerlukan folder prototypes.
- Simpan hanya PDF publik yang telah ditinjau di public/cv/Fakhri_Djamaris_CV.pdf. Alias /cv dan /resume.pdf, serta /cv/download, mengacu pada berkas ini. Build ulang setiap kali PDF diganti. Jangan sertakan dokumen master dalam paket publik.

## Pesan

Isi GMAIL_USER dan GMAIL_APP_PASSWORD di server saja. Gunakan sandi aplikasi Gmail. Tetapkan variabel yang sama pada environment deployment yang relevan. Jangan menambahkan kredensial ke Git. Alamat penerima tetap berada di app/api/contact/route.ts. Hanya pesan utama yang dikirim. Email pengunjung menjadi Reply-To.

Jika konfigurasi belum ada, API mengembalikan 503 dan formulir menyimpan draf selama halaman tetap terbuka. Pembatasan lokal memakai memori proses. Untuk produksi multi-instance, tambahkan aturan rate limit di reverse proxy atau platform hosting. Pastikan header IP yang dipakai memang dikelola proxy. Uji penerimaan pada inbox tujuan sebelum rilis publik.

## Pemeriksaan

- `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- `node --test tests/contact.test.mjs` memakai SMTP loopback selama tes. Tidak membutuhkan akun Gmail.
- `node --test tests/public.test.mjs` memeriksa PDF, sitemap dan halaman pada server lokal yang aktif. Gunakan PORT bila server tidak memakai 3000.
- Pastikan konten dan unduhan CV bisa diakses tanpa WebGL. Coba filter, studi kasus, kirim pesan dari proyek, navigasi keyboard, zoom dan gulir balik pada desktop serta ponsel.
