import api, { getApiErrorMessage } from "./apiClient";

const galleryService = {
  getEventGallery: async (eventId) => {
    try {
      const response = await api.get(`/galleries/event/${eventId}`);
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to load gallery"));
    }
  },
  createGallery: async (eventId, payload = {}) => {
    try {
      const response = await api.post(`/galleries/event/${eventId}`, payload);
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to create gallery"));
    }
  },
  updateGallery: async (eventId, payload) => {
    try {
      const response = await api.patch(`/galleries/event/${eventId}`, payload);
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to update gallery"));
    }
  },
  uploadImages: async (eventId, files, captions = []) => {
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));
      captions.forEach((caption) => formData.append("captions", caption));
      const response = await api.post(`/galleries/event/${eventId}/images`, formData);
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to upload photos"));
    }
  },
  updateImage: async (eventId, imageId, payload) => {
    try {
      const response = await api.patch(`/galleries/event/${eventId}/images/${imageId}`, payload);
      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to update photo"));
    }
  },
  deleteImage: async (eventId, imageId) => {
    try {
      const response = await api.delete(`/galleries/event/${eventId}/images/${imageId}`);
      return response.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Failed to delete photo"));
    }
  },
};

export default galleryService;
