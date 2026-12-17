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

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  try {
    const r = await sheetsClient().spreadsheets.values.get({
      spreadsheetId: process.env.SHEET_ID,
      range: 'Capturas!A2:H1000'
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
