import { ICheckInRepository } from '../repositories/checkin.repository';
import { MoodAnalyzerService } from './mood-analyzer.service';
import { RecommendationService } from './recommendation.service';
import type {
  CheckIn,
  CreateCheckInDTO,
  TrendItem,
  HistoryTrendsResponse,
} from '@companion/shared';

/**
 * Service Layer that handles business rules, input validations, and delegates data access to the repository.
 */
export class CheckInService {
  private repository: ICheckInRepository;

  constructor(repository: ICheckInRepository) {
    this.repository = repository;
  }

  /**
   * Retrieves all mental health check-ins.
   */
  async getAllCheckIns(): Promise<CheckIn[]> {
    return this.repository.findAll();
  }

  /**
   * Retrieves the score trends of the last 30 check-ins in chronological order.
   */
  async getHistoryTrends(): Promise<HistoryTrendsResponse> {
    const logs = await this.repository.findLast30();

    const trends: TrendItem[] = logs.map((log) => {
      const dateStr =
        log.createdAt.split(' ')[0] || new Date(log.createdAt).toISOString().split('T')[0] || '';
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
  async saveCheckIn(dto: CreateCheckInDTO): Promise<CheckIn> {
    // Business validation helper
    const validateScore = (score: number, label: string): void => {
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

    const sanitizedDto: CreateCheckInDTO = {
      moodScore: Number(dto.moodScore),
      stressScore: Number(dto.stressScore),
      energyScore: Number(dto.energyScore),
      sleepScore: Number(dto.sleepScore),
      journalEntry: dto.journalEntry.trim(),
    };

    // Run Mood Analysis Agent
    const analysis = MoodAnalyzerService.analyze(sanitizedDto);

    // Run Wellness Recommendation Agent
    const recommendations = RecommendationService.getRecommendations(analysis);

    // Call repository to persist record with its analysis and recommendations
    return this.repository.create(sanitizedDto, analysis, recommendations);
  }
}
export default CheckInService;
