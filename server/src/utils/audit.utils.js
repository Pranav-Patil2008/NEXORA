import AuditLog from "../models/AuditLog.js";

/**
 * Audit logging must never break the main business operation.
 * Sensitive values such as passwords/tokens must never be logged.
 */
export const writeAuditLog = async ({
  req,
  actor,
  action,
  entity,
  entityId,
  metadata = {},
}) => {
  try {
    const actorId = actor?._id || actor?.id || req?.user?._id;
    if (!actorId) return;

    await AuditLog.create({
      actor: actorId,
      action,
      entity,
      entityId,
      metadata,
      ip: req.ip || req.headers?.["x-forwarded-for"] || "",
      userAgent: req.get?.("user-agent") || "",
    });
  } catch (error) {
    console.error("Audit log failed:", error.message);
  }
};
