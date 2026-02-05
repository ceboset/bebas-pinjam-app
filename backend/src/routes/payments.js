const router = require("express").Router();
const auth = require("../middleware/auth");
const db = require("../db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Pastikan folder tujuan ada, jika tidak, buat secara otomatis
const uploadDir = path.join(__dirname, "..", "uploads", "bukti_transfer");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Konfigurasi penyimpanan agar nama file lebih rapi (NIM-Waktu.jpg)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "src/uploads/bukti_transfer/"); // Folder tujuan
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      req.user.nim + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Batasi 2MB
});

// Endpoint POST
// Perhatikan: Nama field 'proof' harus sama dengan di FormData Svelte
router.post("/", auth, upload.single("proof"), async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "File gambar tidak ditemukan" });
    }

    const { nim } = req.user;
    const { amount } = req.body;
    const fileName = req.file.filename;

    await db.query(
      `INSERT INTO payments (nim, amount, proof_path) VALUES (?, ?, ?)`,
      [nim, amount, fileName]
    );

    res.json({ success: true, message: "Bukti berhasil diunggah" });
  } catch (error) {
    console.error("Database Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Terjadi kesalahan pada server" });
  }
});

module.exports = router;
