const db = require("../db/db");

async function buscarPorEmail(email) {
  const [rows] = await db.query("SELECT * FROM credencial WHERE email = ?", [email]);
  return rows[0];
}

module.exports = { buscarPorEmail };
