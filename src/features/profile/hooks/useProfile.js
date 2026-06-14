import { useState, useEffect } from 'react'
import { getProfile } from '../services/profile.api'

export const useProfile = () => {
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true)
                const data = await getProfile()
                setProfile(data)
            } catch (err) {
                setError('Failed to load profile.')
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [])

    return { profile, loading, error }
}
