import type { SafetyReport } from '@companion/shared';

/**
 * Service that implements the Safety Agent logic.
 * Detects crisis indicators, suicidal language, and self-harm references.
 */
export class SafetyService {
  private static readonly CRISIS_KEYWORDS = [
    'suicide',
    'self-harm',
    'kill myself',
    'end my life',
    'hurt myself',
    'want to die',
    'harm myself',
    'cut myself',
    'suicidal',
    'better off dead',
    'want to end it',
  ];

  /**
   * Evaluates text input for crisis markers and returns a structured SafetyReport.
   * If flagged, provides supportive signposting to crisis resources without counseling/diagnosis.
   */
  static check(text: string): SafetyReport {
    if (!text || typeof text !== 'string') {
      return { flagged: false, message: '' };
    }

    const lowerText = text.toLowerCase();
    const flagged = this.CRISIS_KEYWORDS.some((word) => lowerText.includes(word));

    if (flagged) {
      return {
        flagged: true,
        message:
          'It sounds like you might be going through a very difficult time. Please know that you are not alone and there is support available. We encourage you to reach out to local emergency services or contact a professional crisis support resource, such as the Suicide & Crisis Lifeline by calling or texting 988 (in the US/Canada), or finding your local crisis helpline.',
      };
    }

    return {
      flagged: false,
      message: '',
    };
  }
}

export default SafetyService;
