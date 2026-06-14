import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router'
import { useProfile } from '../hooks/useProfile'
import { updateAvatar } from '../services/profile.api'
import { logout } from '../../auth/services/auth.api'
import '../style/profile.scss'
import AppNav from '../../../shared/components/AppNav'

/* ── Helpers ─────────────────────────────────────────────────────── */
const formatDate = (d) => {
    if (!d) return 'Unknown'
    const date = new Date(d)
    if (isNaN(date.getTime())) return 'Unknown'
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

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

const getMatchColor = (score) => {
    if (score >= 80) return '#10b981'
    if (score >= 50) return '#f59e0b'
    return '#ef4444'
}

const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'

/* ── Stat Card ───────────────────────────────────────────────────── */
const StatCard = ({ icon, label, value, color }) => (
    <div className="stat-card">
        <div className="stat-card-icon" style={{ background: `${color}18`, color }}>
            {icon}
        </div>
        <div className="stat-card-body">
            <div className="stat-card-value" style={{ color }}>{value ?? '—'}</div>
            <div className="stat-card-label">{label}</div>
        </div>
    </div>
)

/* ── Avatar Upload Button ────────────────────────────────────────── */
const AvatarUploader = ({ currentAvatar, username, onAvatarChange }) => {
    const fileInputRef = useRef(null)
    const [uploading, setUploading] = useState(false)
    const [uploadError, setUploadError] = useState('')
    const [localAvatar, setLocalAvatar] = useState(currentAvatar || '')

    const handleFileChange = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        // Validate type
        if (!file.type.startsWith('image/')) {
            setUploadError('Please select an image file (JPG, PNG, WebP, etc.)')
            return
        }
        // Validate size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            setUploadError('Image must be under 2MB.')
            return
        }

        setUploadError('')
        setUploading(true)

        // Compress image via canvas before converting to base64
        const compressImage = (file) =>
            new Promise((resolve, reject) => {
                const img = new Image()
                const url = URL.createObjectURL(file)
                img.onload = () => {
                    const MAX = 400   // max dimension in px
                    let { width, height } = img
                    if (width > MAX || height > MAX) {
                        if (width > height) { height = Math.round((height / width) * MAX); width = MAX }
                        else { width = Math.round((width / height) * MAX); height = MAX }
                    }
                    const canvas = document.createElement('canvas')
                    canvas.width = width
                    canvas.height = height
                    canvas.getContext('2d').drawImage(img, 0, 0, width, height)
                    URL.revokeObjectURL(url)
                    resolve(canvas.toDataURL('image/jpeg', 0.75))
                }
                img.onerror = reject
                img.src = url
            })

        try {
            const base64 = await compressImage(file)
            await updateAvatar(base64)
            setLocalAvatar(base64)
            onAvatarChange(base64)
        } catch (err) {
            setUploadError('Upload failed. Please try again.')
        } finally {
            setUploading(false)
        }
        e.target.value = ''   // reset so same file can be re-selected
    }

    return (
        <div className="avatar-uploader" onClick={() => !uploading && fileInputRef.current?.click()}>
            <div className="profile-avatar">
                {localAvatar ? (
                    <img src={localAvatar} alt="Profile" className="avatar-img" />
                ) : (
                    <span className="avatar-initials">{getInitials(username)}</span>
                )}
                <div className="avatar-ring" />

                {/* Camera badge shown when no photo */}
                {!localAvatar && !uploading && (
                    <div className="avatar-camera-badge" title="Upload profile photo">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                    </div>
                )}

                <div className="avatar-overlay">
                    {uploading ? (
                        <div className="avatar-spinner" />
                    ) : (
                        <>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                            <span>{localAvatar ? 'Change' : 'Upload'}</span>
                        </>
                    )}
                </div>
            </div>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
            />
            {uploadError && <div className="avatar-error">{uploadError}</div>}
        </div>
    )
}

