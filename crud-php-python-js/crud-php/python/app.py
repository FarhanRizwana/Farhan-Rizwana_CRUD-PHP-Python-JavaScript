import os
import re
import sqlite3

from flask import (Flask, flash, g, redirect, render_template, request,
                   url_for)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "data.sqlite")

app = Flask(__name__)
app.secret_key = "praktikum-crud-python"  # untuk flash message


# ---------- Database (SQLite) ----------
def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DATABASE)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_exc):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    with sqlite3.connect(DATABASE) as conn:
        conn.execute(
            """CREATE TABLE IF NOT EXISTS mahasiswa (
                   id      INTEGER PRIMARY KEY AUTOINCREMENT,
                   nim     TEXT NOT NULL UNIQUE,
                   nama    TEXT NOT NULL,
                   jurusan TEXT NOT NULL,
                   email   TEXT NOT NULL
               )"""
        )


# ---------- Helper ----------
FIELDS = ("nim", "nama", "jurusan", "email")


def read_form():
    return {k: request.form.get(k, "").strip() for k in FIELDS}


def validate(d):
    errors = {}
    if not re.fullmatch(r"[0-9]{5,15}", d["nim"]):
        errors["nim"] = "NIM wajib diisi (5-15 digit angka)."
    if not d["nama"]:
        errors["nama"] = "Nama wajib diisi."
    if not d["jurusan"]:
        errors["jurusan"] = "Jurusan wajib diisi."
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", d["email"]):
        errors["email"] = "Format email tidak valid."
    return errors


# ---------- Routes ----------
@app.route("/")
def index():  # READ
    rows = get_db().execute("SELECT * FROM mahasiswa ORDER BY id DESC").fetchall()
    return render_template("index.html", rows=rows)


@app.route("/tambah", methods=["GET", "POST"])
def tambah():  # CREATE
    form, errors = {k: "" for k in FIELDS}, {}
    if request.method == "POST":
        form = read_form()
        errors = validate(form)
        if not errors:
            try:
                db = get_db()
                db.execute(
                    "INSERT INTO mahasiswa (nim, nama, jurusan, email) VALUES (?, ?, ?, ?)",
                    [form[k] for k in FIELDS],
                )
                db.commit()
                flash("Data berhasil ditambahkan.", "ok")
                return redirect(url_for("index"))
            except sqlite3.IntegrityError:
                errors["nim"] = "NIM sudah terdaftar."
    return render_template("form.html", title="Tambah Data Mahasiswa",
                           form=form, errors=errors)


@app.route("/ubah/<int:id>", methods=["GET", "POST"])
def ubah(id):  # UPDATE
    db = get_db()
    row = db.execute("SELECT * FROM mahasiswa WHERE id = ?", [id]).fetchone()
    if row is None:
        flash("Data tidak ditemukan.", "err")
        return redirect(url_for("index"))

    form, errors = {k: row[k] for k in FIELDS}, {}
    if request.method == "POST":
        form = read_form()
        errors = validate(form)
        if not errors:
            try:
                db.execute(
                    "UPDATE mahasiswa SET nim=?, nama=?, jurusan=?, email=? WHERE id=?",
                    [form[k] for k in FIELDS] + [id],
                )
                db.commit()
                flash("Data berhasil diperbarui.", "ok")
                return redirect(url_for("index"))
            except sqlite3.IntegrityError:
                errors["nim"] = "NIM sudah terdaftar."
    return render_template("form.html", title="Ubah Data Mahasiswa",
                           form=form, errors=errors)


@app.route("/hapus/<int:id>", methods=["POST"])
def hapus(id):  # DELETE
    db = get_db()
    db.execute("DELETE FROM mahasiswa WHERE id = ?", [id])
    db.commit()
    flash("Data berhasil dihapus.", "ok")
    return redirect(url_for("index"))


init_db()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8002, debug=True)
