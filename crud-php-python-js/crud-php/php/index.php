<?php
declare(strict_types=1);

// ---------- Koneksi database (SQLite via PDO) ----------
$db = new PDO('sqlite:' . __DIR__ . '/data.sqlite');
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$db->exec('CREATE TABLE IF NOT EXISTS mahasiswa (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    nim     TEXT NOT NULL UNIQUE,
    nama    TEXT NOT NULL,
    jurusan TEXT NOT NULL,
    email   TEXT NOT NULL
)');

// ---------- Helper ----------
function h(?string $s): string
{
    return htmlspecialchars($s ?? '', ENT_QUOTES, 'UTF-8');
}

function validate(array $d): array
{
    $e = [];
    if (!preg_match('/^[0-9]{5,15}$/', $d['nim'])) {
        $e['nim'] = 'NIM wajib diisi (5-15 digit angka).';
    }
    if ($d['nama'] === '') {
        $e['nama'] = 'Nama wajib diisi.';
    }
    if ($d['jurusan'] === '') {
        $e['jurusan'] = 'Jurusan wajib diisi.';
    }
    if (!filter_var($d['email'], FILTER_VALIDATE_EMAIL)) {
        $e['email'] = 'Format email tidak valid.';
    }
    return $e;
}

function redirect(string $msg, string $type = 'ok'): never
{
    header('Location: index.php?msg=' . urlencode($msg) . '&type=' . $type);
    exit;
}

// ---------- Controller ----------
$action = $_GET['action'] ?? 'list';
$id     = (int)($_GET['id'] ?? 0);
$errors = [];
$form   = ['nim' => '', 'nama' => '', 'jurusan' => '', 'email' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $do = $_POST['do'] ?? '';

    // DELETE
    if ($do === 'delete') {
        $stmt = $db->prepare('DELETE FROM mahasiswa WHERE id = ?');
        $stmt->execute([(int)($_POST['id'] ?? 0)]);
        redirect('Data berhasil dihapus.');
    }

    // CREATE / UPDATE
    foreach (array_keys($form) as $k) {
        $form[$k] = trim((string)($_POST[$k] ?? ''));
    }
    $errors = validate($form);

    if (!$errors) {
        try {
            if ($do === 'update') {
                $stmt = $db->prepare(
                    'UPDATE mahasiswa SET nim = ?, nama = ?, jurusan = ?, email = ? WHERE id = ?'
                );
                $stmt->execute([$form['nim'], $form['nama'], $form['jurusan'], $form['email'], (int)$_POST['id']]);
                redirect('Data berhasil diperbarui.');
            }
            $stmt = $db->prepare(
                'INSERT INTO mahasiswa (nim, nama, jurusan, email) VALUES (?, ?, ?, ?)'
            );
            $stmt->execute([$form['nim'], $form['nama'], $form['jurusan'], $form['email']]);
            redirect('Data berhasil ditambahkan.');
        } catch (PDOException $ex) {
            if (str_contains($ex->getMessage(), 'UNIQUE')) {
                $errors['nim'] = 'NIM sudah terdaftar.';
            } else {
                throw $ex;
            }
        }
    }
    // validasi gagal -> tampilkan kembali form
    $action = $do === 'update' ? 'edit' : 'create';
    $id     = (int)($_POST['id'] ?? 0);
} elseif ($action === 'edit') {
    $stmt = $db->prepare('SELECT * FROM mahasiswa WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) {
        redirect('Data tidak ditemukan.', 'err');
    }
    $form = array_intersect_key($row, $form);
}

