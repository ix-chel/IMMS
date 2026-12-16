# Panduan visual IMMS

IMMS (Toya Bumi Bersih) membantu tim menjadwalkan dan mencatat perawatan perangkat filtrasi air di cabang pelanggan. Admin menghubungkan cabang dan teknisi lewat jadwal kunjungan. Teknisi memperbarui hasil pekerjaan. Klien dapat membuka profil cabangnya dan menyampaikan masukan yang ditindaklanjuti admin.

Panduan ini merekam simulasi Chrome dengan akun, cabang, dan inventori fiktif di basis data SQLite lokal. Untuk menyiapkan aplikasi sendiri, ikuti [panduan instalasi](INSTALLATION_GUIDE.md).

- [Hak akses web](#hak-akses-web)
- [1. Masuk](#1-masuk)
- [2. Super-admin menyiapkan data master](#2-super-admin-menyiapkan-data-master)
- [3. Admin menugaskan kunjungan](#3-admin-menugaskan-kunjungan)
- [4. Teknisi mengerjakan penugasan](#4-teknisi-mengerjakan-penugasan)
- [5. Klien dan admin menindaklanjuti feedback](#5-klien-dan-admin-menindaklanjuti-feedback)
- [6. Admin menghapus jadwal uji](#6-admin-menghapus-jadwal-uji)
- [QR dan laporan maintenance](#qr-dan-laporan-maintenance)

## Hak akses web

| Peran | Jadwal maintenance | Akses operasional dan data |
| --- | --- | --- |
| `super-admin` | Buat, lihat, edit, dan hapus seluruh jadwal. | Kelola perusahaan, cabang, akun, inventori, dan QR. Moderasi feedback lintas perusahaan. |
| `admin` | Buat, lihat, edit, dan hapus seluruh jadwal. | Buat dan edit perusahaan. Kelola cabang, QR filter, dan inventori. Pengelolaan akun, QR cabang, dan moderasi feedback mengikuti cakupan perusahaan admin. |
| `technician` | Lihat dan edit jadwal yang ditugaskan ke akun sendiri. | Baca inventori dan ubah stok item yang sudah terkait cabang. Kebijakan juga mengizinkan tambah inventori, tetapi formulir web terkendala pilihan cabang. Dapat mengirim feedback bila terhubung ke perusahaan. |
| `client` | Menu dan rute jadwal tidak tersedia. | Lihat detail cabang perusahaannya melalui tautan atau QR yang sesuai. Kirim, baca, dan hapus feedback sendiri. Balasan dan status ditangani admin. |

Akses di atas mengikuti [rute web](routes/web.php) dan [kebijakan akses](app/Policies). Pendaftaran mandiri tidak menetapkan peran atau perusahaan secara otomatis. Akun demo pada panduan ini sudah memiliki peran dan asosiasi perusahaan yang diperlukan.

## 1. Masuk

Buka halaman **Masuk**, isi email dan kata sandi akun, lalu klik **Masuk**. Nama dan peran aktif tampil di aplikasi. Angka dan grafik pada dashboard menggunakan data contoh yang didefinisikan di [kode dashboard](resources/js/pages/dashboard.tsx). Gunakan daftar pada modul terkait untuk memeriksa hasil tindakan demo. [Lihat dashboard super-admin](docs/images/alur-kerja/02-super-admin-dashboard.png).

![Formulir masuk IMMS](docs/images/alur-kerja/01-masuk.png)

## 2. Super-admin menyiapkan data master

1. Buka **Pengguna & Akses** untuk memeriksa peran dan perusahaan akun. Di simulasi, Arif adalah admin, Dimas teknisi, dan Sari klien.
2. Dari **Perusahaan**, tambahkan perusahaan. Setelah menyimpan, aplikasi membuka formulir tambah cabang dengan perusahaan tersebut sudah terpilih. Isi formulir jika ingin sekaligus membuat cabang.
3. Dari daftar perusahaan, buka **Edit** untuk memperbarui data. Simulasi menambahkan kata “Barat” pada nama perusahaan uji, lalu menghapus perusahaan tersebut melalui konfirmasi **Ya, Hapus**. Penghapusan perusahaan tersedia bagi super-admin.
4. Jalankan alur jadwal seperti pada langkah 3–6. Super-admin juga berhasil membuat, membuka, mengubah catatan, dan menghapus jadwal uji terpisah untuk teknisi pembanding.

![Super-admin memeriksa akun dan peran](docs/images/alur-kerja/02-super-admin-pengguna.png)

![Perusahaan uji setelah perubahan nama](docs/images/alur-kerja/03-super-admin-perusahaan.png)

## 3. Admin menugaskan kunjungan

1. Masuk sebagai admin, buka **Jadwal Maintenance**, lalu pilih **Tambah Jadwal**.
2. Pilih **Cabang Demo Kemayoran**, tetapkan **Dimas Teknisi**, isi waktu kunjungan, dan masukkan instruksi pemeriksaan tekanan air serta penggantian cartridge. Pemilihan teknisi bersifat opsional ketika jadwal dibuat. Tetapkan teknisi agar jadwal muncul di akunnya.
3. Simpan dan pastikan kartu kunjungan muncul dengan status **Terjadwal**. Daftar admin juga memperlihatkan **Cabang Demo Pembanding**. Gunakan filter cabang, teknisi, status, atau rentang tanggal untuk menyaring daftar.
4. Buka **Edit Jadwal** untuk mengubah penugasan, waktu, catatan, atau status, lalu simpan. Pada simulasi, admin menambahkan catatan setelah pekerjaan diselesaikan teknisi.

Pada browser dengan zona waktu Asia/Jakarta, daftar menampilkan pukul 16.00 untuk jadwal yang diisi pukul 09.00. Aplikasi menyimpan waktu formulir sebagai UTC dan menampilkan waktu kartu dalam zona waktu browser.

![Admin mengisi jadwal dan memilih teknisi](docs/images/alur-kerja/04-admin-buat-jadwal.png)

![Daftar jadwal admin menampilkan dua penugasan](docs/images/alur-kerja/05-admin-daftar-jadwal.png)

## 4. Teknisi mengerjakan penugasan

1. Masuk sebagai Dimas, lalu buka **Jadwal Maintenance**. Daftar menampilkan kunjungan Kemayoran. Penugasan milik teknisi pembanding tidak muncul dan tautan editnya ditolak.
2. Buka **Edit Jadwal**. Untuk menandai pekerjaan selesai, pilih **Selesai**, isi waktu selesai aktual dan catatan hasil, lalu simpan. Periksa kembali status pada kartu jadwal.
3. Buka **Inventori Sparepart**, cari **Cartridge Sedimen Demo**, lalu pilih **Edit Stok**. Simulasi menyimpan pengurangan stok dari 12 menjadi 11 pcs pada item yang sudah terkait ke cabang.

Tombol **Tambah Jadwal** dan ikon hapus dapat muncul di layar teknisi. Rute pembuatan dan penghapusan jadwal dibatasi ke admin dan super-admin. Untuk inventori, formulir tambah hanya menawarkan **Gudang Pusat ( Umum )** pada pengujian, sedangkan server mewajibkan cabang. [Lihat validasi pada browser](docs/images/alur-kerja/15-inventori-validasi-cabang.png).

![Teknisi melihat jadwal yang ditugaskan ke akunnya](docs/images/alur-kerja/06-teknisi-jadwal-ditugaskan.png)

![Teknisi mengisi waktu dan catatan penyelesaian](docs/images/alur-kerja/07-teknisi-selesaikan-jadwal.png)

![Teknisi mengubah stok cartridge menjadi 11 pcs](docs/images/alur-kerja/08-teknisi-edit-inventori.png)

## 5. Klien dan admin menindaklanjuti feedback

1. Masuk sebagai Sari. Buka tautan atau pindai QR cabang aktif milik perusahaannya. Simulasi membuka tautan QR Kemayoran di browser dan diarahkan ke profil cabang. Akses jadwal dan detail cabang perusahaan lain menghasilkan HTTP 403.
2. Dari dashboard, pilih **Kirim Feedback**. Pilih Kemayoran, pilih kategori **Saran Perbaikan**, isi pesan tentang tekanan air, lalu kirim. Buka **Feedback & Tiket** untuk melihat kiriman tersebut.
3. Masuk sebagai Arif, buka **Feedback & Tiket**, lalu pilih ikon **Tanggapi feedback**. Pilih status **Selesai**, masukkan balasan, dan simpan.
4. Kembali sebagai Sari. Pilih ikon **Lihat detail feedback** untuk membaca balasan dan status. Simulasi kemudian menghapus tiket uji dari daftar klien melalui ikon **Hapus feedback** dan konfirmasi **Ya, Hapus**. Klien tidak dapat membuka formulir moderasi.

![Klien melihat profil cabang setelah membuka tautan QR](docs/images/alur-kerja/09-klien-detail-cabang.png)

![Klien mengisi formulir feedback cabang](docs/images/alur-kerja/10-klien-kirim-feedback.png)

![Admin mengisi balasan dan status penanganan](docs/images/alur-kerja/11-admin-tanggapi-feedback.png)

![Klien membaca balasan dan status feedback](docs/images/alur-kerja/12-klien-baca-balasan.png)

## 6. Admin menghapus jadwal uji

Dari **Jadwal Maintenance**, pilih ikon **Hapus jadwal** pada kartu Kemayoran. Cocokkan nama cabang di dialog, lalu pilih **Ya, Hapus**. Buka kembali daftar untuk memastikan kartu Kemayoran sudah hilang dan jadwal pembanding masih tampil. Untuk menjadikan jadwal batal tanpa menghapus riwayatnya, pilih status **Dibatalkan** melalui **Edit Jadwal**.

![Admin mengonfirmasi penghapusan jadwal Kemayoran](docs/images/alur-kerja/13-admin-konfirmasi-hapus-jadwal.png)

![Daftar setelah penghapusan hanya menampilkan jadwal pembanding](docs/images/alur-kerja/14-admin-jadwal-terhapus.png)

## QR dan laporan maintenance

- **QR Cabang** digunakan sebagai pintu masuk ke detail lokasi. Dari **Cabang & Toko**, buka detail cabang lalu pilih **QR Cabang**. Pada demo, admin membuka daftar QR yang sudah disiapkan di basis data dan berhasil mengunduh label PNG. Klien membuka tautan dari kode yang sama. [Lihat daftar QR di browser](docs/images/alur-kerja/16-admin-qr-cabang.png).
- **QR Code Filter** menghubungkan sebuah unit inventori bertipe filter dengan cabang. Admin berhasil membuat kode untuk cartridge demo, membuka detailnya, dan menghapus kode uji. Rute edit mengembalikan HTTP 500 karena halaman edit tidak tersedia. [Lihat daftar QR filter di browser](docs/images/alur-kerja/18-admin-qr-filter.png).
- **Laporan Maintenance** ditujukan untuk mendokumentasikan kondisi perangkat, penggantian filter, dan foto pekerjaan. Super-admin dapat membuka formulir dari menu di dalam aplikasi. Membuka URL formulir langsung menghasilkan HTTP 500 pada build lokal. Pengiriman formulir juga menghasilkan HTTP 500 karena controller memanggil metode `submitReport()` yang tidak tersedia pada service. Teknisi dan admin menerima HTTP 403 saat membuka rute pembuatan laporan. [Lihat formulir laporan](docs/images/alur-kerja/17-formulir-laporan.png).
