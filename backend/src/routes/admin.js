const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");
const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { JWT_SECRET, NODE_ENV } = require("../config/env");
const generateDocx = require("../utils/generateSurat");
const getMahasiswaFromSlims = require("../utils/slimsService");
const fs = require("fs");
const path = require("path");
const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");

// Rate limiting untuk login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 5, // Maksimal 5 percobaan
  message: {
    success: false,
    message: "Terlalu banyak percobaan login, coba lagi setelah 15 menit",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware sanitasi input
const sanitizeInput = (req, res, next) => {
  // Sanitasi basic untuk mencegah XSS
  if (req.body) {
    for (let key in req.body) {
      if (typeof req.body[key] === "string") {
        req.body[key] = req.body[key].trim();
      }
    }
  }
  next();
};

router.post(
  "/login",
  sanitizeInput,
  loginLimiter,
  [
    body("username").trim().notEmpty().withMessage("Username wajib diisi"),
    body("password").notEmpty().withMessage("Password wajib diisi"),
  ],
  async (req, res) => {
    try {
      // Validasi input dengan express-validator
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { username, password } = req.body;

      const [rows] = await db.query("SELECT * FROM admins WHERE username = ?", [
        username,
      ]);

      // Gunakan pesan error yang sama untuk keamanan
      if (!rows.length) {
        // Log attempt untuk monitoring
        console.warn(
          `Login attempt failed for username: ${username} - User not found`,
        );
        return res.status(401).json({
          success: false,
          message: "Username atau password salah",
        });
      }

      const valid = await bcrypt.compare(password, rows[0].password_hash);
      if (!valid) {
        console.warn(
          `Login attempt failed for username: ${username} - Invalid password`,
        );
        return res.status(401).json({
          success: false,
          message: "Username atau password salah",
        });
      }

      const token = jwt.sign(
        {
          id: rows[0].id,
          role: "admin",
          username: rows[0].username,
        },
        JWT_SECRET,
        {
          expiresIn: "8h",
        },
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: NODE_ENV === "production", // true di production
        sameSite: NODE_ENV === "production" ? "strict" : "lax",
        maxAge: 8 * 60 * 60 * 1000,
      });

      res.json({
        success: true,
        user: {
          id: rows[0].id,
          username: rows[0].username,
        },
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({
        success: false,
        message: "Terjadi kesalahan pada server",
      });
    }
  },
);

/* REGISTER ADMIN */
router.post(
  "/register",
  sanitizeInput,
  authMiddleware,
  [
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username wajib diisi")
      .isLength({ min: 3 })
      .withMessage("Username minimal 3 karakter")
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage("Username hanya boleh berisi huruf, angka, dan underscore"),
    body("password")
      .notEmpty()
      .withMessage("Password wajib diisi")
      .isLength({ min: 8 })
      .withMessage("Password minimal 8 karakter")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage(
        "Password harus mengandung huruf besar, huruf kecil, dan angka",
      ),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { username, password } = req.body;

      // cek username sudah ada
      const [existing] = await db.query(
        "SELECT id FROM admins WHERE username = ?",
        [username],
      );

      if (existing.length) {
        return res.status(409).json({
          success: false,
          message: "Username sudah digunakan",
        });
      }

      // hash password dengan salt yang lebih kuat
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // simpan ke database
      await db.query(
        "INSERT INTO admins (username, password_hash, created_at) VALUES (?, ?, NOW())",
        [username, passwordHash],
      );

      res.status(201).json({
        success: true,
        message: "Admin berhasil didaftarkan",
      });
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({
        success: false,
        message: "Terjadi kesalahan pada server",
      });
    }
  },
);

/* LOGOUT ADMIN */
router.post("/logout", authMiddleware, (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: NODE_ENV === "production",
    sameSite: NODE_ENV === "production" ? "strict" : "lax",
  });
  res.json({
    success: true,
    message: "Logout berhasil",
  });
});

// Middleware untuk validasi NIM
const validateNim = (req, res, next) => {
  const { nim } = req.params;
  if (!nim || !/^\d+$/.test(nim)) {
    return res.status(400).json({
      success: false,
      message: "NIM tidak valid",
    });
  }
  next();
};

