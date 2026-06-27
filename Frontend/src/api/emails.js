import axiosClient from './axiosClient'

export const getSenderAnalysis = () => axiosClient.get('/api/sender-analysis').then((r) => r.data)

export const getSenderReview = (sender) =>
  axiosClient.get(`/api/review/${encodeURIComponent(sender)}`).then((r) => r.data)

export const getEmailDetail = (id) => axiosClient.get(`/api/email/${id}`).then((r) => r.data)

export const getCleanupCandidates = () => axiosClient.get('/api/cleanup-candidates').then((r) => r.data)

export const trashSender = (sender) =>
  axiosClient.post('/api/trash-sender', { sender }).then((r) => r.data)

export const trashSelected = (emailIds) =>
  axiosClient.post('/api/trash-selected', { emailIds }).then((r) => r.data)

export const getReviewQueue = () =>
  axiosClient
    .get("/api/review")
    .then((r) => r.data);