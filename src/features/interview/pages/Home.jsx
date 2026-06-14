import React, { useState, useRef } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useNavigate } from 'react-router'
import { useAuth } from '../../auth/hooks/useAuth'
import AppNav from '../../../shared/components/AppNav'
import LoadingScreen from '../../../shared/components/LoadingScreen'

const Home = () => {

    const { loading, generateReport, reports } = useInterview()
    const { user, handleLogout } = useAuth()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ resumeFile, setResumeFile ] = useState(null)
    const resumeInputRef = useRef()
    const navigate = useNavigate()

    const getInitials = (name = '') =>
        name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    const handleGenerateReport = async () => {
        const file = resumeInputRef.current.files[0]
        const data = await generateReport({ jobDescription, selfDescription, resumeFile: file })
        navigate(`/interview/${data._id}`)
    }

    if (loading) return <LoadingScreen />

    const navRight = (
        <>
            <button className="nav-btn nav-btn--primary" onClick={() => navigate('/mock-interview')}>
                🎙️ Mock Interview
            </button>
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
            <button className="nav-btn nav-btn--danger" onClick={async () => { await handleLogout(); navigate('/login') }}>
                Logout
            </button>
        </>
    )

    return (
        <div className='home-page' style={{ paddingTop: '64px' }}>

            <AppNav rightSlot={navRight} />

            {/* ── Hero ─────────────────────────────────────────── */}
            <header className='page-header'>
                <div className='page-header__eyebrow'>AI-Powered Interview Prep</div>
                <h1>Build Your Custom <span className='highlight'>Interview Strategy</span></h1>
                <p>Paste a job description, add your profile, and let our AI craft a personalized winning plan in seconds.</p>
            </header>

            {/* ── Form Wrapper ──────────────────────────────────── */}
            <div className='hf-wrapper'>

                {/* ── Step 01 — Job Description ─────────────────── */}
                <div className='hf-card'>
                    <div className='hf-card__header'>
                        <span className='hf-step-badge'>01</span>
                        <div className='hf-card__title-group'>
                            <h2>Target Job Description</h2>
                            <p>Paste the complete JD so AI can tailor questions to the role</p>
                        </div>
                        <span className='hf-req-badge'>Required</span>
                    </div>
                    <div className='hf-card__body'>
                        <textarea
                            className='hf-textarea'
                            onChange={(e) => setJobDescription(e.target.value)}
                            placeholder={`Paste the full job description here…\n\ne.g. "Senior Frontend Engineer at Google — requires proficiency in React, TypeScript, system design, and cross-functional collaboration with product teams…"`}
                            maxLength={5000}
                            value={jobDescription}
                        />
                        <div className={`hf-char-counter${jobDescription.length > 4500 ? ' hf-char-counter--warn' : ''}`}>
                            {jobDescription.length} / 5000
                        </div>
                    </div>
                </div>

                {/* ── Step 02 — Your Profile ────────────────────── */}
                <div className='hf-card'>
                    <div className='hf-card__header'>
                        <span className='hf-step-badge hf-step-badge--two'>02</span>
                        <div className='hf-card__title-group'>
                            <h2>Your Profile</h2>
                            <p>Upload your resume <em>or</em> write a quick self-description — pick one</p>
                        </div>
                    </div>
                    <div className='hf-profile-split'>

                        {/* Left — Resume Upload */}
                        <div className='hf-profile-col'>
                            <div className='hf-col-label'>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                Upload Resume
                                <span className='hf-best-badge'>⭐ Best Results</span>
                            </div>
                            <label className={`hf-dropzone${resumeFile ? ' hf-dropzone--filled' : ''}`} htmlFor='resume'>
                                {resumeFile ? (
                                    <div className='hf-dropzone__success'>
                                        <div className='hf-dropzone__check'>
                                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                                        </div>
                                        <span className='hf-dropzone__name'>{resumeFile.name}</span>
                                        <span className='hf-dropzone__size'>{formatFileSize(resumeFile.size)} · tap to change</span>
                                    </div>
                                ) : (
                                    <div className='hf-dropzone__idle'>
                                        <div className='hf-dropzone__icon'>
                                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>
                                        </div>
                                        <span className='hf-dropzone__cta'>Click or drag &amp; drop</span>
                                        <span className='hf-dropzone__hint'>PDF or DOCX · Max 5MB</span>
                                    </div>
                                )}
                                <input
                                    ref={resumeInputRef}
                                    hidden type='file' id='resume' accept='.pdf,.docx'
                                    onChange={(e) => setResumeFile(e.target.files[0] || null)}
                                />
                            </label>
                            {resumeFile && (
                                <button type="button" className='hf-clear-btn'
                                    onClick={(e) => { e.preventDefault(); setResumeFile(null); resumeInputRef.current.value = '' }}>
                                    ✕ Remove file
                                </button>
                            )}
                        </div>

                        {/* Center OR divider */}
                        <div className='hf-or-divider'>
                            <div className='hf-or-line' />
                            <span>OR</span>
                            <div className='hf-or-line' />
                        </div>

                        {/* Right — Self Description */}
                        <div className='hf-profile-col'>
                            <div className='hf-col-label'>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                Quick Self-Description
                            </div>
                            <textarea
                                className='hf-textarea hf-textarea--profile'
                                onChange={(e) => setSelfDescription(e.target.value)}
                                id='selfDescription'
                                placeholder={"Briefly describe your experience, key skills, and years of experience if you don't have a resume handy…"}
                                value={selfDescription}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Footer — Info + Generate ──────────────────── */}
                <div className='hf-footer'>
                    <div className='hf-info'>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                        A <strong>Resume</strong> or <strong>Self-Description</strong> is required to generate a personalised plan.
                    </div>
                    <button className='hf-generate-btn' onClick={handleGenerateReport}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>
                        Generate My Interview Strategy
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                    </button>
                </div>
            </div>

            {/* ── Recent Reports ────────────────────────────────── */}
            {reports.length > 0 && (
                <section className='recent-reports'>
                    <h2>My Recent Interview Plans</h2>
                    <ul className='reports-list'>
                        {reports.map(report => (
                            <li key={report._id} className='report-item' onClick={() => navigate(`/interview/${report._id}`)}>
                                <h3>{report.title || 'Untitled Position'}</h3>
                                <p className='report-meta'>Generated on {new Date(report.createdAt).toLocaleDateString()}</p>
                                <p className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>
                                    Match Score: {report.matchScore}%
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <footer className='page-footer'>
                <a href='#'>Privacy Policy</a>
                <a href='#'>Terms of Service</a>
                <a href='#'>Help Center</a>
            </footer>
        </div>
    )
}

export default Home