router.get("/donations", authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
        d.nim,
        COUNT(d.id) as total_donasi,
        MAX(d.created_at) AS donasi_terakhir
      FROM donations d
      JOIN books b ON b.id = d.book_id
      GROUP BY d.nim
      ORDER BY donasi_terakhir DESC
      LIMIT 100`,
    );

    res.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    console.error("Donations list error:", err);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
});

router.get("/donations/:nim", authMiddleware, validateNim, async (req, res) => {
  try {
    const { nim } = req.params;

    const [rows] = await db.query(
      `SELECT 
        d.id AS donation_id,
        d.nim,
        d.created_at,
        b.id AS book_id,
        b.judul,
        b.pengarang,
        b.harga,
        b.tahun,
        b.penerbit,
        p.proof_path,
        p.status as payment_status
      FROM donations d
      JOIN books b ON b.id = d.book_id
      LEFT JOIN payments p ON p.nim = d.nim
      WHERE d.nim = ?
      ORDER BY d.created_at DESC
      LIMIT 50`,
      [nim],
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Donasi tidak ditemukan",
      });
    }

    const itemsWithoutPaymentInfo = rows.map((item) => {
      const { proof_path, payment_status, ...rest } = item;
      return rest;
    });

    const total = itemsWithoutPaymentInfo.reduce(
      (sum, item) => sum + (item.harga || 0),
      0,
    );

    res.json({
      success: true,
      nim,
      total_donasi: total,
      bukti_pembayaran: rows[0]?.proof_path || null,
      payment_status: rows[0]?.payment_status || null,
      items: itemsWithoutPaymentInfo,
    });
  } catch (err) {
    console.error("Donation detail error:", err);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
});

router.post(
  "/payments/:nim/verify",
  authMiddleware,
  validateNim,
  async (req, res) => {
    const nim = req.params.nim;
    const conn = await db.getConnection();

    try {
      await conn.beginTransaction();

      // 1️⃣ Ambil payment berdasarkan NIM
      const [[payment]] = await conn.query(
        "SELECT * FROM payments WHERE nim = ? FOR UPDATE",
        [nim],
      );

      if (!payment) {
        throw new Error("Payment tidak ditemukan");
      }

      // 2️⃣ Ambil data mahasiswa dari SLiMS
      const mahasiswa = await getMahasiswaFromSlims(nim);
      if (!mahasiswa) {
        throw new Error("Data mahasiswa tidak ditemukan di sistem");
      }

      // 3️⃣ Generate DOCX
      const docxBuffer = generateDocx({
        nama: mahasiswa.nama,
        nim: mahasiswa.nim,
        tempat_lahir: mahasiswa.tempat_lahir,
        tgl_lahir: mahasiswa.tgl_lahir,
        program_studi: mahasiswa.program_studi,
        jenjang: mahasiswa.jenjang,
        alamat: mahasiswa.alamat,
      });

      // 4️⃣ Simpan DOCX
      const fileName = `surat-bebas-pinjam-${nim}-${Date.now()}.docx`;
      const uploadDir = path.join(__dirname, "../uploads/docx");

      // Pastikan folder uploads/docx ada
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const filePath = path.join(uploadDir, fileName);
      fs.writeFileSync(filePath, docxBuffer);

      // 5️⃣ UPDATE PAYMENT
      await conn.query(
        `UPDATE payments SET status = 'verified', verified_at = NOW(), verified_by = ? WHERE nim = ?`,
        [req.user.id, nim],
      );

      // 6️⃣ Simpan ke letters
      await conn.query(
        `INSERT INTO letters (nim, letter_path, generated_at, generated_by) VALUES (?, ?, NOW(), ?)`,
        [nim, fileName, req.user.id],
      );

      await conn.commit();

      // Log success
      console.log(
        `Payment verified for NIM: ${nim} by admin: ${req.user.username}`,
      );

      res.json({
        success: true,
        message: "Pembayaran diverifikasi & surat berhasil dibuat",
        file: fileName,
        download_url: `/api/admin/letters/download/${fileName}`, // Tambahkan endpoint download
      });
    } catch (err) {
      await conn.rollback();
      console.error("Error verifying payment:", err);

      // Kirim error yang lebih user-friendly
      const errorMessage = err.message.includes("tidak ditemukan")
        ? err.message
        : "Gagal memverifikasi pembayaran. Silakan coba lagi.";

      res.status(400).json({
        success: false,
        message: errorMessage,
      });
    } finally {
      conn.release();
    }
  },
);

// Endpoint untuk download surat
router.get("/letters/download/:filename", authMiddleware, async (req, res) => {
  try {
    const { filename } = req.params;

    // Validasi nama file untuk prevent directory traversal
    if (!/^surat-bebas-pinjam-\d+-\d+\.docx$/.test(filename)) {
      return res.status(400).json({
        success: false,
        message: "Nama file tidak valid",
      });
    }

    const filePath = path.join(__dirname, "../uploads/docx", filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "File tidak ditemukan",
      });
    }

    res.download(filePath);
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({
      success: false,
      message: "Gagal mengunduh file",
    });
  }
});

// Health check endpoint
router.get("/health", (req, res) => {
  res.json({
    success: true,
    status: "OK",
    timestamp: new Date().toISOString(),
    service: "admin-api",
  });
});

module.exports = router;
