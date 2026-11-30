import React, { useCallback, useEffect, useState } from "react";
import { leaderboardService } from "../../services";

import {
  Alert,
  Avatar,
  Box,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import SchoolIcon from "@mui/icons-material/School";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import RefreshIcon from "@mui/icons-material/Refresh";
import StarIcon from "@mui/icons-material/Star";

/* =========================================================
   RESPONSE HELPERS
========================================================= */

const extractArray = (response) => {
  if (Array.isArray(response)) {
    return response;
  }

  const candidates = [
    response?.data?.data,
    response?.data?.items,
    response?.data?.performers,
    response?.data?.topPerformers,
    response?.data?.leaderboard,
    response?.data,
    response?.items,
    response?.performers,
    response?.topPerformers,
    response?.leaderboard,
    response,
  ];

  for (const value of candidates) {
    if (Array.isArray(value)) {
      return value;
    }
  }

  return [];
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Failed to load top performers."
  );
};

const toNumber = (value, fallback = 0) => {
  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
};

const getUserName = (performer) => {
  if (!performer) {
    return "Unknown participant";
  }

  if (performer.userName) {
    return performer.userName;
  }

  if (performer.name) {
    return performer.name;
  }

  const user = performer.user || performer.userId;

  if (typeof user === "object" && user) {
    const fullName = [
      user.firstName,
      user.lastName,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    return (
      fullName ||
      user.name ||
      user.username ||
      user.email ||
      "Unknown participant"
    );
  }

  return "Unknown participant";
};

const getCollege = (performer) => {
  if (!performer) return "N/A";

  if (performer.college) {
    return performer.college;
  }

  if (performer.collegeName) {
    return performer.collegeName;
  }

  const user = performer.user || performer.userId;

  if (typeof user === "object" && user) {
    return (
      user.college ||
      user.collegeName ||
      user.institution ||
      "N/A"
    );
  }

  return "N/A";
};

const getAchievements = (performer) => {
  if (!performer) return [];

  const achievements =
    performer.achievements ||
    performer.badges ||
    performer.awards ||
    [];

  if (!Array.isArray(achievements)) {
    return [];
  }

  return achievements
    .map((achievement) => {
      if (typeof achievement === "string") {
        return achievement;
      }

      return (
        achievement?.name ||
        achievement?.title ||
        achievement?.label ||
        null
      );
    })
    .filter(Boolean);
};

/* =========================================================
   COMPONENT
========================================================= */

const TopPerformers = () => {
  const [topPerformers, setTopPerformers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =======================================================
     FETCH
  ======================================================= */

  const fetchTopPerformers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response =
        await leaderboardService.getTopPerformers();

      const performers = extractArray(response);

      const normalizedPerformers = performers
        .filter(Boolean)
        .map((performer, index) => ({
          ...performer,

          rank: Math.max(
            1,
            toNumber(performer?.rank, index + 1)
          ),

          userName: getUserName(performer),

          college: getCollege(performer),

          eventCount: Math.max(
            0,
            toNumber(
              performer?.eventCount ??
                performer?.eventsParticipated ??
                performer?.events
            )
          ),

          totalScore: Math.max(
            0,
            toNumber(
              performer?.totalScore ??
                performer?.score ??
                performer?.points ??
                performer?.totalPoints
            )
          ),

          achievements: getAchievements(performer),
        }));

      normalizedPerformers.sort((a, b) => {
        if (a.rank !== b.rank) {
          return a.rank - b.rank;
        }

        return b.totalScore - a.totalScore;
      });

      setTopPerformers(normalizedPerformers);
    } catch (error) {
      console.error(
        "Error fetching top performers:",
        error
      );

      setTopPerformers([]);
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTopPerformers();
  }, [fetchTopPerformers]);

  /* =======================================================
     RANK COLORS
  ======================================================= */

  const getAvatarColor = (index) => {
    switch (index) {
      case 0:
        return "#FFD700";

      case 1:
        return "#C0C0C0";

      case 2:
        return "#CD7F32";

      default:
        return "#1976d2";
    }
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0:
        return "🥇";

      case 1:
        return "🥈";

      case 2:
        return "🥉";

      default:
        return `#${index + 1}`;
    }
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <Paper
        elevation={2}
        sx={{
          p: 5,
          borderRadius: 3,
          textAlign: "center",
        }}
      >
        <CircularProgress size={38} />

        <Typography
          sx={{
            mt: 2,
            fontWeight: 700,
          }}
        >
          Loading top performers...
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.5 }}
        >
          Calculating campus rankings and scores.
        </Typography>
      </Paper>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (error) {
    return (
      <Alert
        severity="error"
        sx={{
          my: 2,
          borderRadius: 3,
        }}
        action={
          <Tooltip title="Retry">
            <IconButton
              size="small"
              color="inherit"
              onClick={fetchTopPerformers}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        }
      >
        <Typography fontWeight={700}>
          {error}
        </Typography>
      </Alert>
    );
  }

  /* =======================================================
     EMPTY
  ======================================================= */

  if (!topPerformers.length) {
    return (
      <Paper
        elevation={2}
        sx={{
          p: 5,
          borderRadius: 3,
          textAlign: "center",
        }}
      >
        <Avatar
          sx={{
            width: 58,
            height: 58,
            mx: "auto",
            bgcolor: "primary.main",
          }}
        >
          <EmojiEventsIcon />
        </Avatar>

        <Typography
          variant="h6"
          sx={{
            mt: 2,
            fontWeight: 800,
          }}
        >
          No top performers yet
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 0.5,
            maxWidth: 420,
            mx: "auto",
          }}
        >
          Rankings will appear here once participants
          start earning scores across events.
        </Typography>

        <Box sx={{ mt: 2 }}>
          <IconButton
            onClick={fetchTopPerformers}
            color="primary"
            aria-label="Refresh top performers"
          >
            <RefreshIcon />
          </IconButton>
        </Box>
      </Paper>
    );
  }

  /* =======================================================
     MAIN
  ======================================================= */

  return (
    <Paper
      elevation={3}
      sx={{
        p: {
          xs: 2,
          sm: 3,
        },
        borderRadius: 3,
        overflow: "hidden",
      }}
    >
      {/* HEADER */}

      <Box
        display="flex"
        alignItems="flex-start"
        justifyContent="space-between"
        gap={2}
        mb={1}
      >
        <Box
          display="flex"
          alignItems="center"
          minWidth={0}
        >
          <Avatar
            sx={{
              mr: 1.5,
              bgcolor: "rgba(255, 215, 0, 0.15)",
              color: "#D4A900",
            }}
          >
            <EmojiEventsIcon />
          </Avatar>

          <Box minWidth={0}>
            <Typography
              variant="h5"
              component="h2"
              fontWeight={800}
              noWrap
            >
              Top Performers
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                display: {
                  xs: "none",
                  sm: "block",
                },
              }}
            >
              Campus performance leaderboard
            </Typography>
          </Box>
        </Box>

        <Tooltip title="Refresh leaderboard">
          <span>
            <IconButton
              onClick={fetchTopPerformers}
              disabled={loading}
              size="small"
              aria-label="Refresh leaderboard"
            >
              <RefreshIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mb: 2,
          pl: {
            xs: 0,
            sm: 7,
          },
        }}
      >
        Participants with the highest cumulative scores
        across events.
      </Typography>

      {/* LIST */}

      <List
        disablePadding
        sx={{
          width: "100%",
        }}
      >
        {topPerformers.map((performer, index) => {
          const achievements =
            performer.achievements || [];

          const rank = performer.rank || index + 1;

          const performerId =
            performer?._id ||
            performer?.id ||
            performer?.user?._id ||
            performer?.userId ||
            `performer-${index}`;

          return (
            <React.Fragment key={performerId}>
              {index > 0 && (
                <Divider
                  component="li"
                  sx={{ my: 0.5 }}
                />
              )}

              <ListItem
                alignItems="flex-start"
                sx={{
                  py: 2,
                  px: {
                    xs: 1,
                    sm: 2,
                  },
                  borderRadius: 2,
                  transition: "background-color 0.2s",
                  "&:hover": {
                    backgroundColor: "action.hover",
                  },
                }}
              >
                {/* RANK / AVATAR */}

                <ListItemAvatar>
                  <Avatar
                    sx={{
                      width: {
                        xs: 42,
                        sm: 50,
                      },
                      height: {
                        xs: 42,
                        sm: 50,
                      },
                      bgcolor: getAvatarColor(index),
                      color:
                        index < 3
                          ? "#1f2937"
                          : "#fff",
                      fontWeight: 900,
                      fontSize:
                        index < 3 ? 20 : 14,
                      boxShadow:
                        "0 3px 10px rgba(0,0,0,0.15)",
                    }}
                  >
                    {index < 3 ? (
                      getRankIcon(index)
                    ) : (
                      <PersonIcon />
                    )}
                  </Avatar>
                </ListItemAvatar>

                {/* CONTENT */}

                <ListItemText
                  sx={{
                    ml: {
                      xs: 0,
                      sm: 1,
                    },
                    minWidth: 0,
                  }}
                  primary={
                    <Box
                      display="flex"
                      alignItems="center"
                      gap={1}
                      flexWrap="wrap"
                    >
                      <Typography
                        variant="subtitle1"
                        fontWeight={800}
                        sx={{
                          wordBreak: "break-word",
                        }}
                      >
                        {performer.userName}
                      </Typography>

                      {index < 3 && (
                        <Chip
                          icon={
                            <StarIcon
                              sx={{
                                fontSize: 14,
                              }}
                            />
                          }
                          label={`#${rank}`}
                          size="small"
                          sx={{
                            height: 24,
                            fontWeight: 800,
                            bgcolor:
                              index === 0
                                ? "rgba(255,215,0,0.15)"
                                : index === 1
                                  ? "rgba(192,192,192,0.2)"
                                  : "rgba(205,127,50,0.15)",
                          }}
                        />
                      )}
                    </Box>
                  }
                  secondaryTypographyProps={{ component: "div" }}
                  secondary={
                    <Box sx={{ mt: 1 }}>
                      {/* DETAILS */}

                      <Grid
                        container
                        spacing={{
                          xs: 1,
                          sm: 2,
                        }}
                      >
                        <Grid
                          item
                          xs={12}
                          sm={6}
                        >
                          <Box
                            display="flex"
                            alignItems="center"
                            minWidth={0}
                          >
                            <SchoolIcon
                              fontSize="small"
                              sx={{
                                mr: 1,
                                color: "text.secondary",
                                flexShrink: 0,
                              }}
                            />

                            <Typography
                              variant="body2"
                              color="text.secondary"
                              noWrap
                              title={performer.college}
                            >
                              {performer.college}
                            </Typography>
                          </Box>
                        </Grid>

                        <Grid
                          item
                          xs={12}
                          sm={6}
                        >
                          <Box
                            display="flex"
                            alignItems="center"
                          >
                            <EmojiEventsIcon
                              fontSize="small"
                              sx={{
                                mr: 1,
                                color: "text.secondary",
                                flexShrink: 0,
                              }}
                            />

                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              {performer.eventCount}{" "}
                              {performer.eventCount === 1
                                ? "Event"
                                : "Events"}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>

                      {/* SCORE */}

                      <Box
                        display="flex"
                        alignItems="center"
                        gap={1}
                        mt={1.5}
                        flexWrap="wrap"
                      >
                        <Typography
                          variant="h6"
                          color="primary"
                          fontWeight={900}
                        >
                          {performer.totalScore.toLocaleString()}{" "}
                          pts
                        </Typography>

                        <Chip
                          label={`Rank #${rank}`}
                          size="small"
                          variant="outlined"
                          color="primary"
                        />
                      </Box>

                      {/* ACHIEVEMENTS */}

                      {achievements.length > 0 && (
                        <Box
                          display="flex"
                          flexWrap="wrap"
                          gap={0.6}
                          mt={1.5}
                        >
                          {achievements
                            .slice(0, 8)
                            .map(
                              (
                                achievement,
                                achievementIndex
                              ) => (
                                <Chip
                                  key={`${performerId}-achievement-${achievementIndex}`}
                                  label={achievement}
                                  size="small"
                                  color="secondary"
                                  variant="outlined"
                                  sx={{
                                    fontWeight: 600,
                                  }}
                                />
                              )
                            )}

                          {achievements.length > 8 && (
                            <Chip
                              label={`+${
                                achievements.length - 8
                              } more`}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </Box>
                      )}
                    </Box>
                  }
                />
              </ListItem>
            </React.Fragment>
          );
        })}
      </List>

      {/* FOOTER */}

      <Box
        sx={{
          mt: 2,
          pt: 2,
          borderTop: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
        >
          Showing {topPerformers.length} top performer
          {topPerformers.length === 1 ? "" : "s"}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Rankings update automatically
        </Typography>
      </Box>
    </Paper>
  );
};

export default TopPerformers;