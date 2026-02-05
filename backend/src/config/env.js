require("dotenv").config();

module.exports = {
  PORT: process.env.PORT,
  JWT_SECRET: process.env.JWT_SECRET,
  DB: {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
  SLIMS_LOGIN_URL: process.env.SLIMS_LOGIN_URL,
  UPLOAD_PATH: process.env.UPLOAD_PATH,
};
