const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const credencialModel = require("../models/loginModel");

exports.login = async (req, res) => {
  const { email, senha } = req.body;

  try {
    const usuario = await credencialModel.buscarPorEmail(email);
    if (!usuario) {
      return res.status(401).json({ msg: "Email não encontrado" });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(401).json({ msg: "Senha incorreta" });
    }

    const token = jwt.sign({ idPessoa: usuario.idPessoa }, "seusecretkey", {
      expiresIn: "1d",
    });

    res.status(200).json({
      msg: "Login realizado com sucesso",
      token,
      usuario: {
        idPessoa: usuario.idPessoa,
        email: usuario.email,
        ativo: usuario.ativo,
      },
    });
  } catch (err) {
    res.status(500).json({ msg: "Erro interno no login", erro: err });
  }
};
