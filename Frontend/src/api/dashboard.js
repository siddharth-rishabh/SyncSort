import axiosClient from './axiosClient'

export const getDashboard = () => axiosClient.get('/api/dashboard').then((r) => r.data)

export const getDashboardDb = () => axiosClient.get('/api/dashboard-db').then((r) => r.data)

export const firstSync = () => axiosClient.get('/api/first-sync').then((r) => r.data)

export const syncNew = () => axiosClient.get('/api/sync-new').then((r) => r.data)
