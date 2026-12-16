# Panduan Instalasi Manual TBB App

## Persyaratan Sistem
- PHP 8.4
- Composer
- Node.js 22
- NPM atau Yarn
- MySQL 8.0 untuk setup lokal di bawah. Produksi memakai PostgreSQL 16.
- Git

## Langkah-langkah Instalasi

### 1. Persiapan Awal
1. Pastikan semua persyaratan sistem sudah terinstal
2. Buka terminal/command prompt
3. Buat folder baru untuk project:
   ```bash
   mkdir tbb-app
   cd tbb-app
   ```

### 2. Mengunduh Kode Sumber
1. Clone repository:
   ```bash
   git clone [URL_REPOSITORY] .
   ```
   Atau download ZIP dari repository dan ekstrak ke folder project

### 3. Konfigurasi Backend (Laravel)
1. Masuk ke folder project:
   ```bash
   cd tbb-app
   ```

2. Install dependensi PHP:
   ```bash
   composer install
   ```

3. Salin file .env:
   ```bash
   cp .env.example .env
   ```

4. Buat database baru di MySQL:
   - Buka phpMyAdmin atau MySQL client
   - Buat database baru dengan nama `tbb_app`
   - Atau gunakan perintah:
     ```sql
     CREATE DATABASE tbb_app;
     ```

5. Konfigurasi file .env:
   - Buka file .env dengan text editor
   - Sesuaikan pengaturan database:
     ```
     DB_CONNECTION=mysql
     DB_HOST=127.0.0.1
     DB_PORT=3306
     DB_DATABASE=tbb_app
     DB_USERNAME=root
     DB_PASSWORD=
     ```
   - Sesuaikan pengaturan email:
     ```
     MAIL_MAILER=smtp
     MAIL_HOST=smtp.gmail.com
     MAIL_PORT=587
     MAIL_USERNAME=your-email@gmail.com
     MAIL_PASSWORD=your-app-password
     MAIL_ENCRYPTION=tls
     MAIL_FROM_ADDRESS=your-email@gmail.com
     MAIL_FROM_NAME="${APP_NAME}"
     ```

6. Generate application key:
   ```bash
   php artisan key:generate
   ```

7. Jalankan migrasi database:
   ```bash
   php artisan migrate
   ```

8. Inisialisasi role dan permission, lalu buat akun super-admin:
   ```bash
   php artisan db:seed
   php artisan imms:create-super-admin <email>
   ```
   Masukkan kata sandi unik melalui prompt. Untuk data demo lokal, jalankan `php artisan db:seed --class=DemoDataSeeder`.

9. Buat symbolic link untuk storage:
   ```bash
   php artisan storage:link
   ```

### 4. Konfigurasi Frontend (React)
1. Masuk ke folder frontend:
   ```bash
   cd frontend
   ```

2. Install dependensi Node.js:
   ```bash
   npm install
   # atau
   yarn install
   ```

3. Salin file .env:
   ```bash
   cp .env.example .env
   ```

4. Konfigurasi file .env frontend:
   - Buka file .env dengan text editor
   - Sesuaikan URL backend:
     ```
     VITE_API_URL=http://localhost:8000
     ```

### 5. Menjalankan Aplikasi
1. Jalankan backend (Laravel):
   ```bash
   # Di folder utama project
   php artisan serve
   ```

2. Jalankan frontend (React):
   ```bash
   # Di folder frontend
   npm run dev
   # atau
   yarn dev
   ```

3. Buka browser dan akses:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:8000

### 6. Akses Aplikasi
1. Buka http://localhost:5173 di browser
2. Masuk dengan email dan kata sandi yang digunakan saat membuat akun super-admin.

## Troubleshooting

### Masalah Umum dan Solusi

1. Error "Class not found"
   ```bash
   composer dump-autoload
   ```

2. Error database connection
   - Periksa pengaturan database di .env
   - Pastikan MySQL berjalan
   - Periksa username dan password database

3. Error storage link
   ```bash
   php artisan storage:link --force
   ```

4. Error npm install
   ```bash
   npm cache clean --force
   npm install
   ```

5. Error CORS
   - Pastikan URL di .env frontend sesuai dengan backend
   - Periksa konfigurasi CORS di backend

### Kontak Bantuan
Jika mengalami masalah, silakan hubungi:
- Email: support@tbb.com
- WhatsApp: +62xxx-xxxx-xxxx

## Catatan Penting
1. Gunakan kata sandi unik saat membuat akun super-admin
2. Backup database secara berkala
3. Pastikan server memenuhi persyaratan sistem
4. Gunakan environment production untuk deployment
5. Selalu update dependensi ke versi terbaru yang stabil

## Panduan Deployment Website

Produksi menggunakan PHP 8.4, PostgreSQL 16, dan Redis 7. Gunakan artefak CI dari branch `IMMS-App`. Ikuti [panduan deployment produksi](DEPLOYMENT.md) untuk menyiapkan server, memverifikasi artefak, menjalankan smoke test, dan menguji rollback di staging.
