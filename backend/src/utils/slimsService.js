// utils/slimsService.js
const axios = require("axios");

async function getMahasiswaFromSlims(nim) {
  const slimsBaseUrl = process.env.SLIMS_PROFILE_URL;

  const response = await axios.get(`${slimsBaseUrl}${nim}`);
  const data = response.data?.data;

  if (!data) {
    throw new Error("Data mahasiswa tidak ditemukan di SLiMS");
  }

  return {
    nama: data.member_name || "-",
    nim,
    tempat_lahir: data.member_mail_address || "-",
    tgl_lahir: data.birth_date || "-",
    program_studi: data.inst_name || "-",
    jenjang: data.member_type_id || "-",
    alamat: data.member_address || "-",
  };
}

module.exports = getMahasiswaFromSlims;
