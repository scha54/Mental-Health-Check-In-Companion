import { useState, useEffect } from 'react';
import type {
  CheckIn,
  CreateCheckInDTO,
  HealthStatusResponse,
  TrendItem,
  HistoryTrendsResponse,
} from '@companion/shared';

// Helper component to render standard 1-10 scales
interface RatingScaleProps {
  id: string;
  label: string;
  value: number | null;
  onChange: (val: number) => void;
  lowLabel: string;
  highLabel: string;
  disabled?: boolean;
}

function RatingScale({
  id,
  label,
  value,
  onChange,
  lowLabel,
  highLabel,
  disabled,
}: RatingScaleProps) {
  const scale = Array.from({ length: 10 }, (_, i) => i + 1);
  return (
    <div className="form-group">
      <span className="form-label" id={`label-${id}`}>
        {label} *
      </span>
      <div className="rating-scale-container" role="radiogroup" aria-labelledby={`label-${id}`}>
        <div className="rating-scale-buttons">
          {scale.map((num) => (
            <button
              key={num}
              type="button"
              role="radio"
              aria-checked={value === num}
              className={`rating-scale-btn ${value === num ? 'selected' : ''}`}
              onClick={() => onChange(num)}
              disabled={disabled}
            >
              {num}
            </button>
          ))}
        </div>
        <div className="rating-scale-labels">
          <span>{lowLabel}</span>
          <span>{highLabel}</span>
        </div>
      </div>
    </div>
  );
}

interface TrendLineChartProps {
  data: TrendItem[];
  metricKey: 'moodScore' | 'stressScore' | 'energyScore' | 'sleepScore';
  title: string;
  color: string;
  gradientId: string;
  emoji: string;
}

