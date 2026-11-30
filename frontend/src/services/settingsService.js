import api, { getApiErrorMessage } from "./apiClient";

/**
 * Get User Settings
 */
export const getUserSettings = async () => {
  try {
    const { data } = await api.get("/settings/user");
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
};

/**
 * Update User Settings
 */
export const updateUserSettings = async (settings) => {
  try {
    const { data } = await api.put("/settings/user", settings);
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
};

/**
 * Get System Settings (Admin)
 */
export const getSystemSettings = async () => {
  try {
    const { data } = await api.get("/settings/system");
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
};

/**
 * Update System Settings (Admin)
 */
export const updateSystemSettings = async (settings) => {
  try {
    const { data } = await api.put("/settings/system", settings);
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
};

const settingsService = {
  getUserSettings,
  updateUserSettings,
  getSystemSettings,
  updateSystemSettings,
};

export default settingsService;