import api, { getApiErrorMessage } from "./apiClient";

const analyticsService = {
  getAdminAnalytics: async () => {
    try {
      const response = await api.get("/analytics/admin");
      return response.data.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to load admin analytics"),
      );
    }
  },

  getOrganizerAnalytics: async () => {
    try {
      const response = await api.get("/analytics/organizer");
      return response.data.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to load organizer analytics"),
      );
    }
  },
};

export default analyticsService;
