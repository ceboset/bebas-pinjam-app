const router = require("express").Router();
const auth = require("../middleware/auth");
const db = require("../db");

// Endpoint untuk mengambil daftar buku yang tersedia (is_use = 1)
router.get("/available", auth, async (req, res) => {
  try {
    // Kita hanya mengambil buku yang belum dipilih orang lain (is_use = 1)
    const [rows] = await db.query(
      "SELECT id, judul, pengarang, harga, tahun, penerbit FROM books WHERE is_use = 0 ORDER BY judul ASC"
    );

    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetch books:", error);
    res.status(500).json({
      success: false,
      message: "Gagal mengambil daftar buku",
    });
  }
});

module.exports = router;
