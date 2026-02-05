const router = require("express").Router();
const auth = require("../middleware/auth");
const profileComplete = require("../middleware/profileComplete");
const db = require("../db");
const multer = require("multer");
const path = require("path");

// Konfigurasi simpan bukti transfer (bukan Excel lagi)
const storage = multer.diskStorage({
  destination: "src/uploads/bukti_transfer/",
  filename: (req, file, cb) => {
    cb(
      null,
      `BUKTI-${req.user.nim}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Batas 2MB
});

// router.post(
//   "/submit",
//   auth,
//   profileComplete,
//   upload.single("bukti_transfer"), // Mengambil 1 file bukti transfer
//   async (req, res) => {
//     const connection = await db.getConnection();
//     try {
//       await connection.beginTransaction();

//       // Data dikirim dari frontend melalui FormData
//       const { id_buku1, id_buku2 } = req.body;
//       const nim = req.user.nim;
//       const fileBukti = req.file ? req.file.filename : null;

//       if (!id_buku1 || !id_buku2 || !fileBukti) {
//         return res
//           .status(400)
//           .json({ message: "Data buku atau bukti transfer tidak lengkap" });
//       }

//       // 1. Simpan data donasi ke tabel transaksi (misal: 'user_donations')
//       // Kita simpan ID buku agar relasinya jelas
//       await connection.query(
//         `INSERT INTO user_donations (nim, buku_id_1, buku_id_2, bukti_transfer, status, created_at)
//          VALUES (?, ?, ?, ?, 'pending', NOW())`,
//         [nim, id_buku1, id_buku2, fileBukti]
//       );

//       // 2. Update status buku di tabel 'books' agar is_use menjadi 0
//       // Ini penting agar buku yang sudah dipilih tidak muncul lagi di user lain
//       await connection.query("UPDATE books SET is_use = 0 WHERE id IN (?, ?)", [
//         id_buku1,
//         id_buku2,
//       ]);

//       await connection.commit();
//       res.json({ success: true, message: "Donasi berhasil diajukan" });
//     } catch (error) {
//       await connection.rollback();
//       console.error(error);
//       res.status(500).json({ message: "Gagal memproses donasi" });
//     } finally {
//       connection.release();
//     }
//   }
// );

// Di Backend Anda
router.post("/submit", auth, async (req, res) => {
  const { nim, book_id_1, book_id_2 } = req.body;

  // Pastikan variabel nim, book_id_1, dan book_id_2 tidak undefined
  if (!nim || !book_id_1 || !book_id_2) {
    return res
      .status(400)
      .json({ success: false, message: "Data tidak lengkap" });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Insert Buku 1
    await connection.query(
      "INSERT INTO donations (nim, book_id, created_at) VALUES (?, ?, NOW())",
      [nim, book_id_1]
    );
    await connection.query("UPDATE books SET is_use = 1 WHERE id = ?", [
      book_id_1,
    ]);

    // Insert Buku 2
    await connection.query(
      "INSERT INTO donations (nim, book_id, created_at) VALUES (?, ?, NOW())",
      [nim, book_id_2]
    );
    await connection.query("UPDATE books SET is_use = 1 WHERE id = ?", [
      book_id_2,
    ]);

    await connection.commit();
    res.json({ success: true });
  } catch (error) {
    await connection.rollback();
    console.error("Database Error:", error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    connection.release();
  }
});

module.exports = router;
