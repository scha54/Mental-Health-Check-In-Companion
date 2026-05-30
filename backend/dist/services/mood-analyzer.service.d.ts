import type { CreateCheckInDTO, MoodAnalysis } from '@companion/shared';
/**
 * Service that implements the Mood Analysis Agent logic.
 * Analyzes check-in inputs and journal text to generate a structured JSON report.
 */
export declare class MoodAnalyzerService {
    /**
     * Evaluates scores and journal entry content to return a MoodAnalysis object.
     * Ensures no diagnostics, tentative statements, and no medical advice.
     */
    static analyze(dto: CreateCheckInDTO): MoodAnalysis;
}
export default MoodAnalyzerService;
//# sourceMappingURL=mood-analyzer.service.d.ts.map