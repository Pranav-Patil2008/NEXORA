import api from "./apiClient";

const gamificationService = {
  getProfile: () => api.get("/achievements/profile"),
  getLeaderboard: () => api.get("/achievements/leaderboard"),
  getAchievements: () => api.get("/achievements/me"),
  getAchievementDefinitions: () => api.get("/achievements/definitions"),
  adminListAchievements: () => api.get("/achievements/admin"),
  adminCreateAchievement: (payload) => api.post("/achievements/admin", payload),
  adminUpdateAchievement: (id, payload) => api.put(`/achievements/admin/${id}`, payload),
  adminArchiveAchievement: (id) => api.delete(`/achievements/admin/${id}`),
  adminAwardAchievement: (userId, achievementKey, note = "") =>
    api.post(`/achievements/admin/users/${userId}/award`, { achievementKey, note }),
  adminRevokeAchievement: (userId, achievementKey) =>
    api.post(`/achievements/admin/users/${userId}/revoke`, { achievementKey }),
  getNotifications: (limit = 30) => api.get(`/notifications?limit=${limit}`),
  markNotificationRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllNotificationsRead: () => api.patch("/notifications/read-all"),
  getCertificates: () => api.get("/certificates/me"),
  verifyCertificate: (certificateId) =>
    api.get(`/certificates/verify/${encodeURIComponent(certificateId)}`),
  issueCertificate: (eventId, userId) =>
    api.post(`/certificates/event/${eventId}/user/${userId}`),
};

export default gamificationService;
