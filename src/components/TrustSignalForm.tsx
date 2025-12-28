import { useState, FormEvent } from 'react'
import { FormData } from '../App'
import './TrustSignalForm.css'

interface TrustSignalFormProps {
  onSubmit: (data: FormData) => void
  isSubmitting: boolean
  error: string | null
}

const INTERACTION_FREQUENCIES = ['Daily', 'Weekly', 'Monthly', 'Rarely'] as const
const PRAISE_OPTIONS = ['Positive Feedback', 'Thank You', 'Compliments', 'None'] as const

export default function TrustSignalForm({ onSubmit, isSubmitting, error }: TrustSignalFormProps) {
  const [formData, setFormData] = useState<FormData>({
    clientEmail: '',
    emailContent: '',
    interactionFrequency: 'Monthly',
    ccRecipients: '',
    praiseIndicators: ['None'],
  })

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errors: Record<string, string> = {}

    // Validate email
    if (!formData.clientEmail.trim()) {
      errors.clientEmail = 'Client email is required'
    } else if (!validateEmail(formData.clientEmail)) {
      errors.clientEmail = 'Please enter a valid email address'
    }

    // Validate email content
    if (!formData.emailContent.trim()) {
      errors.emailContent = 'Email content or summary is required'
    } else if (formData.emailContent.trim().length < 10) {
      errors.emailContent = 'Please provide at least 10 characters of content or summary'
    }

    // Validate CC recipients format (if provided)
    if (formData.ccRecipients.trim()) {
      const ccList = formData.ccRecipients.split(',').map(cc => cc.trim()).filter(Boolean)
      const invalidEmails = ccList.filter(cc => !validateEmail(cc) && !cc.match(/^[a-zA-Z\s]+$/))
      if (invalidEmails.length > 0) {
        errors.ccRecipients = 'CC recipients should be valid emails or names separated by commas'
      }
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      return
    }

    setValidationErrors({})
    onSubmit(formData)
  }

  const handlePraiseChange = (option: string) => {
    setFormData(prev => {
      if (option === 'None') {
        return { ...prev, praiseIndicators: ['None'] }
      }
      const newIndicators = prev.praiseIndicators.filter(p => p !== 'None')
      if (prev.praiseIndicators.includes(option)) {
        return { ...prev, praiseIndicators: newIndicators.filter(p => p !== option) }
      } else {
        return { ...prev, praiseIndicators: [...newIndicators, option] }
      }
    })
  }

  return (
    <form className="trust-signal-form" onSubmit={handleSubmit}>
      <div className="form-section">
        <label htmlFor="clientEmail" className="form-label">
          Client Email Address
          <span className="required">*</span>
          <span className="tooltip" title="Enter the primary email address of the client">
            ℹ️
          </span>
        </label>
        <input
          type="email"
          id="clientEmail"
          className={`form-input ${validationErrors.clientEmail ? 'error' : ''}`}
          value={formData.clientEmail}
          onChange={(e) => setFormData(prev => ({ ...prev, clientEmail: e.target.value }))}
          placeholder="client@example.com"
          disabled={isSubmitting}
        />
        {validationErrors.clientEmail && (
          <span className="error-message">{validationErrors.clientEmail}</span>
        )}
      </div>

      <div className="form-section">
        <label htmlFor="emailContent" className="form-label">
          Email Content or Summary
          <span className="required">*</span>
          <span className="tooltip" title="Paste the full email content or provide a brief summary of the client interaction">
            ℹ️
          </span>
        </label>
        <textarea
          id="emailContent"
          className={`form-textarea ${validationErrors.emailContent ? 'error' : ''}`}
          value={formData.emailContent}
          onChange={(e) => setFormData(prev => ({ ...prev, emailContent: e.target.value }))}
          placeholder="Paste email content or provide a summary of the interaction..."
          rows={6}
          disabled={isSubmitting}
        />
        {validationErrors.emailContent && (
          <span className="error-message">{validationErrors.emailContent}</span>
        )}
      </div>

      <div className="form-section">
        <label htmlFor="interactionFrequency" className="form-label">
          Interaction Frequency
          <span className="tooltip" title="How often does this client typically communicate with you?">
            ℹ️
          </span>
        </label>
        <select
          id="interactionFrequency"
          className="form-select"
          value={formData.interactionFrequency}
          onChange={(e) => setFormData(prev => ({ 
            ...prev, 
            interactionFrequency: e.target.value as FormData['interactionFrequency']
          }))}
          disabled={isSubmitting}
        >
          {INTERACTION_FREQUENCIES.map(freq => (
            <option key={freq} value={freq}>{freq}</option>
          ))}
        </select>
      </div>

      <div className="form-section">
        <label htmlFor="ccRecipients" className="form-label">
          CC Recipients
          <span className="tooltip" title="List additional recipients (emails or names) separated by commas">
            ℹ️
          </span>
        </label>
        <input
          type="text"
          id="ccRecipients"
          className={`form-input ${validationErrors.ccRecipients ? 'error' : ''}`}
          value={formData.ccRecipients}
          onChange={(e) => setFormData(prev => ({ ...prev, ccRecipients: e.target.value }))}
          placeholder="recipient1@example.com, recipient2@example.com"
          disabled={isSubmitting}
        />
        {validationErrors.ccRecipients && (
          <span className="error-message">{validationErrors.ccRecipients}</span>
        )}
        <small className="form-hint">Separate multiple recipients with commas</small>
      </div>

      <div className="form-section">
        <label className="form-label">
          Praise Indicators
          <span className="tooltip" title="Select all indicators of praise or positive sentiment present in the communication">
            ℹ️
          </span>
        </label>
        <div className="checkbox-group">
          {PRAISE_OPTIONS.map(option => (
            <label key={option} className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.praiseIndicators.includes(option)}
                onChange={() => handlePraiseChange(option)}
                disabled={isSubmitting}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>

      {isSubmitting && (
        <div className="loading-banner">
          <div className="loading-spinner"></div>
          <p>Waiting for n8n workflow response...</p>
          <small>This may take a few moments while we analyze the trust signals.</small>
        </div>
      )}

      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
        </div>
      )}

      <button 
        type="submit" 
        className="submit-button"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <span className="button-spinner"></span>
            Analyzing...
          </>
        ) : (
          'Analyze Trust Signals'
        )}
      </button>
    </form>
  )
}

