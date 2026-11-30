import crypto from "node:crypto";

import Event from "../models/Event.js";
import EventApproval from "../models/EventApproval.js";
import Team from "../models/Team.js";
import FinanceTransaction from "../models/FinanceTransaction.js";
import Sponsor from "../models/Sponsor.js";
import SponsorshipPackage from "../models/SponsorshipPackage.js";
import SponsorshipDeal from "../models/SponsorshipDeal.js";
import StudentWalletItem from "../models/StudentWalletItem.js";
import College from "../models/College.js";
import Department from "../models/Department.js";

const safeString = (value, fallback = "") => {
  if (value === undefined || value === null) return fallback;
  return String(value);
};

const getUserId = (req) =>
  req?.user?.id ||
  req?.user?._id ||
  null;

const canManageEvent = (req, event) =>
  req.user?.role === "admin" ||
  (req.user?.role === "organizer" &&
    event?.createdBy?.toString() === getUserId(req)?.toString());

const ensureCollegeScope = (req, entityCollegeId) =>
  req.user?.role === "admin" ||
  !req.user?.collegeId ||
  !entityCollegeId ||
  entityCollegeId.toString() === req.user.collegeId.toString();

export const eventApproval =
  async (
    req,
    res,
    next
  ) => {
    try {
      const event =
        await Event.findById(
          req.params.eventId
        );

      if (!event) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Event not found",
        });
      }

      if (!canManageEvent(req, event)) {
        return res.status(403).json({
          success: false,
          message: "Only the event organizer or an admin can change approval status",
        });
      }

      const {
        status,
        comment = "",
      } =
        req.body || {};

      const allowed = [
        "draft",
        "pending_approval",
        "revision",
        "approved",
        "registration_open",
        "live",
        "completed",
        "archived",
        "cancelled",
      ];

      if (
        !allowed.includes(
          status
        )
      ) {
        return res.status(
          400
        ).json({
          success: false,
          message:
            "Invalid workflow status",
        });
      }

      const previous =
        event.status;

      event.status =
        status;

      await event.save();

      await EventApproval.create(
        {
          eventId:
            event._id,

          actorId:
            getUserId(req),

          fromStatus:
            previous,

          toStatus:
            status,

          comment:
            safeString(
              comment
            ).slice(
              0,
              2000
            ),
        }
      );

      return res.json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   APPROVAL HISTORY
========================================================= */

