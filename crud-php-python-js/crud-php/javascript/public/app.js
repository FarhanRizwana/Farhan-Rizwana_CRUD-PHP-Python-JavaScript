const API = '/api/mahasiswa';
const FIELDS = ['nim', 'nama', 'jurusan', 'email'];

const $ = (id) => document.getElementById(id);
const form = $('form');
let students = [];

// ---------- Tampilan ----------
function showAlert(message, type = 'ok') {
  const el = $('alert');
  el.innerHTML = '';
  const div = document.createElement('div');
  div.className = `alert ${type}`;
  div.textContent = message;
  el.appendChild(div);
  setTimeout(() => (el.innerHTML = ''), 4000);
}

function showErrors(errors = {}) {
  document.querySelectorAll('[data-error]').forEach((el) => {
    el.textContent = errors[el.dataset.error] || '';
  });
}

function resetForm() {
  form.reset();
  $('id').value = '';
  $('form-title').textContent = 'Tambah Data Mahasiswa';
  $('cancel-btn').hidden = true;
  showErrors();
}

function startEdit(student) {
  $('id').value = student.id;
  FIELDS.forEach((f) => ($(f).value = student[f]));
  $('form-title').textContent = 'Ubah Data Mahasiswa';
  $('cancel-btn').hidden = false;
  showErrors();
  form.scrollIntoView({ behavior: 'smooth' });
}

function cell(text) {
  const td = document.createElement('td');
  td.textContent = text; // textContent -> aman dari XSS
  return td;
}

function render() {
  $('list-title').textContent = `Daftar Mahasiswa (${students.length})`;
  const tbody = $('tbody');
  tbody.innerHTML = '';

  if (!students.length) {
    const tr = document.createElement('tr');
    const td = cell('Belum ada data.');
    td.colSpan = 6;
    td.className = 'empty';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  students.forEach((s, i) => {
    const tr = document.createElement('tr');
    tr.append(cell(i + 1), cell(s.nim), cell(s.nama), cell(s.jurusan), cell(s.email));

    const actions = document.createElement('td');
    actions.className = 'actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn small secondary';
    editBtn.textContent = 'Ubah';
    editBtn.onclick = () => startEdit(s);

    const delBtn = document.createElement('button');
    delBtn.className = 'btn small danger';
    delBtn.textContent = 'Hapus';
    delBtn.style.marginLeft = '6px';
    delBtn.onclick = () => remove(s);

    actions.append(editBtn, delBtn);
    tr.appendChild(actions);
    tbody.appendChild(tr);
  });
}

// ---------- CRUD ----------
async function load() {
  // READ
  const res = await fetch(API);
  students = await res.json();
  render();
}

async function save(e) {
  // CREATE / UPDATE
  e.preventDefault();
  const id = $('id').value;
  const body = Object.fromEntries(FIELDS.map((f) => [f, $(f).value]));

  const res = await fetch(id ? `${API}/${id}` : API, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();

  if (!res.ok) {
    showErrors(data.errors);
    if (data.error) showAlert(data.error, 'err');
    return;
  }
  showAlert(id ? 'Data berhasil diperbarui.' : 'Data berhasil ditambahkan.');
  resetForm();
  await load();
}

async function remove(student) {
  // DELETE
  if (!confirm(`Hapus data ${student.nama}?`)) return;
  const res = await fetch(`${API}/${student.id}`, { method: 'DELETE' });
  if (res.ok) {
    showAlert('Data berhasil dihapus.');
    if ($('id').value === String(student.id)) resetForm();
    await load();
  } else {
    showAlert('Gagal menghapus data.', 'err');
  }
}

form.addEventListener('submit', save);
$('cancel-btn').addEventListener('click', resetForm);

// Dukungan tautan langsung: /#edit-<id> membuka form dalam mode ubah
load().then(() => {
  const m = location.hash.match(/^#edit-(\d+)$/);
  if (m) {
    const s = students.find((x) => x.id === Number(m[1]));
    if (s) startEdit(s);
  }
});
