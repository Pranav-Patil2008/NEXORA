import Leaderboard from "../models/Leaderboard.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import { writeAuditLog } from "../utils/audit.utils.js";
import { unlockAchievement } from "../services/achievement.service.js";
import { createNotification } from "../utils/notify.utils.js";
/**
 * @desc    Get leaderboard for a specific event
 * @route   GET /api/leaderboard/event/:eventId
 * @access  Public
 */
export const getEventLeaderboard = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    const leaderboard = await Leaderboard.find({ eventId })
      .sort({ score: -1 })
      .limit(100)
      .lean();

    const rankedLeaderboard = leaderboard.map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));

    res.status(200).json({
      success: true,
      count: rankedLeaderboard.length,
      data: rankedLeaderboard,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get participant's score for a specific event
 * @route   GET /api/leaderboard/event/:eventId/user/:userId
 * @access  Private
 */
export const getParticipantScore = async (req, res, next) => {
  try {
    const { eventId, userId } = req.params;

    const scoreEntry = await Leaderboard.findOne({
      eventId,
      userId,
    }).lean();

    if (!scoreEntry) {
      return res.status(404).json({
        success: false,
        message: "No score found for this participant in this event",
      });
    }

    const higherScores = await Leaderboard.countDocuments({
      eventId,
      score: { $gt: scoreEntry.score },
    });

    const rank = higherScores + 1;

    res.status(200).json({
      success: true,
      data: {
        ...scoreEntry,
        rank,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update participant's score
 * @route   PUT /api/leaderboard/event/:eventId/user/:userId
 * @access  Private (Organizers and Admins only)
 */
export const updateParticipantScore = async (req, res, next) => {
  try {
    const { eventId, userId } = req.params;
    const { points, achievements, userName, college } = req.body;

    const event = await Event.findById(eventId).select(
      "createdBy title date participants",
    );
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    const isAuthorized =
      req.user.role === "admin" ||
      event.createdBy.toString() === req.user.id.toString();

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message:
          "Only the event creator or an admin can update this leaderboard",
      });
    }

    const participant = event.participants.find(
      (item) => item.userId?.toString() === userId.toString(),
    );

    if (!participant) {
      return res.status(400).json({
        success: false,
        message: "This user is not registered for the event",
      });
    }

const user = await User.findById(userId)
  .select("firstName lastName college")
  .lean();


    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Participant user not found" });
    }

    let scoreEntry = await Leaderboard.findOne({ eventId, userId });

    if (!scoreEntry) {
      scoreEntry = await Leaderboard.create({
        eventId,
        userId,
        userName:
          userName?.trim() || `${user.firstName} ${user.lastName}`.trim(),
        score: Number(points ?? 0),
        achievements: Array.isArray(achievements)
          ? [...new Set(achievements)]
          : [],
        college: college?.trim() || user.college || participant.college || "",
      });
    } else {
      if (points !== undefined && points !== null) {
        scoreEntry.score += Number(points);
      }

      if (Array.isArray(achievements)) {
        scoreEntry.achievements = [
          ...new Set([...scoreEntry.achievements, ...achievements]),
        ];
      }

      scoreEntry.lastUpdated = new Date();
      await scoreEntry.save();
    }

    const higherScores = await Leaderboard.countDocuments({
      eventId,
      score: { $gt: scoreEntry.score },
    });

    const rank = higherScores + 1;
    scoreEntry.rank = rank;
    await scoreEntry.save();

    if (scoreEntry.score >= 1000) {
      await unlockAchievement({
        userId,
        key: "SCORE_1000",
        metadata: { eventId, score: scoreEntry.score },
      });
    }
    if (rank <= 3 && new Date(event.date) <= new Date()) {
      await unlockAchievement({
        userId,
        key: "TOP_THREE",
        metadata: { eventId, rank },
      });
    }
    await createNotification({
      userId,
      type: "leaderboard",
      title: "🏆 Leaderboard updated",
      message: `Your score in ${event.title} is now ${scoreEntry.score} (rank #${rank}).`,
      link: `/leaderboard/${eventId}`,
      data: { eventId, score: scoreEntry.score, rank },
    });

    if (req.leaderboardIO) {
      req.leaderboardIO.to(`event-${eventId}`).emit("leaderboardUpdated", {
        eventId,
        entry: {
          ...scoreEntry.toObject(),
          rank,
        },
      });
    }

    await writeAuditLog({
      req,
      action: "LEADERBOARD_SCORE_UPDATED",
      entity: "Leaderboard",
      entityId: scoreEntry._id,
      metadata: {
        eventId,
        userId,
        pointsAdded: Number(points ?? 0),
        newScore: scoreEntry.score,
      },
    });

    res.status(200).json({
      success: true,
      message: "Score updated successfully",
      data: {
        ...scoreEntry.toObject(),
        rank,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get top performers across all events
 * @route   GET /api/leaderboard/top
 * @access  Public
 */
export const getTopPerformers = async (req, res, next) => {
  try {
    const topPerformers = await Leaderboard.aggregate([
      {
        $group: {
          _id: "$userId",
          totalScore: { $sum: "$score" },
          userName: { $first: "$userName" },
          college: { $first: "$college" },
          eventCount: { $sum: 1 },
          achievements: { $push: "$achievements" },
        },
      },

      {
        $sort: {
          totalScore: -1,
        },
      },

      {
        $limit: 20,
      },

      {
        $project: {
          _id: 0,
          userId: "$_id",
          userName: 1,
          college: 1,
          totalScore: 1,
          eventCount: 1,

          achievements: {
            $reduce: {
              input: "$achievements",
              initialValue: [],
              in: {
                $setUnion: ["$$value", "$$this"],
              },
            },
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: topPerformers.length,
      data: topPerformers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get college leaderboard
 * @route   GET /api/leaderboard/colleges
 * @access  Public
 */
export const getCollegeLeaderboard = async (req, res, next) => {
  try {
    const collegeLeaderboard = await Leaderboard.aggregate([
      {
        $match: {
          college: {
            $exists: true,
            $nin: ["", null],
          },
        },
      },

      {
        $group: {
          _id: "$college",
          totalScore: {
            $sum: "$score",
          },
          participantCount: {
            $addToSet: "$userId",
          },
          eventCount: {
            $addToSet: "$eventId",
          },
        },
      },

      {
        $project: {
          _id: 0,
          college: "$_id",
          totalScore: 1,
          participantCount: {
            $size: "$participantCount",
          },
          eventCount: {
            $size: "$eventCount",
          },
        },
      },

      {
        $sort: {
          totalScore: -1,
        },
      },

      {
        $limit: 20,
      },
    ]);

    res.status(200).json({
      success: true,
      count: collegeLeaderboard.length,
      data: collegeLeaderboard,
    });
  } catch (error) {
    next(error);
  }
};
