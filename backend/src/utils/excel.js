const XLSX = require("xlsx");

exports.readExcel = (path) => {
  const wb = XLSX.readFile(path);
  return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
};
