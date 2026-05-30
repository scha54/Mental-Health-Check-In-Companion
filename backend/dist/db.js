"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.allQuery = exports.runQuery = void 0;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
// Enable verbose mode for debugging stack traces
const sqlite = sqlite3_1.default.verbose();
const dbPath = path_1.default.resolve(__dirname, '../database.sqlite');
const db = new sqlite.Database(dbPath, (err) => {
    if (err) {
        console.error('Failed to connect to the database:', err.message);
    }
    else {
        console.log(`[database]: Connected to SQLite database at: ${dbPath}`);
        initializeDb();
    }
});
/**
 * Initializes the database schemas and migrations.
 */
function initializeDb() {
    // Query table structure to see if old schema exists
    db.all('PRAGMA table_info(check_ins)', (err, rows) => {
        if (!err && rows && rows.length > 0) {
            const hasOldSchema = rows.some((row) => row.name === 'feelingLevel');
            const hasAnalysisColumn = rows.some((row) => row.name === 'analysis');
            const hasRecommendationsColumn = rows.some((row) => row.name === 'recommendations');
            if (hasOldSchema || !hasAnalysisColumn || !hasRecommendationsColumn) {
                console.log('[database]: Outdated schema detected (missing analysis or recommendations). Migrating check_ins table...');
                db.run('DROP TABLE check_ins', (dropErr) => {
                    if (dropErr) {
                        console.error('Failed to drop old check_ins table:', dropErr.message);
                    }
                    else {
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
function createTable() {
    db.run(`CREATE TABLE IF NOT EXISTS check_ins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      moodScore INTEGER NOT NULL,
      stressScore INTEGER NOT NULL,
      energyScore INTEGER NOT NULL,
      sleepScore INTEGER NOT NULL,
      journalEntry TEXT NOT NULL,
      analysis TEXT,
      recommendations TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Failed to run migration:', err.message);
        }
        else {
            console.log('[database]: check_ins table verified/initialized with new schema.');
        }
    });
}
/**
 * Executes a write query (INSERT, UPDATE, DELETE).
 * Returns the auto-increment lastID on success.
 */
const runQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) {
                reject(err);
            }
            else {
                resolve({ id: this.lastID });
            }
        });
    });
};
exports.runQuery = runQuery;
/**
 * Executes a query that retrieves multiple rows.
 */
const allQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows);
            }
        });
    });
};
exports.allQuery = allQuery;
exports.default = db;
//# sourceMappingURL=db.js.map