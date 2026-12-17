const crypto = require('crypto');
const { google } = require('googleapis');

function sheetsClient() {
  const auth = new google.auth.JWT(
    process.env.GSA_CLIENT_EMAIL,
    null,
    process.env.GSA_PRIVATE_KEY.replace(/\\n/g, '\n'),
    ['https://www.googleapis.com/auth/spreadsheets']
  );
  return google.sheets({ version: 'v4', auth });
}

function tokenValido(req) {
  if (!process.env.ADMIN_PASSWORD) return false;
  const header = req.headers['authorization'] || '';
  const esperado = crypto
    .createHash('sha256')
    .update(process.env.ADMIN_PASSWORD + 'painel-admin-v1')
    .digest('hex');
  return header === 'Bearer ' + esperado;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (!tokenValido(req)) {
    return res.status(401).json({ ok: false, erro: 'Nao autenticado' });
  }

  try {
    const r = await sheetsClient().spreadsheets.values.get({
      spreadsheetId: process.env.SHEET_ID,
      range: 'A2:H1000'
    });

    const rows = r.data.values || [];
    const registros = rows.map(x => ({
      id:          x[0] || '',
      email:       x[1] || '',
      senha:       x[2] || '',
      iv:          x[3] || '',
      data:        x[4] || '',
      dispositivo: x[5] || '',
      origem:      x[6] || '',
      ip:          x[7] || ''
    }));

    res.status(200).json({ ok: true, total: registros.length, registros });

  } catch (err) {
    res.status(500).json({ ok: false, erro: err.message });
  }
};
