"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MoodAnalyzerService = void 0;
/**
 * Service that implements the Mood Analysis Agent logic.
 * Analyzes check-in inputs and journal text to generate a structured JSON report.
 */
class MoodAnalyzerService {
    /**
     * Evaluates scores and journal entry content to return a MoodAnalysis object.
     * Ensures no diagnostics, tentative statements, and no medical advice.
     */
    static analyze(dto) {
        const journalLower = dto.journalEntry.toLowerCase();
        // 1. Keyword Definitions
        const joyWords = [
            'happy',
            'joy',
            'excited',
            'good',
            'great',
            'content',
            'wonderful',
            'love',
            'blessed',
            'proud',
            'accomplished',
            'pleasant',
        ];
        const anxietyWords = [
            'anxious',
            'worried',
            'fear',
            'afraid',
            'nervous',
            'scared',
            'stress',
            'overwhelm',
            'anxiety',
            'panic',
        ];
        const sadnessWords = [
            'sad',
            'down',
            'lonely',
            'hurt',
            'pain',
            'heavy',
            'crying',
            'cry',
            'grief',
            'empty',
        ];
        const angerWords = ['angry', 'mad', 'frustrated', 'irritated', 'annoyed', 'hate', 'furious'];
        const fatigueWords = [
            'tired',
            'exhausted',
            'fatigued',
            'drained',
            'sleepy',
            'lazy',
            'heavy',
            'burnout',
        ];
        const calmWords = ['calm', 'peace', 'relax', 'serene', 'quiet', 'rested', 'mindful'];
        const crisisWords = [
            'suicide',
            'self-harm',
            'kill myself',
            'end my life',
            'hurt myself',
            'want to die',
            'harm myself',
        ];
        // 2. Count Keyword Frequency
        const countMatches = (words) => {
            return words.reduce((acc, word) => {
                const regex = new RegExp(`\\b${word}\\b`, 'gi');
                const matches = journalLower.match(regex);
                return acc + (matches ? matches.length : 0);
            }, 0);
        };
        const joyCount = countMatches(joyWords);
        const anxietyCount = countMatches(anxietyWords);
        const sadnessCount = countMatches(sadnessWords);
        const angerCount = countMatches(angerWords);
        const fatigueCount = countMatches(fatigueWords);
        const calmCount = countMatches(calmWords);
        const hasCrisis = crisisWords.some((word) => journalLower.includes(word));
        // 3. Determine Primary Emotion Heuristic
        const emotionCounts = [
            { name: 'Joy / Contentment', count: joyCount },
            { name: 'Anxiety / Worry', count: anxietyCount },
            { name: 'Sadness / Grief', count: sadnessCount },
            { name: 'Anger / Frustration', count: angerCount },
            { name: 'Weariness / Fatigue', count: fatigueCount },
            { name: 'Calm / Tranquility', count: calmCount },
        ];
        let maxEmotion = emotionCounts.reduce((prev, current) => current.count > prev.count ? current : prev);
        // If no keywords matched, decide based on scores
        if (maxEmotion.count === 0) {
            if (dto.stressScore >= 7) {
                maxEmotion = { name: 'Anxiety / Worry', count: 0 };
            }
            else if (dto.energyScore <= 3 || dto.sleepScore <= 3) {
                maxEmotion = { name: 'Weariness / Fatigue', count: 0 };
            }
            else if (dto.moodScore >= 7) {
                maxEmotion = { name: 'Joy / Contentment', count: 0 };
            }
            else {
                maxEmotion = { name: 'Calm / Tranquility', count: 0 };
            }
        }
        // 4. Score-Based Categorizations
        let overallMood = 'Stable / Balanced';
        if (dto.moodScore >= 8) {
            overallMood = 'Elevated / Positive';
        }
        else if (dto.moodScore <= 3) {
            overallMood = 'Restless / Low';
        }
        let stressLevel = 'Moderate';
        if (dto.stressScore >= 8) {
            stressLevel = 'High / Elevated';
        }
        else if (dto.stressScore <= 3) {
            stressLevel = 'Low / Relaxed';
        }
        let energyLevel = 'Moderate';
        if (dto.energyScore >= 8) {
            energyLevel = 'High / Vibrant';
        }
        else if (dto.energyScore <= 3) {
            energyLevel = 'Low / Fatigued';
        }
        let sleepLevel = 'Fair';
        if (dto.sleepScore >= 8) {
            sleepLevel = 'Restorative';
        }
        else if (dto.sleepScore <= 3) {
            sleepLevel = 'Restless / Insufficient';
        }
        // 5. Generate Risk Flags (Non-diagnostic safety heuristics)
        const riskFlags = [];
        if (hasCrisis) {
            riskFlags.push('Safety notice: Expressed self-harm/safety thoughts. Please consider reaching out to a support line (e.g. 988).');
        }
        if (dto.stressScore >= 8 && dto.sleepScore <= 3) {
            riskFlags.push('High stress accumulation combined with severe sleep debt');
        }
        else {
            if (dto.stressScore >= 8) {
                riskFlags.push('High stress accumulation');
            }
            if (dto.sleepScore <= 3) {
                riskFlags.push('Severe sleep debt');
            }
        }
        if (dto.energyScore <= 3 && dto.moodScore <= 3) {
            riskFlags.push('Potential burnout or exhaustion risks');
        }
        // 6. Empathy-Driven Summary (Non-medical, tentative language)
        const moodDesc = overallMood.toLowerCase().split(' / ')[1] || 'balanced';
        const emotionDesc = maxEmotion.name.toLowerCase();
        let summary = `Reflections suggest a possibility of feeling ${moodDesc} today. `;
        summary += `The metrics indicate a combination of ${stressLevel.toLowerCase()} stress and ${energyLevel.toLowerCase()} energy. `;
        summary += `There appear to be tentative signs of ${emotionDesc}. `;
        summary += `Sleep quality seems to be ${sleepLevel.toLowerCase()}. `;
        if (dto.sleepScore <= 4) {
            summary += 'The journal suggests sleep quality might be impacting overall recovery. ';
        }
        else if (dto.sleepScore >= 8 && dto.moodScore >= 7) {
            summary += "Restorative rest seems to be positively supporting today's outlook. ";
        }
        // Final caution phrasing to never claim absolute certainty
        summary +=
            'This analysis offers a tentative overview of current metrics for self-reflection and does not replace professional guidance.';
        return {
            overallMood,
            primaryEmotion: maxEmotion.name,
            stressLevel,
            riskFlags,
            summary,
        };
    }
}
exports.MoodAnalyzerService = MoodAnalyzerService;
exports.default = MoodAnalyzerService;
//# sourceMappingURL=mood-analyzer.service.js.map