import sqlite3 from 'sqlite3';
declare const db: sqlite3.Database;
/**
 * Executes a write query (INSERT, UPDATE, DELETE).
 * Returns the auto-increment lastID on success.
 */
export declare const runQuery: (sql: string, params?: unknown[]) => Promise<{
    id: number;
}>;
/**
 * Executes a query that retrieves multiple rows.
 */
export declare const allQuery: <T>(sql: string, params?: unknown[]) => Promise<T[]>;
export default db;
//# sourceMappingURL=db.d.ts.map