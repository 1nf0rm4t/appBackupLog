const fs = require('fs');
const https = require('https');
const sqlite3 = require('sqlite3').verbose();

const config = JSON.parse(fs.readFileSync('config.json', 'utf8'));

const db = new sqlite3.Database(config.database, (err) => {
  if (err) {
    console.error('Error al conectar con la base de datos:', err.message);
    process.exit(1);
  }
});

function sendToTelegram(message) {
  const data = JSON.stringify({
    chat_id: config.telegram.chatId,
    text: message
  });

  const options = {
    hostname: 'api.telegram.org',
    path: `/bot${config.telegram.botToken}/sendMessage`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    }
  };

  const req = https.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => console.log('Mensaje enviado a Telegram:', body));
  });

  req.on('error', (err) => console.error('Error al enviar a Telegram:', err.message));
  req.write(data);
  req.end();
}

db.all('SELECT Title FROM Notification', [], (err, rows) => {
  if (err) {
    console.error('Error al consultar:', err.message);
    db.close();
    return;
  }

  rows.forEach((row) => {
    const title = row.Title || '';
    if (title.substring(0, 5).toLowerCase() === 'error') {
      sendToTelegram(title);
    }
  });

  db.close();
});