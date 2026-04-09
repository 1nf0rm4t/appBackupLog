const fs = require('fs');
const https = require('https');
const sqlite3 = require('sqlite3').verbose();

const filePath = './procesados.json';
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

// Leer registros procesados
function getProcesados() {
  if (!fs.existsSync(filePath)) return [];
  try {
    const contenido = fs.readFileSync(filePath, 'utf-8');
    if (!contenido) return [];
    const data = JSON.parse(contenido);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error leyendo procesados.json:', error);
    return [];
  }
}

// Guardar nuevo registro
function guardarProcesado(id) {
  const data = getProcesados();
  if (!data.includes(id)) {
    data.push(id);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }
}

// Verificar
function yaProcesado(id) {
  const data = getProcesados();
  return data.includes(id);
}


db.all('SELECT ID,Title FROM Notification', [], (err, rows) => {
  getProcesados;
  if (err) {
    console.error('Error al consultar:', err.message);
    db.close();
    return;
  }

  rows.forEach((row) => {
    const title = row.Title || '';
    const identificador = row.ID;
    if (title.substring(0, 5).toLowerCase() === 'error') {
    if (yaProcesado(identificador)) return;
    try {
      sendToTelegram(title); // 👈 primero haces la acción
      guardarProcesado(identificador); // 👈 solo si todo fue bien
    } catch (error) {
      console.error('Error enviando a Telegram:', identificador, error);
    }
    }
  });

  db.close();
});