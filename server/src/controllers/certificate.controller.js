import crypto from "crypto";
import Certificate from "../models/Certificate.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import Leaderboard from "../models/Leaderboard.js";
import Notification from "../models/Notification.js";
import { writeAuditLog } from "../utils/audit.utils.js";

const makeCertificateId = () =>
  `NX-${new Date().getFullYear()}-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

export const issueCertificate = async (req, res, next) => {
  try {
    const { eventId, userId } = req.params;
    const event = await Event.findById(eventId).select(
      "title createdBy date participants",
    );
    if (!event)
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    if (
      event.createdBy.toString() !== req.user.id.toString() &&
      req.user.role !== "admin"
    )
      return res.status(403).json({
        success: false,
        message: "Only the event creator or admin can issue certificates",
      });
    if (new Date(event.date) > new Date())
      return res.status(400).json({
        success: false,
        message: "Certificates can only be issued after the event date",
      });
    const participant = event.participants.find(
      (p) => p.userId?.toString() === userId.toString(),
    );
    if (!participant)
      return res.status(400).json({
        success: false,
        message: "User is not registered for this event",
      });
    const user = await User.findById(userId)
      .select("firstName lastName")
      .lean();
    const score = await Leaderboard.findOne({ eventId, userId })
      .select("score")
      .lean();
    const higher = await Leaderboard.countDocuments({
      eventId,
      score: { $gt: score?.score || 0 },
    });
    const rank = score ? higher + 1 : null;
    const certificate = await Certificate.findOneAndUpdate(
      { userId, eventId },
      {
        $setOnInsert: {
          certificateId: makeCertificateId(),
          userId,
          eventId,
          participantName: `${user.firstName} ${user.lastName}`,
          eventTitle: event.title,
          rank,
          score: score?.score || 0,
          issuedBy: req.user.id,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    await Notification.findOneAndUpdate(
      { userId, type: "certificate", "data.eventId": eventId },
      {
        $setOnInsert: {
          userId,
          type: "certificate",
          title: "📜 Certificate ready",
          message: `Your certificate for ${event.title} is ready to verify.`,
          link: `/certificates/${certificate.certificateId}`,
          data: { eventId, certificateId: certificate.certificateId },
        },
      },
      { upsert: true },
    );
    await writeAuditLog({
      req,
      action: "CERTIFICATE_ISSUED",
      entity: "Certificate",
      entityId: certificate._id,
      metadata: { eventId, userId, certificateId: certificate.certificateId },
    });
    res.status(201).json({ success: true, data: certificate });
  } catch (error) {
    next(error);
  }
};

export const getMyCertificates = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: await Certificate.find({ userId: req.user.id })
        .sort({ issuedAt: -1 })
        .lean(),
    });
  } catch (error) {
    next(error);
  }
};

export const verifyCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId,
      status: "valid",
    })
      .populate("eventId", "title date location")
      .lean();
    if (!certificate)
      return res.status(404).json({
        success: false,
        valid: false,
        message: "Certificate is invalid or revoked",
      });
    res.json({ success: true, valid: true, data: certificate });
  } catch (error) {
    next(error);
  }
};
