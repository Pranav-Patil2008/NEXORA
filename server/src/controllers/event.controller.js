import Event from "../models/Event.js";
import Waitlist from "../models/Waitlist.js";
import { writeAuditLog } from "../utils/audit.utils.js";
import { unlockAchievement } from "../services/achievement.service.js";
import { createNotification } from "../utils/notify.utils.js";
import Engagement from "../models/Engagement.js";
import SystemSettings from "../models/SystemSettings.js";
import { awardXP } from "../services/gamification.service.js";

const PUBLIC_EVENT_STATUSES = [
  "registration_open",
  "filling_fast",
  "almost_full",
  "approved",
  "published",
  "live",
  "completed",
];

const publicEvent = (event, viewerId = null) => {
  const data = event.toObject
    ? event.toObject({ virtuals: true })
    : { ...event };
  data.participantCount = data.participants?.length || 0;
  delete data.participants;
  delete data.__v;
  data.isRegistered = viewerId
    ? Boolean(
        event.participants?.some(
          (p) => p.userId?.toString() === viewerId.toString(),
        ),
      )
    : false;
  return data;
};

export const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      date,
      location,
      capacity,
      tags,
      image,
      category,
      latitude,
      longitude,
      building,
      status,
      waitlistEnabled,
      collegeId,
      departmentId,
      eventType,
      budget,
      expectedRevenue,
      teamEvent,
      teamMinSize,
      teamMaxSize,
      approvalRequired,
    } = req.body;
    const organizerName =
      `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() ||
      "Event Organizer";
    const systemSettings = await SystemSettings.findOne({}).lean();
    const configuredMax = systemSettings?.maxUsersPerEvent || 100000;
    const requestedCapacity = Number(capacity);
    if (!Number.isInteger(requestedCapacity) || requestedCapacity < 1) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Event capacity must be a positive integer.",
        });
    }
    if (requestedCapacity > configuredMax) {
      return res
        .status(400)
        .json({
          success: false,
          message: `Event capacity cannot exceed the platform limit of ${configuredMax}.`,
        });
    }
    if (systemSettings?.maintenanceMode && req.user?.role !== "admin") {
      return res
        .status(503)
        .json({
          success: false,
          message: "NEXORA is currently in maintenance mode.",
        });
    }

    if (
      req.user.role !== "admin" &&
      collegeId &&
      req.user.collegeId &&
      collegeId.toString() !== req.user.collegeId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Organizers can only create events within their own college",
      });
    }

    const event = await Event.create({
      title,
      description,
      date,
      location,
      capacity: requestedCapacity,
      tags: Array.isArray(tags)
        ? tags.map((tag) => tag.trim()).filter(Boolean)
        : [],
      createdBy: req.user.id,
      organizerName,
      image: image || "",
      category: category || "General",
      latitude: latitude === "" || latitude == null ? null : Number(latitude),
      longitude:
        longitude === "" || longitude == null ? null : Number(longitude),
      building: building || "",
      waitlistEnabled: waitlistEnabled !== false,
      collegeId: collegeId || req.user.collegeId || null,
      departmentId: departmentId || req.user.departmentId || null,
      eventType: eventType || category || "general",
      budget: Number(budget || 0),
      expectedRevenue: Number(expectedRevenue || 0),
      teamEvent: Boolean(teamEvent),
      teamMinSize: Number(teamMinSize || 1),
      teamMaxSize: Number(teamMaxSize || 1),
      approvalRequired: approvalRequired !== false,
      status:
        status ||
        systemSettings?.defaultEventStatus ||
        (approvalRequired !== false ? "pending_approval" : "registration_open"),
    });

    req.io?.emit("event:created", {
      eventId: event._id.toString(),
      status: event.status,
      title: event.title,
    });

    await writeAuditLog({
      req,
      action: "EVENT_CREATED",
      entity: "Event",
      entityId: event._id,
      metadata: { title: event.title },
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: publicEvent(event, req.user?.id),
    });
  } catch (error) {
    next(error);
  }
};

export const getAllEvents = async (req, res, next) => {
  try {
    const query = {};

    /*
     * EVENT VISIBILITY
     *
     * Public users/students should be able to discover all
     * publicly available events across colleges.
     *
     * Admins can see every lifecycle state.
     *
     * Organizers can see public events plus their own events,
     * including drafts/pending events.
     */

    if (req.user?.role === "admin") {
      // Admin: no status restriction.
    } else if (req.user?.role === "organizer" && req.user?.id) {
      query.$or = [
        {
          status: {
            $in: PUBLIC_EVENT_STATUSES,
          },
        },
        {
          createdBy: req.user.id,
        },
      ];
    } else {
      query.status = {
        $in: PUBLIC_EVENT_STATUSES,
      };
    }

    /*
     * TAG FILTER
     */
    if (req.query.tags) {
      const tags = req.query.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      if (tags.length > 0) {
        query.tags = {
          $in: tags,
        };
      }
    }

    /*
     * DATE FILTER
     */
    const start = req.query.startDate ? new Date(req.query.startDate) : null;

    const end = req.query.endDate ? new Date(req.query.endDate) : null;

    if (start && !Number.isNaN(start.getTime())) {
      query.date = {
        ...(query.date || {}),
        $gte: start,
      };
    }

    if (end && !Number.isNaN(end.getTime())) {
      query.date = {
        ...(query.date || {}),
        $lte: end,
      };
    }

    /*
     * ORGANIZER FILTER
     */
    if (req.query.organizer) {
      query.createdBy = req.query.organizer;
    }

    /*
     * COLLEGE FILTER
     *
     * Only apply this when the frontend explicitly asks for
     * a specific college.
     *
     * We intentionally DO NOT automatically force:
     *
     * query.collegeId = req.user.collegeId
     *
     * because that was causing events from other colleges
     * to disappear from the main Events discovery page.
     */
    if (req.query.collegeId) {
      query.collegeId = req.query.collegeId;
    }

    /*
     * FETCH EVENTS
     */
    const events = await Event.aggregate([
      {
        $match: query,
      },

      {
        $lookup: {
          from: "users",
          localField: "createdBy",
          foreignField: "_id",
          as: "creator",
        },
      },

      {
        $unwind: {
          path: "$creator",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $sort: {
          date: 1,
        },
      },

      {
        $project: {
          _id: 1,

          title: 1,
          description: 1,
          date: 1,
          location: 1,
          capacity: 1,
          tags: 1,
          category: 1,
          status: 1,

          collegeId: 1,
          departmentId: 1,

          eventType: 1,

          budget: 1,
          expectedRevenue: 1,

          teamEvent: 1,
          teamMinSize: 1,
          teamMaxSize: 1,

          latitude: 1,
          longitude: 1,
          building: 1,

          createdBy: 1,
          organizerName: 1,

          image: 1,

          createdAt: 1,
          updatedAt: 1,

          creatorRole: "$creator.role",

          participantCount: {
            $size: {
              $ifNull: ["$participants", []],
            },
          },
        },
      },
    ]);

    /*
     * DERIVED EVENT INFORMATION
     */
    const now = new Date();

    const data = events.map((event) => ({
      ...event,

      isFull:
        Number(event.participantCount || 0) >= Number(event.capacity || 0),

      isPast: event.date
        ? new Date(event.date).getTime() < now.getTime()
        : false,
    }));

    /*
     * RESPONSE
     */
    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    const canViewPrivate =
      req.user?.role === "admin" ||
      (req.user?.role === "organizer" &&
        event.createdBy?.toString() === req.user.id?.toString());

    if (!PUBLIC_EVENT_STATUSES.includes(event.status) && !canViewPrivate) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      data: publicEvent(event, req.user?.id),
    });
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (
      event.createdBy.toString() !== req.user.id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this event",
      });
    }

    if (
      req.body.capacity !== undefined &&
      Number(req.body.capacity) < event.participants.length
    ) {
      return res.status(400).json({
        success: false,
        message: `Capacity cannot be lower than current registrations (${event.participants.length})`,
      });
    }

    if (
      req.user.role !== "admin" &&
      req.body.collegeId &&
      req.user.collegeId &&
      req.body.collegeId.toString() !== req.user.collegeId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Organizers can only keep events within their own college",
      });
    }

    const allowed = [
      "title",
      "description",
      "date",
      "location",
      "capacity",
      "tags",
      "image",
      "category",
      "status",
      "latitude",
      "longitude",
      "building",
      "waitlistEnabled",
      "collegeId",
      "departmentId",
      "eventType",
      "budget",
      "expectedRevenue",
      "teamEvent",
      "teamMinSize",
      "teamMaxSize",
      "approvalRequired",
    ];
    const changes = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined)
        changes[key] =
          key === "capacity" ? Number(req.body[key]) : req.body[key];
    }

    Object.assign(event, changes);
    await event.save();
    req.io?.emit("event:updated", {
      eventId: event._id.toString(),
      status: event.status,
      participantCount: event.participants.length,
    });

    await writeAuditLog({
      req,
      action: "EVENT_UPDATED",
      entity: "Event",
      entityId: event._id,
      metadata: { changedFields: Object.keys(changes) },
    });

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: publicEvent(event),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (
      event.createdBy.toString() !== req.user.id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this event",
      });
    }

    await event.deleteOne();

    await writeAuditLog({
      req,
      action: "EVENT_DELETED",
      entity: "Event",
      entityId: event._id,
      metadata: { title: event.title },
    });

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

export const registerForEvent = async (req, res, next) => {
  try {
    const { specialRequirements = "" } = req.body;
    const now = new Date();

    const participant = {
      userId: req.user.id,
      name:
        `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() ||
        "Participant",
      email: req.user.email,
      college: req.user.college,
      specialRequirements: specialRequirements.trim(),
      registrationDate: now,
    };

    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        date: { $gte: now },
        status: {
          $in: [
            "registration_open",
            "filling_fast",
            "almost_full",
            "published",
          ],
        },
        $expr: { $lt: [{ $size: "$participants" }, "$capacity"] },
        "participants.userId": { $ne: req.user.id },
      },
      { $push: { participants: participant } },
      { new: true, runValidators: true },
    );

    if (!event) {
      const existing = await Event.findById(req.params.id).select(
        "date capacity participants.userId title waitlistEnabled status",
      );
      if (!existing)
        return res
          .status(404)
          .json({ success: false, message: "Event not found" });
      if (existing.date < now)
        return res
          .status(400)
          .json({ success: false, message: "Cannot register for past events" });
      if (
        existing.participants.some(
          (p) => p.userId?.toString() === req.user.id.toString(),
        )
      ) {
        return res.status(409).json({
          success: false,
          message: "You are already registered for this event",
        });
      }

      // Event is at full capacity — offer the waitlist instead of a
      // dead-end error, matching the `waitlistEnabled` flag on Event.
      if (existing.waitlistEnabled !== false) {
        try {
          await Waitlist.create({
            eventId: existing._id,
            userId: req.user.id,
            name:
              `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() ||
              "Participant",
            email: req.user.email,
            college: req.user.college,
          });
        } catch (waitlistError) {
          if (waitlistError.code !== 11000) throw waitlistError;
          return res.status(409).json({
            success: false,
            message: "You are already on the waitlist for this event",
          });
        }

        const position = await Waitlist.countDocuments({
          eventId: existing._id,
          createdAt: { $lte: new Date() },
        });

        return res.status(202).json({
          success: true,
          waitlisted: true,
          message: `Event is full — you've been added to the waitlist (position ${position}).`,
          data: { eventId: existing._id, position },
        });
      }

      return res
        .status(409)
        .json({ success: false, message: "Event is at full capacity" });
    }

    await writeAuditLog({
      req,
      action: "EVENT_REGISTERED",
      entity: "Event",
      entityId: event._id,
      metadata: { eventTitle: event.title },
    });

    const engagement = await Engagement.findOneAndUpdate(
      { userId: req.user.id },
      { $inc: { registrations: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    await awardXP({
      userId: req.user.id,
      amount: 5,
      reason: "event-registration",
    });

    const registeredEventCount = await Event.countDocuments({
      "participants.userId": req.user.id,
    });
    if (registeredEventCount === 1) {
      await unlockAchievement({
        userId: req.user.id,
        key: "FIRST_EVENT",
        metadata: { eventId: event._id },
      });
    }
    if (registeredEventCount >= 10) {
      await unlockAchievement({
        userId: req.user.id,
        key: "EVENT_MASTER",
        metadata: { eventCount: registeredEventCount },
      });
    }
    await createNotification({
      userId: req.user.id,
      type: "event",
      title: "🎉 Registration confirmed",
      message: `You are registered for ${event.title}.`,
      link: `/events/${event._id}`,
      data: { eventId: event._id },
    });

    res.status(200).json({
      success: true,
      message: "Successfully registered for event",
      data: publicEvent(event),
    });
  } catch (error) {
    next(error);
  }
};

export const cancelRegistration = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event)
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });

    if (!event.isUserRegistered(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: "You are not registered for this event",
      });
    }

    event.participants = event.participants.filter(
      (participant) => participant.userId.toString() !== req.user.id.toString(),
    );

    // A seat just opened up — promote whoever has waited longest, if
    // anyone is on the waitlist for this event.
    let promoted = null;
    if (event.date >= new Date()) {
      const nextInLine = await Waitlist.findOneAndDelete(
        { eventId: event._id },
        { sort: { createdAt: 1 } },
      );
      if (nextInLine) {
        event.participants.push({
          userId: nextInLine.userId,
          name: nextInLine.name,
          email: nextInLine.email,
          college: nextInLine.college,
          registrationDate: new Date(),
        });
        promoted = nextInLine;
      }
    }

    await event.save();

    await writeAuditLog({
      req,
      action: "EVENT_REGISTRATION_CANCELLED",
      entity: "Event",
      entityId: event._id,
      metadata: { eventTitle: event.title, promotedUserId: promoted?.userId },
    });

    if (promoted) {
      await createNotification({
        userId: promoted.userId,
        type: "event",
        title: "🎉 You're off the waitlist!",
        message: `A spot opened up in ${event.title} — you're now registered.`,
        link: `/events/${event._id}`,
        data: { eventId: event._id },
      });
    }

    res.status(200).json({
      success: true,
      message: "Registration cancelled successfully",
      data: publicEvent(event),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get the caller's waitlist position for an event
 * @route   GET /api/events/:id/waitlist/me
 * @access  Private
 */
export const getMyWaitlistStatus = async (req, res, next) => {
  try {
    const entry = await Waitlist.findOne({
      eventId: req.params.id,
      userId: req.user.id,
    });
    if (!entry) {
      return res
        .status(200)
        .json({ success: true, data: { waitlisted: false } });
    }
    const position = await Waitlist.countDocuments({
      eventId: req.params.id,
      createdAt: { $lte: entry.createdAt },
    });
    res.status(200).json({
      success: true,
      data: { waitlisted: true, position, joinedAt: entry.createdAt },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Leave the waitlist for an event
 * @route   DELETE /api/events/:id/waitlist
 * @access  Private
 */
export const leaveWaitlist = async (req, res, next) => {
  try {
    const entry = await Waitlist.findOneAndDelete({
      eventId: req.params.id,
      userId: req.user.id,
    });
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: "You are not on the waitlist for this event",
      });
    }
    res.status(200).json({ success: true, message: "Left the waitlist" });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    View the full waitlist for an event (organizer/admin only)
 * @route   GET /api/events/:id/waitlist
 * @access  Private (organizer of the event, or admin)
 */
export const getEventWaitlist = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).select("createdBy title");
    if (!event)
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });

    const isAuthorized =
      event.createdBy.toString() === req.user.id.toString() ||
      req.user.role === "admin";
    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: "Only the event creator or an admin can view the waitlist",
      });
    }

    const entries = await Waitlist.find({ eventId: req.params.id }).sort({
      createdAt: 1,
    });
    res
      .status(200)
      .json({ success: true, count: entries.length, data: entries });
  } catch (error) {
    next(error);
  }
};

