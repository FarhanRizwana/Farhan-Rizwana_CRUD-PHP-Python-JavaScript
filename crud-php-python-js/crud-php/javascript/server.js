// CRUD Mahasiswa - Node.js (tanpa framework) + SQLite bawaan Node (node:sqlite)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 8003;
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---------- Database ----------
const db = new DatabaseSync(path.join(__dirname, 'data.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS mahasiswa (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  nim     TEXT NOT NULL UNIQUE,
  nama    TEXT NOT NULL,
  jurusan TEXT NOT NULL,
  email   TEXT NOT NULL
)`);

// ---------- Helper ----------
function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('JSON tidak valid'));
      }
    });
    req.on('error', reject);
  });
}

function clean(body) {
  const out = {};
  for (const k of ['nim', 'nama', 'jurusan', 'email']) {
    out[k] = String(body[k] ?? '').trim();
  }
  return out;
}

function validate(d) {
  const e = {};
  if (!/^[0-9]{5,15}$/.test(d.nim)) e.nim = 'NIM wajib diisi (5-15 digit angka).';
  if (!d.nama) e.nama = 'Nama wajib diisi.';
  if (!d.jurusan) e.jurusan = 'Jurusan wajib diisi.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) e.email = 'Format email tidak valid.';
  return e;
}

// ---------- REST API: /api/mahasiswa ----------
async function handleApi(req, res, id) {
  try {
    // READ (semua)
    if (req.method === 'GET' && id === null) {
      const rows = db.prepare('SELECT * FROM mahasiswa ORDER BY id DESC').all();
      return sendJson(res, 200, rows);
    }
    // READ (satu)
    if (req.method === 'GET') {
      const row = db.prepare('SELECT * FROM mahasiswa WHERE id = ?').get(id);
      return row ? sendJson(res, 200, row) : sendJson(res, 404, { error: 'Data tidak ditemukan.' });
    }
    // CREATE
    if (req.method === 'POST' && id === null) {
      const d = clean(await readBody(req));
      const errors = validate(d);
      if (Object.keys(errors).length) return sendJson(res, 422, { errors });
      const info = db
        .prepare('INSERT INTO mahasiswa (nim, nama, jurusan, email) VALUES (?, ?, ?, ?)')
        .run(d.nim, d.nama, d.jurusan, d.email);
      return sendJson(res, 201, { id: Number(info.lastInsertRowid), ...d });
    }
    // UPDATE
    if (req.method === 'PUT' && id !== null) {
      const d = clean(await readBody(req));
      const errors = validate(d);
      if (Object.keys(errors).length) return sendJson(res, 422, { errors });
      const info = db
        .prepare('UPDATE mahasiswa SET nim = ?, nama = ?, jurusan = ?, email = ? WHERE id = ?')
        .run(d.nim, d.nama, d.jurusan, d.email, id);
      if (info.changes === 0) return sendJson(res, 404, { error: 'Data tidak ditemukan.' });
      return sendJson(res, 200, { id, ...d });
    }
    // DELETE
    if (req.method === 'DELETE' && id !== null) {
      const info = db.prepare('DELETE FROM mahasiswa WHERE id = ?').run(id);
      if (info.changes === 0) return sendJson(res, 404, { error: 'Data tidak ditemukan.' });
      return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { error: 'Method tidak didukung.' });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return sendJson(res, 422, { errors: { nim: 'NIM sudah terdaftar.' } });
    }
    return sendJson(res, 400, { error: err.message });
  }
}

// ---------- File statis ----------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

// ---------- Server ----------
const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const m = pathname.match(/^\/api\/mahasiswa(?:\/(\d+))?\/?$/);
  if (m) return handleApi(req, res, m[1] ? Number(m[1]) : null);
  serveStatic(req, res, pathname);
});

server.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
