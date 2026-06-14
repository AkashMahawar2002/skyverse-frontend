import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:3000',
    withCredentials: true
})

/**
 * @description Fetch logged-in user profile with interview stats
 */
export const getProfile = async () => {
    const response = await api.get('/api/auth/profile')
    return response.data
}

/**
 * @description Update user profile picture (base64 data-URL)
 */
export const updateAvatar = async (avatarBase64) => {
    const response = await api.patch('/api/auth/avatar', { avatar: avatarBase64 })
    return response.data
}
