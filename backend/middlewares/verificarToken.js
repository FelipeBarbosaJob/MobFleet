const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Token não fornecido' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token inválido' });
    
    // Aqui você garante que o idPessoa esteja disponível no req
    req.idPessoa = user.idPessoa; // ou user.id, conforme payload do token
    next();
  });
}

module.exports = verificarToken;
