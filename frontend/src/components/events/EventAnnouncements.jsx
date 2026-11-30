
import React, { useState, useEffect, useCallback } from "react";
import { announcementService } from "../../services";
import { useSocket } from "../../context/SocketContext";
import {
  Box,
  Typography,
  Paper,
  Divider,
  CircularProgress,
  Alert,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
} from "@mui/material";
import {
  Add as AddIcon,
  NotificationsActive as NotificationsActiveIcon,
  Notifications as NotificationsIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { formatDistanceToNow, isValid, parseISO } from "date-fns";
import { useAuth } from "../../context/AuthContext";

const priorityColors = {
  low: "info",
  medium: "warning",
  high: "error",
};

/**
 * Safely normalize announcement API responses.
 */
const normalizeAnnouncements = (response) => {
  const payload = response?.data;

  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.announcements)) {
    return payload.announcements;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.data?.announcements)) {
    return payload.data.announcements;
  }

  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.announcements)) {
    return response.announcements;
  }

  return [];
};

/**
 * Safely format announcement dates.
 * Prevents RangeError: Invalid time value.
 */
const getAnnouncementDate = (createdAt) => {
  if (
    createdAt === null ||
    createdAt === undefined ||
    createdAt === ""
  ) {
    return "Date unavailable";
  }

  try {
    let date;

    if (createdAt instanceof Date) {
      date = createdAt;
    } else if (typeof createdAt === "string") {
      date = parseISO(createdAt);

      // Support other valid JavaScript date string formats.
      if (!isValid(date)) {
        date = new Date(createdAt);
      }
    } else if (
      typeof createdAt === "number" ||
      typeof createdAt === "object"
    ) {
      date = new Date(createdAt);
    } else {
      return "Date unavailable";
    }

    if (!isValid(date)) {
      console.warn("Invalid announcement date:", createdAt);
      return "Date unavailable";
    }

    return formatDistanceToNow(date, {
      addSuffix: true,
    });
  } catch (error) {
    console.warn("Failed to format announcement date:", error);
    return "Date unavailable";
  }
};

