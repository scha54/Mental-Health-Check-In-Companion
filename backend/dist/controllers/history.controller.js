"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHistory = void 0;
const checkin_repository_1 = require("../repositories/checkin.repository");
const checkin_service_1 = require("../services/checkin.service");
// Instantiation of Repository and Service dependencies
const checkInRepository = new checkin_repository_1.CheckInRepository();
const checkInService = new checkin_service_1.CheckInService(checkInRepository);
/**
 * Express handler to retrieve the last 30 check-ins aggregated as trend items.
 */
const getHistory = async (_req, res) => {
    try {
        const data = await checkInService.getHistoryTrends();
        res.status(200).json(data);
    }
    catch (error) {
        console.error('[server]: Failed to get history trends:', error);
        res.status(500).json({ error: 'Failed to retrieve historical mood tracking' });
    }
};
exports.getHistory = getHistory;
exports.default = exports.getHistory;
//# sourceMappingURL=history.controller.js.map