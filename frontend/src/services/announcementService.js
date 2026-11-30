import api, { getApiErrorMessage } from "./apiClient";

const getAllAnnouncements = async (filters = {}) => {
  try {
    const { data } = await api.get("/announcements/", { params: filters });
    return data?.data?.items || [];
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Failed to fetch announcements"));
  }
};

const getAnnouncementById = async (id) => {
  try {
    const { data } = await api.get(`/announcements/${id}`);
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Failed to fetch announcement"));
  }
};

const getAnnouncementsByEvent = async (eventId) => {
  try {
    const { data } = await api.get(`/announcements/event/${eventId}`);
    return data?.data?.items || [];
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Failed to fetch event announcements"),
    );
  }
};

const createAnnouncement = async (announcementData) => {
  try {
    const { data } = await api.post("/announcements/", announcementData);
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Failed to create announcement"));
  }
};

const updateAnnouncement = async (id, announcementData) => {
  try {
    const { data } = await api.put(`/announcements/${id}`, announcementData);
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Failed to update announcement"));
  }
};

const deleteAnnouncement = async (id) => {
  try {
    const { data } = await api.delete(`/announcements/${id}`);
    return data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Failed to delete announcement"));
  }
};

export default {
  getAllAnnouncements,
  getAnnouncementById,
  getAnnouncementsByEvent,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
