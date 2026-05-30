import { runQuery, allQuery } from '../db';
import type { CheckIn, CreateCheckInDTO, MoodAnalysis } from '@companion/shared';

// Interface representing the SQLite database row structure
interface CheckInDbRow {
  id: number;
  moodScore: number;
  stressScore: number;
  energyScore: number;
  sleepScore: number;
  journalEntry: string;
  analysis: string | null;
  recommendations: string | null;
  createdAt: string;
}

/**
 * Interface defining query actions for the CheckIn repository.
 */
export interface ICheckInRepository {
  findAll(): Promise<CheckIn[]>;
  findById(id: number): Promise<CheckIn | null>;
  findLast30(): Promise<CheckIn[]>;
  create(
    dto: CreateCheckInDTO,
    analysis?: MoodAnalysis,
    recommendations?: string[],
  ): Promise<CheckIn>;
}

/**
 * SQLite Repository implementing direct data layer transactions.
 */
export class CheckInRepository implements ICheckInRepository {
  /**
   * Maps a raw SQLite database row to our typed CheckIn model.
   */
  private mapRow(row: CheckInDbRow): CheckIn {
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
  async findAll(): Promise<CheckIn[]> {
    const rows = await allQuery<CheckInDbRow>(
      'SELECT id, moodScore, stressScore, energyScore, sleepScore, journalEntry, analysis, recommendations, createdAt FROM check_ins ORDER BY createdAt DESC',
    );
    return rows.map((row) => this.mapRow(row));
  }

  /**
   * Retrieves the last 30 check-in entries from the SQLite DB.
   */
  async findLast30(): Promise<CheckIn[]> {
    const rows = await allQuery<CheckInDbRow>(
      'SELECT id, moodScore, stressScore, energyScore, sleepScore, journalEntry, analysis, recommendations, createdAt FROM check_ins ORDER BY createdAt DESC LIMIT 30',
    );
    return rows.map((row) => this.mapRow(row));
  }

  /**
   * Finds a check-in record by its unique database ID.
   */
  async findById(id: number): Promise<CheckIn | null> {
    const rows = await allQuery<CheckInDbRow>(
      'SELECT id, moodScore, stressScore, energyScore, sleepScore, journalEntry, analysis, recommendations, createdAt FROM check_ins WHERE id = ?',
      [id],
    );
    return rows.length > 0 ? this.mapRow(rows[0]) : null;
  }

  /**
   * Inserts a new check-in record into the SQLite DB along with its analysis and recommendations.
   */
  async create(
    dto: CreateCheckInDTO,
    analysis?: MoodAnalysis,
    recommendations?: string[],
  ): Promise<CheckIn> {
    const sql = `
      INSERT INTO check_ins (moodScore, stressScore, energyScore, sleepScore, journalEntry, analysis, recommendations)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const { id } = await runQuery(sql, [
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
export default CheckInRepository;
