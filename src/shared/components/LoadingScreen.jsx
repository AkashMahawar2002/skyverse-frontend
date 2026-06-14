import React, { useEffect, useState } from 'react'
import './LoadingScreen.scss'

const STEPS = [
    { icon: '🔍', text: 'Analyzing job requirements…' },
    { icon: '📄', text: 'Processing your profile & resume…' },
    { icon: '🧠', text: 'AI identifying skill gaps…' },
    { icon: '🎯', text: 'Mapping your strengths to the role…' },
    { icon: '✨', text: 'Crafting your personalized strategy…' },
    { icon: '📋', text: 'Generating interview questions…' },
    { icon: '🚀', text: 'Almost there — polishing your plan…' },
]

const LoadingScreen = () => {
    const [stepIdx, setStepIdx] = useState(0)
    const [fade, setFade] = useState(true)

    useEffect(() => {
        const interval = setInterval(() => {
            setFade(false)
            setTimeout(() => {
                setStepIdx(prev => (prev + 1) % STEPS.length)
                setFade(true)
            }, 350)
        }, 2400)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className='ls-root'>
            {/* Ambient background orbs */}
            <div className='ls-ambient ls-ambient--1' />
            <div className='ls-ambient ls-ambient--2' />
            <div className='ls-ambient ls-ambient--3' />

            {/* Main 3D orbital rig */}
            <div className='ls-scene'>
                {/* Core pulsing sphere */}
                <div className='ls-core'>
                    <div className='ls-core__inner'>
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
                        </svg>
                    </div>
                    <div className='ls-core__glow' />
                </div>

                {/* Ring 1 — XY plane (equatorial) */}
                <div className='ls-ring ls-ring--1'>
                    <div className='ls-ring__track'>
                        <div className='ls-dot ls-dot--1' />
                    </div>
                </div>

                {/* Ring 2 — tilted 60° */}
                <div className='ls-ring ls-ring--2'>
                    <div className='ls-ring__track'>
                        <div className='ls-dot ls-dot--2' />
                    </div>
                </div>

                {/* Ring 3 — tilted 120° */}
                <div className='ls-ring ls-ring--3'>
                    <div className='ls-ring__track'>
                        <div className='ls-dot ls-dot--3' />
                    </div>
                </div>

                {/* Floating particles */}
                {[...Array(8)].map((_, i) => (
                    <div key={i} className={`ls-particle ls-particle--${i + 1}`} />
                ))}
            </div>

            {/* Text content */}
            <div className='ls-content'>
                <h1 className='ls-title'>Building Your Strategy</h1>
                <div className={`ls-step ${fade ? 'ls-step--in' : 'ls-step--out'}`}>
                    <span className='ls-step__icon'>{STEPS[stepIdx].icon}</span>
                    <span className='ls-step__text'>{STEPS[stepIdx].text}</span>
                </div>

                {/* Progress bar */}
                <div className='ls-progress'>
                    <div className='ls-progress__bar' />
                </div>

                <p className='ls-hint'>AI-powered analysis in progress · Approx 30s</p>
            </div>
        </div>
    )
}

export default LoadingScreen
