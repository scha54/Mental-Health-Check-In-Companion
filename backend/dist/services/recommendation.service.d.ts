import type { MoodAnalysis } from '@companion/shared';
/**
 * Service that implements the Wellness Coaching Agent logic.
 * Generates personalized, practical tips based on mood analysis findings.
 */
export declare class RecommendationService {
    /**
     * Evaluates a check-in's mood analysis and returns exactly 5 practical wellness tips.
     * Addresses hydration, sleep, movement, mindfulness, and social connection.
     */
    static getRecommendations(analysis: MoodAnalysis): string[];
}
export default RecommendationService;
//# sourceMappingURL=recommendation.service.d.ts.map