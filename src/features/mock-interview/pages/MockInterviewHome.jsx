import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useMockInterview } from '../hooks/useMockInterview'
import { getAllInterviewReports } from '../../interview/services/interview.api'
import '../style/mockInterview.scss'
import AppNav from '../../../shared/components/AppNav'
import { useAuth } from '../../auth/hooks/useAuth'

const MockInterviewHome = () => {
    const navigate = useNavigate()
    const { user } = useAuth()
    const { sessions, loading, handleStartInterview, fetchAllSessions } = useMockInterview()

    const [reports, setReports] = useState([])
    const [jobDescription, setJobDescription] = useState('')
    const [selectedReportId, setSelectedReportId] = useState('')
    const [jdAutoFilled, setJdAutoFilled] = useState(false)   // tracks if JD was pre-filled
    const [starting, setStarting] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchAllSessions()
        getAllInterviewReports()
            .then(data => {
                if (data?.interviewReports) {
                    setReports(data.interviewReports)
                    // Auto-select & auto-fill from the most recent report
                    const latest = data.interviewReports[0]
                    if (latest) {
                        setSelectedReportId(latest._id)
                        if (latest.jobDescription) {
                            setJobDescription(latest.jobDescription)
                            setJdAutoFilled(true)
                        }
                    }
                }
            })
            .catch(() => { })
    }, [])

    // When user picks a different report, auto-fill its JD
    const handleReportChange = (e) => {
        const id = e.target.value
        setSelectedReportId(id)
        if (!id) {
            setJobDescription('')
            setJdAutoFilled(false)
            return
        }
        const report = reports.find(r => r._id === id)
        if (report?.jobDescription) {
            setJobDescription(report.jobDescription)
            setJdAutoFilled(true)
        } else {
            setJobDescription('')
            setJdAutoFilled(false)
        }
    }

    const handleStart = async (e) => {
        e.preventDefault()
        if (!jobDescription.trim()) {
            setError('Please enter a job description to continue.')
            return
        }
        setError('')
        setStarting(true)
        try {
            const session = await handleStartInterview({
                jobDescription: jobDescription.trim(),
                interviewReportId: selectedReportId || undefined
            })
            navigate(`/mock-interview/session/${session._id}`)
        } catch (err) {
            setError('Failed to start interview. Please try again.')
        } finally {
            setStarting(false)
        }
    }

    const formatDate = (dateStr) =>
        new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

    const getScoreColor = (score) => {
        if (score >= 8) return '#10b981'
        if (score >= 5) return '#f59e0b'
        return '#ef4444'
    }

    const getInitials = (name = '') =>
        name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'

    return (
        <div className="mock-interview-home">
            <AppNav
                showBack
                backLabel="Dashboard"
                backTo="/"
                rightSlot={
                    <button
                        className="nav-btn nav-btn--avatar"
                        onClick={() => navigate('/profile')}
                        title={`Profile${user?.username ? ` — ${user.username}` : ''}`}
                        style={{ overflow: 'hidden', padding: 0 }}
                    >
                        {user?.avatar ? (
                            <img
                                src={user.avatar}
                                alt={user.username}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', display: 'block' }}
                            />
                        ) : (
                            user?.username ? getInitials(user.username) : '?'
                        )}
                    </button>
                }
            />
            <div className="mih-container" style={{ paddingTop: '80px' }}>

                {/* ── Hero ────────────────────────────────────── */}
                <div className="mih-hero">
                    <div className="hero-icon">🎙️</div>
                    <h1>AI Mock Interview</h1>
                    <p>Practice with a real-time AI interviewer tailored to your target role. Get instant feedback after every answer.</p>
                    <div className="hero-stats">
                        <div className="stat"><span className="stat-val">8</span><span className="stat-label">Questions</span></div>
                        <div className="stat-divider" />
                        <div className="stat"><span className="stat-val">AI</span><span className="stat-label">Powered</span></div>
                        <div className="stat-divider" />
                        <div className="stat"><span className="stat-val">Live</span><span className="stat-label">Feedback</span></div>
                    </div>
                </div>

                {/* ── Setup Card ──────────────────────────────── */}
                <div className="mih-setup-card">
                    <div className="setup-card-header">
                        <span className="header-icon">✨</span>
                        <h2>Start a New Interview</h2>
                    </div>

                    <form onSubmit={handleStart}>
                        {reports.length > 0 && (
                            <div className="form-group">
                                <label htmlFor="report-select">
                                    Include Resume Context
                                    <span className="optional-badge">Optional — AI uses your resume for tailored questions</span>
                                </label>
                                <div className="select-wrapper">
                                    <select
                                        id="report-select"
                                        value={selectedReportId}
                                        onChange={handleReportChange}
                                    >
                                        <option value="">— No resume (job description only) —</option>
                                        {reports.map(r => (
                                            <option key={r._id} value={r._id}>{r.title}</option>
                                        ))}
                                    </select>
                                    <svg className="select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
                                </div>
                            </div>
                        )}

                        <div className="form-group">
                            <div className="jd-label-row">
                                <label htmlFor="job-desc">
                                    Job Description <span className="required">*</span>
                                </label>
                                {jdAutoFilled && (
                                    <span className="jd-autofill-badge">
                                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                                        Auto-filled from plan
                                        <button
                                            type="button"
                                            className="jd-clear-btn"
                                            onClick={() => { setJobDescription(''); setJdAutoFilled(false) }}
                                        >✕ Clear</button>
                                    </span>
                                )}
                            </div>
                            <textarea
                                id="job-desc"
                                value={jobDescription}
                                onChange={(e) => { setJobDescription(e.target.value); setJdAutoFilled(false) }}
                                placeholder="Paste the full job description here. The more detail you provide, the more tailored your interview questions will be..."
                                rows={6}
                            />
                            <div className="char-hint">
                                {jdAutoFilled
                                    ? '✏️ Pre-filled from your interview plan — feel free to edit or replace it'
                                    : `${jobDescription.length} characters`
                                }
                            </div>
                        </div>

                        {error && (
                            <div className="mih-error">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="start-btn" disabled={starting || !jobDescription.trim()}>
                            {starting ? (
                                <><div className="btn-spinner" /> Preparing your interview...</>
                            ) : (
                                <> 🚀 Start Mock Interview</>
                            )}
                        </button>
                    </form>
                </div>

                {/* ── Past Sessions ───────────────────────────── */}
                <div className="mih-sessions">
                    <div className="sessions-header">
                        <h2>Past Mock Interviews</h2>
                        {sessions.length > 0 && <span className="sessions-count">{sessions.length}</span>}
                    </div>

                    {loading && sessions.length === 0 ? (
                        <div className="sessions-empty">
                            <div className="loading-dots"><span /><span /><span /></div>
                        </div>
                    ) : sessions.length === 0 ? (
                        <div className="sessions-empty">
                            <div className="empty-icon">🎤</div>
                            <p>No mock interviews yet. Start your first one above!</p>
                        </div>
                    ) : (
                        <div className="sessions-grid">
                            {sessions.map(session => (
                                <div
                                    key={session._id}
                                    className="session-card"
                                    onClick={() => navigate(`/mock-interview/session/${session._id}`)}
                                >
                                    <div className="session-card-header">
                                        <span className={`status-badge ${session.status}`}>
                                            {session.status === 'completed' ? '✓ Completed' : '● In Progress'}
                                        </span>
                                        <span className="session-date">{formatDate(session.createdAt)}</span>
                                    </div>
                                    <div className="session-card-title">{session.title}</div>
                                    {session.status === 'completed' ? (
                                        <div className="session-card-score" style={{ color: getScoreColor(session.overallScore) }}>
                                            {session.overallScore}
                                            <span className="score-denom">/10</span>
                                            <span className="score-label">Overall Score</span>
                                        </div>
                                    ) : (
                                        <div className="session-card-progress">
                                            <div className="mini-progress-bar">
                                                <div
                                                    className="mini-progress-fill"
                                                    style={{ width: `${(session.questionsAnswered / session.totalQuestions) * 100}%` }}
                                                />
                                            </div>
                                            <span>{session.questionsAnswered} / {session.totalQuestions} answered</span>
                                        </div>
                                    )}
                                    <div className="session-card-arrow">→</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    )
}

export default MockInterviewHome
