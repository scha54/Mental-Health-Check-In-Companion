"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHealth = void 0;
/**
 * Handles GET requests to check backend health status.
 * @param _req Express request object (unused)
 * @param res Express response object
 */
const getHealth = (_req, res) => {
    const healthResponse = {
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
exports.getHealth = getHealth;
//# sourceMappingURL=health.controller.js.map