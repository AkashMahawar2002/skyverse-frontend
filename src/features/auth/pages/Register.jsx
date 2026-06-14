import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'

const Register = () => {

    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState("")

    const { loading, handleRegister } = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            setError("")
            await handleRegister({ username, email, password })
            navigate("/")
        } catch (err) {
            setError(err?.message || "Registration failed. Please try again.")
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <main className="auth-page">
                <div className="auth-bg">
                    <div className="auth-bg__orb auth-bg__orb--1" />
                    <div className="auth-bg__orb auth-bg__orb--2" />
                    <div className="auth-bg__orb auth-bg__orb--3" />
                    <div className="auth-bg__grid" />
                </div>
                <div className="auth-card">
                    <p style={{ textAlign: 'center', color: '#6b7a99' }}>Loading…</p>
                </div>
            </main>
        )
    }

    return (
        <main className="auth-page">
            {/* Animated background */}
            <div className="auth-bg">
                <div className="auth-bg__orb auth-bg__orb--1" />
                <div className="auth-bg__orb auth-bg__orb--2" />
                <div className="auth-bg__orb auth-bg__orb--3" />
                <div className="auth-bg__grid" />
            </div>

            {/* Card */}
            <div className="auth-card">

                {/* Brand */}
                <div className="auth-brand">
                    <div className="auth-brand__logo-wrap">
                        <img src="/images/logo.png" alt="GenAI Interview Planner logo" className="auth-brand__logo" />
                    </div>
                    <span className="auth-brand__name">GenAI Interview Planner</span>
                </div>

                {/* Heading */}
                <div className="auth-heading">
                    <h1 className="auth-heading__title">Create your account</h1>
                    <p className="auth-heading__sub">Start your AI-powered interview preparation today</p>
                </div>

                <div className="auth-divider" />

                {/* Form */}
                <form className="auth-form" onSubmit={handleSubmit} noValidate>

                    <div className="auth-field">
                        <label htmlFor="username" className="auth-field__label">Username</label>
                        <div className="auth-field__wrap">
                            <span className="auth-field__icon">👤</span>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                className="auth-field__input"
                                placeholder="Choose a username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                autoComplete="username"
                            />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="email" className="auth-field__label">Email address</label>
                        <div className="auth-field__wrap">
                            <span className="auth-field__icon">✉</span>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                className="auth-field__input"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password" className="auth-field__label">Password</label>
                        <div className="auth-field__wrap">
                            <span className="auth-field__icon">🔒</span>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                className="auth-field__input"
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoComplete="new-password"
                                minLength={6}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="auth-error" role="alert">
                            <span className="auth-error__icon">⚠️</span>
                            {error}
                        </div>
                    )}

                    <button
                        id="register-submit"
                        type="submit"
                        className="auth-submit"
                        disabled={submitting || !username || !email || !password}
                    >
                        {submitting && <span className="auth-submit__spinner" />}
                        {submitting ? 'Creating account…' : 'Create Account'}
                    </button>
                </form>

                {/* Footer */}
                <p className="auth-footer">
                    Already have an account?{' '}
                    <Link to="/login">Sign in →</Link>
                </p>

                {/* Feature badges */}
                <div className="auth-badges">
                    {['Free to Start', 'AI Feedback', 'Mock Sessions'].map(label => (
                        <span key={label} className="auth-badges__pill">
                            <span className="auth-badges__pill__dot" />
                            {label}
                        </span>
                    ))}
                </div>
            </div>
        </main>
    )
}

export default Register