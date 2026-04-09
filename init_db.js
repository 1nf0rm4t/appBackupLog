const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.db');

db.serialize(() => {
  db.run('CREATE TABLE IF NOT EXISTS Notification (Id INTEGER PRIMARY KEY, Title TEXT)');
  
  db.run("INSERT OR REPLACE INTO Notification (Id, Title) VALUES (1, 'Error: Fallo de conexión')");
  db.run("INSERT OR REPLACE INTO Notification (Id, Title) VALUES (2, 'Warning: Memoria baja')");
  db.run("INSERT OR REPLACE INTO Notification (Id, Title) VALUES (3, 'Error en autenticación')");
  db.run("INSERT OR REPLACE INTO Notification (Id, Title) VALUES (4, 'Info: Backup completado')");
  db.run("INSERT OR REPLACE INTO Notification (Id, Title) VALUES (5, 'ErrorCritical: Sistema caido')");

  console.log('Base de datos creada con datos de prueba');
});

db.close();