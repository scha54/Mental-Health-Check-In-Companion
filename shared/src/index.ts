/**
 * API response for health checks.
 */
export interface HealthStatusResponse {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  version: string;
  services: {
    database: 'up' | 'down';
  };
}

/**
 * Structure of the Mood Analysis Agent's output.
 */
export interface MoodAnalysis {
  overallMood: string;
  primaryEmotion: string;
  stressLevel: string;
  riskFlags: string[];
  summary: string;
}

/**
 * Interface representing a daily check-in submission.
 */
export interface CheckIn {
  id: number;
  createdAt: string; // ISO timestamp
  moodScore: number; // 1-10
  stressScore: number; // 1-10
  energyScore: number; // 1-10
  sleepScore: number; // 1-10
  journalEntry: string;
  analysis?: MoodAnalysis; // Agent analysis report
  recommendations?: string[]; // Personalized wellness tips
}

/**
 * Data Transfer Object for creating a check-in.
 */
export type CreateCheckInDTO = Omit<CheckIn, 'id' | 'createdAt' | 'analysis' | 'recommendations'>;

/**
 * Combined response from the Insights API.
 */
export interface InsightsResponse {
  analysis: MoodAnalysis;
  recommendations: string[];
}

/**
 * Individual data point representing score trends for a single check-in day.
 */
export interface TrendItem {
  id: number;
  date: string; // YYYY-MM-DD format
  createdAt: string; // Full ISO timestamp
  moodScore: number;
  stressScore: number;
  energyScore: number;
  sleepScore: number;
}

/**
 * Historical mood tracking response from GET /history.
 */
export interface HistoryTrendsResponse {
  trends: TrendItem[];
}

/**
 * Structure of the Safety Agent's output.
 */
export interface SafetyReport {
  flagged: boolean;
  message: string;
}
