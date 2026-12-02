# CRUD dengan Python

Aplikasi CRUD data mahasiswa menggunakan **Python + Flask + SQLite**.

## Fitur
- **Create** – `/tambah`
- **Read** – `/` (daftar mahasiswa)
- **Update** – `/ubah/<id>`
- **Delete** – `/hapus/<id>` (POST, dengan konfirmasi)

## Struktur
```
python/
├── app.py              # routing + akses database
├── requirements.txt
├── templates/          # base.html, index.html, form.html (Jinja2)
├── static/style.css
└── data.sqlite         # dibuat otomatis saat pertama kali dijalankan
```

## Cara Menjalankan
```bash
cd python
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Buka <http://127.0.0.1:8002> di browser.
