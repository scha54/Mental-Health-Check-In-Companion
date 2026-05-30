import { Request, Response } from 'express';
import { CheckInRepository } from '../repositories/checkin.repository';
import { CheckInService } from '../services/checkin.service';

// Instantiation of the Repository and Service dependencies
const checkInRepository = new CheckInRepository();
const checkInService = new CheckInService(checkInRepository);

/**
 * Express handler to get all check-ins.
 */
export const getCheckIns = async (_req: Request, res: Response): Promise<void> => {
  try {
    const rows = await checkInService.getAllCheckIns();
    res.status(200).json(rows);
  } catch (error: unknown) {
    console.error('[server]: Failed to get check-ins:', error);
    res.status(500).json({ error: 'Failed to retrieve check-in history' });
  }
};

/**
 * Express handler to validate and create a new check-in.
 */
export const createCheckIn = async (req: Request, res: Response): Promise<void> => {
  try {
    const newRecord = await checkInService.saveCheckIn(req.body);
    res.status(201).json(newRecord);
  } catch (error: unknown) {
    console.error('[server]: Failed to save check-in:', error);
    const message = error instanceof Error ? error.message : '';

    // Check if it is a user input validation error
    if (message.startsWith('Validation failed:')) {
      res.status(400).json({ error: message });
    } else {
      res.status(500).json({ error: 'Failed to save check-in submission' });
    }
  }
};
