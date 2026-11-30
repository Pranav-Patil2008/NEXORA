import api, { getApiErrorMessage } from "./apiClient";

// Admin service functions
const adminService = {
  // Get all users
  getAllUsers: async (params = {}) => {
    try {
      const response = await api.get("/admin/users", { params });
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to fetch users"));
    }
  },

  // Update user role
  updateUserRole: async (userId, role) => {
    try {
      const response = await api.put(`/admin/users/${userId}/role`, { role });
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to update user role"));
    }
  },

  // Get user details
  getUserDetails: async (userId) => {
    try {
      const response = await api.get(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to fetch user details"),
      );
    }
  },
};

export default adminService;
