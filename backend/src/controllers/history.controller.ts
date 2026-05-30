import { Request, Response } from 'express';
import { CheckInRepository } from '../repositories/checkin.repository';
import { CheckInService } from '../services/checkin.service';

// Instantiation of Repository and Service dependencies
const checkInRepository = new CheckInRepository();
const checkInService = new CheckInService(checkInRepository);

/**
 * Express handler to retrieve the last 30 check-ins aggregated as trend items.
 */
export const getHistory = async (_req: Request, res: Response): Promise<void> => {
  try {
    const data = await checkInService.getHistoryTrends();
    res.status(200).json(data);
  } catch (error: unknown) {
    console.error('[server]: Failed to get history trends:', error);
    res.status(500).json({ error: 'Failed to retrieve historical mood tracking' });
  }
};
export default getHistory;
