import mysql, { type Pool } from "mysql2/promise";

const globalForDb = globalThis as unknown as {
  __gwPool?: Pool;
  __gwInitPromise?: Promise<void>;
};

export function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;

  if (!globalForDb.__gwPool) {
    globalForDb.__gwPool = mysql.createPool({
      uri: url,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
    });
  }
  return globalForDb.__gwPool;
}

export async function ensureTables(): Promise<Pool | null> {
  const pool = getPool();
  if (!pool) return null;

  if (!globalForDb.__gwInitPromise) {
    globalForDb.__gwInitPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS gw_kv (
          k VARCHAR(64) PRIMARY KEY,
          v LONGTEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS gw_inquiries (
          id VARCHAR(64) PRIMARY KEY,
          name VARCHAR(191) NOT NULL,
          email VARCHAR(191) NOT NULL,
          subject VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          created_at VARCHAR(64) NOT NULL,
          is_read TINYINT(1) NOT NULL DEFAULT 0
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS gw_uploads (
          filename VARCHAR(255) PRIMARY KEY,
          mime_type VARCHAR(120) NOT NULL,
          data LONGBLOB NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
    })();
  }

  await globalForDb.__gwInitPromise;
  return pool;
}
