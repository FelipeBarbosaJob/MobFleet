const bcrypt = require('bcrypt');
const saltRounds = 10;

async function hashPassword(password) {
  if (!password || typeof password !== 'string' || password.trim() === '') {
    throw new Error('Senha inválida ou não fornecida para hash');
  }

  return await bcrypt.hash(password, saltRounds);
}

async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

module.exports = {
  hashPassword,
  comparePassword
};
