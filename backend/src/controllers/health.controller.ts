import { Request, Response } from 'express';
import { HealthStatusResponse } from '@companion/shared';

/**
 * Handles GET requests to check backend health status.
 * @param _req Express request object (unused)
 * @param res Express response object
 */
export const getHealth = (_req: Request, res: Response): void => {
  const healthResponse: HealthStatusResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    services: {
      database: 'up', // Mock database status for initial setup
    },
  };

  res.status(200).json(healthResponse);
};