// READ
$rows = [];
if ($action === 'list') {
    $rows = $db->query('SELECT * FROM mahasiswa ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
}
$isForm = in_array($action, ['create', 'edit'], true);
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>CRUD Mahasiswa - PHP</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
<header>
    <div class="container">
        <h1>CRUD Data Mahasiswa <span class="badge">PHP <?= PHP_MAJOR_VERSION ?></span></h1>
        <p>PHP + PDO + SQLite</p>
    </div>
</header>

<main class="container">
    <?php if (isset($_GET['msg'])): ?>
        <div class="alert <?= ($_GET['type'] ?? 'ok') === 'err' ? 'err' : 'ok' ?>"><?= h($_GET['msg']) ?></div>
    <?php endif; ?>

    <?php if ($isForm): ?>
        <div class="card">
            <div class="toolbar">
                <h2><?= $action === 'edit' ? 'Ubah Data Mahasiswa' : 'Tambah Data Mahasiswa' ?></h2>
            </div>
            <form method="post" action="index.php<?= $action === 'edit' ? '?action=edit&id=' . $id : '?action=create' ?>">
                <input type="hidden" name="do" value="<?= $action === 'edit' ? 'update' : 'create' ?>">
                <input type="hidden" name="id" value="<?= $id ?>">
                <div class="grid">
                    <div class="field">
                        <label for="nim">NIM</label>
                        <input type="text" id="nim" name="nim" value="<?= h($form['nim']) ?>">
                        <?php if (isset($errors['nim'])): ?><div class="error"><?= h($errors['nim']) ?></div><?php endif; ?>
                    </div>
                    <div class="field">
                        <label for="nama">Nama Lengkap</label>
                        <input type="text" id="nama" name="nama" value="<?= h($form['nama']) ?>">
                        <?php if (isset($errors['nama'])): ?><div class="error"><?= h($errors['nama']) ?></div><?php endif; ?>
                    </div>
                    <div class="field">
                        <label for="jurusan">Jurusan</label>
                        <input type="text" id="jurusan" name="jurusan" value="<?= h($form['jurusan']) ?>">
                        <?php if (isset($errors['jurusan'])): ?><div class="error"><?= h($errors['jurusan']) ?></div><?php endif; ?>
                    </div>
                    <div class="field">
                        <label for="email">Email</label>
                        <input type="email" id="email" name="email" value="<?= h($form['email']) ?>">
                        <?php if (isset($errors['email'])): ?><div class="error"><?= h($errors['email']) ?></div><?php endif; ?>
                    </div>
                </div>
                <div class="form-actions">
                    <button class="btn" type="submit">Simpan</button>
                    <a class="btn secondary" href="index.php">Batal</a>
                </div>
            </form>
        </div>
    <?php else: ?>
        <div class="card">
            <div class="toolbar">
                <h2>Daftar Mahasiswa (<?= count($rows) ?>)</h2>
                <a class="btn" href="index.php?action=create">+ Tambah Data</a>
            </div>
            <table>
                <thead>
                <tr><th>#</th><th>NIM</th><th>Nama</th><th>Jurusan</th><th>Email</th><th>Aksi</th></tr>
                </thead>
                <tbody>
                <?php if (!$rows): ?>
                    <tr><td colspan="6" class="empty">Belum ada data.</td></tr>
                <?php endif; ?>
                <?php foreach ($rows as $i => $r): ?>
                    <tr>
                        <td><?= $i + 1 ?></td>
                        <td><?= h($r['nim']) ?></td>
                        <td><?= h($r['nama']) ?></td>
                        <td><?= h($r['jurusan']) ?></td>
                        <td><?= h($r['email']) ?></td>
                        <td class="actions">
                            <a class="btn small secondary" href="index.php?action=edit&id=<?= (int)$r['id'] ?>">Ubah</a>
                            <form method="post" action="index.php" onsubmit="return confirm('Hapus data ini?')">
                                <input type="hidden" name="do" value="delete">
                                <input type="hidden" name="id" value="<?= (int)$r['id'] ?>">
                                <button class="btn small danger" type="submit">Hapus</button>
                            </form>
                        </td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</main>
<footer>Praktikum CRUD &mdash; PHP</footer>
</body>
</html>
