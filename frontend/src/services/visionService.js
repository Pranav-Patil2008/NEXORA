import api from "./apiClient";

/* -------------------------------------------------------------------------- */
/*                               Helper Methods                               */
/* -------------------------------------------------------------------------- */

/**
 * Safely normalize an ID before using it in a URL.
 * Throws early so invalid requests never reach the API.
 */
const normalizeId = (value, fieldName = "ID") => {
  const id = String(value ?? "").trim();

  if (!id) {
    throw new Error(`${fieldName} is required.`);
  }

  return encodeURIComponent(id);
};

/**
 * Normalize API list responses.
 * Supports:
 *   data: []
 *   data: { items: [] }
 *   data: { teams: [] }
 *   data: { data: [] }
 */
const extractList = (response) => {
  const root = response?.data;

  if (Array.isArray(root)) {
    return root;
  }

  const data = root?.data;

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (Array.isArray(data?.teams)) {
    return data.teams;
  }

  if (Array.isArray(root?.items)) {
    return root.items;
  }

  if (Array.isArray(root?.teams)) {
    return root.teams;
  }

  return [];
};

/* -------------------------------------------------------------------------- */
/*                                  Finance                                   */
/* -------------------------------------------------------------------------- */

export const getFinance = (params = {}) =>
  api.get("/vision/finance", {
    params,
  });

export const addFinance = (payload = {}) =>
  api.post("/vision/finance", payload);

/* -------------------------------------------------------------------------- */
/*                                  Sponsors                                  */
/* -------------------------------------------------------------------------- */

export const getSponsors = () =>
  api.get("/vision/sponsors");

export const addSponsor = (payload = {}) =>
  api.post("/vision/sponsors", payload);

/* -------------------------------------------------------------------------- */
/*                                   Wallet                                   */
/* -------------------------------------------------------------------------- */

export const getWallet = async () => {
  const response = await api.get("/vision/wallet");
  return extractList(response);
};

export const addWallet = (payload = {}) =>
  api.post("/vision/wallet", payload);

/* -------------------------------------------------------------------------- */
/*                              Event Approval                                */
/* -------------------------------------------------------------------------- */

export const getEventApproval = (eventId) => {
  const id = normalizeId(eventId, "Event ID");

  return api.get(`/vision/events/${id}/approval-history`);
};

export const updateEventApproval = (eventId, payload = {}) => {
  const id = normalizeId(eventId, "Event ID");

  return api.post(`/vision/events/${id}/approval`, payload);
};

/* -------------------------------------------------------------------------- */
/*                                    Teams                                   */
/* -------------------------------------------------------------------------- */

/**
 * Create a team for an event.
 *
 * Expected payload:
 * {
 *   eventId: "...",
 *   name: "...",
 *   ...other supported team fields
 * }
 */
export const createTeam = (payload = {}) => {
  const eventId = String(payload?.eventId ?? "").trim();
  const name = String(payload?.name ?? "").trim();

  if (!eventId) {
    throw new Error("Event ID is required to create a team.");
  }

  if (!name) {
    throw new Error("Team name is required.");
  }

  return api.post("/vision/teams", {
    ...payload,
    eventId,
    name,
  });
};

/**
 * Get all teams belonging to an event.
 */
export const getTeams = async (eventId) => {
  const id = normalizeId(eventId, "Event ID");

  const response = await api.get(`/vision/events/${id}/teams`);

  return extractList(response);
};

/**
 * Request to join a team.
 */
export const joinTeam = (teamId) => {
  const id = normalizeId(teamId, "Team ID");

  return api.post(`/vision/teams/${id}/join`);
};

/**
 * Accept or reject a team member.
 *
 * Expected payload:
 * {
 *   userId: "...",
 *   status: "accepted" | "rejected"
 * }
 */
export const decideTeamMember = (teamId, payload = {}) => {
  const id = normalizeId(teamId, "Team ID");

  const userId = String(payload?.userId ?? "").trim();
  const status = String(payload?.status ?? "").trim().toLowerCase();

  if (!userId) {
    throw new Error("User ID is required.");
  }

  if (!["accepted", "rejected"].includes(status)) {
    throw new Error('Member status must be "accepted" or "rejected".');
  }

  return api.patch(`/vision/teams/${id}/member`, {
    ...payload,
    userId,
    status,
  });
};

/* -------------------------------------------------------------------------- */
/*                           Sponsorship Packages                             */
/* -------------------------------------------------------------------------- */

export const getSponsorshipPackages = (eventId) => {
  const id = normalizeId(eventId, "Event ID");

  return api.get(`/vision/events/${id}/sponsorship/packages`);
};

export const addSponsorshipPackage = (eventId, payload = {}) => {
  const id = normalizeId(eventId, "Event ID");

  return api.post(
    `/vision/events/${id}/sponsorship/packages`,
    payload,
  );
};

/* -------------------------------------------------------------------------- */
/*                             Sponsorship Deals                              */
/* -------------------------------------------------------------------------- */

export const getSponsorshipDeals = (eventId) => {
  const id = normalizeId(eventId, "Event ID");

  return api.get(`/vision/events/${id}/sponsorship/deals`);
};

export const addSponsorshipDeal = (eventId, payload = {}) => {
  const id = normalizeId(eventId, "Event ID");

  return api.post(
    `/vision/events/${id}/sponsorship/deals`,
    payload,
  );
};

/* -------------------------------------------------------------------------- */
/*                                  Colleges                                  */
/* -------------------------------------------------------------------------- */

export const getColleges = () =>
  api.get("/vision/colleges");

export const addCollege = (payload = {}) =>
  api.post("/vision/colleges", payload);

/* -------------------------------------------------------------------------- */
/*                                Departments                                 */
/* -------------------------------------------------------------------------- */

export const getDepartments = (collegeId) => {
  const id = normalizeId(collegeId, "College ID");

  return api.get(`/vision/colleges/${id}/departments`);
};

/**
 * Supports both:
 *
 * addDepartment(collegeId, payload)
 *
 * and:
 *
 * addDepartment({
 *   collegeId,
 *   name: "Information Technology"
 * })
 */
export const addDepartment = (
  collegeIdOrPayload,
  maybePayload,
) => {
  let collegeId;
  let payload;

  if (
    maybePayload !== undefined &&
    maybePayload !== null
  ) {
    collegeId = collegeIdOrPayload;
    payload = maybePayload;
  } else {
    payload = collegeIdOrPayload || {};
    collegeId = payload?.collegeId;
  }

  const id = normalizeId(collegeId, "College ID");

  return api.post(
    `/vision/colleges/${id}/departments`,
    payload,
  );
};

/* -------------------------------------------------------------------------- */
/*                                Audit Logs                                  */
/* -------------------------------------------------------------------------- */

export const getAuditLogs = (params = {}) =>
  api.get("/audit-logs", {
    params,
  });

/* -------------------------------------------------------------------------- */
/*                              Service Object                                */
/* -------------------------------------------------------------------------- */

const visionService = {
  // Finance
  getFinance,
  addFinance,

  // Sponsors
  getSponsors,
  addSponsor,

  // Wallet
  getWallet,
  addWallet,

  // Event Approval
  getEventApproval,
  updateEventApproval,

  // Teams
  createTeam,
  getTeams,
  joinTeam,
  decideTeamMember,

  // Sponsorship
  getSponsorshipPackages,
  addSponsorshipPackage,
  getSponsorshipDeals,
  addSponsorshipDeal,

  // Colleges & Departments
  getColleges,
  addCollege,
  getDepartments,
  addDepartment,

  // Audit
  getAuditLogs,
};

export default visionService;
