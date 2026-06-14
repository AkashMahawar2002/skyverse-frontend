import { useContext, useEffect } from "react"
import { useParams } from "react-router"
import { MockInterviewContext } from "../mockInterview.context"
import { startInterview, submitAnswer, getSession, getAllSessions } from "../services/mockInterview.api"


export const useMockInterview = () => {

    const context = useContext(MockInterviewContext)

    if (!context) {
        throw new Error("useMockInterview must be used within a MockInterviewProvider")
    }

    const { loading, setLoading, submitting, setSubmitting, session, setSession, sessions, setSessions } = context
    const { sessionId } = useParams()


    /* ── Start a new interview session ─────────────────────────── */
    const handleStartInterview = async ({ jobDescription, interviewReportId }) => {
        setLoading(true)
        try {
            const data = await startInterview({ jobDescription, interviewReportId })
            setSession(data.session)
            return data.session
        } catch (err) {
            throw err
        } finally {
            setLoading(false)
        }
    }


    /* ── Submit answer to current question ─────────────────────── */
    const handleSubmitAnswer = async (answer) => {
        if (!session) return
        setSubmitting(true)
        try {
            const data = await submitAnswer({ sessionId: session._id, answer })
            setSession(data.session)
            return data.session
        } catch (err) {
            throw err
        } finally {
            setSubmitting(false)
        }
    }


    /* ── Fetch a single session ─────────────────────────────────── */
    const fetchSession = async (id) => {
        setLoading(true)
        try {
            const data = await getSession(id)
            setSession(data.session)
            return data.session
        } catch (err) {
            throw err
        } finally {
            setLoading(false)
        }
    }


    /* ── Fetch all sessions for the current user ────────────────── */
    const fetchAllSessions = async () => {
        setLoading(true)
        try {
            const data = await getAllSessions()
            setSessions(data.sessions)
            return data.sessions
        } catch (err) {
            throw err
        } finally {
            setLoading(false)
        }
    }


    /* ── Auto-fetch session when on the session page ────────────── */
    useEffect(() => {
        if (sessionId) {
            fetchSession(sessionId)
        }
    }, [sessionId])


    return {
        loading,
        submitting,
        session,
        sessions,
        handleStartInterview,
        handleSubmitAnswer,
        fetchSession,
        fetchAllSessions
    }
}
