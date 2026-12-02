# CRUD dengan JavaScript

Aplikasi CRUD data mahasiswa menggunakan **Node.js + SQLite + Fetch API**.
Backend berupa REST API, frontend berupa halaman tunggal yang berkomunikasi lewat `fetch`.
Tanpa framework dan tanpa `npm install` (memakai modul bawaan `node:http` dan `node:sqlite`).

## REST API
| Method | Endpoint              | Fungsi              |
|--------|-----------------------|---------------------|
| GET    | `/api/mahasiswa`      | Read – semua data   |
| GET    | `/api/mahasiswa/:id`  | Read – satu data    |
| POST   | `/api/mahasiswa`      | Create              |
| PUT    | `/api/mahasiswa/:id`  | Update              |
| DELETE | `/api/mahasiswa/:id`  | Delete              |

## Struktur
```
javascript/
├── server.js        # server HTTP + REST API + SQLite
├── package.json
├── public/
│   ├── index.html
│   ├── app.js       # logika CRUD di sisi browser (fetch)
│   └── style.css
└── data.sqlite      # dibuat otomatis saat pertama kali dijalankan
```

## Cara Menjalankan
Syarat: **Node.js 22.5 atau lebih baru**.

```bash
cd javascript
node server.js
```

Buka <http://localhost:8003> di browser.
