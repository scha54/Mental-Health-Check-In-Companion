import sqlite3 from 'sqlite3';
import path from 'path';

// Enable verbose mode for debugging stack traces
const sqlite = sqlite3.verbose();

const dbPath = path.resolve(__dirname, '../database.sqlite');

const db = new sqlite.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to the database:', err.message);
  } else {
    console.log(`[database]: Connected to SQLite database at: ${dbPath}`);
    initializeDb();
  }
});

/**
 * Initializes the database schemas and migrations.
 */
function initializeDb(): void {
  // Query table structure to see if old schema exists
  db.all('PRAGMA table_info(check_ins)', (err, rows) => {
    if (!err && rows && rows.length > 0) {
      const hasOldSchema = (rows as { name: string }[]).some((row) => row.name === 'feelingLevel');
      const hasAnalysisColumn = (rows as { name: string }[]).some((row) => row.name === 'analysis');
      const hasRecommendationsColumn = (rows as { name: string }[]).some(
        (row) => row.name === 'recommendations',
      );
      if (hasOldSchema || !hasAnalysisColumn || !hasRecommendationsColumn) {
        console.log(
          '[database]: Outdated schema detected (missing analysis or recommendations). Migrating check_ins table...',
        );
        db.run('DROP TABLE check_ins', (dropErr) => {
          if (dropErr) {
            console.error('Failed to drop old check_ins table:', dropErr.message);
          } else {
            createTable();
          }
        });
        return;
      }
    }
    createTable();
  });
}

/**
 * Creates the check_ins table with the new unified score schema.
 */
function createTable(): void {
  db.run(
    `CREATE TABLE IF NOT EXISTS check_ins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      moodScore INTEGER NOT NULL,
      stressScore INTEGER NOT NULL,
      energyScore INTEGER NOT NULL,
      sleepScore INTEGER NOT NULL,
      journalEntry TEXT NOT NULL,
      analysis TEXT,
      recommendations TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    (err) => {
      if (err) {
        console.error('Failed to run migration:', err.message);
      } else {
        console.log('[database]: check_ins table verified/initialized with new schema.');
      }
    },
  );
}

/**
 * Executes a write query (INSERT, UPDATE, DELETE).
 * Returns the auto-increment lastID on success.
 */
export const runQuery = (sql: string, params: unknown[] = []): Promise<{ id: number }> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (this: sqlite3.RunResult, err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID });
      }
    });
  });
};

/**
 * Executes a query that retrieves multiple rows.
 */
export const allQuery = <T>(sql: string, params: unknown[] = []): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows as T[]);
      }
    });
  });
};

export default db;
