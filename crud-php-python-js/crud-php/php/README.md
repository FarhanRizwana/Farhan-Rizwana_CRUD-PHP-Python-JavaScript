# CRUD dengan PHP

Aplikasi CRUD data mahasiswa menggunakan **PHP + PDO + SQLite** (tanpa framework).

## Fitur
- **Create** – tambah mahasiswa baru (validasi NIM, nama, jurusan, email)
- **Read** – daftar seluruh mahasiswa
- **Update** – ubah data mahasiswa
- **Delete** – hapus data (dengan konfirmasi)

## Struktur
```
php/
├── index.php   # controller + view (semua logika CRUD)
├── style.css   # tampilan
└── data.sqlite # dibuat otomatis saat pertama kali dijalankan
```

## Cara Menjalankan
Syarat: PHP 8.1+ dengan ekstensi `pdo_sqlite`.

```bash
cd php
php -S localhost:8001
```

Buka <http://localhost:8001> di browser.

> Jika memakai XAMPP/Laragon, letakkan folder `php` di `htdocs`/`www` lalu aktifkan ekstensi `pdo_sqlite` di `php.ini`.
