# Praktikum CRUD: PHP, Python, dan JavaScript

Tiga aplikasi **CRUD (Create, Read, Update, Delete)** untuk data mahasiswa dengan tabel dan fitur yang sama,
tetapi ditulis dalam tiga bahasa berbeda. Semuanya memakai **SQLite**, sehingga tidak perlu menginstal MySQL.

| Bahasa     | Teknologi                          | Folder        | Port |
|------------|------------------------------------|---------------|------|
| PHP        | PHP + PDO + SQLite                 | [`php/`](php) | 8001 |
| Python     | Flask + SQLite                     | [`python/`](python) | 8002 |
| JavaScript | Node.js + SQLite + Fetch API (REST)| [`javascript/`](javascript) | 8003 |

## Skema Tabel `mahasiswa`
| Kolom   | Tipe    | Keterangan                    |
|---------|---------|-------------------------------|
| id      | INTEGER | Primary key, auto increment   |
| nim     | TEXT    | Unik, 5–15 digit angka        |
| nama    | TEXT    | Wajib diisi                   |
| jurusan | TEXT    | Wajib diisi                   |
| email   | TEXT    | Wajib diisi, format email valid |

## Cara Menjalankan

**PHP** (butuh PHP 8.1+ dengan `pdo_sqlite`)
```bash
cd php
php -S localhost:8001
```

**Python** (butuh Python 3.9+)
```bash
cd python
pip install -r requirements.txt
python app.py
```

**JavaScript** (butuh Node.js 22.5+)
```bash
cd javascript
node server.js
```

Database `data.sqlite` dibuat otomatis saat aplikasi pertama kali dijalankan.

## Tangkapan Layar

### PHP
| Daftar (Read + Delete) | Tambah (Create) | Ubah (Update) |
|---|---|---|
| ![PHP daftar](screenshots/php-1-daftar.png) | ![PHP tambah](screenshots/php-2-tambah.png) | ![PHP ubah](screenshots/php-3-ubah.png) |

### Python
| Daftar (Read + Delete) | Tambah (Create) | Ubah (Update) |
|---|---|---|
| ![Python daftar](screenshots/python-1-daftar.png) | ![Python tambah](screenshots/python-2-tambah.png) | ![Python ubah](screenshots/python-3-ubah.png) |

### JavaScript
| Daftar + form tambah | Mode ubah |
|---|---|
| ![JS daftar](screenshots/js-1-daftar.png) | ![JS ubah](screenshots/js-2-ubah.png) |

## Hasil Pengujian
Setiap operasi diuji lewat HTTP pada ketiga aplikasi:

- Create 4 data berhasil
- Validasi input kosong atau tidak valid ditolak
- NIM ganda ditolak
- Update data berhasil
- Delete data berhasil
