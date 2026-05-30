import type { SafetyReport } from '@companion/shared';
/**
 * Service that implements the Safety Agent logic.
 * Detects crisis indicators, suicidal language, and self-harm references.
 */
export declare class SafetyService {
    private static readonly CRISIS_KEYWORDS;
    /**
     * Evaluates text input for crisis markers and returns a structured SafetyReport.
     * If flagged, provides supportive signposting to crisis resources without counseling/diagnosis.
     */
    static check(text: string): SafetyReport;
}
export default SafetyService;
//# sourceMappingURL=safety.service.d.ts.map