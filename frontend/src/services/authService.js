import api, { getApiErrorMessage } from "./apiClient";

let loginPromise = null;
let googleLoginPromise = null;
let currentUserPromise = null;

const authService = {
  register: async (userData) => {
    try {
      const { data } = await api.post("/auth/register", userData);
      if (data.token) localStorage.setItem("token", data.token);
      if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
      return data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Registration failed"));
    }
  },

updateProfile: async (profileData) => {
  try {
    const { data } = await api.put("/auth/profile", profileData);

    if (data.user) {
      localStorage.setItem("user", JSON.stringify(data.user));
    }

    return data;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Profile update failed")
    );
  }
},

  login: async (email, password) => {
    if (loginPromise) return loginPromise;
    loginPromise = (async () => {
      try {
        const { data } = await api.post("/auth/login", { email, password });
        if (data.token) localStorage.setItem("token", data.token);
        if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
        return data;
      } catch (error) {
        throw new Error(getApiErrorMessage(error, "Login failed"));
      } finally {
        loginPromise = null;
      }
    })();
    return loginPromise;
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Local cleanup still happens if the server is unavailable.
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  },

  getCurrentUser: async () => {
    if (currentUserPromise) return currentUserPromise;
    currentUserPromise = (async () => {
      try {
        const { data } = await api.get("/auth/me");
        if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
        return data;
      } catch (error) {
        throw new Error(getApiErrorMessage(error, "Failed to get user profile"));
      } finally {
        currentUserPromise = null;
      }
    })();
    return currentUserPromise;
  },

  refreshToken: async () => {
    try {
      const { data } = await api.post("/auth/refresh-token", {});
      if (data.token) localStorage.setItem("token", data.token);
      return data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Session expired"));
    }
  },

  forgotPassword: async (email) => {
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      return data;
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to send password reset email"),
      );
    }
  },

  resetPassword: async (token, password) => {
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, {
        password,
      });
      if (data.token) localStorage.setItem("token", data.token);
      return data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to reset password"));
    }
  },

  isAuthenticated: () => !!localStorage.getItem("token"),

  googleLogin: async (idToken, college = null) => {
    if (googleLoginPromise) return googleLoginPromise;
    googleLoginPromise = (async () => {
      try {
        const { data } = await api.post("/auth/google", { idToken, college });
        if (data.token) localStorage.setItem("token", data.token);
        if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
        return data;
      } catch (error) {
        throw new Error(getApiErrorMessage(error, "Google login failed"));
      } finally {
        googleLoginPromise = null;
      }
    })();
    return googleLoginPromise;
  },
};

export default authService;
