import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router'
import { useMockInterview } from '../hooks/useMockInterview'
import useSpeechRecognition from '../hooks/useSpeechRecognition'
import '../style/mockInterview.scss'
import AppNav from '../../../shared/components/AppNav'

const getScoreColor = (score) => {
    if (score >= 8) return '#10b981'
    if (score >= 5) return '#f59e0b'
    return '#ef4444'
}

const getScoreLabel = (score) => {
    if (score >= 9) return 'Outstanding'
    if (score >= 8) return 'Excellent'
    if (score >= 6) return 'Good'
    if (score >= 4) return 'Average'
    return 'Needs Work'
}

/* ─── Mic Button ────────────────────────────────────────────────── */
const MicButton = ({ isListening, isSupported, onClick }) => {
    if (!isSupported) return null

    return (
        <button
            type="button"
            onClick={onClick}
            className={`mic-btn ${isListening ? 'mic-btn--active' : ''}`}
            title={isListening ? 'Click to stop recording' : 'Click to speak your answer'}
        >
            {isListening ? (
                /* Stop icon */
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
            ) : (
                /* Mic icon */
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="23" />
                    <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
            )}
            {isListening && <span className="mic-ripple" />}
        </button>
    )
}

/* ─── Results View ──────────────────────────────────────────────── */
const ResultsView = ({ session, navigate }) => (
    <div className="mock-results">
        <div className="results-hero">
            <div
                className="score-circle"
                style={{
                    borderColor: getScoreColor(session.overallScore),
                    boxShadow: `0 0 50px ${getScoreColor(session.overallScore)}40`
                }}
            >
                <span className="score-number" style={{ color: getScoreColor(session.overallScore) }}>
                    {session.overallScore}
                </span>
                <span className="score-denom">/10</span>
            </div>
            <h1>Interview Complete!</h1>
            <p className="overall-label" style={{ color: getScoreColor(session.overallScore) }}>
                {getScoreLabel(session.overallScore)} Performance
            </p>
        </div>

        <div className="results-feedback-card">
            <div className="rfc-title">
                <span>💬</span> Overall Feedback
            </div>
            <p>{session.overallFeedback}</p>
        </div>

        <div className="results-breakdown">
            <h3>Question Breakdown</h3>
            {session.answeredQuestions.map((qa, i) => (
                <div key={i} className="breakdown-card">
                    <div className="bc-header">
                        <span className="bc-qnum">Q{i + 1}</span>
                        <div className="bc-score" style={{ color: getScoreColor(qa.score) }}>
                            <span className="bc-score-val">{qa.score}</span>/10
                            <span className="bc-score-tag" style={{ background: `${getScoreColor(qa.score)}22`, color: getScoreColor(qa.score) }}>
                                {getScoreLabel(qa.score)}
                            </span>
                        </div>
                    </div>
                    <p className="bc-question">{qa.question}</p>
                    <p className="bc-answer"><strong>Your Answer:</strong> {qa.userAnswer}</p>
                    <p className="bc-feedback"><strong>Feedback:</strong> {qa.feedback}</p>
                </div>
            ))}
        </div>

        <div className="results-actions">
            <button onClick={() => navigate('/mock-interview')} className="ra-primary">
                🎙️ Start New Interview
            </button>
            <button onClick={() => navigate('/')} className="ra-secondary">
                Go to Dashboard
            </button>
        </div>
    </div>
)

