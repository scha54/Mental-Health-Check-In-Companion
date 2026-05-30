import { Request, Response } from 'express';
import { MoodAnalyzerService } from '../services/mood-analyzer.service';
import { RecommendationService } from '../services/recommendation.service';
import type { CreateCheckInDTO, InsightsResponse } from '@companion/shared';

/**
 * Express handler to calculate on-the-fly sentiment analysis and wellness recommendations.
 */
export const getInsights = async (req: Request, res: Response): Promise<void> => {
  console.log('[insights]: Incoming insights request received');

  try {
    const { moodScore, stressScore, energyScore, sleepScore, journalEntry } = req.body;

    // 1. Validation Helper
    const validateScore = (val: unknown, label: string): void => {
      const num = Number(val);
      if (
        val === undefined ||
        val === null ||
        isNaN(num) ||
        !Number.isInteger(num) ||
        num < 1 ||
        num > 10
      ) {
        throw new Error(
          `Validation failed: ${label} is required and must be an integer between 1 and 10.`,
        );
      }
    };

    // 2. Validate input fields
    try {
      validateScore(moodScore, 'Mood score');
      validateScore(stressScore, 'Stress score');
      validateScore(energyScore, 'Energy score');
      validateScore(sleepScore, 'Sleep score');

      if (typeof journalEntry !== 'string' || !journalEntry.trim()) {
        throw new Error(
          'Validation failed: Journal entry is required and must be a non-empty text string.',
        );
      }
    } catch (valErr: unknown) {
      const errMsg = valErr instanceof Error ? valErr.message : 'Unknown validation error';
      console.warn(`[insights]: Validation failed: ${errMsg}`);
      res.status(400).json({ error: errMsg });
      return;
    }

    console.log('[insights]: Payload validation successful');

    const sanitizedDto: CreateCheckInDTO = {
      moodScore: Number(moodScore),
      stressScore: Number(stressScore),
      energyScore: Number(energyScore),
      sleepScore: Number(sleepScore),
      journalEntry: journalEntry.trim(),
    };

    // 3. Run Mood Analysis Agent
    console.log('[insights]: Running Mood Analysis Agent');
    const analysis = MoodAnalyzerService.analyze(sanitizedDto);

    // 4. Run Wellness Recommendation Agent
    console.log('[insights]: Running Wellness Recommendation Agent');
    const recommendations = RecommendationService.getRecommendations(analysis);

    const combinedResponse: InsightsResponse = {
      analysis,
      recommendations,
    };

    console.log('[insights]: Successfully compiled insights report');
    res.status(200).json(combinedResponse);
  } catch (err: unknown) {
    console.error('[insights]: Failed to process insights request:', err);
    res.status(500).json({ error: 'Internal server error while processing wellness insights.' });
  }
};
export default getInsights;