/* ── Profile Page ────────────────────────────────────────────────── */
const ProfilePage = () => {
    const navigate = useNavigate()
    const { profile, loading, error } = useProfile()
    const [avatarUrl, setAvatarUrl] = useState('')

    const handleLogout = async () => {
        try { await logout() } catch (_) { }
        // Clear any local state
        document.cookie = 'token=; Max-Age=0; path=/'
        navigate('/login')
    }

    /* Loading */
    if (loading) {
        return (
            <div className="profile-page">
                <div className="profile-loading">
                    <div className="profile-spinner" />
                    <p>Loading profile...</p>
                </div>
            </div>
        )
    }

    /* Error */
    if (error || !profile) {
        return (
            <div className="profile-page">
                <div className="profile-loading">
                    <p style={{ color: '#ef4444' }}>{error || 'Something went wrong.'}</p>
                    <button onClick={() => navigate('/')} className="prof-btn-secondary">← Go to Dashboard</button>
                </div>
            </div>
        )
    }

    const { user, stats, recentInterviewReports, recentMockInterviews } = profile

    return (
        <div className="profile-page">
            <AppNav
                showBack
                backLabel="Dashboard"
                backTo="/"
                rightSlot={
                    <button className="nav-btn nav-btn--danger" onClick={handleLogout}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                        Logout
                    </button>
                }
            />
            <div className="profile-container" style={{ paddingTop: '80px' }}>

                {/* ── Hero / User Card ─────────────────────────── */}
                <div className="profile-hero">
                    <AvatarUploader
                        currentAvatar={user.avatar || ''}
                        username={user.username}
                        onAvatarChange={(url) => setAvatarUrl(url)}
                    />
                    <div className="profile-identity">
                        <h1>{user.username}</h1>
                        <p className="profile-email">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,12 2,6"/></svg>
                            {user.email}
                        </p>

                    </div>
                </div>

                {/* ── Stats Row ────────────────────────────────── */}
                <div className="stats-row">
                    <StatCard icon="📋" label="Interview Plans" value={stats.totalInterviewReports} color="#8b5cf6" />
                    <StatCard icon="🎙️" label="Mock Interviews" value={stats.totalMockInterviews} color="#6366f1" />
                    <StatCard icon="✅" label="Completed" value={stats.completedMockInterviews} color="#10b981" />
                    <StatCard
                        icon="⭐"
                        label="Avg Score"
                        value={stats.avgMockScore ? `${stats.avgMockScore}/10` : '—'}
                        color="#f59e0b"
                    />
                </div>

                {/* ── Quick Actions ─────────────────────────────── */}
                <div className="quick-actions">
                    <button className="qa-btn qa-primary" onClick={() => navigate('/')}>
                        <span>📋</span> New Interview Plan
                    </button>
                    <button className="qa-btn qa-secondary" onClick={() => navigate('/mock-interview')}>
                        <span>🎙️</span> Start Mock Interview
                    </button>
                </div>

                {/* ── Recent Interview Plans ───────────────────── */}
                <section className="profile-section">
                    <div className="section-header">
                        <h2><span>📋</span> Recent Interview Plans</h2>
                        {stats.totalInterviewReports > 5 && (
                            <button className="see-all-btn" onClick={() => navigate('/')}>See all →</button>
                        )}
                    </div>

                    {recentInterviewReports.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">📭</div>
                            <p>No interview plans yet.</p>
                            <button className="prof-btn-primary" onClick={() => navigate('/')}>Create your first plan →</button>
                        </div>
                    ) : (
                        <div className="items-list">
                            {recentInterviewReports.map(report => (
                                <div key={report._id} className="item-card" onClick={() => navigate(`/interview/${report._id}`)}>
                                    <div className="item-card-left">
                                        <div className="item-icon item-icon--purple">📋</div>
                                        <div className="item-info">
                                            <div className="item-title">{report.title || 'Untitled Plan'}</div>
                                            <div className="item-date">{formatDate(report.createdAt)}</div>
                                        </div>
                                    </div>
                                    <div className="item-card-right">
                                        {report.matchScore != null && (
                                            <div className="item-badge" style={{ background: `${getMatchColor(report.matchScore)}18`, color: getMatchColor(report.matchScore), border: `1px solid ${getMatchColor(report.matchScore)}30` }}>
                                                {report.matchScore}% match
                                            </div>
                                        )}
                                        <svg className="item-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* ── Recent Mock Interviews ───────────────────── */}
                <section className="profile-section">
                    <div className="section-header">
                        <h2><span>🎙️</span> Recent Mock Interviews</h2>
                        {stats.totalMockInterviews > 5 && (
                            <button className="see-all-btn" onClick={() => navigate('/mock-interview')}>See all →</button>
                        )}
                    </div>

                    {recentMockInterviews.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">🎤</div>
                            <p>No mock interviews yet.</p>
                            <button className="prof-btn-primary" onClick={() => navigate('/mock-interview')}>Start your first mock interview →</button>
                        </div>
                    ) : (
                        <div className="items-list">
                            {recentMockInterviews.map(session => (
                                <div key={session._id} className="item-card" onClick={() => navigate(`/mock-interview/session/${session._id}`)}>
                                    <div className="item-card-left">
                                        <div className="item-icon item-icon--indigo">🎙️</div>
                                        <div className="item-info">
                                            <div className="item-title">{session.title}</div>
                                            <div className="item-date">{formatDate(session.createdAt)}</div>
                                        </div>
                                    </div>
                                    <div className="item-card-right">
                                        {session.status === 'completed' ? (
                                            <div className="item-badge" style={{ background: `${getScoreColor(session.overallScore)}18`, color: getScoreColor(session.overallScore), border: `1px solid ${getScoreColor(session.overallScore)}30` }}>
                                                {session.overallScore}/10 · {getScoreLabel(session.overallScore)}
                                            </div>
                                        ) : (
                                            <div className="item-badge item-badge--progress">
                                                {session.questionsAnswered}/{session.totalQuestions} answered
                                            </div>
                                        )}
                                        <svg className="item-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </div>
    )
}

export default ProfilePage
