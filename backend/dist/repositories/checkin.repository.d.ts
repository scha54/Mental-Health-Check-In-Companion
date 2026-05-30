import type { CheckIn, CreateCheckInDTO, MoodAnalysis } from '@companion/shared';
/**
 * Interface defining query actions for the CheckIn repository.
 */
export interface ICheckInRepository {
    findAll(): Promise<CheckIn[]>;
    findById(id: number): Promise<CheckIn | null>;
    findLast30(): Promise<CheckIn[]>;
    create(dto: CreateCheckInDTO, analysis?: MoodAnalysis, recommendations?: string[]): Promise<CheckIn>;
}
/**
 * SQLite Repository implementing direct data layer transactions.
 */
export declare class CheckInRepository implements ICheckInRepository {
    /**
     * Maps a raw SQLite database row to our typed CheckIn model.
     */
    private mapRow;
    /**
     * Retrieves all check-in entries from the SQLite DB.
     */
    findAll(): Promise<CheckIn[]>;
    /**
     * Retrieves the last 30 check-in entries from the SQLite DB.
     */
    findLast30(): Promise<CheckIn[]>;
    /**
     * Finds a check-in record by its unique database ID.
     */
    findById(id: number): Promise<CheckIn | null>;
    /**
     * Inserts a new check-in record into the SQLite DB along with its analysis and recommendations.
     */
    create(dto: CreateCheckInDTO, analysis?: MoodAnalysis, recommendations?: string[]): Promise<CheckIn>;
}
export default CheckInRepository;
//# sourceMappingURL=checkin.repository.d.ts.map