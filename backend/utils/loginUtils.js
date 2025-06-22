
const jwt = require("jsonwebtoken");

exports.verificarToken = (req, res, next) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(403).json({ msg: "Token não fornecido" });

  try {
    const decoded = jwt.verify(token.split(" ")[1], "seusecretkey");
    req.idPessoa = decoded.idPessoa;
    next();
  } catch (error) {
    res.status(401).json({ msg: "Token inválido" });
  }
};
