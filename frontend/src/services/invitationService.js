import api, {
  getApiErrorMessage,
} from "./apiClient";

const invitationService = {
  // ==========================================
  // RECIPIENTS
  // ==========================================

  getRecipients: async (
    search = "",
    role = "",
  ) => {
    try {
      const response =
        await api.get(
          "/invitations/recipients",
          {
            params: {
              search,
              role,
            },
          },
        );

      return (
        response.data?.data ||
        []
      );
    } catch (error) {
      throw new Error(
        getApiErrorMessage(
          error,
          "Failed to load recipients",
        ),
      );
    }
  },

  // ==========================================
  // CREATE
  // ==========================================

  createInvitation: async (
    payload,
  ) => {
    try {
      const response =
        await api.post(
          "/invitations",
          payload,
        );

      return response.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(
          error,
          "Failed to send invitation",
        ),
      );
    }
  },

  // ==========================================
  // MY INVITATIONS
  // ==========================================

  getMyInvitations: async () => {
    try {
      const response =
        await api.get(
          "/invitations/mine",
        );

      return (
        response.data?.data ||
        []
      );
    } catch (error) {
      throw new Error(
        getApiErrorMessage(
          error,
          "Failed to load invitations",
        ),
      );
    }
  },

  // ==========================================
  // SENT
  // ==========================================

  getSentInvitations:
    async () => {
      try {
        const response =
          await api.get(
            "/invitations/sent",
          );

        return (
          response.data?.data ||
          []
        );
      } catch (error) {
        throw new Error(
          getApiErrorMessage(
            error,
            "Failed to load sent invitations",
          ),
        );
      }
    },

  // ==========================================
  // SINGLE
  // ==========================================

  getInvitation: async (
    id,
  ) => {
    try {
      const response =
        await api.get(
          `/invitations/${id}`,
        );

      return response.data?.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(
          error,
          "Failed to load invitation",
        ),
      );
    }
  },

  // ==========================================
  // ACCEPT
  // ==========================================

  acceptInvitation: async (
    id,
  ) => {
    try {
      const response =
        await api.patch(
          `/invitations/${id}/accept`,
        );

      return response.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(
          error,
          "Failed to accept invitation",
        ),
      );
    }
  },

  // ==========================================
  // DECLINE
  // ==========================================

  declineInvitation: async (
    id,
  ) => {
    try {
      const response =
        await api.patch(
          `/invitations/${id}/decline`,
        );

      return response.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(
          error,
          "Failed to decline invitation",
        ),
      );
    }
  },

  // ==========================================
  // CANCEL
  // ==========================================

  cancelInvitation: async (
    id,
  ) => {
    try {
      const response =
        await api.patch(
          `/invitations/${id}/cancel`,
        );

      return response.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(
          error,
          "Failed to cancel invitation",
        ),
      );
    }
  },

  // ==========================================
  // RESEND
  // ==========================================

  resendInvitation: async (
    id,
  ) => {
    try {
      const response =
        await api.patch(
          `/invitations/${id}/resend`,
        );

      return response.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(
          error,
          "Failed to resend invitation",
        ),
      );
    }
  },

  // ==========================================
  // EXTERNAL INVITATION
  // ==========================================

  getExternalInvitation:
    async (token) => {
      try {
        const response =
          await api.get(
            `/invitations/public/${encodeURIComponent(
              token,
            )}`,
          );

        return response.data;
      } catch (error) {
        throw new Error(
          getApiErrorMessage(
            error,
            "Failed to load invitation",
          ),
        );
      }
    },

  respondToExternalInvitation:
    async (
      token,
      action,
    ) => {
      try {
        const response =
          await api.post(
            `/invitations/public/${encodeURIComponent(
              token,
            )}/respond`,
            {
              action: action === "accept" ? "accepted" : "declined",
            },
          );

        return response.data;
      } catch (error) {
        throw new Error(
          getApiErrorMessage(
            error,
            "Failed to respond to invitation",
          ),
        );
      }
    },
};

export default invitationService;