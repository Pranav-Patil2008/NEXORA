
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { announcementService } from "../../services";
import { useAuth } from "../../context/AuthContext";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Stack,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
} from "@mui/material";

import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Notifications as NotificationsIcon,
  NotificationsActive as NotificationsActiveIcon,
  NotificationsOff as NotificationsOffIcon,
} from "@mui/icons-material";

import { formatDistanceToNow, isValid } from "date-fns";

const priorityColors = {
  low: "info",
  medium: "warning",
  high: "error",
};

// Safely format dates so invalid API data cannot crash the component.
const formatAnnouncementDate = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "Date unavailable";
  }

  try {
    const date = new Date(value);

    if (!isValid(date)) {
      return "Date unavailable";
    }

    return formatDistanceToNow(date, {
      addSuffix: true,
    });
  } catch {
    return "Date unavailable";
  }
};

const AnnouncementList = ({
  eventId,
  showControls = false,
  filters = {},
}) => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === "admin";
  const isOrganizer = user?.role === "organizer";
  const canModify = isAdmin || isOrganizer;

  useEffect(() => {
    fetchAnnouncements();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, JSON.stringify(filters)]);

  const fetchAnnouncements = async () => {
    setLoading(true);
    setError(null);

    try {
      let response;

      if (eventId) {
        response =
          await announcementService.getAnnouncementsByEvent(eventId);
      } else {
        response =
          await announcementService.getAllAnnouncements(filters);
      }

      const payload = Array.isArray(response)
        ? response
        : (
            response?.data?.items ??
            response?.data?.data?.items ??
            response?.data ??
            response
          );

      setAnnouncements(
        Array.isArray(payload)
          ? payload
          : []
      );
    } catch (err) {
      setError(
        err?.message || "Failed to fetch announcements"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (announcement) => {
    navigate(`/announcements/edit/${announcement._id}`, {
      state: { announcement },
    });
  };

  const handleDelete = (announcement) => {
    setSelectedAnnouncement(announcement);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedAnnouncement?._id) {
      setDeleteDialogOpen(false);
      return;
    }

    try {
      await announcementService.deleteAnnouncement(
        selectedAnnouncement._id
      );

      setAnnouncements((previous) =>
        previous.filter(
          (announcement) =>
            announcement._id !== selectedAnnouncement._id
        )
      );

      setDeleteDialogOpen(false);
      setSelectedAnnouncement(null);
    } catch (err) {
      setError(
        err?.message || "Failed to delete announcement"
      );

      setDeleteDialogOpen(false);
    }
  };

  const togglePublishStatus = async (announcement) => {
    try {
      const response =
        await announcementService.updateAnnouncement(
          announcement._id,
          {
            status:
              announcement.status === "PUBLISHED"
                ? "ARCHIVED"
                : "PUBLISHED",
          }
        );

      const updatedAnnouncement =
        response?.data?.data ??
        response?.data ??
        response;

      setAnnouncements((previous) =>
        previous.map((item) =>
          item._id === announcement._id
            ? { ...item, ...updatedAnnouncement }
            : item
        )
      );
    } catch (err) {
      setError(
        err?.message || "Failed to update announcement"
      );
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" my={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ my: 2 }}>
        {error}
      </Alert>
    );
  }

  if (announcements.length === 0) {
    return (
      <Alert severity="info" sx={{ my: 2 }}>
        No announcements available.
      </Alert>
    );
  }

  return (
    <Box>
      {announcements.map((announcement) => (
        <Card
          key={announcement._id}
          elevation={4}
          sx={{
            mb: 3,
            borderRadius: 3,
            background: "rgba(255, 255, 255, 0.7)",
            backdropFilter: "blur(6px)",
            border: "1px solid #e0e0e0",
            transition: "all 0.3s ease",
            position: "relative",
            "&:hover": {
              boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
              transform: "translateY(-2px)",
            },
          }}
        >
          {announcement.status !== "PUBLISHED" && (
            <Chip
              label={announcement.status || "DRAFT"}
              size="small"
              color="warning"
              sx={{
                position: "absolute",
                top: 12,
                right: 12,
                opacity: 0.9,
                fontWeight: 500,
                textTransform: "uppercase",
              }}
            />
          )}

          <CardContent>
            <Stack spacing={2}>
              {/* Title + Icon */}
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ pr: 10 }}
              >
                {announcement.priority === "high" ? (
                  <NotificationsActiveIcon color="error" />
                ) : announcement.priority === "medium" ? (
                  <NotificationsIcon color="warning" />
                ) : (
                  <NotificationsIcon color="info" />
                )}

                <Typography variant="h6" fontWeight={600}>
                  {announcement.title || "Untitled Announcement"}
                </Typography>
              </Stack>

              {/* Content */}
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ whiteSpace: "pre-wrap" }}
              >
                {announcement.content || ""}
              </Typography>

              <Divider />

              {/* Footer Row */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={2}
              >
                <Box
                  display="flex"
                  alignItems="center"
                  gap={1}
                  flexWrap="wrap"
                >
                  <Chip
                    label={announcement.priority || "low"}
                    color={
                      priorityColors[announcement.priority] || "default"
                    }
                    size="small"
                    sx={{
                      textTransform: "capitalize",
                      fontWeight: 500,
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 2,
                    }}
                  />

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    By {announcement.creatorName || "Unknown"} •{" "}
                    {formatAnnouncementDate(
                      announcement.createdAt ??
                      announcement.created_at ??
                      announcement.publishedAt
                    )}
                  </Typography>
                </Box>

                {/* Controls */}
                {showControls && canModify && (
                  <Stack direction="row" spacing={1}>
                    <IconButton
                      size="small"
                      onClick={() =>
                        togglePublishStatus(announcement)
                      }
                      color={
                        announcement.status === "PUBLISHED"
                          ? "success"
                          : "default"
                      }
                      title={
                        announcement.status === "PUBLISHED"
                          ? "Archive"
                          : "Publish"
                      }
                      aria-label={
                        announcement.status === "PUBLISHED"
                          ? "Archive announcement"
                          : "Publish announcement"
                      }
                    >
                      {announcement.status === "PUBLISHED" ? (
                        <NotificationsIcon />
                      ) : (
                        <NotificationsOffIcon />
                      )}
                    </IconButton>

                    <IconButton
                      size="small"
                      onClick={() => handleEdit(announcement)}
                      color="primary"
                      aria-label="Edit announcement"
                    >
                      <EditIcon />
                    </IconButton>

                    <IconButton
                      size="small"
                      onClick={() => handleDelete(announcement)}
                      color="error"
                      aria-label="Delete announcement"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      ))}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Announcement</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the announcement "
            {selectedAnnouncement?.title}"? This action cannot be undone.
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
          >
            Cancel
          </Button>

          <Button
            onClick={confirmDelete}
            color="error"
            autoFocus
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AnnouncementList;
