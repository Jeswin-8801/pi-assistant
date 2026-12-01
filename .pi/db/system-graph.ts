import Database from 'better-sqlite3';

// SQLite database for system graph
export const db = new Database('system-graph.sqlite', { readonly: false });

// Create tables on first open
db.exec(`
  CREATE TABLE IF NOT EXISTS hardware (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cpu TEXT NOT NULL,
    ram TEXT NOT NULL,
    storage TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS network (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    ip TEXT,
    domain TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unknown',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`);

// Hardware CRUD
export const hardware = {
  insert: (data: { cpu: string; ram: string; storage: string }) => {
    const stmt = db.prepare(`
      INSERT INTO hardware (cpu, ram, storage) VALUES (?, ?, ?)
    `);
    return stmt.run(data.cpu, data.ram, data.storage);
  },
  getAll: () => db.prepare('SELECT * FROM hardware ORDER BY updated_at DESC LIMIT 1').all(),
};

// Network CRUD
export const network = {
  insert: (data: { name: string; ip?: string; domain?: string }) => {
    const stmt = db.prepare(`
      INSERT INTO network (name, ip, domain) VALUES (?, ?, ?)
    `);
    return stmt.run(data.name, data.ip, data.domain);
  },
  getAll: () => db.prepare('SELECT * FROM network').all(),
};

// Services CRUD
export const services = {
  insert: (data: { name: string; status?: string }) => {
    const stmt = db.prepare(`
      INSERT INTO services (name, status) VALUES (?, ?)
    `);
    return stmt.run(data.name, data.status);
  },
  getAll: () => db.prepare('SELECT * FROM services').all(),
};