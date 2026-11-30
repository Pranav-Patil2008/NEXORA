
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AnnouncementList } from "../components/announcements";

import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Chip,
} from "@mui/material";

import {
  Add as AddIcon,
  FilterList as FilterListIcon,
} from "@mui/icons-material";

const AnnouncementsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tabValue, setTabValue] = useState(0);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const isAdmin = user?.role === "admin";
  const isOrganizer = user?.role === "organizer";

  const canCreateAnnouncement = isAdmin || isOrganizer;
  const canManageAnnouncements = isAdmin || isOrganizer;

  const handleTabChange = (_event, newValue) => {
    setTabValue(newValue);
  };

  const handleCreateAnnouncement = () => {
    navigate("/announcements/create");
  };

  const filterParams = {};

  if (priorityFilter !== "all") {
    filterParams.priority = priorityFilter;
  }

  if (canManageAnnouncements && statusFilter !== "all") {
    filterParams.status = statusFilter;
  }

  const filters =
    tabValue === 1
      ? { ...filterParams, hasEvent: false }
      : tabValue === 2
      ? { ...filterParams, hasEvent: true }
      : filterParams;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
      <Paper
        elevation={4}
        sx={{
          p: { xs: 2, md: 4 },
          borderRadius: 3,
        }}
      >
        {/* Header */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
          gap={2}
          flexWrap="wrap"
        >
          <Typography variant="h4" fontWeight={600}>
            📢 Announcements
          </Typography>

          {canCreateAnnouncement && (
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={handleCreateAnnouncement}
              sx={{
                textTransform: "none",
                borderRadius: 2,
              }}
            >
              Create
            </Button>
          )}
        </Box>

        {/* Tabs */}
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons
          allowScrollButtonsMobile
          sx={{
            mb: 3,
            borderRadius: 2,
            backgroundColor: "#f7f9fc",
          }}
        >
          <Tab label="All Announcements" />
          <Tab label="General Announcements" />
          <Tab label="Event Announcements" />
        </Tabs>

        {/* Filters */}
        <Paper
          elevation={1}
          sx={{
            backgroundColor: "#f0f4f9",
            p: 2,
            mb: 4,
            borderRadius: 2,
          }}
        >
          <Stack
            direction="row"
            spacing={3}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            <Chip
              icon={<FilterListIcon />}
              label="Filters"
              sx={{
                fontWeight: 500,
                backgroundColor: "#e0e7ff",
              }}
            />

            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel id="priority-filter-label">
                Priority
              </InputLabel>

              <Select
                labelId="priority-filter-label"
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value)
                }
                label="Priority"
              >
                <MenuItem value="all">All Priorities</MenuItem>
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
              </Select>
            </FormControl>

            {canManageAnnouncements && (
              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel id="status-filter-label">
                  Status
                </InputLabel>

                <Select
                  labelId="status-filter-label"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  label="Status"
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  <MenuItem value="DRAFT">Draft</MenuItem>
                  <MenuItem value="SCHEDULED">Scheduled</MenuItem>
                  <MenuItem value="PUBLISHED">Published</MenuItem>
                  <MenuItem value="EXPIRED">Expired</MenuItem>
                  <MenuItem value="ARCHIVED">Archived</MenuItem>
                </Select>
              </FormControl>
            )}
          </Stack>
        </Paper>

        {/* Announcement List */}
        <Box mt={1}>
          <AnnouncementList
            showControls
            filters={filters}
          />
        </Box>
      </Paper>
    </Container>
  );
};

export default AnnouncementsPage;