/* ─── Main Session Page ─────────────────────────────────────────── */
const MockInterviewSession = () => {
    const navigate = useNavigate()
    const { session, loading, submitting, handleSubmitAnswer } = useMockInterview()
    const [answer, setAnswer] = useState('')
    const [interimText, setInterimText] = useState('')  // live transcript while speaking
    const chatEndRef = useRef(null)
    const textareaRef = useRef(null)

    /* ── Append final transcript to answer ─────────────────── */
    const handleFinalTranscript = useCallback((text) => {
        setAnswer(prev => (prev ? prev.trimEnd() + ' ' + text.trim() : text.trim()))
        setInterimText('')
    }, [])

    /* ── Show live interim text while speaking ──────────────── */
    const handleInterimTranscript = useCallback((text) => {
        setInterimText(text)
    }, [])

    const { isListening, isSupported, error: micError, toggleListening } = useSpeechRecognition({
        onTranscript: handleFinalTranscript,
        onInterimTranscript: handleInterimTranscript
    })

    /* Auto-scroll chat to bottom */
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [session?.answeredQuestions?.length, submitting])

    /* Focus textarea on load */
    useEffect(() => {
        if (session && session.status === 'in-progress') {
            textareaRef.current?.focus()
        }
    }, [session])

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!answer.trim() || submitting) return
        if (isListening) toggleListening()  // stop mic before submitting
        const submitted = answer
        setAnswer('')
        setInterimText('')
        await handleSubmitAnswer(submitted)
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            handleSubmit(e)
        }
    }

    const progress = session
        ? session.status === 'completed'
            ? 100
            : (session.answeredQuestions.length / session.totalQuestions) * 100
        : 0

    /* The displayed value is answer + live interim text (greyed out) */
    const displayValue = answer + (interimText ? (answer ? ' ' : '') + interimText : '')

    /* ── Loading ──────────────────────────────────────────────── */
    if (loading && !session) {
        return (
            <div className="mock-session-page">
                <div className="ms-loading">
                    <div className="ms-loading-spinner" />
                    <p>Loading interview session...</p>
                </div>
            </div>
        )
    }

    if (!session) {
        return (
            <div className="mock-session-page">
                <div className="ms-loading">
                    <p style={{ color: '#ef4444' }}>Session not found.</p>
                    <button className="ra-secondary" onClick={() => navigate(-1)}>← Go Back</button>
                </div>
            </div>
        )
    }

    /* ── Results ──────────────────────────────────────────────── */
    if (session.status === 'completed') {
        return (
            <div className="mock-session-page" style={{ paddingTop: '64px' }}>
                <AppNav
                    showBack
                    rightSlot={
                        <div className="tb-info">
                            <h2>{session.title}</h2>
                            <span className="tb-badge completed">✓ Completed</span>
                        </div>
                    }
                />
                <ResultsView session={session} navigate={navigate} />
            </div>
        )
    }

    /* ── Active Interview ──────────────────────────────────── */
    return (
        <div className="mock-session-page" style={{ paddingTop: '64px' }}>

            <AppNav
                showBack
                rightSlot={
                    <div className="tb-info">
                        <h2>{session.title}</h2>
                        <span className="tb-progress-text">
                            Question {session.answeredQuestions.length + 1} of {session.totalQuestions}
                        </span>
                    </div>
                }
            />

            {/* Progress Bar */}
            <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>

            {/* Chat Area */}
            <div className="chat-area">

                {/* Welcome message on first question */}
                {session.answeredQuestions.length === 0 && (
                    <div className="chat-row ai-row">
                        <div className="ai-avatar">🤖</div>
                        <div className="chat-bubble ai-bubble welcome-bubble">
                            Hello! I'm your AI interviewer for the <strong>{session.title}</strong> role.
                            We'll go through <strong>{session.totalQuestions} questions</strong> together. Take your time and answer as thoughtfully as you can.
                            <br /><br />
                            You can <strong>type</strong> or use the <strong>🎙️ microphone</strong> to speak your answers. Let's get started! 🚀
                        </div>
                    </div>
                )}

                {/* Answered Q&A History */}
                {session.answeredQuestions.map((qa, i) => (
                    <div key={i} className="qa-exchange">
                        <div className="chat-row ai-row">
                            <div className="ai-avatar">🤖</div>
                            <div className="chat-bubble ai-bubble">
                                <span className="q-badge">Q{i + 1}</span>
                                {qa.question}
                            </div>
                        </div>
                        <div className="chat-row user-row">
                            <div className="chat-bubble user-bubble">{qa.userAnswer}</div>
                            <div className="user-avatar">👤</div>
                        </div>
                        <div className="feedback-card" style={{ '--fc-color': getScoreColor(qa.score) }}>
                            <div className="fc-score">
                                <span className="fc-score-val" style={{ color: getScoreColor(qa.score) }}>{qa.score}</span>
                                <span className="fc-score-max">/10</span>
                                <span className="fc-score-label" style={{ color: getScoreColor(qa.score) }}>
                                    {getScoreLabel(qa.score)}
                                </span>
                            </div>
                            <div className="fc-divider" />
                            <div className="fc-text">{qa.feedback}</div>
                        </div>
                    </div>
                ))}

                {/* Current Question */}
                {session.currentQuestion && !submitting && (
                    <div className="chat-row ai-row current-q">
                        <div className="ai-avatar">🤖</div>
                        <div className="chat-bubble ai-bubble">
                            <span className="q-badge">Q{session.answeredQuestions.length + 1}</span>
                            {session.currentQuestion}
                        </div>
                    </div>
                )}

                {/* AI Thinking Loader */}
                {submitting && (
                    <div className="chat-row ai-row">
                        <div className="ai-avatar">🤖</div>
                        <div className="chat-bubble ai-bubble thinking-bubble">
                            <span className="dot" />
                            <span className="dot" />
                            <span className="dot" />
                        </div>
                    </div>
                )}

                <div ref={chatEndRef} />
            </div>

            {/* Answer Input */}
            <div className="answer-input-area">

                {/* Mic Status Bar */}
                {isListening && (
                    <div className="mic-status-bar">
                        <span className="mic-status-dot" />
                        Listening... speak your answer clearly
                        {interimText && <span className="mic-interim"> — "{interimText}"</span>}
                    </div>
                )}

                {/* Mic Error */}
                {micError && (
                    <div className="mic-error-bar">
                        ⚠️ {micError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="answer-form">
                    <div className="textarea-wrapper">
                        <textarea
                            ref={textareaRef}
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={
                                isListening
                                    ? '🎙️ Listening... speak your answer'
                                    : 'Type your answer or click 🎙️ to speak...'
                            }
                            disabled={submitting}
                            rows={3}
                            className={`answer-textarea ${isListening ? 'answer-textarea--recording' : ''}`}
                        />

                        {/* Interim live text overlay */}
                        {isListening && interimText && (
                            <div className="interim-overlay">
                                {answer && <span className="interim-committed">{answer} </span>}
                                <span className="interim-live">{interimText}</span>
                            </div>
                        )}
                    </div>

                    <div className="answer-actions">
                        <div className="answer-actions-left">
                            <MicButton
                                isListening={isListening}
                                isSupported={isSupported}
                                onClick={toggleListening}
                            />
                            {isSupported && (
                                <span className="answer-hint">
                                    {isListening
                                        ? <span className="hint-recording">● Recording — click mic to stop</span>
                                        : <><kbd>Ctrl</kbd> + <kbd>Enter</kbd> to submit</>
                                    }
                                </span>
                            )}
                            {!isSupported && (
                                <span className="answer-hint">
                                    <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to submit
                                </span>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={!answer.trim() || submitting}
                            className="submit-answer-btn"
                        >
                            {submitting ? (
                                <><div className="btn-spinner-sm" />Evaluating...</>
                            ) : (
                                <>Submit Answer →</>
                            )}
                        </button>
                    </div>
                </form>
            </div>

        </div>
    )
}

export default MockInterviewSession
