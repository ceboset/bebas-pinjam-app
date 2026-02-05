const router = require("express").Router();
const axios = require("axios");
const jwt = require("jsonwebtoken");
const { SLIMS_LOGIN_URL, JWT_SECRET } = require("../config/env");
const authMiddleware = require("../middleware/auth");
const db = require("../db");

router.post("/slims-login", async (req, res) => {
  try {
    const { member_id, password } = req.body;

    if (!member_id || !password) {
      return res.status(400).json({
        success: false,
        message: "NIM dan password wajib diisi",
      });
    }

    const slimsRes = await axios.post(
      SLIMS_LOGIN_URL,
      {
        member_id,
        password,
      },
      {
        headers: { "Content-Type": "application/json" },
      },
    );

    if (!slimsRes.data.success) {
      return res.status(401).json({
        success: false,
        message: "NIM & Password tidak sesuai",
      });
    }

    const mhs = slimsRes.data.data;

    const profileIncomplete = !mhs.tempat_lahir;

    const token = jwt.sign(
      {
        nim: mhs.nim,
        nama: mhs.nama,
        program_studi: mhs.program_studi,
        jenjang: mhs.jenjang,
        tgl_lahir: mhs.tgl_lahir,
        alamat: mhs.alamat,
        role: "student",
        profileIncomplete,
      },
      JWT_SECRET,
      { expiresIn: "6h" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // true jika https
    });

    res.json({
      success: true,
      profileIncomplete,
      data: {
        nim: mhs.nim,
        nama: mhs.nama,
      },
    });
  } catch (err) {
    console.error("SLIMS LOGIN ERROR:", err.message);

    res.status(500).json({
      success: false,
      message: "SLIMS tidak dapat diakses",
    });
  }
});

/* LOGOUT */
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
  });

  res.json({
    success: true,
    message: "Logout berhasil",
  });
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const nim = req.user.nim;
    const slimsBaseUrl = process.env.SLIMS_PROFILE_URL;

    const response = await axios.get(`${slimsBaseUrl}${nim}`);
    const slimsProfile = response.data.data;

    if (!slimsProfile) {
      throw new Error("Data tidak ditemukan di SLiMS");
    }

    const currentStatus = !slimsProfile.member_mail_address;

    res.json({
      success: true,
      user: {
        nim: req.user.nim,
        nama: req.user.nama,
        role: req.user.role,
        profileIncomplete: currentStatus,
        jurusan: slimsProfile.inst_name,
        tempat_lahir: slimsProfile.member_mail_address,
        alamat: slimsProfile.member_address,
        tanggal_lahir: slimsProfile.birth_date,
        tipe_member: slimsProfile.member_type_id,
      },
    });
  } catch (error) {
    console.error("SLiMS Error:", error.message);

    // Jika gagal kontak SLiMS, fallback ke data token
    res.json({
      success: true,
      user: {
        nim: req.user.nim,
        nama: req.user.nama,
        role: req.user.role,
        profileIncomplete: req.user.profileIncomplete,
      },
    });
  }
});

// routes/profile.js atau auth.js
router.post("/update-profile", authMiddleware, async (req, res) => {
  try {
    const { tempat_lahir, alamat } = req.body;
    const nim = req.user.nim; // Ambil nilai NIM dari token
    const slimsUrl = "http://localhost/simpadu/?p=api/fendi/update-member";

    // PERBAIKAN: Gunakan 'member_id' sebagai key agar terbaca oleh PHP
    const response = await axios.post(slimsUrl, {
      member_id: nim, // PHP baca $input['member_id']
      mail_address: tempat_lahir, // PHP baca $input['mail_address']
      address: alamat, // PHP baca $input['address']
    });

    if (response.data.success) {
      req.user.profileIncomplete = false;
      res.json({
        success: true,
        message: "Profil berhasil disinkronkan ke SLiMS",
        data: {
          status: req.user.profileIncomplete,
        },
      });
    } else {
      res.status(400).json({
        success: false,
        message: response.data.message || "Gagal memperbarui data di SLiMS",
      });
    }
  } catch (error) {
    console.error("Kesalahan koneksi ke SLiMS:", error.message);
    res.status(500).json({
      success: false,
      message: "Tidak dapat terhubung ke server perpustakaan",
    });
  }
});

router.get("/loan-status", authMiddleware, async (req, res) => {
  try {
    const nim = req.user.nim;
    const slimsUrl = `http://localhost/simpadu/?p=api/fendi/buku/sejarah_peminjaman/${nim}`;
    const gSheetUrl = `https://script.google.com/macros/s/AKfycbxLCMKwRQ7D5AUjYGCrrG3i6uepsTpHt9F9Pu4c0v-9YPKvJPTrcX7f5HwVlcKaoKqOwg/exec?nim=${nim}`;

    const [donation] = await db.query(
      // Tambahkan kurung siku [ ] di sini
      `SELECT d.id, d.book_id, b.judul, b.harga 
   FROM donations d 
   JOIN books b ON d.book_id = b.id 
   WHERE d.nim = ?`,
      [nim],
    );

    const [payment] = await db.query(
      "SELECT status, proof_path FROM payments WHERE nim = ?",
      [req.user.nim],
    );

    // Menjalankan kedua request secara bersamaan (paralel) untuk kecepatan
    const [slimsRes, gSheetRes] = await Promise.all([
      axios.get(slimsUrl),
      axios.get(gSheetUrl),
    ]);

    const loanHistory = slimsRes.data.data || [];
    const gSheetData = gSheetRes.data;

    // 1. Cek Tunggakan Buku
    const hasUnreturnedBooks = loanHistory.some(
      (book) => book["Status Pengembalian"] == "0",
    );
    const unreturnedCount = loanHistory.filter(
      (book) => book["Status Pengembalian"] == "0",
    ).length;

    // 2. Cek Berkas Skripsi (Syarat: kondisi harus "ok")
    // Kita buat case-insensitive agar lebih aman
    const isSkripsiOk = gSheetData.kondisi?.toLowerCase() === "ok";

    res.json({
      success: true,
      terlambat: hasUnreturnedBooks,
      jumlah: unreturnedCount,
      skripsiOk: isSkripsiOk,
      dataDonasi: donation,
      payment: payment[0] || null,
      skripsiStatus: gSheetData.kondisi, // Untuk ditampilkan di UI jika "Rusak" atau "Belum Upload"
      data: loanHistory.filter((book) => book["Status Pengembalian"] == "0"),
    });
  } catch (error) {
    console.error("Gagal verifikasi status:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Gagal sinkronisasi data" });
  }
});
router.post("/refresh-token", authMiddleware, (req, res) => {
  const newToken = jwt.sign(
    {
      ...req.user,
      profileIncomplete: false,
    },
    JWT_SECRET,
    { expiresIn: "6h" },
  );

  res.cookie("token", newToken, {
    httpOnly: true,
    sameSite: "lax",
  });

  res.json({ success: true });
});

module.exports = router;
