import { ICheckInRepository } from '../repositories/checkin.repository';
import type { CheckIn, CreateCheckInDTO, HistoryTrendsResponse } from '@companion/shared';
/**
 * Service Layer that handles business rules, input validations, and delegates data access to the repository.
 */
export declare class CheckInService {
    private repository;
    constructor(repository: ICheckInRepository);
    /**
     * Retrieves all mental health check-ins.
     */
    getAllCheckIns(): Promise<CheckIn[]>;
    /**
     * Retrieves the score trends of the last 30 check-ins in chronological order.
     */
    getHistoryTrends(): Promise<HistoryTrendsResponse>;
    /**
     * Validates, analyzes, generates recommendations, and saves a new check-in entry.
     */
    saveCheckIn(dto: CreateCheckInDTO): Promise<CheckIn>;
}
export default CheckInService;
//# sourceMappingURL=checkin.service.d.ts.map