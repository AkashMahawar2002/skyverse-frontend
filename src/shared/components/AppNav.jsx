import React from 'react'
import { useNavigate } from 'react-router'
import './AppNav.scss'

/**
 * Shared top navigation bar used across all pages.
 *
 * Props:
 *  - showBack {boolean}     — show a ← Back button (uses navigate(-1))
 *  - backLabel {string}     — optional label for the back button (default: "Back")
 *  - backTo {string}        — optional explicit path to navigate to instead of -1
 *  - rightSlot {ReactNode}  — any extra buttons/content to render on the right
 */
const AppNav = ({ showBack = false, backLabel = 'Back', backTo, rightSlot }) => {
    const navigate = useNavigate()

    const handleBack = () => {
        if (backTo) navigate(backTo)
        else navigate(-1)
    }

    return (
        <nav className="app-nav">
            {/* Left — Logo */}
            <div className="app-nav__left">
                <img
                    src="/images/logo.png"
                    alt="SKYVERSE GenAI"
                    className="app-nav__logo"
                    onClick={() => navigate('/')}
                />
                {showBack && (
                    <button className="app-nav__back" onClick={handleBack}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                        {backLabel}
                    </button>
                )}
            </div>

            {/* Right — actions injected by the page */}
            {rightSlot && (
                <div className="app-nav__right">
                    {rightSlot}
                </div>
            )}
        </nav>
    )
}

export default AppNav
