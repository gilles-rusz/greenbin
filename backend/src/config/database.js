// backend/src/config/database.js
const fs = require("fs");
const path = require("path");

const isRender = !!process.env.RENDER || process.env.NODE_ENV === "production";

// ===== PROD / Render : SQLite =====
if (isRender) {
  const Database = require("better-sqlite3");

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  const dbPath = path.join(dataDir, "greenbin.sqlite");
  const sqlite = new Database(dbPath);

  const initSql = require("./initSqlite");
  sqlite.exec(initSql);
  console.log("SQLite tables initialized");


  // Petite compat: on expose query(sql, params) comme mysql2
  const db = {
    query: (sql, params = [], cb) => {
      try {
        const stmt = sqlite.prepare(sql);

        // SELECT
        if (/^\s*select/i.test(sql)) {
          const rows = stmt.all(params);
          if (typeof cb === "function") return cb(null, rows);
          return Promise.resolve([rows]);
        }

        // INSERT / UPDATE / DELETE
        const result = stmt.run(params);
        const payload = {
          affectedRows: result.changes,
          insertId: result.lastInsertRowid,
        };

        if (typeof cb === "function") return cb(null, payload);
        return Promise.resolve([payload]);
      } catch (err) {
        if (typeof cb === "function") return cb(err);
        return Promise.reject(err);
      }
    },
  };

  console.log("SQLite DB ready:", dbPath);
  module.exports = db;
  return;
}

// ===== LOCAL / Docker : MySQL =====
const mysql = require("mysql2");

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
});

db.connect((err) => {
  if (err) {
    console.error("Erreur de connexion MySQL :", err);
    return;
  }
  console.log("Connecté à la base MySQL");
});

module.exports = db;
