import { useState } from 'react'
import TrustSignalForm from './components/TrustSignalForm'
import ResultsDisplay from './components/ResultsDisplay'
import { API_ENDPOINTS } from './config'
import './App.css'

export interface FormData {
  clientEmail: string
  emailContent: string
  interactionFrequency: 'Daily' | 'Weekly' | 'Monthly' | 'Rarely'
  ccRecipients: string
  praiseIndicators: string[]
}

export interface AnalysisResult {
  trustScore: number
  recommendations: string[]
}

function App() {
  const [results, setResults] = useState<AnalysisResult | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true)
    setError(null)
    setResults(null)

    try {
      // Wait for the n8n workflow response
      const response = await fetch(API_ENDPOINTS.analyzeTrustSignals, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`API error (${response.status}): ${errorText || response.statusText}`)
      }

      // Parse the response from n8n workflow
      const data = await response.json()
      
      // Handle different response formats from n8n
      // n8n might return the data directly or wrapped in a structure
      let analysisResult: AnalysisResult
      
      if (data.trustScore !== undefined && data.recommendations !== undefined) {
        // Direct format: { trustScore, recommendations }
        analysisResult = {
          trustScore: typeof data.trustScore === 'number' ? data.trustScore : parseInt(data.trustScore) || 0,
          recommendations: Array.isArray(data.recommendations) ? data.recommendations : []
        }
      } else if (data.data) {
        // Wrapped format: { data: { trustScore, recommendations } }
        analysisResult = {
          trustScore: typeof data.data.trustScore === 'number' ? data.data.trustScore : parseInt(data.data.trustScore) || 0,
          recommendations: Array.isArray(data.data.recommendations) ? data.data.recommendations : []
        }
      } else if (data.body) {
        // Another possible wrapped format
        const bodyData = typeof data.body === 'string' ? JSON.parse(data.body) : data.body
        analysisResult = {
          trustScore: typeof bodyData.trustScore === 'number' ? bodyData.trustScore : parseInt(bodyData.trustScore) || 0,
          recommendations: Array.isArray(bodyData.recommendations) ? bodyData.recommendations : []
        }
      } else {
        // Try to extract from any nested structure
        analysisResult = {
          trustScore: data.trustScore || data.score || 0,
          recommendations: data.recommendations || data.recommendation || []
        }
      }

      // Validate the result
      if (analysisResult.trustScore === undefined || isNaN(analysisResult.trustScore)) {
        throw new Error('Invalid response format: trustScore is missing or invalid')
      }

      setResults(analysisResult)
    } catch (err) {
      console.error('Error submitting form:', err)
      setError(err instanceof Error ? err.message : 'An error occurred while submitting the form. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setResults(null)
    setError(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Client Trust Signal Analysis</h1>
        <p className="subtitle">Analyze client communication patterns to assess trust signals</p>
      </header>

      <main className="app-main">
        {results ? (
          <ResultsDisplay results={results} onReset={handleReset} />
        ) : (
          <TrustSignalForm onSubmit={handleSubmit} isSubmitting={isSubmitting} error={error} />
        )}
      </main>
    </div>
  )
}

export default App