export const getEventParticipants = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).select(
      "createdBy participants title",
    );

    if (!event)
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });

    const isAuthorized =
      event.createdBy.toString() === req.user.id.toString() ||
      req.user.role === "admin";

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message:
          "Only the event creator or an admin can view participant details",
      });
    }

    res.status(200).json({
      success: true,
      count: event.participants.length,
      data: event.participants,
    });
  } catch (error) {
    next(error);
  }
};

const csvEscape = (value) => {
  const str = String(value ?? "");
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
};

/**
 * @desc    Export event participants as CSV
 * @route   GET /api/events/:id/participants/export
 * @access  Private (event creator or admin)
 */
export const exportEventParticipants = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).select(
      "createdBy title participants",
    );
    if (!event)
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });

    const isAuthorized =
      event.createdBy.toString() === req.user.id.toString() ||
      req.user.role === "admin";
    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: "Only the event creator or an admin can export participants",
      });
    }

    const header = [
      "Name",
      "Email",
      "College",
      "Registration Date",
      "Special Requirements",
    ];
    const rows = event.participants.map((p) => [
      p.name,
      p.email,
      p.college,
      p.registrationDate ? new Date(p.registrationDate).toISOString() : "",
      p.specialRequirements,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(csvEscape).join(","))
      .join("\n");

    const filename = `${event.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-participants.csv`;
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clone an existing event as a draft template (new date required)
 * @route   POST /api/events/:id/clone
 * @access  Private (event creator or admin)
 */
export const cloneEvent = async (req, res, next) => {
  try {
    const source = await Event.findById(req.params.id);
    if (!source)
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });

    const isAuthorized =
      source.createdBy.toString() === req.user.id.toString() ||
      req.user.role === "admin";
    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: "Only the event creator or an admin can clone this event",
      });
    }

    const { date, title } = req.body;
    if (!date) {
      return res.status(400).json({
        success: false,
        message: "A new date is required when cloning an event",
      });
    }

    const clone = await Event.create({
      title: title?.trim() || `${source.title} (Copy)`,
      description: source.description,
      date,
      location: source.location,
      capacity: source.capacity,
      tags: source.tags,
      createdBy: req.user.id,
      organizerName: source.organizerName,
      image: source.image,
      category: source.category,
      latitude: source.latitude,
      longitude: source.longitude,
      building: source.building,
      status: "draft",
      waitlistEnabled: source.waitlistEnabled,
      collegeId: source.collegeId,
      departmentId: source.departmentId,
      eventType: source.eventType,
      budget: source.budget,
      expectedRevenue: source.expectedRevenue,
      teamEvent: source.teamEvent,
      teamMinSize: source.teamMinSize,
      teamMaxSize: source.teamMaxSize,
      approvalRequired: source.approvalRequired,
    });

    await writeAuditLog({
      req,
      action: "EVENT_CLONED",
      entity: "Event",
      entityId: clone._id,
      metadata: { sourceEventId: source._id, title: clone.title },
    });

    res.status(201).json({
      success: true,
      message: "Event cloned as a draft",
      data: publicEvent(clone, req.user?.id),
    });
  } catch (error) {
    next(error);
  }
};
