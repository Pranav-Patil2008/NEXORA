import api, { getApiErrorMessage } from "./apiClient";

// Event service functions
const eventService = {
  // Get all events
  getAllEvents: async (filters = {}) => {
    try {
      const response = await api.get("/events/", { params: filters });
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to fetch events"));
    }
  },

  // Get event by ID
  getEventById: async (eventId) => {
    // Validate eventId before making API call
    if (!eventId || eventId === "undefined" || eventId === "null") {
      throw new Error("Invalid _id: " + eventId);
    }

    try {
      const response = await api.get(`/events/${eventId}`);
      return response.data.data; // Extract the data from the nested structure
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to fetch event details"),
      );
    }
  },

  // Create new event
  createEvent: async (eventData) => {
    try {
      const response = await api.post("/events/", eventData);
      return response.data.data || response.data; // Extract the data from the nested structure if it exists
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to create event"));
    }
  },

  // Update event
  updateEvent: async (eventId, eventData) => {
    if (!eventId || eventId === "undefined" || eventId === "null") {
      throw new Error("Invalid event ID for update");
    }

    try {
      const response = await api.put(`/events/${eventId}`, eventData);
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to update event"));
    }
  },

  // Delete event
  deleteEvent: async (eventId) => {
    if (!eventId || eventId === "undefined" || eventId === "null") {
      throw new Error("Invalid event ID for deletion");
    }

    try {
      const response = await api.delete(`/events/${eventId}`);
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to delete event"));
    }
  },

  // Register for event
  registerForEvent: async (eventId, registrationData) => {
    if (!eventId || eventId === "undefined" || eventId === "null") {
      throw new Error("Invalid event ID for registration");
    }

    try {
      const response = await api.post(
        `/events/${eventId}/register`,
        registrationData,
      );
      // A 202 response means the event was full and the user was added
      // to the waitlist instead of being registered outright — surface
      // the whole payload (not just `.data`) so callers can tell the
      // two outcomes apart via `waitlisted`.
      return response.data.waitlisted ? response.data : response.data.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to register for event"),
      );
    }
  },

  // Get the caller's waitlist position for an event, if any
  getMyWaitlistStatus: async (eventId) => {
    try {
      const response = await api.get(`/events/${eventId}/waitlist/me`);
      return response.data.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to fetch waitlist status"),
      );
    }
  },

  // Leave the waitlist for an event
  leaveWaitlist: async (eventId) => {
    try {
      const response = await api.delete(`/events/${eventId}/waitlist`);
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to leave waitlist"));
    }
  },

  // View the full waitlist for an event (organizer/admin only)
  getEventWaitlist: async (eventId) => {
    try {
      const response = await api.get(`/events/${eventId}/waitlist`);
      return response.data.data || [];
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to fetch waitlist"));
    }
  },

  // Clone an event as a draft template with a new date
  cloneEvent: async (eventId, { date, title } = {}) => {
    try {
      const response = await api.post(`/events/${eventId}/clone`, {
        date,
        title,
      });
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to clone event"));
    }
  },

  // Download a CSV of participants (organizer/admin only)
  exportParticipantsCsv: async (eventId) => {
    try {
      const response = await api.get(`/events/${eventId}/participants/export`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to export participants"),
      );
    }
  },

  // Cancel registration
  cancelRegistration: async (eventId) => {
    if (!eventId || eventId === "undefined" || eventId === "null") {
      throw new Error("Invalid event ID for cancellation");
    }

    try {
      const response = await api.delete(`/events/${eventId}/register`);
      return response.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to cancel registration"),
      );
    }
  },

  // Get registered participants
  getEventParticipants: async (eventId) => {
    if (!eventId || eventId === "undefined" || eventId === "null") {
      throw new Error("Invalid event ID for fetching participants");
    }

    try {
      const response = await api.get(`/events/${eventId}/participants`);
      return response.data.data || []; // Extract the data from the nested structure
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to fetch participants"),
      );
    }
  },
};

export default eventService;