const EventAnnouncements = ({ eventId }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentAnnouncementId, setCurrentAnnouncementId] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    priority: "medium",
    eventId: null,
  });

  const { user } = useAuth();

  const {
    socket,
    connected,
    joinEventRoom,
    leaveEventRoom,
  } = useSocket();

  const isAdmin = user?.role === "admin";
  const isOrganizer = user?.role === "organizer";
  const canModify = isAdmin || isOrganizer;

  /**
   * Fetch announcements.
   */
  const fetchAnnouncements = useCallback(async () => {
    if (!eventId) {
      setAnnouncements([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response =
        await announcementService.getAnnouncementsByEvent(eventId);

      const normalized = normalizeAnnouncements(response);

      setAnnouncements(normalized);
    } catch (err) {
      console.error("Failed to fetch announcements:", err);

      setAnnouncements([]);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch announcements"
      );
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  /**
   * Initial fetch and socket room management.
   */
  useEffect(() => {
    fetchAnnouncements();

    if (socket && connected && eventId) {
      joinEventRoom(eventId);
    }

    return () => {
      if (socket && connected && eventId) {
        leaveEventRoom(eventId);
      }
    };
  }, [
    eventId,
    socket,
    connected,
    joinEventRoom,
    leaveEventRoom,
    fetchAnnouncements,
  ]);

  /**
   * Socket listeners.
   */
  useEffect(() => {
    if (!socket || !connected || !eventId) {
      return undefined;
    }

    const getAnnouncementEventId = (announcement) =>
      announcement?.eventId?._id ||
      announcement?.eventId?.id ||
      announcement?.eventId;

    const handleNewAnnouncement = (data) => {
      const announcement = data?.announcement;

      if (!announcement) {
        console.warn(
          "newAnnouncement received without announcement:",
          data
        );
        return;
      }

      const announcementEventId =
        getAnnouncementEventId(announcement);

      if (String(announcementEventId) !== String(eventId)) {
        return;
      }

      setAnnouncements((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];

        const exists = safePrev.some(
          (item) =>
            String(item?._id) === String(announcement?._id)
        );

        if (exists) {
          return safePrev;
        }

        return [announcement, ...safePrev];
      });
    };

    const handleUpdateAnnouncement = (data) => {
      const announcement = data?.announcement;

      if (!announcement) {
        console.warn(
          "updateAnnouncement received without announcement:",
          data
        );
        return;
      }

      const announcementEventId =
        getAnnouncementEventId(announcement);

      if (String(announcementEventId) !== String(eventId)) {
        return;
      }

      setAnnouncements((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];

        return safePrev.map((item) =>
          String(item?._id) === String(announcement?._id)
            ? announcement
            : item
        );
      });
    };

    const handleDeleteAnnouncement = (data) => {
      const deletedId = data?.id || data?.announcementId;

      if (!deletedId) {
        console.warn(
          "deleteAnnouncement received without id:",
          data
        );
        return;
      }

      setAnnouncements((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];

        return safePrev.filter(
          (item) => String(item?._id) !== String(deletedId)
        );
      });
    };

    socket.on("announcement:created", handleNewAnnouncement);
    socket.on("announcement:updated", handleUpdateAnnouncement);
    socket.on("announcement:deleted", handleDeleteAnnouncement);

    return () => {
      socket.off("announcement:created", handleNewAnnouncement);
      socket.off("announcement:updated", handleUpdateAnnouncement);
      socket.off("announcement:deleted", handleDeleteAnnouncement);
    };
  }, [socket, connected, eventId]);

  /**
   * Open create dialog.
   */
  const handleOpenDialog = () => {
    setFormData({
      title: "",
      content: "",
      priority: "medium",
      eventId,
    });

    setEditMode(false);
    setCurrentAnnouncementId(null);
    setOpenDialog(true);
    setError(null);
  };

  /**
   * Close dialog.
   */
  const handleCloseDialog = () => {
    if (saving) return;

    setOpenDialog(false);
  };

  /**
   * Handle form changes.
   */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * Create or update announcement.
   */
  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError("Announcement title is required.");
      return;
    }

    if (!formData.content.trim()) {
      setError("Announcement content is required.");
      return;
    }

    if (!eventId) {
      setError("Event ID is missing.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        content: formData.content.trim(),
        eventId,
      };

      if (editMode && currentAnnouncementId) {
        await announcementService.updateAnnouncement(
          currentAnnouncementId,
          payload
        );
      } else {
        await announcementService.createAnnouncement(payload);
      }

      setOpenDialog(false);

      await fetchAnnouncements();
    } catch (err) {
      console.error("Failed to save announcement:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save announcement"
      );
    } finally {
      setSaving(false);
    }
  };

  /**
   * Edit announcement.
   */
  const handleEdit = (announcement) => {
    if (!announcement) return;

    const announcementEventId =
      announcement.eventId?._id ||
      announcement.eventId?.id ||
      announcement.eventId ||
      eventId;

    setFormData({
      title: announcement.title || "",
      content: announcement.content || "",
      priority: announcement.priority || "medium",
      eventId: announcementEventId,
    });

    setEditMode(true);
    setCurrentAnnouncementId(announcement._id);
    setOpenDialog(true);
    setError(null);
  };

  /**
   * Open delete confirmation.
   */
  const handleDelete = (announcement) => {
    if (!announcement?._id) return;

    setSelectedAnnouncement(announcement);
    setDeleteDialogOpen(true);
  };

  /**
   * Confirm deletion.
   */
  const confirmDelete = async () => {
    if (!selectedAnnouncement?._id) {
      setDeleteDialogOpen(false);
      return;
    }

    setDeleting(true);
    setError(null);

    try {
      await announcementService.deleteAnnouncement(
        selectedAnnouncement._id
      );

      setAnnouncements((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];

        return safePrev.filter(
          (item) =>
            String(item?._id) !==
            String(selectedAnnouncement._id)
        );
      });

      setDeleteDialogOpen(false);
      setSelectedAnnouncement(null);
    } catch (err) {
      console.error("Failed to delete announcement:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to delete announcement"
      );
    } finally {
      setDeleting(false);
    }
  };

  /**
   * Loading state.
   */
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" my={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" component="h2">
          Announcements
        </Typography>

        {canModify && (
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
            size="small"
          >
            New Announcement
          </Button>
        )}
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Error message */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Announcement list */}
      {announcements.length === 0 ? (
        <Alert severity="info">
          No announcements for this event yet.
        </Alert>
      ) : (
        <Box>
          {announcements.map((announcement, index) => {
            if (!announcement || typeof announcement !== "object") {
              return null;
            }

            const priority = [
              "low",
              "medium",
              "high",
            ].includes(announcement.priority)
              ? announcement.priority
              : "medium";

            const priorityColor =
              priorityColors[priority] || "warning";

            return (
              <Paper
                key={announcement._id || `announcement-${index}`}
                elevation={1}
                sx={{
                  p: 2,
                  mb: 2,
                  borderLeft:
                    priority === "high"
                      ? "4px solid #f44336"
                      : priority === "medium"
                        ? "4px solid #ff9800"
                        : "4px solid #2196f3",
                }}
              >
                <Grid container spacing={2}>
                  {/* Announcement title and actions */}
                  <Grid item xs={12}>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="flex-start"
                    >
                      <Box
                        display="flex"
                        alignItems="center"
                        sx={{ minWidth: 0 }}
                      >
                        {priority === "high" ? (
                          <NotificationsActiveIcon
                            color="error"
                            sx={{ mr: 1, flexShrink: 0 }}
                          />
                        ) : (
                          <NotificationsIcon
                            color={
                              priority === "medium"
                                ? "warning"
                                : "info"
                            }
                            sx={{ mr: 1, flexShrink: 0 }}
                          />
                        )}

                        <Typography
                          variant="h6"
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {announcement.title ||
                            "Untitled Announcement"}
                        </Typography>
                      </Box>

                      {canModify && (
                        <Box sx={{ flexShrink: 0 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(announcement)}
                            color="primary"
                            aria-label="Edit announcement"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            onClick={() => handleDelete(announcement)}
                            color="error"
                            aria-label="Delete announcement"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Box>
                  </Grid>

                  {/* Announcement content */}
                  <Grid item xs={12}>
                    <Typography
                      variant="body1"
                      sx={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {announcement.content || ""}
                    </Typography>
                  </Grid>

                  {/* Announcement metadata */}
                  <Grid item xs={12}>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      flexWrap="wrap"
                      gap={1}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Posted by{" "}
                        {announcement.creatorName || "Unknown user"}
                        {" • "}
                        {getAnnouncementDate(announcement.createdAt)}
                      </Typography>

                      <Chip
                        label={priority}
                        color={priorityColor}
                        size="small"
                      />
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            );
          })}
        </Box>
      )}

      {/* Create/Edit Announcement Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editMode
            ? "Edit Announcement"
            : "Create New Announcement"}
        </DialogTitle>

        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  inputProps={{ maxLength: 100 }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  required
                  multiline
                  rows={4}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>

                  <Select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    label="Priority"
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleCloseDialog}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editMode
                ? "Update"
                : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          if (!deleting) {
            setDeleteDialogOpen(false);
          }
        }}
      >
        <DialogTitle>Delete Announcement</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the announcement "
            {selectedAnnouncement?.title || "this announcement"}
            "? This action cannot be undone.
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            disabled={deleting}
          >
            Cancel
          </Button>

          <Button
            onClick={confirmDelete}
            color="error"
            autoFocus
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default EventAnnouncements;
