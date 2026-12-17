
import {
  useState,
  useEffect,
  type ChangeEvent,
  type FormEvent
} from 'react'
import './App.css'

interface PredictionResult {
  prediction: number
  risk_probability: number
  model_version: string
  challenger_prediction: number
  challenger_probability: number
  challenger_model_version: string
  prediction_timestamp: string
  research_only: boolean
}

interface PredictionHistoryItem {
  id: number
  time: string
  championClass: number
  championProbability: number
  challengerClass: number
  challengerProbability: number
  agreement: boolean
}

interface BackendHealth {
  status: string
}

interface MlflowHealth {
  status: string
  tracking_uri: string
  experiment_name: string
  experiment_id: string
  run_count: number
  champion_model: string
  challenger_model: string
}

type Theme = 'dark' | 'light'
type ServiceStatus = 'checking' | 'connected' | 'disconnected'

type Page =
  | 'overview'
  | 'inference'
  | 'comparison'
  | 'performance'
  | 'mlflow'
  | 'history'

type FormData = {
  age: string
  heart_rate: string
  systolic_bp: string
  respiratory_rate: string
  spo2: string
  temperature: string
  lactate: string
}

const API_URL = 'http://127.0.0.1:8000'

const navigation: { id: Page; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '⌂' },
  { id: 'inference', label: 'Model Inference', icon: '⌁' },
  { id: 'comparison', label: 'Model Comparison', icon: '⇄' },
  { id: 'performance', label: 'Performance', icon: '▥' },
  { id: 'mlflow', label: 'MLflow Tracking', icon: '◈' },
  { id: 'history', label: 'Prediction History', icon: '◷' }
]

const pageInfo: Record<Page, { title: string; subtitle: string }> = {
  overview: {
    title: 'ICU Intelligence Dashboard',
    subtitle: 'Overview of your AI research environment.'
  },
  inference: {
    title: 'Model Inference',
    subtitle: 'Enter synthetic parameters and run model predictions.'
  },
  comparison: {
    title: 'Model Comparison',
    subtitle: 'Compare Champion and Challenger model outputs.'
  },
  performance: {
    title: 'Performance Analytics',
    subtitle: 'Explore the recorded evaluation metrics.'
  },
  mlflow: {
    title: 'MLflow Tracking',
    subtitle: 'Monitor experiments and registered models.'
  },
  history: {
    title: 'Prediction History',
    subtitle: 'Review your recent model comparisons.'
  }
}

const fields = [
  { key: 'age', label: 'Age', unit: 'years', placeholder: '65', icon: '◷' },
  { key: 'heart_rate', label: 'Heart Rate', unit: 'bpm', placeholder: '82', icon: '♡' },
  { key: 'systolic_bp', label: 'Systolic Blood Pressure', unit: 'mmHg', placeholder: '120', icon: '↕' },
  { key: 'respiratory_rate', label: 'Respiratory Rate', unit: 'breaths/min', placeholder: '18', icon: '⌁' },
  { key: 'spo2', label: 'Oxygen Saturation', unit: '%', placeholder: '97', icon: '◉' },
  { key: 'temperature', label: 'Temperature', unit: '°C', placeholder: '37', icon: '♨' },
  { key: 'lactate', label: 'Lactate', unit: 'mmol/L', placeholder: '1.5', icon: '◈' }
] as const

const evaluationMetrics = [
  { label: 'Accuracy', champion: 0.995, challenger: 0.975 },
  { label: 'Precision', champion: 1.0, challenger: 1.0 },
  { label: 'Recall', champion: 0.9048, challenger: 0.5238 },
  { label: 'F1-score', champion: 0.95, challenger: 0.6875 },
  { label: 'ROC-AUC', champion: 0.9979, challenger: 0.9894 },
  { label: 'AUPRC', champion: 0.9787, challenger: 0.8955 }
]

const formatPercent = (value: number): string =>
  `${(value * 100).toFixed(2)}%`

const initialFormData: FormData = {
  age: '',
  heart_rate: '',
  systolic_bp: '',
  respiratory_rate: '',
  spo2: '',
  temperature: '',
  lactate: ''
}