function TrendLineChart({ data, metricKey, title, color, gradientId, emoji }: TrendLineChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 500;
  const height = 220;
  const paddingLeft = 35;
  const paddingRight = 15;
  const paddingTop = 25;
  const paddingBottom = 40;
  const plotWidth = width - paddingLeft - paddingRight;
  const plotHeight = height - paddingTop - paddingBottom;

  const N = data.length;

  // Horizontal Gridline Scores
  const gridScores = [1, 4, 7, 10];

  if (N === 0) {
    return (
      <div className="chart-empty-state">
        <span className="chart-empty-icon">{emoji}</span>
        <p>No data recorded for this metric yet.</p>
      </div>
    );
  }

  // Calculate points
  const points = data.map((item, idx) => {
    const score = item[metricKey];
    const x = N === 1 ? paddingLeft + plotWidth / 2 : paddingLeft + (idx / (N - 1)) * plotWidth;
    const y = paddingTop + plotHeight - ((score - 1) / 9) * plotHeight;
    const dateObj = new Date(
      item.createdAt.replace(' ', 'T') +
        (item.createdAt.includes('Z') || item.createdAt.includes('T') ? '' : 'Z'),
    );
    const formattedDate = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return { x, y, score, date: formattedDate };
  });

  // Create path command
  let linePath = '';
  let areaPath = '';

  if (N > 1) {
    linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    areaPath = `${linePath} L ${points[N - 1].x} ${paddingTop + plotHeight} L ${points[0].x} ${paddingTop + plotHeight} Z`;
  }

  // Pick up to 4 date indices to display on X axis
  const xLabelsIndices: number[] = [];
  if (N === 1) {
    xLabelsIndices.push(0);
  } else if (N === 2) {
    xLabelsIndices.push(0, 1);
  } else if (N === 3) {
    xLabelsIndices.push(0, 1, 2);
  } else {
    xLabelsIndices.push(0, Math.floor(N / 3), Math.floor((2 * N) / 3), N - 1);
  }

  return (
    <div className="chart-container" style={{ position: 'relative' }}>
      <div className="chart-header">
        <h4 className="chart-title">
          <span>{emoji}</span> {title}
        </h4>
        {N > 0 && (
          <span className="chart-latest-value" style={{ color }}>
            Latest: {points[points.length - 1].score}/10
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height="100%"
        className="trend-svg"
        aria-label={`${title} Trend Chart`}
        role="img"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines */}
        {gridScores.map((scoreVal) => {
          const y = paddingTop + plotHeight - ((scoreVal - 1) / 9) * plotHeight;
          return (
            <g key={scoreVal} className="gridline-group">
              <line
                x1={paddingLeft}
                y1={y}
                x2={width - paddingRight}
                y2={y}
                stroke="var(--panel-border)"
                strokeDasharray="4 4"
                strokeWidth={1}
              />
              <text
                x={paddingLeft - 8}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                fill="var(--text-muted)"
                fontSize="10px"
                fontWeight="500"
              >
                {scoreVal}
              </text>
            </g>
          );
        })}

        {/* Hover vertical indicator line */}
        {hoveredIndex !== null && N > 1 && (
          <line
            x1={points[hoveredIndex].x}
            y1={paddingTop}
            x2={points[hoveredIndex].x}
            y2={paddingTop + plotHeight}
            stroke="var(--color-primary)"
            strokeOpacity="0.3"
            strokeDasharray="2 2"
            strokeWidth={1.5}
          />
        )}

        {/* Render paths if N > 1 */}
        {N > 1 && (
          <>
            <path d={areaPath} fill={`url(#${gradientId})`} />
            <path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="drop-shadow(0px 2px 8px rgba(0,0,0,0.5))"
            />
          </>
        )}

        {/* Handle N === 1 baseline */}
        {N === 1 && (
          <line
            x1={paddingLeft}
            y1={points[0].y}
            x2={width - paddingRight}
            y2={points[0].y}
            stroke={color}
            strokeDasharray="4 4"
            strokeWidth={2}
            strokeOpacity={0.6}
          />
        )}

        {/* X Axis Labels */}
        {xLabelsIndices.map((idx) => {
          const p = points[idx];
          if (!p) return null;
          return (
            <text
              key={idx}
              x={p.x}
              y={paddingTop + plotHeight + 18}
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="9px"
              fontWeight="600"
            >
              {p.date}
            </text>
          );
        })}

        {/* Interactive Data Dots */}
        {points.map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r={hoveredIndex === idx ? (N === 1 ? 8 : 6) : N === 1 ? 6 : 3.5}
            fill={hoveredIndex === idx ? '#fff' : color}
            stroke={hoveredIndex === idx ? color : 'var(--bg-gradient-start)'}
            strokeWidth={hoveredIndex === idx ? 2.5 : 1}
            tabIndex={0}
            role="button"
            aria-label={`${title} score ${pt.score} on ${pt.date}`}
            onMouseEnter={() => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
            onFocus={() => setHoveredIndex(idx)}
            onBlur={() => setHoveredIndex(null)}
            style={{
              cursor: 'pointer',
              outline: 'none',
              transition: 'r 0.15s ease, fill 0.15s ease, stroke-width 0.15s ease',
            }}
          />
        ))}

        {/* Pulsing effect for single data point */}
        {N === 1 && (
          <circle
            cx={points[0].x}
            cy={points[0].y}
            r={12}
            fill="none"
            stroke={color}
            strokeWidth={1.5}
            strokeOpacity={0.4}
            className="pulse-circle"
          />
        )}

        {/* SVG-based Tooltip */}
        {hoveredIndex !== null && points[hoveredIndex] && (
          <g>
            <rect
              x={
                points[hoveredIndex].x - 60 < paddingLeft
                  ? paddingLeft
                  : points[hoveredIndex].x + 60 > width - paddingRight
                    ? width - paddingRight - 120
                    : points[hoveredIndex].x - 60
              }
              y={
                points[hoveredIndex].y < 60
                  ? points[hoveredIndex].y + 15
                  : points[hoveredIndex].y - 50
              }
              width={120}
              height={40}
              rx={6}
              fill="rgba(11, 10, 20, 0.95)"
              stroke="var(--panel-border)"
              strokeWidth={1}
              style={{ filter: 'drop-shadow(0px 4px 12px rgba(0, 0, 0, 0.5))' }}
            />
            <text
              x={
                points[hoveredIndex].x - 60 < paddingLeft
                  ? paddingLeft + 60
                  : points[hoveredIndex].x + 60 > width - paddingRight
                    ? width - paddingRight - 60
                    : points[hoveredIndex].x
              }
              y={
                points[hoveredIndex].y < 60
                  ? points[hoveredIndex].y + 28
                  : points[hoveredIndex].y - 37
              }
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="10px"
              fontWeight="600"
            >
              {points[hoveredIndex].date}
            </text>
            <text
              x={
                points[hoveredIndex].x - 60 < paddingLeft
                  ? paddingLeft + 60
                  : points[hoveredIndex].x + 60 > width - paddingRight
                    ? width - paddingRight - 60
                    : points[hoveredIndex].x
              }
              y={
                points[hoveredIndex].y < 60
                  ? points[hoveredIndex].y + 42
                  : points[hoveredIndex].y - 23
              }
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="12px"
              fontWeight="700"
            >
              {points[hoveredIndex].score}/10
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

const SkeletonLog = () => (
  <div className="skeleton-log-item skeleton-pulse">
    <div className="skeleton-header">
      <div className="skeleton-dot"></div>
      <div className="skeleton-line header-line"></div>
    </div>
    <div className="skeleton-metrics-grid">
      <div className="skeleton-metric"></div>
      <div className="skeleton-metric"></div>
      <div className="skeleton-metric"></div>
    </div>
    <div className="skeleton-text-line"></div>
    <div className="skeleton-text-line short"></div>
  </div>
);

export default function App() {
  // Config VITE API Endpoint
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  // Navigation state
  const [activeTab, setActiveTab] = useState<'home' | 'checkin' | 'insights' | 'trends'>('home');

  // Success Notification Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Trigger floating success notification
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // History trends state
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [trendsLoading, setTrendsLoading] = useState<boolean>(true);
  const [trendsError, setTrendsError] = useState<string | null>(null);

  // Health check state
  const [healthStatus, setHealthStatus] = useState<HealthStatusResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState<boolean>(true);
  const [healthError, setHealthError] = useState<boolean>(false);

  // Check-In form states
  const [feeling, setFeeling] = useState<number | null>(null);
  const [stress, setStress] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [sleep, setSleep] = useState<number | null>(null);
  const [journal, setJournal] = useState<string>('');

  // UI state feedback
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);

  // Check-In Logs list
  const [logs, setLogs] = useState<CheckIn[]>([]);
  const [logsLoading, setLogsLoading] = useState<boolean>(true);
  const [logsError, setLogsError] = useState<string | null>(null);

  // Fetch backend health-check status on mount
  useEffect(() => {
    const checkHealth = async () => {
      try {
        setHealthLoading(true);
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
          throw new Error('Health check responded with an error');
        }
        const data: HealthStatusResponse = await response.json();
        setHealthStatus(data);
        setHealthError(false);
      } catch (err) {
        console.error('Error connecting to backend API:', err);
        setHealthError(true);
      } finally {
        setHealthLoading(false);
      }
    };

    checkHealth();
  }, [API_BASE_URL]);

  // Fetch past check-in history on mount
  const fetchHistory = async () => {
    try {
      setLogsLoading(true);
      setLogsError(null);
      const response = await fetch(`${API_BASE_URL}/check-ins`);
      if (!response.ok) {
        throw new Error('Server responded with an error while fetching history');
      }
      const data: CheckIn[] = await response.json();
      setLogs(data);
    } catch (err: unknown) {
      console.error('Error fetching check-in history:', err);
      const errMsg = err instanceof Error ? err.message : 'Failed to retrieve check-in history.';
      setLogsError(errMsg);
    } finally {
      setLogsLoading(false);
    }
  };

  // Fetch past check-in trends
  const fetchTrends = async () => {
    try {
      setTrendsLoading(true);
      setTrendsError(null);
      const response = await fetch(`${API_BASE_URL}/history`);
      if (!response.ok) {
        throw new Error('Server responded with an error while fetching trends');
      }
      const data: HistoryTrendsResponse = await response.json();
      setTrends(data.trends);
    } catch (err: unknown) {
      console.error('Error fetching trends:', err);
      const errMsg = err instanceof Error ? err.message : 'Failed to retrieve trends history.';
      setTrendsError(errMsg);
    } finally {
      setTrendsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    fetchTrends();
  }, [API_BASE_URL]);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(false);

    // Validate inputs
    if (feeling === null || stress === null || energy === null || sleep === null) {
      setFormError('Please select a rating for all daily check-in questions.');
      return;
    }

    if (!journal.trim()) {
      setFormError('Please write a short journal entry about your day.');
      return;
    }

    const payload: CreateCheckInDTO = {
      moodScore: feeling,
      stressScore: stress,
      energyScore: energy,
      sleepScore: sleep,
      journalEntry: journal.trim(),
    };

    try {
      setSubmitting(true);
      const response = await fetch(`${API_BASE_URL}/check-ins`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit check-in');
      }

      const newRecord: CheckIn = await response.json();

      // Update local logs list immediately
      setLogs((prev) => [newRecord, ...prev]);

      // Refresh trends in real-time
      fetchTrends();

      // Reset form
      setFeeling(null);
      setStress(null);
      setEnergy(null);
      setSleep(null);
      setJournal('');
      setFormSuccess(true);
      triggerToast('Daily check-in logged successfully!');
    } catch (err: unknown) {
      console.error('Error submitting check-in:', err);
      const errMsg =
        err instanceof Error ? err.message : 'Failed to save daily check-in. Please try again.';
      setFormError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Helper to format timestamps
  const formatDate = (isoString: string) => {
    const dateStr =
      isoString.replace(' ', 'T') + (isoString.includes('Z') || isoString.includes('T') ? '' : 'Z');
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get emoji based on mood score
  const getMoodEmoji = (level: number) => {
    if (level <= 2) return '😢';
    if (level <= 4) return '🙁';
    if (level <= 6) return '😐';
    if (level <= 8) return '🙂';
    return '✨';
  };

  // Calculate historical averages
  const calculateAverages = () => {
    if (logs.length === 0) return { mood: '0.0', stress: '0.0', energy: '0.0', sleep: '0.0' };
    const sum = logs.reduce(
      (acc, log) => ({
        mood: acc.mood + log.moodScore,
        stress: acc.stress + log.stressScore,
        energy: acc.energy + log.energyScore,
        sleep: acc.sleep + log.sleepScore,
      }),
      { mood: 0, stress: 0, energy: 0, sleep: 0 },
    );
    const count = logs.length;
    return {
      mood: (sum.mood / count).toFixed(1),
      stress: (sum.stress / count).toFixed(1),
      energy: (sum.energy / count).toFixed(1),
      sleep: (sum.sleep / count).toFixed(1),
    };
  };

  const averages = calculateAverages();
  const latestLog = logs[0] || null;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title-gradient">Companion</h1>
        <p className="app-subtitle">
          Your personal mental wellness check-in space. Reflect on your mood, sleep, stress, and
          view personalized coaching tips.
        </p>

        {/* Tab selection menu */}
        <nav className="nav-tabs" aria-label="Main Navigation">
          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'checkin' ? 'active' : ''}`}
            onClick={() => setActiveTab('checkin')}
          >
            Check-In
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'insights' ? 'active' : ''}`}
            onClick={() => setActiveTab('insights')}
          >
            Wellness Insights
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'trends' ? 'active' : ''}`}
            onClick={() => setActiveTab('trends')}
          >
            Trends Dashboard
          </button>
        </nav>

        {/* Health status badge */}
        <div className="health-status-bar" id="api-health-check">
          {healthLoading && (
            <>
              <span className="status-dot loading"></span>
              <span>Checking server status...</span>
            </>
          )}
          {!healthLoading && healthError && (
            <>
              <span className="status-dot error"></span>
              <span>Backend Offline</span>
            </>
          )}
          {!healthLoading && !healthError && healthStatus && (
            <>
              <span className="status-dot active"></span>
              <span>Backend Connected (v{healthStatus.version})</span>
            </>
          )}
        </div>
      </header>

      {/* Floating Success Toast */}
      {toastMessage && (
        <div className="toast-notification" role="alert">
          <span className="toast-icon">✓</span>
          <span className="toast-text">{toastMessage}</span>
        </div>
      )}

      {activeTab === 'home' && (
        <div className="landing-container">
          {/* Hero Section */}
          <section className="hero-section">
            <div className="hero-badge">🚀 Hackathon Presentation</div>
            <h2 className="hero-title">Reflect. Understand. Grow.</h2>
            <p className="hero-text">
              Companion combines empathetic AI sentiment analysis and personalized coaching tips to
              support your daily wellness journey.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-primary hero-cta"
                onClick={() => setActiveTab('checkin')}
              >
                Start Daily Check-In
              </button>
              <button
                type="button"
                className="btn-secondary hero-sec"
                onClick={() => {
                  const element = document.getElementById('features-anchor');
                  if (element) element.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Explore Features
              </button>
            </div>
          </section>

          {/* Quick Stats Summary Bar */}
          <section className="quick-stats-panel panel">
            <h3 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '16px' }}>
              <span>⚡</span> Your Journey At A Glance
            </h3>
            <div className="quick-stats-grid">
              <div className="quick-stat-item">
                <span className="quick-stat-val">{logs.length}</span>
                <span className="quick-stat-lbl">Total Logs</span>
              </div>
              <div className="quick-stat-item">
                <span className="quick-stat-val">{averages.mood}</span>
                <span className="quick-stat-lbl">Avg Mood</span>
              </div>
              <div className="quick-stat-item">
                <span className="quick-stat-val">{averages.sleep}</span>
                <span className="quick-stat-lbl">Avg Sleep</span>
              </div>
              <div className="quick-stat-item">
                <span className="quick-stat-val">
                  {latestLog ? getMoodEmoji(latestLog.moodScore) : '🌱'}
                </span>
                <span className="quick-stat-lbl">Latest Mood</span>
              </div>
            </div>
          </section>

          {/* Feature Overview Section */}
          <section id="features-anchor" className="features-section">
            <h3 className="features-title">Core Application Features</h3>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">📝</div>
                <h4 className="feature-name">Daily Check-In</h4>
                <p className="feature-description">
                  Track your mood, stress, energy, and sleep quality on a standard 1-10 rating scale
                  and write down your self-reflections.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🧠</div>
                <h4 className="feature-name">AI Mood Analyzer</h4>
                <p className="feature-description">
                  Extracts overall sentiments, emotional themes, and risk factors from your
                  reflections using compassionate, non-clinical language.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🌱</div>
                <h4 className="feature-name">Wellness Coach</h4>
                <p className="feature-description">
                  Generates exactly 5 personalized coaching action items focused on hydration,
                  sleep, movement, mindfulness, and connection.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📈</div>
                <h4 className="feature-name">Trends Dashboard</h4>
                <p className="feature-description">
                  Visualize your wellness metrics over the last 30 logs with accessible, responsive
                  SVG line and area charts.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'checkin' && (
        <main className="dashboard-grid">
          {/* Check-In Form Section */}
          <section className="panel" aria-labelledby="form-section-title">
            <h2 id="form-section-title" className="panel-title">
              <span>📝</span> Daily Check-In
            </h2>

            {formSuccess && (
              <div className="alert alert-success" role="alert">
                <span>✓</span> Daily check-in logged successfully! Thank you for checking in.
              </div>
            )}

            {formError && (
              <div className="alert alert-error" role="alert">
                <span>⚠</span> {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <RatingScale
                id="feeling"
                label="How are you feeling today?"
                value={feeling}
                onChange={setFeeling}
                lowLabel="1 - Terrible"
                highLabel="10 - Outstanding"
                disabled={submitting}
              />

              <RatingScale
                id="stress"
                label="What is your stress level?"
                value={stress}
                onChange={setStress}
                lowLabel="1 - Relaxed"
                highLabel="10 - Overwhelmed"
                disabled={submitting}
              />

              <RatingScale
                id="energy"
                label="What is your energy level?"
                value={energy}
                onChange={setEnergy}
                lowLabel="1 - Exhausted"
                highLabel="10 - Vibrant"
                disabled={submitting}
              />

              <RatingScale
                id="sleep"
                label="How was your sleep quality last night?"
                value={sleep}
                onChange={setSleep}
                lowLabel="1 - Restless"
                highLabel="10 - Restorative"
                disabled={submitting}
              />

              <div className="form-group">
                <label htmlFor="journal-textarea" className="form-label">
                  Journal & Reflections *
                </label>
                <textarea
                  id="journal-textarea"
                  className="textarea-custom"
                  placeholder="Write down any thoughts, goals, or notes about how your day is going..."
                  value={journal}
                  onChange={(e) => setJournal(e.target.value)}
                  disabled={submitting}
                  rows={4}
                />
              </div>

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Saving Check-In...' : 'Log Daily Check-In'}
              </button>
            </form>
          </section>

          {/* History Logs Section */}
          <section className="panel" aria-labelledby="history-section-title">
            <h2 id="history-section-title" className="panel-title">
              <span>📅</span> Check-In Logs
            </h2>

            {logsLoading && (
              <div className="skeleton-logs-list">
                <SkeletonLog />
                <SkeletonLog />
                <SkeletonLog />
              </div>
            )}

            {!logsLoading && logsError && (
              <div className="alert alert-error" role="alert">
                <span>⚠</span> {logsError}
                <button
                  type="button"
                  onClick={fetchHistory}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'inherit',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    marginLeft: '8px',
                  }}
                >
                  Retry
                </button>
              </div>
            )}

            {!logsLoading && !logsError && logs.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">🌱</div>
                <p>No check-ins logged yet. Complete the form to record your first entry!</p>
              </div>
            )}

            {!logsLoading && !logsError && logs.length > 0 && (
              <div className="logs-list">
                {logs.map((log) => (
                  <article key={log.id} className="log-item">
                    <div className="log-header">
                      <div className="log-mood-badge">
                        <span>{getMoodEmoji(log.moodScore)}</span>
                        <span>Feeling: {log.moodScore}/10</span>
                      </div>
                      <time className="log-date" dateTime={log.createdAt}>
                        {formatDate(log.createdAt)}
                      </time>
                    </div>

                    <div className="log-ratings-grid">
                      <div className="log-rating-metric">
                        <span>⚡ Stress Level:</span>
                        <span className="metric-value-badge">{log.stressScore}/10</span>
                      </div>
                      <div className="log-rating-metric">
                        <span>🔥 Energy Level:</span>
                        <span className="metric-value-badge">{log.energyScore}/10</span>
                      </div>
                      <div className="log-rating-metric">
                        <span>🛌 Sleep Quality:</span>
                        <span className="metric-value-badge">{log.sleepScore}/10</span>
                      </div>
                    </div>

                    <p className="log-notes">"{log.journalEntry}"</p>

                    {log.analysis && (
                      <div className="log-analysis-container">
                        <div className="analysis-header">
                          <span>✨</span> Sentiment & Wellness Analysis
                        </div>
                        <div className="analysis-meta-grid">
                          <div className="analysis-meta-item">
                            <span className="meta-label">Overall Mood:</span>
                            <span className="meta-val">{log.analysis.overallMood}</span>
                          </div>
                          <div className="analysis-meta-item">
                            <span className="meta-label">Primary Emotion:</span>
                            <span className="meta-val">{log.analysis.primaryEmotion}</span>
                          </div>
                        </div>
                        <div className="analysis-summary">{log.analysis.summary}</div>
                        {log.analysis.riskFlags && log.analysis.riskFlags.length > 0 && (
                          <div className="analysis-flags">
                            {log.analysis.riskFlags.map((flag, idx) => (
                              <div key={idx} className="flag-badge">
                                {flag}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {log.recommendations && log.recommendations.length > 0 && (
                      <div className="log-coaching-container">
                        <div className="coaching-header">
                          <span>🌱</span> Personalized Wellness Tips
                        </div>
                        <ul className="coaching-list">
                          {log.recommendations.map((tip, idx) => (
                            <li key={idx} className="coaching-item">
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {activeTab === 'insights' && (
        <main className="insights-tab-container">
          {/* Medical Disclaimer Banner */}
          <div className="disclaimer-banner" role="note">
            <strong>Disclaimer:</strong> This application does not provide medical advice and is not
            a substitute for professional care.
          </div>

          {logsLoading && (
            <div className="insights-stats-grid" style={{ width: '100%' }}>
              <div className="insight-stat-card skeleton-stat-card skeleton-pulse">
                <div className="skeleton-line stat-label-skeleton"></div>
                <div className="skeleton-value-skeleton"></div>
              </div>
              <div className="insight-stat-card skeleton-stat-card skeleton-pulse">
                <div className="skeleton-line stat-label-skeleton"></div>
                <div className="skeleton-value-skeleton"></div>
              </div>
              <div className="insight-stat-card skeleton-stat-card skeleton-pulse">
                <div className="skeleton-line stat-label-skeleton"></div>
                <div className="skeleton-value-skeleton"></div>
              </div>
              <div className="insight-stat-card skeleton-stat-card skeleton-pulse">
                <div className="skeleton-line stat-label-skeleton"></div>
                <div className="skeleton-value-skeleton"></div>
              </div>
            </div>
          )}

          {!logsLoading && logsError && (
            <div className="alert alert-error" role="alert" style={{ width: '100%' }}>
              <span>⚠</span> {logsError}
              <button
                type="button"
                onClick={fetchHistory}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  marginLeft: '8px',
                }}
              >
                Retry
              </button>
            </div>
          )}

          {!logsLoading && !logsError && logs.length === 0 && (
            <div
              className="panel"
              style={{ width: '100%', maxWidth: '600px', textAlign: 'center', margin: '40px 0' }}
            >
              <div className="empty-state">
                <div className="empty-state-icon">🌱</div>
                <h2
                  style={{
                    fontSize: '1.4rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '8px',
                  }}
                >
                  No Wellness Insights Available
                </h2>
                <p>
                  Once you record your first daily check-in, we will generate real-time mood
                  analysis, risk triggers, and practical wellness coaching tips.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setActiveTab('checkin')}
                  style={{ width: 'auto', padding: '10px 24px', marginTop: '20px' }}
                >
                  Log Your First Check-In
                </button>
              </div>
            </div>
          )}

          {!logsLoading && !logsError && logs.length > 0 && latestLog && (
            <div style={{ width: '100%' }}>
              {/* Aggregated averages section */}
              <h2 className="latest-insight-title">📊 Average Weekly Metrics</h2>
              <section className="insights-stats-grid" aria-label="Wellness Averages">
                <div className="insight-stat-card">
                  <div className="stat-card-label">Mood Score</div>
                  <div className="stat-card-value">{averages.mood}</div>
                  <div className="stat-card-subtitle">out of 10</div>
                </div>
                <div className="insight-stat-card">
                  <div className="stat-card-label">Stress level</div>
                  <div className="stat-card-value">{averages.stress}</div>
                  <div className="stat-card-subtitle">out of 10</div>
                </div>
                <div className="insight-stat-card">
                  <div className="stat-card-label">Energy level</div>
                  <div className="stat-card-value">{averages.energy}</div>
                  <div className="stat-card-subtitle">out of 10</div>
                </div>
                <div className="insight-stat-card">
                  <div className="stat-card-label">Sleep Quality</div>
                  <div className="stat-card-value">{averages.sleep}</div>
                  <div className="stat-card-subtitle">out of 10</div>
                </div>
              </section>

              {/* Latest Check-In Analysis section */}
              <h2 className="latest-insight-title">✨ Latest Wellness Analysis</h2>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.1fr 0.9fr',
                  gap: '32px',
                  width: '100%',
                  marginBottom: '40px',
                }}
                className="dashboard-grid"
              >
                {/* Left Column: Mood summary and analysis detail */}
                <article className="panel" style={{ width: '100%' }}>
                  <h3 className="panel-title" style={{ fontSize: '1.2rem', marginBottom: '16px' }}>
                    <span>🧠</span> Sentiment & Emotion Report
                  </h3>

                  {latestLog.analysis ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div
                        className="log-ratings-grid"
                        style={{
                          background: 'rgba(255,255,255,0.01)',
                          border: '1px solid var(--panel-border)',
                          gridTemplateColumns: '1fr 1fr',
                        }}
                      >
                        <div className="log-rating-metric" style={{ padding: '4px' }}>
                          <span>Overall State:</span>
                          <span
                            className="metric-value-badge"
                            style={{ padding: '4px 10px', fontSize: '0.85rem' }}
                          >
                            {latestLog.analysis.overallMood}
                          </span>
                        </div>
                        <div className="log-rating-metric" style={{ padding: '4px' }}>
                          <span>Primary Emotion:</span>
                          <span
                            className="metric-value-badge"
                            style={{ padding: '4px 10px', fontSize: '0.85rem' }}
                          >
                            {latestLog.analysis.primaryEmotion}
                          </span>
                        </div>
                        <div className="log-rating-metric" style={{ padding: '4px' }}>
                          <span>Stress Level:</span>
                          <span
                            className="metric-value-badge"
                            style={{ padding: '4px 10px', fontSize: '0.85rem' }}
                          >
                            {latestLog.analysis.stressLevel}
                          </span>
                        </div>
                        <div className="log-rating-metric" style={{ padding: '4px' }}>
                          <span>Recorded On:</span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {formatDate(latestLog.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div
                        className="analysis-summary"
                        style={{
                          fontSize: '0.95rem',
                          padding: '12px 16px',
                          borderLeftWidth: '3px',
                          background: 'rgba(139, 92, 246, 0.02)',
                        }}
                      >
                        "{latestLog.analysis.summary}"
                      </div>

                      {latestLog.analysis.riskFlags && latestLog.analysis.riskFlags.length > 0 && (
                        <div>
                          <h4
                            style={{
                              fontSize: '0.85rem',
                              fontWeight: 700,
                              color: '#fbbf24',
                              textTransform: 'uppercase',
                              marginBottom: '8px',
                            }}
                          >
                            ⚠ Schema Risk Flags
                          </h4>
                          <div className="analysis-flags">
                            {latestLog.analysis.riskFlags.map((flag, idx) => (
                              <div key={idx} className="flag-badge" style={{ fontSize: '0.8rem' }}>
                                {flag}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <p>No analysis parsed for this check-in.</p>
                    </div>
                  )}
                </article>

                {/* Right Column: Wellness coaching recommendations */}
                <article className="panel" style={{ width: '100%' }}>
                  <h3 className="panel-title" style={{ fontSize: '1.2rem', marginBottom: '16px' }}>
                    <span>🌱</span> Coaching Tips & Action Items
                  </h3>

                  {latestLog.recommendations && latestLog.recommendations.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Practical wellness tips tailored to support your hydration, sleep hygiene,
                        movement, mindfulness, and connections today:
                      </p>
                      <ul className="coaching-list">
                        {latestLog.recommendations.map((tip, idx) => (
                          <li
                            key={idx}
                            className="coaching-item"
                            style={{
                              fontSize: '0.88rem',
                              paddingLeft: '18px',
                              marginBottom: '4px',
                            }}
                          >
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="empty-state">
                      <p>No recommendations generated for this check-in.</p>
                    </div>
                  )}
                </article>
              </div>
            </div>
          )}
        </main>
      )}

      {activeTab === 'trends' && (
        <main className="insights-tab-container">
          {/* Medical Disclaimer Banner */}
          <div className="disclaimer-banner" role="note">
            <strong>Disclaimer:</strong> This application does not provide medical advice and is not
            a substitute for professional care.
          </div>

          {trendsLoading && (
            <div className="trends-grid" style={{ width: '100%' }}>
              <div className="panel chart-panel skeleton-chart skeleton-pulse">
                <div className="skeleton-line chart-header-skeleton"></div>
                <div className="skeleton-chart-body"></div>
              </div>
              <div className="panel chart-panel skeleton-chart skeleton-pulse">
                <div className="skeleton-line chart-header-skeleton"></div>
                <div className="skeleton-chart-body"></div>
              </div>
              <div className="panel chart-panel skeleton-chart skeleton-pulse">
                <div className="skeleton-line chart-header-skeleton"></div>
                <div className="skeleton-chart-body"></div>
              </div>
              <div className="panel chart-panel skeleton-chart skeleton-pulse">
                <div className="skeleton-line chart-header-skeleton"></div>
                <div className="skeleton-chart-body"></div>
              </div>
            </div>
          )}

          {!trendsLoading && trendsError && (
            <div className="alert alert-error" role="alert" style={{ width: '100%' }}>
              <span>⚠</span> {trendsError}
              <button
                type="button"
                onClick={fetchTrends}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  marginLeft: '8px',
                }}
              >
                Retry
              </button>
            </div>
          )}

          {!trendsLoading && !trendsError && trends.length === 0 && (
            <div
              className="panel"
              style={{ width: '100%', maxWidth: '600px', textAlign: 'center', margin: '40px 0' }}
            >
              <div className="empty-state">
                <div className="empty-state-icon">📈</div>
                <h2
                  style={{
                    fontSize: '1.4rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '8px',
                  }}
                >
                  No Trend Data Available
                </h2>
                <p>
                  Log your daily check-in logs to visualize your mood, stress, energy, and sleep
                  patterns over the last 30 check-ins.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setActiveTab('checkin')}
                  style={{ width: 'auto', padding: '10px 24px', marginTop: '20px' }}
                >
                  Log Your First Check-In
                </button>
              </div>
            </div>
          )}

          {!trendsLoading && !trendsError && trends.length > 0 && (
            <div style={{ width: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '24px',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <h2 className="latest-insight-title" style={{ margin: 0, width: 'auto' }}>
                  📊 Wellness Trends
                </h2>
                <span
                  className="metric-value-badge"
                  style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                >
                  {trends.length} {trends.length === 1 ? 'Day' : 'Days'} Logged
                </span>
              </div>

              {trends.length < 5 && (
                <div
                  className="alert alert-success"
                  style={{
                    background: 'rgba(139, 92, 246, 0.05)',
                    borderColor: 'rgba(139, 92, 246, 0.15)',
                    color: 'var(--color-primary-hover)',
                    marginBottom: '24px',
                  }}
                >
                  <span>💡</span> <strong>Tip:</strong> Keep logging check-ins! Standard trend lines
                  will display more clearly once you have 5 or more days recorded (currently showing{' '}
                  {trends.length}).
                </div>
              )}

              <section className="trends-grid" aria-label="Wellness Charts Grid">
                <article className="panel chart-panel">
                  <TrendLineChart
                    data={trends}
                    metricKey="moodScore"
                    title="Mood Score"
                    color="#8b5cf6"
                    gradientId="mood-grad"
                    emoji="✨"
                  />
                </article>

                <article className="panel chart-panel">
                  <TrendLineChart
                    data={trends}
                    metricKey="stressScore"
                    title="Stress Level"
                    color="#ef4444"
                    gradientId="stress-grad"
                    emoji="⚡"
                  />
                </article>

                <article className="panel chart-panel">
                  <TrendLineChart
                    data={trends}
                    metricKey="energyScore"
                    title="Energy Level"
                    color="#eab308"
                    gradientId="energy-grad"
                    emoji="🔥"
                  />
                </article>

                <article className="panel chart-panel">
                  <TrendLineChart
                    data={trends}
                    metricKey="sleepScore"
                    title="Sleep Quality"
                    color="#3b82f6"
                    gradientId="sleep-grad"
                    emoji="🛌"
                  />
                </article>
              </section>

              {/* Informative footer explaining the dashboard */}
              <div
                className="panel trends-footer-panel"
                style={{ marginTop: '32px', width: '100%' }}
              >
                <h3 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '12px' }}>
                  <span>ℹ️</span> Understanding Your Trends
                </h3>
                <p
                  style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}
                >
                  This dashboard tracks your registered daily check-in metrics chronologically from
                  left to right. Use these charts to spot weekly correlations, such as how sleep
                  quality changes your daily mood/energy, or when your stress levels begin to rise.
                  All calculations are compiled directly inside your private local sandbox
                  repository.
                </p>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
