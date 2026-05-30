"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCheckIn = exports.getCheckIns = void 0;
const checkin_repository_1 = require("../repositories/checkin.repository");
const checkin_service_1 = require("../services/checkin.service");
// Instantiation of the Repository and Service dependencies
const checkInRepository = new checkin_repository_1.CheckInRepository();
const checkInService = new checkin_service_1.CheckInService(checkInRepository);
/**
 * Express handler to get all check-ins.
 */
const getCheckIns = async (_req, res) => {
    try {
        const rows = await checkInService.getAllCheckIns();
        res.status(200).json(rows);
    }
    catch (error) {
        console.error('[server]: Failed to get check-ins:', error);
        res.status(500).json({ error: 'Failed to retrieve check-in history' });
    }
};
exports.getCheckIns = getCheckIns;
/**
 * Express handler to validate and create a new check-in.
 */
const createCheckIn = async (req, res) => {
    try {
        const newRecord = await checkInService.saveCheckIn(req.body);
        res.status(201).json(newRecord);
    }
    catch (error) {
        console.error('[server]: Failed to save check-in:', error);
        const message = error instanceof Error ? error.message : '';
        // Check if it is a user input validation error
        if (message.startsWith('Validation failed:')) {
            res.status(400).json({ error: message });
        }
        else {
            res.status(500).json({ error: 'Failed to save check-in submission' });
        }
    }
};
exports.createCheckIn = createCheckIn;
//# sourceMappingURL=checkin.controller.js.map