function App() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [activePage, setActivePage] = useState<Page>('overview')

  const [selectedMetric, setSelectedMetric] = useState<string>('Accuracy')

  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [history, setHistory] = useState<PredictionHistoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [backendStatus, setBackendStatus] =
    useState<ServiceStatus>('checking')
  const [mlflowStatus, setMlflowStatus] =
    useState<ServiceStatus>('checking')
  const [mlflowData, setMlflowData] =
    useState<MlflowHealth | null>(null)
  const [lastChecked, setLastChecked] = useState('')

  useEffect(() => {
    let active = true

    const checkServices = async () => {
      try {
        const response = await fetch(`${API_URL}/health`, {
          cache: 'no-store'
        })

        if (!response.ok) throw new Error('Backend unavailable')

        const data: BackendHealth = await response.json()
        if (data.status !== 'ok') throw new Error('Backend health check failed')

        if (active) setBackendStatus('connected')
      } catch {
        if (active) setBackendStatus('disconnected')
      }

      try {
        const response = await fetch(`${API_URL}/health/mlflow`, {
          cache: 'no-store'
        })

        if (!response.ok) throw new Error('MLflow unavailable')

        const data: MlflowHealth = await response.json()
        if (data.status !== 'connected') throw new Error('MLflow health check failed')

        if (active) {
          setMlflowData(data)
          setMlflowStatus('connected')
        }
      } catch {
        if (active) {
          setMlflowStatus('disconnected')
          setMlflowData(null)
        }
      }

      if (active) setLastChecked(new Date().toLocaleTimeString())
    }

    void checkServices()

    const interval = window.setInterval(() => {
      void checkServices()
    }, 30000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch(`${API_URL}/api/v1/predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          age: Number(formData.age),
          heart_rate: Number(formData.heart_rate),
          systolic_bp: Number(formData.systolic_bp),
          respiratory_rate: Number(formData.respiratory_rate),
          spo2: Number(formData.spo2),
          temperature: Number(formData.temperature),
          lactate: Number(formData.lactate)
        })
      })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || `API request failed: ${response.status}`)
      }

      const data: PredictionResult = await response.json()

      setResult(data)

      const historyItem: PredictionHistoryItem = {
        id: Date.now(),
        time: new Date(data.prediction_timestamp).toLocaleString(),
        championClass: data.prediction,
        championProbability: data.risk_probability,
        challengerClass: data.challenger_prediction,
        challengerProbability: data.challenger_probability,
        agreement: data.prediction === data.challenger_prediction
      }

      setHistory(previous => [historyItem, ...previous].slice(0, 8))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the API.'
      )
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData(initialFormData)
    setResult(null)
    setError('')
  }

  const statusLabel = (status: ServiceStatus): string => {
    if (status === 'connected') return 'Connected'
    if (status === 'disconnected') return 'Disconnected'
    return 'Checking...'
  }

  const statusClass = (status: ServiceStatus): string =>
    status === 'connected'
      ? 'online'
      : status === 'disconnected'
        ? 'offline'
        : 'checking'

  const goToPage = (page: Page) => {
    setActivePage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderHealth = () => (
    <section className="health-strip">
      <div className="health-heading">
        <div>
          <span className="eyebrow">LIVE MONITORING</span>
          <h3>System health</h3>
          <p>Auto-refresh every 30 seconds</p>
        </div>

        <span className={`health-summary ${
          backendStatus === 'connected' && mlflowStatus === 'connected'
            ? 'online'
            : 'offline'
        }`}>
          <i className="service-indicator" />
          {backendStatus === 'connected' && mlflowStatus === 'connected'
            ? 'All systems operational'
            : 'Checking services'}
        </span>
      </div>

      <div className="health-services">
        <div className="health-service">
          <span className={`service-icon ${statusClass(backendStatus)}`}>⌁</span>
          <div>
            <strong>FastAPI Backend</strong>
            <span>{statusLabel(backendStatus)}</span>
            <small>127.0.0.1:8000</small>
          </div>
        </div>

        <div className="health-service">
          <span className={`service-icon ${statusClass(mlflowStatus)}`}>◈</span>
          <div>
            <strong>MLflow Tracking</strong>
            <span>{statusLabel(mlflowStatus)}</span>
            <small>127.0.0.1:5000</small>
          </div>
        </div>
      </div>

      <div className="health-checked">
        Last checked: {lastChecked || 'Checking services...'}
      </div>
    </section>
  )

  const renderOverview = () => (
    <>
      {renderHealth()}

      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">HEALTHCARE AI · RESEARCH LAB</span>
          <h2>Smarter insights.<br /><span>Stronger models.</span></h2>
          <p>
            Explore model performance, compare registered algorithms,
            and evaluate synthetic ICU prediction results.
          </p>

          <button
            className="hero-button"
            onClick={() => goToPage('inference')}
            type="button"
          >
            Explore model inference <span>→</span>
          </button>

          <div className="hero-note">
            <span className="service-indicator online" />
            Synthetic research environment
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-core">
            <span>✚</span>
            <small>AI</small>
          </div>
          <div className="floating-chip chip-top">
            <span className="service-indicator online" /> MODEL ACTIVE
          </div>
          <div className="floating-chip chip-bottom">
            CHAMPION <b>↔</b> CHALLENGER
          </div>
          <div className="hero-visual-caption">
            INTELLIGENCE · EVALUATION · RESEARCH
          </div>
        </div>
      </section>

      <section className="overview-grid">
        <article className="overview-card">
          <div className="overview-card-top">
            <span className="overview-icon green">✳</span>
            <span className="mini-tag">CHAMPION</span>
          </div>
          <span className="overview-label">Registered model</span>
          <strong className="overview-value">XGBoost</strong>
          <small>Version 2 · Alias: champion</small>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <span className="overview-icon blue">◈</span>
            <span className="mini-tag">CHALLENGER</span>
          </div>
          <span className="overview-label">Registered model</span>
          <strong className="overview-value">Random Forest</strong>
          <small>Version 1 · Alias: challenger</small>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <span className="overview-icon violet">▥</span>
            <span className="mini-tag">
              {mlflowStatus === 'connected'
                ? 'TRACKED'
                : statusLabel(mlflowStatus).toUpperCase()}
            </span>
          </div>
          <span className="overview-label">MLflow experiment</span>
          <strong className="overview-value">
            {mlflowData ? `${mlflowData.run_count} Runs` : '—'}
          </strong>
          <small>{mlflowData?.experiment_name || 'Waiting for MLflow...'}</small>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <span className="overview-icon orange">⌁</span>
            <span className="mini-tag">
              {backendStatus === 'connected'
                ? 'READY'
                : statusLabel(backendStatus).toUpperCase()}
            </span>
          </div>
          <span className="overview-label">API service</span>
          <strong className="overview-value">FastAPI</strong>
          <small>Prediction endpoint · Port 8000</small>
        </article>
      </section>

      <section className="content-panel">
        <div className="panel-title">
          <div>
            <h3>Quick navigation</h3>
            <p>Open a section of your research workspace.</p>
          </div>
        </div>

        <div className="form-buttons">
          <button
            className="primary-button"
            onClick={() => goToPage('inference')}
            type="button"
          >
            Run prediction →
          </button>

          <button
            className="secondary-button"
            onClick={() => goToPage('performance')}
            type="button"
          >
            View performance
          </button>

          <button
            className="secondary-button"
            onClick={() => goToPage('mlflow')}
            type="button"
          >
            View MLflow
          </button>
        </div>
      </section>
    </>
  )

  const renderInference = () => (
    <>
      <section className="section-heading">
        <div>
          <span className="eyebrow">01 · LIVE MODEL INFERENCE</span>
          <h2>Patient parameters</h2>
          <p>Enter synthetic parameters and run model predictions.</p>
        </div>
        <span className="section-index">INFERENCE LAB</span>
      </section>

      <section className="content-panel inference-panel">
        <div className="panel-title">
          <div>
            <h3>Input measurements</h3>
            <p>Provide all seven parameters to run the comparison.</p>
          </div>
          <span className="chart-badge">7 PARAMETERS</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {fields.map(field => (
              <div className="form-group" key={field.key}>
                <label htmlFor={field.key}>
                  <span className="field-icon">{field.icon}</span>
                  {field.label}
                  <small>{field.unit}</small>
                </label>

                <input
                  id={field.key}
                  name={field.key}
                  type="number"
                  step="any"
                  min={field.key === 'age' ? 1 : undefined}
                  max={field.key === 'age' ? 120 : undefined}
                  value={formData[field.key]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  required
                />
              </div>
            ))}
          </div>

          <div className="form-footer">
            <p><span>ⓘ</span> Synthetic data only. All seven parameters are required.</p>

            <div className="form-buttons">
              <button
                className="secondary-button"
                type="button"
                onClick={resetForm}
              >
                Reset fields
              </button>

              <button
                className="primary-button"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Evaluating models...' : 'Run model comparison'} <span>→</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {error && (
        <section className="error-panel">
          <strong>Prediction request failed</strong>
          <p>{error}</p>
          <small>Confirm that FastAPI is running at http://127.0.0.1:8000.</small>
        </section>
      )}

      {result && (
        <section className="content-panel">
          <div className="panel-title">
            <div>
              <h3>Prediction completed</h3>
              <p>Your two model outputs are ready.</p>
            </div>
          </div>

          <div className="form-buttons">
            <button
              className="primary-button"
              onClick={() => goToPage('comparison')}
              type="button"
            >
              View model comparison →
            </button>
          </div>
        </section>
      )}
    </>
  )

  const renderComparison = () => {
    const championWins = evaluationMetrics.filter(
      metric => metric.champion > metric.challenger
    ).length

    const challengerWins = evaluationMetrics.filter(
      metric => metric.challenger > metric.champion
    ).length

    const equalMetrics =
      evaluationMetrics.length - championWins - challengerWins

    const bestChampionMetric = [...evaluationMetrics].sort(
      (a, b) => b.champion - a.champion
    )[0]

    const selectedMetricData =
      evaluationMetrics.find(metric => metric.label === selectedMetric) ??
      evaluationMetrics[0]

    const difference =
      (selectedMetricData.champion - selectedMetricData.challenger) * 100

    const metricLeader =
      difference > 0
        ? 'Champion'
        : difference < 0
          ? 'Challenger'
          : 'Equal performance'

    const agreement = result
      ? result.prediction === result.challenger_prediction
      : null

    return (
      <>
        <section className="research-heading">
          <div>
            <span className="eyebrow">02 · RESEARCH MODEL EVALUATION</span>
            <h2>Champion vs Challenger</h2>
            <p>
              Compare model predictions, evaluation metrics and model consensus.
            </p>
          </div>

          <span className="research-mode-badge">
            <i className="service-indicator online" />
            RESEARCH MODE
          </span>
        </section>

        <section className="research-model-grid">
          <article className="research-model-card research-champion">
            <div className="research-card-top">
              <span className="research-model-symbol">♛</span>
              <span className="research-model-label">CHAMPION MODEL</span>
              <span className="research-version">
                {result?.model_version || 'Version 2'}
              </span>
            </div>

            <div className="research-model-content">
              <div className="research-model-graphic">✳</div>

              <div className="research-model-details">
                <h3>XGBoost</h3>
                <span className="research-model-description">
                  Primary registered model
                </span>

                {result ? (
                  <>
                    <div className="research-prediction-line">
                      <span>Predicted class</span>
                      <strong>Class {result.prediction}</strong>
                    </div>
                    <div className="research-prediction-line">
                      <span>Class 1 score</span>
                      <strong>{formatPercent(result.risk_probability)}</strong>
                    </div>
                  </>
                ) : (
                  <p className="research-no-result">
                    Run an inference to view the prediction.
                  </p>
                )}
              </div>
            </div>

            {result && (
              <div className="research-score-track">
                <div
                  style={{
                    width: `${Math.max(0, Math.min(100, result.risk_probability * 100))}%`
                  }}
                />
              </div>
            )}

            <div className="research-card-footer">
              <span>ALIAS: champion</span>
              <span className="research-status champion-status">ACTIVE</span>
            </div>
          </article>

          <div className="research-vs">
            <span>VS</span>
            <small>MODEL<br />EVALUATION</small>
          </div>

          <article className="research-model-card research-challenger">
            <div className="research-card-top">
              <span className="research-model-symbol">◆</span>
              <span className="research-model-label">CHALLENGER MODEL</span>
              <span className="research-version">
                {result?.challenger_model_version || 'Version 1'}
              </span>
            </div>

            <div className="research-model-content">
              <div className="research-model-graphic">⌘</div>

              <div className="research-model-details">
                <h3>Random Forest</h3>
                <span className="research-model-description">
                  Challenger registered model
                </span>

                {result ? (
                  <>
                    <div className="research-prediction-line">
                      <span>Predicted class</span>
                      <strong>Class {result.challenger_prediction}</strong>
                    </div>
                    <div className="research-prediction-line">
                      <span>Class 1 score</span>
                      <strong>{formatPercent(result.challenger_probability)}</strong>
                    </div>
                  </>
                ) : (
                  <p className="research-no-result">
                    Run an inference to view the prediction.
                  </p>
                )}
              </div>
            </div>

            {result && (
              <div className="research-score-track">
                <div
                  style={{
                    width: `${Math.max(0, Math.min(100, result.challenger_probability * 100))}%`
                  }}
                />
              </div>
            )}

            <div className="research-card-footer">
              <span>ALIAS: challenger</span>
              <span className="research-status challenger-status">EVALUATION</span>
            </div>
          </article>
        </section>

        <section className="research-panel">
          <div className="research-panel-heading">
            <div>
              <span className="eyebrow">INTERACTIVE BENCHMARKING</span>
              <h3>Select a performance metric</h3>
              <p>Choose a metric to explore the model scores in detail.</p>
            </div>
            <span className="chart-badge">6 METRICS</span>
          </div>

          <div className="interactive-metric-selector">
            {evaluationMetrics.map(metric => {
              const leader =
                metric.champion > metric.challenger
                  ? 'Champion leads'
                  : metric.challenger > metric.champion
                    ? 'Challenger leads'
                    : 'Equal scores'

              return (
                <button
                  key={metric.label}
                  type="button"
                  className={`interactive-metric-button ${
                    selectedMetric === metric.label ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedMetric(metric.label)}
                  aria-pressed={selectedMetric === metric.label}
                >
                  <span>{metric.label}</span>
                  <strong>{formatPercent(metric.champion)}</strong>
                  <small>{leader}</small>
                </button>
              )
            })}
          </div>
        </section>

        <section className="research-panel selected-metric-detail">
          <div className="research-panel-heading">
            <div>
              <span className="eyebrow">SELECTED METRIC ANALYSIS</span>
              <h3>{selectedMetricData.label} comparison</h3>
              <p>Detailed comparison of Champion and Challenger scores.</p>
            </div>

            <span className={`metric-leader-badge ${
              difference > 0
                ? 'champion-leading'
                : difference < 0
                  ? 'challenger-leading'
                  : 'equal-leading'
            }`}>
              {metricLeader}
            </span>
          </div>

          <div className="selected-metric-scores">
            <article className="selected-score-card champion-score-card">
              <span>CHAMPION · XGBOOST</span>
              <strong>{formatPercent(selectedMetricData.champion)}</strong>
              <small>Registered Version 2</small>
            </article>

            <article className="selected-score-card challenger-score-card">
              <span>CHALLENGER · RANDOM FOREST</span>
              <strong>{formatPercent(selectedMetricData.challenger)}</strong>
              <small>Registered Version 1</small>
            </article>
          </div>

          <div className="selected-comparison-bars">
            <div className="research-bar-line">
              <span className="research-bar-label">C</span>
              <div className="research-bar-background">
                <div
                  className="research-bar-fill research-bar-champion"
                  style={{ width: `${selectedMetricData.champion * 100}%` }}
                />
              </div>
              <strong>{formatPercent(selectedMetricData.champion)}</strong>
            </div>

            <div className="research-bar-line">
              <span className="research-bar-label">Ch</span>
              <div className="research-bar-background">
                <div
                  className="research-bar-fill research-bar-challenger"
                  style={{ width: `${selectedMetricData.challenger * 100}%` }}
                />
              </div>
              <strong>{formatPercent(selectedMetricData.challenger)}</strong>
            </div>
          </div>

          <div className="metric-difference">
            <span>Difference between model scores</span>
            <strong>
              {difference > 0 ? '+' : ''}
              {difference.toFixed(2)} percentage points
            </strong>
          </div>
        </section>

        <section className="research-panel">
          <div className="research-panel-heading">
            <div>
              <span className="eyebrow">MODEL BENCHMARKING</span>
              <h3>All performance metrics</h3>
              <p>Select any row to view its detailed comparison above.</p>
            </div>
          </div>

          <div className="research-legend">
            <span>
              <i className="research-legend-dot champion-dot" />
              Champion · XGBoost
            </span>
            <span>
              <i className="research-legend-dot challenger-dot" />
              Challenger · Random Forest
            </span>
          </div>

          <div className="research-metric-list">
            {evaluationMetrics.map(metric => (
              <button
                type="button"
                className={`research-metric-row interactive-metric-row ${
                  selectedMetric === metric.label ? 'active-metric-row' : ''
                }`}
                key={metric.label}
                onClick={() => setSelectedMetric(metric.label)}
              >
                <div className="research-metric-name">
                  <strong>{metric.label}</strong>
                  <span>
                    {metric.champion > metric.challenger
                      ? 'Champion leads'
                      : metric.challenger > metric.champion
                        ? 'Challenger leads'
                        : 'Equal performance'}
                  </span>
                </div>

                <div className="research-bars">
                  <div className="research-bar-line">
                    <span className="research-bar-label">C</span>
                    <div className="research-bar-background">
                      <div
                        className="research-bar-fill research-bar-champion"
                        style={{ width: `${metric.champion * 100}%` }}
                      />
                    </div>
                    <strong>{formatPercent(metric.champion)}</strong>
                  </div>

                  <div className="research-bar-line">
                    <span className="research-bar-label">Ch</span>
                    <div className="research-bar-background">
                      <div
                        className="research-bar-fill research-bar-challenger"
                        style={{ width: `${metric.challenger * 100}%` }}
                      />
                    </div>
                    <strong>{formatPercent(metric.challenger)}</strong>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="research-insights-grid">
          <article className="research-panel research-insight-card">
            <div className="research-panel-heading">
              <div>
                <span className="eyebrow">EVALUATION SUMMARY</span>
                <h3>Key research insights</h3>
              </div>
              <span className="research-insight-icon">✧</span>
            </div>

            <div className="research-insight-item">
              <span className="research-insight-symbol green-symbol">✓</span>
              <div>
                <strong>Champion leads in {championWins} metrics</strong>
                <p>Based on the recorded evaluation results.</p>
              </div>
            </div>

            <div className="research-insight-item">
              <span className="research-insight-symbol blue-symbol">◆</span>
              <div>
                <strong>Challenger leads in {challengerWins} metrics</strong>
                <p>Metrics where Random Forest scores higher.</p>
              </div>
            </div>

            <div className="research-insight-item">
              <span className="research-insight-symbol violet-symbol">=</span>
              <div>
                <strong>{equalMetrics} metrics have equal scores</strong>
                <p>Champion and Challenger recorded the same value.</p>
              </div>
            </div>

            <div className="research-insight-item">
              <span className="research-insight-symbol gold-symbol">★</span>
              <div>
                <strong>Top Champion metric: {bestChampionMetric.label}</strong>
                <p>{formatPercent(bestChampionMetric.champion)} recorded score.</p>
              </div>
            </div>
          </article>

          <article className="research-panel research-registry-card">
            <span className="eyebrow">MODEL REGISTRY</span>
            <h3>Registered models</h3>

            <div className="research-registry-item">
              <span className="research-registry-dot champion-dot" />
              <div>
                <small>CHAMPION</small>
                <strong>ICU_Deterioration_Champion</strong>
                <span>XGBoost · Version 2</span>
              </div>
            </div>

            <div className="research-registry-item">
              <span className="research-registry-dot challenger-dot" />
              <div>
                <small>CHALLENGER</small>
                <strong>ICU_Deterioration_Challenger</strong>
                <span>Random Forest · Version 1</span>
              </div>
            </div>

            <div className="research-registry-note">
              Model registry information is based on the current project configuration.
            </div>
          </article>
        </section>

        <section className={`research-consensus ${
          agreement === null
            ? 'research-consensus-pending'
            : agreement
              ? 'research-consensus-agree'
              : 'research-consensus-differ'
        }`}>
          <div className="research-consensus-icon">
            {agreement === null ? '◎' : agreement ? '✓' : '⇄'}
          </div>

          <div className="research-consensus-copy">
            <span className="eyebrow">PREDICTION AGREEMENT ANALYSIS</span>
            <h3>
              {agreement === null
                ? 'Waiting for model predictions'
                : agreement
                  ? 'Both models agree'
                  : 'Models produced different classes'}
            </h3>
            <p>
              {result
                ? `Champion: Class ${result.prediction} · Challenger: Class ${result.challenger_prediction}`
                : 'Run a model inference to compare the two predictions.'}
            </p>
          </div>

          <span className="research-consensus-badge">
            {agreement === null
              ? 'PENDING'
              : agreement
                ? 'AGREEMENT'
                : 'DISAGREEMENT'}
          </span>
        </section>

        <div className="comparison-actions">
          <button
            className="primary-button"
            type="button"
            onClick={() => goToPage('inference')}
          >
            Run new prediction →
          </button>

          <button
            className="secondary-button"
            type="button"
            onClick={() => goToPage('history')}
          >
            View prediction history
          </button>
        </div>

        <p className="research-disclaimer">
          Research demonstration using synthetic data. Evaluation metrics are
          recorded test results and prediction scores are model outputs.
          This system is not clinically validated and is not for diagnosis
          or medical decision-making.
        </p>
      </>
    )
  }

  const renderPerformance = () => (
    <>
      <section className="section-heading">
        <div>
          <span className="eyebrow">03 · MODEL EVALUATION</span>
          <h2>Performance analytics</h2>
          <p>Compare recorded test metrics for both registered models.</p>
        </div>
        <span className="section-index">EVALUATION LAB</span>
      </section>

      <section className="content-panel metrics-panel">
        <div className="panel-title">
          <div>
            <span className="eyebrow">MODEL BENCHMARKING</span>
            <h3>Evaluation metrics</h3>
            <p>Champion and Challenger model scores</p>
          </div>
          <span className="chart-badge">TEST DATA</span>
        </div>

        <div className="metric-chart">
          {evaluationMetrics.map((metric, index) => {
            const difference = metric.champion - metric.challenger
            const isEqual = difference === 0

            return (
              <div className="metric-chart-row" key={metric.label}>
                <div className="metric-chart-heading">
                  <strong>
                    <span className="metric-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {metric.label}
                  </strong>
                  <span className="metric-winner">
                    {isEqual
                      ? 'Equal scores'
                      : difference > 0
                        ? 'Champion leads'
                        : 'Challenger leads'}
                  </span>
                </div>

                <div className="metric-bar-track">
                  <div
                    className="metric-bar-fill champion-fill"
                    style={{ width: `${metric.champion * 100}%` }}
                  />
                </div>

                <div className="metric-bar-track challenger-track">
                  <div
                    className="metric-bar-fill challenger-fill"
                    style={{ width: `${metric.challenger * 100}%` }}
                  />
                </div>

                <div className="metric-values">
                  <span>
                    <i className="legend-dot champion-dot" />
                    Champion
                    <b>{formatPercent(metric.champion)}</b>
                  </span>

                  <span>
                    <i className="legend-dot challenger-dot" />
                    Challenger
                    <b>{formatPercent(metric.challenger)}</b>
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="chart-legend">
          <span>
            <i className="legend-dot champion-dot" />
            Champion · XGBoost
          </span>
          <span>
            <i className="legend-dot challenger-dot" />
            Challenger · Random Forest
          </span>
        </div>
      </section>

      <p className="research-disclaimer">
        Research demonstration using synthetic data. These evaluation
        metrics are recorded test results, not clinical performance estimates.
        This system is not clinically validated and is not for diagnosis
        or medical decision-making.
      </p>
    </>
  )

  const renderMlflow = () => (
    <>
      <section className="section-heading">
        <div>
          <span className="eyebrow">04 · EXPERIMENT MANAGEMENT</span>
          <h2>MLflow tracking</h2>
          <p>Registered models and experiment information.</p>
        </div>

        <a
          className="text-link"
          href="http://127.0.0.1:5000/"
          target="_blank"
          rel="noreferrer"
        >
          Open MLflow ↗
        </a>
      </section>

      <section className="content-panel mlflow-panel">
        <div className="mlflow-experiment">
          <div className="mlflow-icon">◈</div>

          <div>
            <span>ACTIVE EXPERIMENT</span>
            <h3>{mlflowData?.experiment_name || 'ICU_Deterioration_Prediction'}</h3>
            <p>Model training, evaluation and experiment tracking</p>
          </div>

          <strong className="run-count">
            {mlflowData?.run_count ?? '—'}
            <small>RUNS</small>
          </strong>
        </div>

        <div className="registry-grid">
          <div className="registry-item">
            <span className="registry-indicator champion-indicator" />
            <div>
              <span>CHAMPION REGISTRY</span>
              <strong>{mlflowData?.champion_model || 'ICU_Deterioration_Champion'}</strong>
              <small>Version 2 · Alias: champion</small>
            </div>
          </div>

          <div className="registry-item">
            <span className="registry-indicator challenger-indicator" />
            <div>
              <span>CHALLENGER REGISTRY</span>
              <strong>{mlflowData?.challenger_model || 'ICU_Deterioration_Challenger'}</strong>
              <small>Version 1 · Alias: challenger</small>
            </div>
          </div>
        </div>

        <div className="mlflow-footer">
          <span>
            <i className={`service-indicator ${statusClass(mlflowStatus)}`} />
            Tracking server · {statusLabel(mlflowStatus)}
          </span>
          <code>{mlflowData?.tracking_uri || '127.0.0.1:5000'}</code>
        </div>
      </section>

      <section className="content-panel">
        <div className="panel-title">
          <div>
            <h3>Experiment connection</h3>
            <p>Live information received from your FastAPI health endpoint.</p>
          </div>
        </div>

        <p>Experiment ID: {mlflowData?.experiment_id || 'Waiting for connection...'}</p>
        <p>Last checked: {lastChecked || 'Checking...'}</p>

        <a
          className="text-link"
          href="http://127.0.0.1:5000/"
          target="_blank"
          rel="noreferrer"
        >
          Open MLflow user interface →
        </a>
      </section>
    </>
  )

  const renderHistory = () => (
    <>
      <section className="section-heading">
        <div>
          <span className="eyebrow">05 · RECENT ACTIVITY</span>
          <h2>Prediction history</h2>
          <p>Recent comparisons made in this browser session.</p>
        </div>
        <span className="history-count">{history.length} / 8 RECORDS</span>
      </section>

      <section className="content-panel history-panel">
        {history.length === 0 ? (
          <div className="history-empty">
            <span>◷</span>
            <h3>No predictions yet</h3>
            <p>
              Your recent model comparisons will appear here after you run an inference.
            </p>
            <button
              className="primary-button"
              onClick={() => goToPage('inference')}
              type="button"
            >
              Run your first comparison →
            </button>
          </div>
        ) : (
          <div className="history-table-wrap">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Champion</th>
                  <th>Challenger</th>
                  <th>Comparison</th>
                </tr>
              </thead>

              <tbody>
                {history.map(item => (
                  <tr key={item.id}>
                    <td>{item.time}</td>

                    <td>
                      <strong>Class {item.championClass}</strong>
                      <small>{formatPercent(item.championProbability)}</small>
                    </td>

                    <td>
                      <strong>Class {item.challengerClass}</strong>
                      <small>{formatPercent(item.challengerProbability)}</small>
                    </td>

                    <td>
                      <span className={`history-status ${
                        item.agreement ? 'agree' : 'differ'
                      }`}>
                        {item.agreement ? 'Agree' : 'Differ'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )

  const renderCurrentPage = () => {
    switch (activePage) {
      case 'overview':
        return renderOverview()
      case 'inference':
        return renderInference()
      case 'comparison':
        return renderComparison()
      case 'performance':
        return renderPerformance()
      case 'mlflow':
        return renderMlflow()
      case 'history':
        return renderHistory()
      default:
        return renderOverview()
    }
  }

  return (
    <div className={`app-shell theme-${theme}`}>
      <aside className="sidebar">
        <button
          className="brand"
          type="button"
          onClick={() => goToPage('overview')}
        >
          <div className="brand-symbol">✚</div>

          <div className="brand-copy">
            <strong>ICU CHAMPION–</strong>
            <strong>CHALLENGER</strong>
            <small>RESEARCH PLATFORM</small>
          </div>
        </button>

        <div className="sidebar-caption">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navigation.map(item => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${
                activePage === item.id ? 'active' : ''
              }`}
              onClick={() => goToPage(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-service">
            <span className={`service-indicator ${statusClass(backendStatus)}`} />
            <div>
              <strong>Backend service</strong>
              <small>{statusLabel(backendStatus)}</small>
            </div>
          </div>

          <div className="sidebar-project">
            <span className="project-icon">✳</span>
            <div>
              <strong>Champion–Challenger</strong>
              <small>Research workspace</small>
            </div>
          </div>

          <div className="sidebar-developer">
            <strong>Developed by Dvitiya Panchal</strong>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <div className="breadcrumb">
              Workspace <span>/</span> {pageInfo[activePage].title}
            </div>
            <h1>{pageInfo[activePage].title}</h1>
            <p>{pageInfo[activePage].subtitle}</p>
          </div>

          <div className="topbar-actions">
            <div className="environment-tag">
              <span className="service-indicator online" />
              Research mode
            </div>

            <button
              className="theme-toggle"
              type="button"
              onClick={() => setTheme(previous =>
                previous === 'dark' ? 'light' : 'dark'
              )}
            >
              {theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {renderCurrentPage()}

          <footer className="app-footer">
            <div>
              <strong>ICU CHAMPION–CHALLENGER</strong>
              <span> · RESEARCH SYSTEM</span>
            </div>

          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
