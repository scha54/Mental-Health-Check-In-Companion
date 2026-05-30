"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckInRepository = void 0;
const db_1 = require("../db");
/**
 * SQLite Repository implementing direct data layer transactions.
 */
class CheckInRepository {
    /**
     * Maps a raw SQLite database row to our typed CheckIn model.
     */
    mapRow(row) {
        return {
            id: row.id,
            moodScore: row.moodScore,
            stressScore: row.stressScore,
            energyScore: row.energyScore,
            sleepScore: row.sleepScore,
            journalEntry: row.journalEntry,
            createdAt: row.createdAt,
            analysis: row.analysis ? JSON.parse(row.analysis) : undefined,
            recommendations: row.recommendations ? JSON.parse(row.recommendations) : undefined,
        };
    }
    /**
     * Retrieves all check-in entries from the SQLite DB.
     */
    async findAll() {
        const rows = await (0, db_1.allQuery)('SELECT id, moodScore, stressScore, energyScore, sleepScore, journalEntry, analysis, recommendations, createdAt FROM check_ins ORDER BY createdAt DESC');
        return rows.map((row) => this.mapRow(row));
    }
    /**
     * Retrieves the last 30 check-in entries from the SQLite DB.
     */
    async findLast30() {
        const rows = await (0, db_1.allQuery)('SELECT id, moodScore, stressScore, energyScore, sleepScore, journalEntry, analysis, recommendations, createdAt FROM check_ins ORDER BY createdAt DESC LIMIT 30');
        return rows.map((row) => this.mapRow(row));
    }
    /**
     * Finds a check-in record by its unique database ID.
     */
    async findById(id) {
        const rows = await (0, db_1.allQuery)('SELECT id, moodScore, stressScore, energyScore, sleepScore, journalEntry, analysis, recommendations, createdAt FROM check_ins WHERE id = ?', [id]);
        return rows.length > 0 ? this.mapRow(rows[0]) : null;
    }
    /**
     * Inserts a new check-in record into the SQLite DB along with its analysis and recommendations.
     */
    async create(dto, analysis, recommendations) {
        const sql = `
      INSERT INTO check_ins (moodScore, stressScore, energyScore, sleepScore, journalEntry, analysis, recommendations)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
        const { id } = await (0, db_1.runQuery)(sql, [
            dto.moodScore,
            dto.stressScore,
            dto.energyScore,
            dto.sleepScore,
            dto.journalEntry,
            analysis ? JSON.stringify(analysis) : null,
            recommendations ? JSON.stringify(recommendations) : null,
        ]);
        const newRecord = await this.findById(id);
        if (!newRecord) {
            throw new Error(`Database error: Failed to retrieve newly created check-in with id ${id}`);
        }
        return newRecord;
    }
}
exports.CheckInRepository = CheckInRepository;
exports.default = CheckInRepository;
//# sourceMappingURL=checkin.repository.js.map