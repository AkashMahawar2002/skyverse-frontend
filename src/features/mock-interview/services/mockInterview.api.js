import axios from "axios"

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
})


/**
 * @description Start a new mock interview session
 */
export const startInterview = async ({ jobDescription, interviewReportId }) => {
    const response = await api.post("/api/mock-interview/start", {
        jobDescription,
        ...(interviewReportId && { interviewReportId })
    })
    return response.data
}


/**
 * @description Submit an answer to the current question
 */
export const submitAnswer = async ({ sessionId, answer }) => {
    const response = await api.post(`/api/mock-interview/${sessionId}/answer`, { answer })
    return response.data
}


/**
 * @description Get a specific mock interview session by ID
 */
export const getSession = async (sessionId) => {
    const response = await api.get(`/api/mock-interview/${sessionId}`)
    return response.data
}


/**
 * @description Get all mock interview sessions for the current user
 */
export const getAllSessions = async () => {
    const response = await api.get("/api/mock-interview/")
    return response.data
}
