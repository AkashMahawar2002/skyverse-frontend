import { useState, useRef, useEffect, useCallback } from 'react'

/**
 * Custom hook for Web Speech API (Speech-to-Text)
 * Works in Chrome and Edge. Firefox requires a polyfill.
 */
const useSpeechRecognition = ({ onTranscript, onInterimTranscript }) => {

    const [isListening, setIsListening] = useState(false)
    const [isSupported, setIsSupported] = useState(false)
    const [error, setError] = useState('')
    const recognitionRef = useRef(null)


    /* ── Check browser support on mount ──────────────────── */
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (SpeechRecognition) {
            setIsSupported(true)
        }
    }, [])


    /* ── Start listening ──────────────────────────────────── */
    const startListening = useCallback(() => {
        setError('')

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (!SpeechRecognition) {
            setError('Speech recognition is not supported in your browser. Please use Chrome or Edge.')
            return
        }

        const recognition = new SpeechRecognition()
        recognition.lang = 'en-US'
        recognition.interimResults = true   // Show live transcript while speaking
        recognition.continuous = true       // Keep listening until manually stopped
        recognition.maxAlternatives = 1

        recognition.onstart = () => {
            setIsListening(true)
        }

        recognition.onresult = (event) => {
            let interimTranscript = ''
            let finalTranscript = ''

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript
                if (event.results[i].isFinal) {
                    finalTranscript += transcript + ' '
                } else {
                    interimTranscript += transcript
                }
            }

            if (finalTranscript && onTranscript) {
                onTranscript(finalTranscript)
            }

            if (onInterimTranscript) {
                onInterimTranscript(interimTranscript)
            }
        }

        recognition.onerror = (event) => {
            if (event.error === 'not-allowed') {
                setError('Microphone access denied. Please allow microphone permission in your browser.')
            } else if (event.error === 'no-speech') {
                setError('No speech detected. Please try again.')
            } else {
                setError(`Microphone error: ${event.error}`)
            }
            setIsListening(false)
        }

        recognition.onend = () => {
            setIsListening(false)
        }

        recognitionRef.current = recognition
        recognition.start()

    }, [onTranscript, onInterimTranscript])


    /* ── Stop listening ───────────────────────────────────── */
    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop()
            recognitionRef.current = null
        }
        setIsListening(false)
    }, [])


    /* ── Toggle ───────────────────────────────────────────── */
    const toggleListening = useCallback(() => {
        if (isListening) {
            stopListening()
        } else {
            startListening()
        }
    }, [isListening, startListening, stopListening])


    /* ── Cleanup on unmount ───────────────────────────────── */
    useEffect(() => {
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop()
            }
        }
    }, [])


    return {
        isListening,
        isSupported,
        error,
        startListening,
        stopListening,
        toggleListening
    }
}

export default useSpeechRecognition
