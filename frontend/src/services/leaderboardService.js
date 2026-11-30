import api, { getApiErrorMessage } from "./apiClient";

// Leaderboard service functions
const leaderboardService = {
  // Get leaderboard for a specific event
  getEventLeaderboard: async (eventId) => {
    try {
      const response = await api.get(`/leaderboard/event/${eventId}`);
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to fetch leaderboard"));
    }
  },

  // Get participant's score for a specific event
  getParticipantScore: async (eventId, userId) => {
    try {
      const response = await api.get(
        `/leaderboard/event/${eventId}/user/${userId}`,
      );
      return response.data.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to fetch participant score"),
      );
    }
  },

  // Update participant's score (organizers/admins only)
  updateParticipantScore: async (eventId, userId, scoreData) => {
    try {
      const response = await api.put(
        `/leaderboard/event/${eventId}/user/${userId}`,
        scoreData,
      );
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to update score"));
    }
  },

  // Get top performers across all events
  getTopPerformers: async () => {
    try {
      const response = await api.get("/leaderboard/top");
      return response.data.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to fetch top performers"),
      );
    }
  },

  // Get college leaderboard
  getCollegeLeaderboard: async () => {
    try {
      const response = await api.get("/leaderboard/colleges");
      return response.data.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to fetch college leaderboard"),
      );
    }
  },
};

export default leaderboardService;
