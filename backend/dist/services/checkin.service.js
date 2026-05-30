"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckInService = void 0;
const mood_analyzer_service_1 = require("./mood-analyzer.service");
const recommendation_service_1 = require("./recommendation.service");
/**
 * Service Layer that handles business rules, input validations, and delegates data access to the repository.
 */
class CheckInService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    /**
     * Retrieves all mental health check-ins.
     */
    async getAllCheckIns() {
        return this.repository.findAll();
    }
    /**
     * Retrieves the score trends of the last 30 check-ins in chronological order.
     */
    async getHistoryTrends() {
        const logs = await this.repository.findLast30();
        const trends = logs.map((log) => {
            const dateStr = log.createdAt.split(' ')[0] || new Date(log.createdAt).toISOString().split('T')[0] || '';
            return {
                id: log.id,
                date: dateStr,
                createdAt: log.createdAt,
                moodScore: log.moodScore,
                stressScore: log.stressScore,
                energyScore: log.energyScore,
                sleepScore: log.sleepScore,
            };
        });
        // Chronological order (oldest to newest)
        trends.reverse();
        return { trends };
    }
    /**
     * Validates, analyzes, generates recommendations, and saves a new check-in entry.
     */
    async saveCheckIn(dto) {
        // Business validation helper
        const validateScore = (score, label) => {
            const num = Number(score);
            if (isNaN(num) || !Number.isInteger(num) || num < 1 || num > 10) {
                throw new Error(`Validation failed: ${label} must be an integer between 1 and 10.`);
            }
        };
        // Run score validation checks
        validateScore(dto.moodScore, 'Mood score');
        validateScore(dto.stressScore, 'Stress score');
        validateScore(dto.energyScore, 'Energy score');
        validateScore(dto.sleepScore, 'Sleep score');
        // Run text validation checks
        if (typeof dto.journalEntry !== 'string' || !dto.journalEntry.trim()) {
            throw new Error('Validation failed: Journal entry must be a non-empty text string.');
        }
        const sanitizedDto = {
            moodScore: Number(dto.moodScore),
            stressScore: Number(dto.stressScore),
            energyScore: Number(dto.energyScore),
            sleepScore: Number(dto.sleepScore),
            journalEntry: dto.journalEntry.trim(),
        };
        // Run Mood Analysis Agent
        const analysis = mood_analyzer_service_1.MoodAnalyzerService.analyze(sanitizedDto);
        // Run Wellness Recommendation Agent
        const recommendations = recommendation_service_1.RecommendationService.getRecommendations(analysis);
        // Call repository to persist record with its analysis and recommendations
        return this.repository.create(sanitizedDto, analysis, recommendations);
    }
}
exports.CheckInService = CheckInService;
exports.default = CheckInService;
//# sourceMappingURL=checkin.service.js.map