// Frontend API base URLs
// Prefer Vite-provided env var, fallback to local backend on port 5001
const VITE_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ? import.meta.env.VITE_API_URL : 'http://localhost:5001/'

export const server = `${VITE_BASE.replace(/\/$/, '')}/api/v1`
export const serverWithId = VITE_BASE.replace(/\/$/, '')
