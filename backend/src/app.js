const express = require("express");
const cors = require("cors");
const path = require("path");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth");

const app = express();
const allowedOrigins = ["http://localhost:5173", "http://localhost"];

app.use(
  cors({
    origin: function (origin, callback) {
      // allow server-to-server / curl / axios
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS blocked: " + origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/auth", require("./routes/auth"));
app.use("/auth", authRoutes);
app.use("/api/book", require("./routes/books"));
app.use("/admin", require("./routes/admin"));
app.use("/donations", require("./routes/donations"));
app.use("/payments", require("./routes/payments"));

module.exports = app;
