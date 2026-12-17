const crypto = require('crypto');

function gerarToken() {
  return crypto
    .createHash('sha256')
    .update(process.env.ADMIN_PASSWORD + 'painel-admin-v1')
    .digest('hex');
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const { senha } = req.body || {};
  const correta = process.env.ADMIN_PASSWORD;

  if (!correta) {
    return res.status(500).json({ ok: false, erro: 'ADMIN_PASSWORD nao definida na Vercel' });
  }

  if (senha !== correta) {
    return res.status(401).json({ ok: false, erro: 'Senha incorreta' });
  }

  return res.status(200).json({ ok: true, token: gerarToken() });
};
