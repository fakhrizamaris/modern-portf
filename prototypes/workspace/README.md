# Prototipe ruang kerja Fakhri

Jalankan dari folder ini dengan Node.js, npm dan Python 3.

```sh
npm ci
npm run build
npm start
```

Buka http://127.0.0.1:4389/ di browser.

- Prototipe menggunakan tema gelap. Gambar aplikasi mengikuti warna aslinya.
- Gulir dari meja ke laptop, lalu iPhone dan pengalaman. Gulir kembali untuk membalik urutannya. Klik perangkat untuk langsung menuju posisi yang sesuai. Saat beralih antara laptop dan iPhone, kamera menyelesaikan gerakannya meski guliran berhenti. Ambang gulir naik dan turun dibedakan agar gerakan kecil pada trackpad tidak memicu perpindahan berulang. Untuk layar dengan tinggi maksimal 550 piksel atau pengaturan pengurangan gerak, gunakan tombol perangkat tanpa animasi gulir panjang.
- Pilih Sebelumnya dan Berikutnya atau gunakan tombol panah kiri dan kanan untuk mengganti proyek pada perangkat. Escape atau Kembali ke meja mengembalikan tampilan awal.
- Di bagian Proyek, pilih nama untuk melihat pratinjau. Pada layar hingga 900 piksel detail terbuka di bawah judul. Klik gambar untuk memperbesar, lalu tekan Escape atau pilih Tutup.
- Klik prisma untuk membaca hasil evaluasi ML. Klik kopi dan seret sendok atau gunakan panah keyboard. Suara denting mengikuti gerakan di tepi cangkir.
- Tampilan proyek menggunakan tangkapan layar lokal, bukan aplikasi yang berjalan di dalam perangkat. Formulir dan CV mengikuti mockup Stitch. Terjemahan masih sebagian.

Model Blender prototype-04 terdiri dari 14.212 segitiga dan 28 mesh. Jalankan lightweight.py di folder sumber dengan Blender 5.1 untuk mengekspor ulang. Salin desk.glb hasil ekspor ke folder ini. Layar tambahan di screens/ dimuat sesuai pilihan. WebGL memakai batas 2,1 juta piksel, bayangan statis dan rendering sesuai kebutuhan. Uji performa pada ponsel fisik sebelum rilis.

## Pencahayaan studio

Modul studio.js menyiapkan pantulan dari panel cahaya virtual dalam satu peta lingkungan PMREM beresolusi 128 piksel per sisi. Bayangan kontak meja, kilau alas prisma, dan tekstur kopi dibuat sekali saat pemuatan. Tidak ada unduhan HDR tambahan. Posisi bayangan kontak mengikuti koordinat model prototype-04. Jika tata letak Blender berubah, sesuaikan deskFinish() dan dimensi proyeksi UV. Saat kamera mendekat, main.js menurunkan intensitas pantulan layar agar teks tetap terbaca.
