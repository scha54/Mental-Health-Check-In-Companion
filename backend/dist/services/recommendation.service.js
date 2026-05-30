"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecommendationService = void 0;
/**
 * Service that implements the Wellness Coaching Agent logic.
 * Generates personalized, practical tips based on mood analysis findings.
 */
class RecommendationService {
    /**
     * Evaluates a check-in's mood analysis and returns exactly 5 practical wellness tips.
     * Addresses hydration, sleep, movement, mindfulness, and social connection.
     */
    static getRecommendations(analysis) {
        const recommendations = [];
        // 1. Hydration Category
        const hasHighStress = analysis.stressLevel.toLowerCase().includes('high');
        if (hasHighStress) {
            recommendations.push('Hydration: Take a slow sip of water. Drinking a glass of water slowly can help serve as a physical grounding technique to break high stress cycles.');
        }
        else {
            recommendations.push('Hydration: Drink a glass of water now. Keeping hydrated supports overall cognitive function and helps maintain stable energy throughout the day.');
        }
        // 2. Sleep Category
        const hasSleepIssues = analysis.riskFlags.some((flag) => flag.toLowerCase().includes('sleep'));
        if (hasSleepIssues) {
            recommendations.push('Sleep: Establish a calming wind-down routine tonight. Consider switching off electronic screens 45 minutes before sleep to help manage fatigue.');
        }
        else {
            recommendations.push('Sleep: Maintain a consistent sleep schedule. Going to bed at a regular time tonight supports the natural rhythms of your body.');
        }
        // 3. Movement Category
        const hasLowEnergy = analysis.riskFlags.some((flag) => flag.toLowerCase().includes('burnout') || flag.toLowerCase().includes('exhaustion'));
        if (hasLowEnergy) {
            recommendations.push('Movement: Try gentle physical stretches or a short, leisurely stroll. Low-intensity movement can revive energy levels without straining the body.');
        }
        else if (hasHighStress) {
            recommendations.push('Movement: Engage in a brisk 10-minute walk. Rhythmic, active movement is helpful for releasing physical tension accumulated from stress.');
        }
        else {
            recommendations.push('Movement: Aim for 15-20 minutes of moderate activity today, such as a walk or light exercises, to support circulation and mood.');
        }
        // 4. Mindfulness Category
        if (hasHighStress) {
            recommendations.push('Mindfulness: Try a short 3-minute breathing exercise. Inhale for 4 seconds, hold for 4, exhale for 4, and hold for 4 to help center yourself.');
        }
        else {
            recommendations.push('Mindfulness: Spend 5 minutes in quiet reflection or focus on your breath to bring awareness into the present moment.');
        }
        // 5. Social Connection Category
        const hasSadness = analysis.primaryEmotion.toLowerCase().includes('sadness') ||
            analysis.primaryEmotion.toLowerCase().includes('grief') ||
            analysis.primaryEmotion.toLowerCase().includes('worry') ||
            analysis.primaryEmotion.toLowerCase().includes('anxiety');
        if (hasSadness || hasHighStress) {
            recommendations.push('Social Connection: Reach out to a trusted friend or family member for a light chat, even sending a quick message can help you feel supported.');
        }
        else {
            recommendations.push('Social Connection: Share a positive moment or check in with a friend or colleague today to maintain supportive connections.');
        }
        return recommendations.slice(0, 5); // Ensure maximum 5 recommendations
    }
}
exports.RecommendationService = RecommendationService;
exports.default = RecommendationService;
//# sourceMappingURL=recommendation.service.js.map