export const approvalHistory =
  async (
    req,
    res,
    next
  ) => {
    try {
      const event = await Event.findById(req.params.eventId).select("createdBy collegeId");
      if (!event) {
        return res.status(404).json({ success: false, message: "Event not found" });
      }
      if (!canManageEvent(req, event)) {
        return res.status(403).json({ success: false, message: "Not authorized to view this approval history" });
      }

      const rows =
        await EventApproval.find(
          {
            eventId:
              req.params
                .eventId,
          }
        )
          .populate(
            "actorId",
            "firstName lastName role"
          )
          .sort({
            createdAt: 1,
          });

      return res.json({
        success: true,
        data: rows,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   CREATE TEAM
========================================================= */

export const createTeam =
  async (
    req,
    res,
    next
  ) => {
    try {
      const name =
        safeString(
          req.body?.name
        ).trim();

      if (
        name.length < 2 ||
        name.length > 120
      ) {
        return res.status(
          400
        ).json({
          success: false,
          message:
            "Team name must be between 2 and 120 characters",
        });
      }

      const event =
        await Event.findById(
          req.body.eventId
        ).select(
          "teamEvent teamMinSize teamMaxSize participants date status createdBy"
        );

      if (!event) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Event not found",
        });
      }

      if (!event.teamEvent) {
        return res.status(
          400
        ).json({
          success: false,
          message:
            "This event is not configured for teams",
        });
      }

      if (
        event.date &&
        new Date(
          event.date
        ) < new Date()
      ) {
        return res.status(
          400
        ).json({
          success: false,
          message:
            "Cannot create a team for a past event",
        });
      }

      const userId =
        getUserId(req);

      const participants =
        Array.isArray(
          event.participants
        )
          ? event.participants
          : [];

      const registered =
        participants.some(
          (
            participant
          ) =>
            participant.userId
              ?.toString() ===
            userId?.toString()
        );

      if (!registered) {
        return res.status(
          403
        ).json({
          success: false,
          message:
            "Register for the event before creating a team",
        });
      }

      const exists =
        await Team.findOne({
          eventId:
            event._id,

          "members.userId":
            userId,
        });

      if (exists) {
        return res.status(
          409
        ).json({
          success: false,
          message:
            "You are already a member of a team for this event",
        });
      }

      const team =
        await Team.create({
          eventId:
            event._id,

          name,

          leaderId:
            userId,

          qrToken:
            crypto
              .randomBytes(
                18
              )
              .toString(
                "hex"
              ),

          members: [
            {
              userId,

              status:
                "accepted",

              joinedAt:
                new Date(),
            },
          ],
        });

      return res.status(
        201
      ).json({
        success: true,

        message:
          "Team created",

        data: team,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   LIST TEAMS
========================================================= */

export const listTeams =
  async (
    req,
    res,
    next
  ) => {
    try {
      const event =
        await Event.findById(
          req.params.eventId
        ).select(
          "teamEvent participants teamMaxSize createdBy"
        );

      if (!event) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Event not found",
        });
      }

      if (!event.teamEvent) {
        return res.status(400).json({
          success: false,
          message: "This event is not configured for teams",
        });
      }

      const participants =
        Array.isArray(
          event.participants
        )
          ? event.participants
          : [];

      const userId =
        getUserId(req);

      const registered =
        participants.some(
          (
            participant
          ) =>
            participant.userId
              ?.toString() ===
            userId?.toString()
        );

      const privileged = req.user?.role === "admin";
      const organizerOwnEvent =
        req.user?.role === "organizer" &&
        event.createdBy?.toString() === userId?.toString();

      if (
        !registered &&
        !privileged &&
        !organizerOwnEvent
      ) {
        return res.status(
          403
        ).json({
          success: false,
          message:
            "Register for the event to view teams",
        });
      }

      const rows =
        await Team.find({
          eventId:
            req.params
              .eventId,
        })
          .populate(
            "leaderId",
            "firstName lastName"
          )
          .populate(
            "members.userId",
            "firstName lastName email"
          );

      const data = rows.map((team) => {
        const members = Array.isArray(team.members) ? team.members : [];
        const current = members.find(
          (member) => member.userId?._id?.toString() === userId?.toString(),
        );
        return {
          ...team.toObject(),
          isMember: Boolean(current),
          alreadyMember: Boolean(current),
          membershipStatus: current?.status || null,
          currentUserMember: Boolean(current),
          maxMembers: Number(event.teamMaxSize || 0) || null,
        };
      });

      return res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   JOIN TEAM
========================================================= */

export const joinTeam =
  async (
    req,
    res,
    next
  ) => {
    try {
      const team =
        await Team.findById(
          req.params.teamId
        );

      if (!team) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Team not found",
        });
      }

      const event =
        await Event.findById(
          team.eventId
        ).select(
          "participants teamMaxSize teamEvent"
        );

      if (!event) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Event not found",
        });
      }

      if (!event.teamEvent) {
        return res.status(400).json({
          success: false,
          message: "This event is not configured for teams",
        });
      }

      const userId =
        getUserId(req);

      const participants =
        Array.isArray(
          event.participants
        )
          ? event.participants
          : [];

      const registered =
        participants.some(
          (
            participant
          ) =>
            participant.userId
              ?.toString() ===
            userId?.toString()
        );

      if (!registered) {
        return res.status(
          403
        ).json({
          success: false,
          message:
            "Register for the event before joining a team",
        });
      }

      const alreadyInTeam =
        team.members.some(
          (member) =>
            member.userId
              ?.toString() ===
            userId?.toString()
        );

      if (alreadyInTeam) {
        return res.json({
          success: true,
          message:
            "You are already in this team",
          data: team,
        });
      }

      const existing =
        await Team.findOne({
          eventId:
            team.eventId,

          "members.userId":
            userId,
        });

      if (existing) {
        return res.status(
          409
        ).json({
          success: false,
          message:
            "You are already a member of another team",
        });
      }

      const accepted =
        team.members.filter(
          (member) =>
            member.status ===
            "accepted"
        ).length;

      const maxSize =
        Number(
          event.teamMaxSize
        );

      if (
        Number.isFinite(
          maxSize
        ) &&
        accepted >=
          maxSize
      ) {
        return res.status(
          409
        ).json({
          success: false,
          message:
            "This team is full",
        });
      }

      team.members.push({
        userId,

        status:
          "pending",

        joinedAt:
          null,
      });

      await team.save();

      return res.json({
        success: true,

        message:
          "Join request sent",

        data: team,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   TEAM DECISION
========================================================= */

export const teamDecision =
  async (
    req,
    res,
    next
  ) => {
    try {
      const team =
        await Team.findById(
          req.params.teamId
        );

      if (!team) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Team not found",
        });
      }

      const userId =
        getUserId(req);

      const isLeader =
        team.leaderId?.toString() ===
        userId?.toString();

      if (
        !isLeader &&
        req.user?.role !==
          "admin"
      ) {
        return res.status(
          403
        ).json({
          success: false,
          message:
            "Only team leader can manage members",
        });
      }

      const status =
        req.body?.status;

      if (
        ![
          "accepted",
          "rejected",
          "pending",
        ].includes(status)
      ) {
        return res.status(
          400
        ).json({
          success: false,
          message:
            "Invalid member status",
        });
      }

      const member =
        team.members.find(
          (item) =>
            item.userId
              ?.toString() ===
            String(
              req.body?.userId
            )
        );

      if (!member) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Member request not found",
        });
      }

      member.status =
        status;

      member.joinedAt =
        status ===
        "accepted"
          ? new Date()
          : null;

      await team.save();

      return res.json({
        success: true,
        data: team,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   SOCIAL FEED
========================================================= */

export const financeList =
  async (
    req,
    res,
    next
  ) => {
    try {
      const query = {};

      if (
        req.query.eventId
      ) {
        query.eventId =
          req.query.eventId;
      }

      if (
        req.user?.collegeId
      ) {
        query.collegeId =
          req.user.collegeId;
      }

      const rows =
        await FinanceTransaction
          .find(query)
          .sort({
            date: -1,
          })
          .limit(200);

      const totals =
        rows.reduce(
          (
            accumulator,
            row
          ) => {
            const type =
              row.type;

            accumulator[type] =
              (accumulator[
                type
              ] || 0) +
              Number(
                row.amount || 0
              );

            return accumulator;
          },
          {}
        );

      const profit =
        Number(
          totals.revenue || 0
        ) +
        Number(
          totals.sponsorship ||
            0
        ) -
        Number(
          totals.expense || 0
        );

      return res.json({
        success: true,

        data: {
          rows,
          totals,
          profit,
        },
      });
    } catch (error) {
      next(error);
    }
  };

export const financeCreate =
  async (
    req,
    res,
    next
  ) => {
    try {
      const amount = Number(req.body?.amount);
      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({
          success: false,
          message: "amount must be a non-negative number",
        });
      }

      const row =
        await FinanceTransaction
          .create({
            ...req.body,
            amount,

            collegeId:
              req.user
                ?.collegeId ||
              null,

            recordedBy:
              getUserId(req),
          });

      return res.status(
        201
      ).json({
        success: true,
        data: row,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   SPONSORS
========================================================= */

export const sponsors =
  async (
    req,
    res,
    next
  ) => {
    try {
      const query =
        req.user?.collegeId
          ? {
              collegeId:
                req.user
                  .collegeId,
            }
          : {};

      const rows =
        await Sponsor.find(
          query
        ).sort({
          createdAt: -1,
        });

      return res.json({
        success: true,
        data: rows,
      });
    } catch (error) {
      next(error);
    }
  };

export const createSponsor =
  async (
    req,
    res,
    next
  ) => {
    try {
      const sponsor =
        await Sponsor.create(
          {
            ...req.body,

            collegeId:
              req.user
                ?.collegeId ||
              null,
          }
        );

      return res.status(
        201
      ).json({
        success: true,
        data: sponsor,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   SPONSORSHIP PACKAGES
========================================================= */

export const packages =
  async (
    req,
    res,
    next
  ) => {
    try {
      const event = await Event.findById(req.params.eventId).select("createdBy collegeId");
      if (!event) return res.status(404).json({ success: false, message: "Event not found" });
      if (!canManageEvent(req, event)) {
        return res.status(403).json({ success: false, message: "Not authorized for this event" });
      }

      const rows =
        await SponsorshipPackage
          .find({
            eventId:
              req.params
                .eventId,

            active:
              true,
          });

      return res.json({
        success: true,
        data: rows,
      });
    } catch (error) {
      next(error);
    }
  };

export const createPackage =
  async (
    req,
    res,
    next
  ) => {
    try {
      const event =
        await Event.findById(
          req.params.eventId
        ).lean();

      if (!event) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Event not found",
        });
      }

      if (!canManageEvent(req, event)) {
        return res.status(403).json({
          success: false,
          message: "Not authorized for this event",
        });
      }

      const sponsorshipPackage =
        await SponsorshipPackage.create(
          {
            ...req.body,

            eventId:
              req.params
                .eventId,
          }
        );

      return res.status(
        201
      ).json({
        success: true,
        data:
          sponsorshipPackage,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   SPONSORSHIP DEALS
========================================================= */

export const deals =
  async (
    req,
    res,
    next
  ) => {
    try {
      const event = await Event.findById(req.params.eventId).select("createdBy collegeId");
      if (!event) return res.status(404).json({ success: false, message: "Event not found" });
      if (!canManageEvent(req, event)) {
        return res.status(403).json({ success: false, message: "Not authorized for this event" });
      }

      const rows =
        await SponsorshipDeal
          .find({
            eventId:
              req.params
                .eventId,
          })
          .populate(
            "sponsorId"
          )
          .populate(
            "packageId"
          );

      return res.json({
        success: true,
        data: rows,
      });
    } catch (error) {
      next(error);
    }
  };

export const createDeal =
  async (
    req,
    res,
    next
  ) => {
    try {
      const [
        event,
        sponsor,
        sponsorshipPackage,
      ] =
        await Promise.all([
          Event.findById(
            req.params
              .eventId
          ).lean(),

          Sponsor.findById(
            req.body?.sponsorId
          ).lean(),

          SponsorshipPackage
            .findOne({
              _id:
                req.body
                  ?.packageId,

              eventId:
                req.params
                  .eventId,
            })
            .lean(),
        ]);

      if (!event) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Event not found",
        });
      }

      if (!canManageEvent(req, event)) {
        return res.status(403).json({
          success: false,
          message: "Not authorized for this event",
        });
      }

      if (!sponsor) {
        return res.status(
          404
        ).json({
          success: false,
          message:
            "Sponsor not found",
        });
      }

      if (
        !sponsorshipPackage
      ) {
        return res.status(
          400
        ).json({
          success: false,
          message:
            "Package does not belong to this event",
        });
      }

      const deal =
        await SponsorshipDeal.create(
          {
            ...req.body,

            eventId:
              req.params
                .eventId,
          }
        );

      return res.status(
        201
      ).json({
        success: true,
        data: deal,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   STUDENT WALLET
========================================================= */

export const wallet =
  async (
    req,
    res,
    next
  ) => {
    try {
      const items =
        await StudentWalletItem
          .find({
            userId:
              getUserId(req),
          })
          .sort({
            createdAt: -1,
          });

      return res.json({
        success: true,
        data: items,
      });
    } catch (error) {
      next(error);
    }
  };

export const addWallet =
  async (
    req,
    res,
    next
  ) => {
    try {
      const item =
        await StudentWalletItem
          .create({
            ...req.body,

            userId:
              getUserId(req),

            collegeId:
              req.user
                ?.collegeId ||
              null,
          });

      return res.status(
        201
      ).json({
        success: true,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   PORTFOLIO
========================================================= */

export const colleges =
  async (
    req,
    res,
    next
  ) => {
    try {
      const rows =
        await College.find({
          active:
            true,
        }).sort({
          name: 1,
        });

      return res.json({
        success: true,
        data: rows,
      });
    } catch (error) {
      next(error);
    }
  };

export const createCollege =
  async (
    req,
    res,
    next
  ) => {
    try {
      const college =
        await College.create(
          req.body
        );

      return res.status(
        201
      ).json({
        success: true,
        data: college,
      });
    } catch (error) {
      next(error);
    }
  };

/* =========================================================
   DEPARTMENTS
========================================================= */

export const departments =
  async (
    req,
    res,
    next
  ) => {
    try {
      const rows =
        await Department.find({
          collegeId:
            req.params
              .collegeId,

          active:
            true,
        }).sort({
          name: 1,
        });

      return res.json({
        success: true,
        data: rows,
      });
    } catch (error) {
      next(error);
    }
  };

export const createDepartment =
  async (
    req,
    res,
    next
  ) => {
    try {
      const name =
        safeString(
          req.body?.name
        ).trim();

      if (!name) {
        return res.status(
          400
        ).json({
          success: false,
          message:
            "Department name is required",
        });
      }

      const department =
        await Department.create(
          {
            collegeId:
              req.params
                .collegeId,

            name,

            code:
              safeString(
                req.body?.code
              ).trim(),

            active:
              req.body
                ?.active !==
              false,
          }
        );

      return res.status(
        201
      ).json({
        success: true,
        data: department,
      });
    } catch (error) {
      next(error);
    }
  };
