import { AnalysisResult } from '../App'
import './ResultsDisplay.css'

interface ResultsDisplayProps {
  results: AnalysisResult
  onReset: () => void
}

export default function ResultsDisplay({ results, onReset }: ResultsDisplayProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'high'
    if (score >= 60) return 'medium'
    return 'low'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'High Trust'
    if (score >= 60) return 'Moderate Trust'
    return 'Low Trust'
  }

  return (
    <div className="results-display">
      <div className="results-header">
        <h2>Trust Signal Analysis Results</h2>
      </div>

      <div className="score-section">
        <div className={`score-circle ${getScoreColor(results.trustScore)}`}>
          <div className="score-value">{results.trustScore}</div>
          <div className="score-label">{getScoreLabel(results.trustScore)}</div>
        </div>
        <p className="score-description">
          Based on the communication patterns and indicators analyzed, this client shows a{' '}
          <strong>{getScoreLabel(results.trustScore).toLowerCase()}</strong> level of trust.
        </p>
      </div>

      {results.recommendations && results.recommendations.length > 0 && (
        <div className="recommendations-section">
          <h3>Recommendations</h3>
          <ul className="recommendations-list">
            {results.recommendations.map((rec, index) => (
              <li key={index}>{rec}</li>
            ))}
          </ul>
        </div>
      )}

      <button className="reset-button" onClick={onReset}>
        Analyze Another Communication
      </button>
    </div>
  )
}


