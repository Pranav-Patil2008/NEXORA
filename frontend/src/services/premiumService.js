import api, { getApiErrorMessage } from "./apiClient";

const premiumService = {
  // =========================================================
  // ATTENDANCE
  // =========================================================

  startAttendance: async (id) => {
    try {
      return (
        await api.post(`/premium/events/${id}/attendance/start`)
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to start attendance")
      );
    }
  },

  checkIn: async (token) => {
    try {
      return (
        await api.post("/premium/events/check-in", { token })
      ).data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to check in")
      );
    }
  },

  attendanceSummary: async (id) => {
    try {
      return (
        await api.get(
          `/premium/events/${id}/attendance/summary`
        )
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to load attendance")
      );
    }
  },

  // =========================================================
  // FEEDBACK
  // =========================================================

  // Submit feedback
  feedback: async (id, payload) => {
    try {
      return (
        await api.post(
          `/premium/events/${id}/feedback`,
          payload
        )
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to submit feedback")
      );
    }
  },

  // Get feedback summary
  feedbackSummary: async (id) => {
    try {
      return (
        await api.get(
          `/premium/events/${id}/feedback`
        )
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to load feedback")
      );
    }
  },

  // Get individual feedback/reviews
  feedbackList: async (id) => {
    try {
      return (
        await api.get(
          `/premium/events/${id}/feedback/list`
        )
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to load feedback reviews")
      );
    }
  },

  // =========================================================
  // COMMENTS
  // =========================================================

  comments: async (id) => {
    try {
      return (
        await api.get(
          `/premium/events/${id}/comments`
        )
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to load discussion")
      );
    }
  },

  addComment: async (id, body) => {
    try {
      return (
        await api.post(
          `/premium/events/${id}/comments`,
          { body }
        )
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to add comment")
      );
    }
  },

  // =========================================================
  // ENGAGEMENT
  // =========================================================

  engagement: async () => {
    try {
      return (
        await api.get("/premium/engagement/me")
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to load engagement")
      );
    }
  },

  // =========================================================
  // RECOMMENDATIONS
  // =========================================================

  recommendations: async () => {
    try {
      return (
        await api.get("/premium/recommendations")
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to load recommendations")
      );
    }
  },

  // =========================================================
  // AI ASSISTANT
  // =========================================================

  assistantHistory: async () => {
    try {
      return (
        await api.get("/premium/assistant/history")
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Unable to load AI history")
      );
    }
  },

  assistant: async (message) => {
    try {
      return (
        await api.post(
          "/premium/assistant",
          { message }
        )
      ).data.data;
    } catch (e) {
      throw new Error(
        getApiErrorMessage(e, "Assistant unavailable")
      );
    }
  },
};

export default premiumService;