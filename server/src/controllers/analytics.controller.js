import Event from "../models/Event.js";
import User from "../models/User.js";
import EventAttendance from "../models/EventAttendance.js";
import Certificate from "../models/Certificate.js";
import UserAchievement from "../models/UserAchievement.js";
import FinanceTransaction from "../models/FinanceTransaction.js";
import SocialPost from "../models/SocialPost.js";
import Announcement from "../models/Announcement.js";
import AuditLog from "../models/AuditLog.js";
import AIConversation from "../models/AIConversation.js";
import Engagement from "../models/Engagement.js";
import { getRuntimeMetrics } from "../services/analyticsMetrics.js";

const n = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
const pct = (a, b) => b > 0 ? Number(((a / b) * 100).toFixed(2)) : 0;
const monthStart = (offset = 0) => {
  const d = new Date();
  d.setDate(1); d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() + offset);
  return d;
};
const monthEnd = (offset = 0) => {
  const d = monthStart(offset + 1);
  d.setMilliseconds(-1);
  return d;
};
const monthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
const monthLabels = (count = 12) => Array.from({ length: count }, (_, i) => {
  const d = monthStart(i - count + 1);
  return { key: monthKey(d), year: d.getFullYear(), month: d.getMonth() + 1, label: d.toLocaleString("en-IN", { month: "short" }) };
});
const fillMonths = (rows, field = "value", count = 12) => {
  const map = new Map(rows.map((r) => [`${r._id?.year}-${String(r._id?.month || 0).padStart(2, "0")}`, n(r[field])]));
  return monthLabels(count).map((m) => ({ ...m, [field]: map.get(m.key) || 0 }));
};
const roleDistribution = (rows) => rows.map((r) => ({ role: r._id || "unknown", count: n(r.count) }));
const eventStatusMatch = (status) => ({ status });

const registrationStatusAgg = [
  { $unwind: "$participants" },
  { $group: { _id: { $ifNull: ["$participants.status", "confirmed"] }, count: { $sum: 1 } } },
];

const baseRegistrationAgg = [
  { $unwind: "$participants" },
  { $group: { _id: null, total: { $sum: 1 } } },
];

export const getAdminAnalytics = async (req, res, next) => {
  try {
    const now = new Date();
    const currentStart = monthStart(0);
    const previousStart = monthStart(-1);
    const months = 12;

    const [
      totalUsers, participants, organizers, admins, activeUsers, newUsers,
      previousUsers, roles, userMonthly, loginActivity,
      totalEvents, draftEvents, publishedEvents, upcomingEvents, ongoingEvents, completedEvents, cancelledEvents,
      eventsThisMonth, eventsPrevMonth, eventMonthly,
      registrationTotal, registrationStatuses, registrationMonthly, registrationPrev,
      attendancePresent, attendanceByEvent,
      certificatesIssued, certificateMonthly, certificateByEvent,
      achievementsTotal, achievementCategories, topAchievers, achievementMonthly,
      financeTotals, financeMonthly, financeByEvent, transactionCount,
      socialStats, socialMonthly, engagedPosts,
      announcementCount, announcementMonthly,
      organizerStats,
      aiConversations,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "participant" }),
      User.countDocuments({ role: "organizer" }),
      User.countDocuments({ role: "admin" }),
      Engagement.countDocuments({ lastActivityAt: { $gte: new Date(Date.now() - 30 * 24 * 3600 * 1000) } }),
      User.countDocuments({ createdAt: { $gte: currentStart, $lte: monthEnd(0) } }),
      User.countDocuments({ createdAt: { $gte: previousStart, $lt: currentStart } }),
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      User.aggregate([{ $match: { createdAt: { $gte: monthStart(-11) } } }, { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, value: { $sum: 1 } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),
      AuditLog.aggregate([{ $match: { action: { $in: ["USER_LOGIN", "USER_REGISTERED"] }, createdAt: { $gte: monthStart(-11) } } }, { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" }, action: "$action" }, count: { $sum: 1 } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),

      Event.countDocuments(),
      Event.countDocuments({ status: { $in: ["draft", "pending_approval", "revision"] } }),
      Event.countDocuments({ status: { $in: ["published", "approved", "registration_open", "filling_fast", "almost_full", "full", "live"] } }),
      Event.countDocuments({ date: { $gte: now }, status: { $nin: ["cancelled", "completed", "archived"] } }),
      Event.countDocuments({ status: "live" }),
      Event.countDocuments({ $or: [{ status: "completed" }, { date: { $lt: now }, status: { $nin: ["cancelled", "archived", "draft", "pending_approval", "revision"] } }] }),
      Event.countDocuments({ status: "cancelled" }),
      Event.countDocuments({ createdAt: { $gte: currentStart, $lte: monthEnd(0) } }),
      Event.countDocuments({ createdAt: { $gte: previousStart, $lt: currentStart } }),
      Event.aggregate([{ $match: { createdAt: { $gte: monthStart(-11) } } }, { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, value: { $sum: 1 } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),

      Event.aggregate(baseRegistrationAgg),
      Event.aggregate(registrationStatusAgg),
      Event.aggregate([{ $unwind: "$participants" }, { $match: { "participants.registrationDate": { $gte: monthStart(-11) } } }, { $group: { _id: { year: { $year: "$participants.registrationDate" }, month: { $month: "$participants.registrationDate" } }, value: { $sum: 1 } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),
      Event.aggregate([{ $unwind: "$participants" }, { $match: { "participants.registrationDate": { $gte: previousStart, $lt: currentStart } } }, { $count: "count" }]),

      EventAttendance.countDocuments(),
      EventAttendance.aggregate([{ $group: { _id: "$eventId", present: { $sum: 1 } } }, { $lookup: { from: "events", localField: "_id", foreignField: "_id", as: "event" } }, { $unwind: { path: "$event", preserveNullAndEmptyArrays: true } }, { $project: { eventId: "$_id", title: { $ifNull: ["$event.title", "Unknown event"] }, present: 1 } }, { $sort: { present: -1 } }, { $limit: 10 }]),

      Certificate.countDocuments({ status: "valid" }),
      Certificate.aggregate([{ $match: { issuedAt: { $gte: monthStart(-11) }, status: "valid" } }, { $group: { _id: { year: { $year: "$issuedAt" }, month: { $month: "$issuedAt" } }, value: { $sum: 1 } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),
      Certificate.aggregate([{ $match: { status: "valid" } }, { $group: { _id: "$eventId", count: { $sum: 1 }, title: { $first: "$eventTitle" } } }, { $sort: { count: -1 } }, { $limit: 10 }]),

      UserAchievement.countDocuments(),
      UserAchievement.aggregate([{ $group: { _id: { $ifNull: ["$metadata.category", "General"] }, count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      UserAchievement.aggregate([{ $group: { _id: "$userId", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }, { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } }, { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } }, { $project: { userId: "$_id", name: { $concat: [{ $ifNull: ["$user.firstName", ""] }, " ", { $ifNull: ["$user.lastName", ""] }] }, count: 1 } }]),
      UserAchievement.aggregate([{ $match: { createdAt: { $gte: monthStart(-11) } } }, { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, value: { $sum: 1 } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),

      FinanceTransaction.aggregate([{ $group: { _id: "$type", total: { $sum: "$amount" } } }]),
      FinanceTransaction.aggregate([{ $match: { date: { $gte: monthStart(-11) } }, }, { $group: { _id: { year: { $year: "$date" }, month: { $month: "$date" }, type: "$type" }, total: { $sum: "$amount" } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),
      FinanceTransaction.aggregate([{ $match: { type: { $in: ["revenue", "sponsorship"] } } }, { $group: { _id: "$eventId", total: { $sum: "$amount" } } }, { $lookup: { from: "events", localField: "_id", foreignField: "_id", as: "event" } }, { $unwind: { path: "$event", preserveNullAndEmptyArrays: true } }, { $project: { eventId: "$_id", title: { $ifNull: ["$event.title", "Unassigned"] }, total: 1 } }, { $sort: { total: -1 } }, { $limit: 10 }]),
      FinanceTransaction.countDocuments(),

      SocialPost.aggregate([{ $group: { _id: null, posts: { $sum: 1 }, likes: { $sum: { $size: { $ifNull: ["$likes", []] } } }, comments: { $sum: { $size: { $ifNull: ["$comments", []] } } } } }]),
      SocialPost.aggregate([{ $match: { createdAt: { $gte: monthStart(-11) } }, }, { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, posts: { $sum: 1 }, likes: { $sum: { $size: { $ifNull: ["$likes", []] } } }, comments: { $sum: { $size: { $ifNull: ["$comments", []] } } } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),
      SocialPost.aggregate([{ $project: { body: { $substrCP: ["$body", 0, 80] }, likes: { $size: { $ifNull: ["$likes", []] } }, comments: { $size: { $ifNull: ["$comments", []] } }, engagement: { $add: [{ $size: { $ifNull: ["$likes", []] } }, { $size: { $ifNull: ["$comments", []] } }] } } }, { $sort: { engagement: -1 } }, { $limit: 10 }]),
      Announcement.countDocuments(),
      Announcement.aggregate([{ $match: { createdAt: { $gte: monthStart(-11) } } }, { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, value: { $sum: 1 } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }]),

      Event.aggregate([{ $group: { _id: "$createdBy", events: { $sum: 1 }, registrations: { $sum: { $size: { $ifNull: ["$participants", []] } } }, completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } }, cancelled: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } } } }, { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } }, { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } }, { $project: { organizerId: "$_id", name: { $concat: [{ $ifNull: ["$user.firstName", ""] }, " ", { $ifNull: ["$user.lastName", ""] }] }, events: 1, registrations: 1, completed: 1, cancelled: 1 } }, { $sort: { registrations: -1 } }, { $limit: 10 }]),
      AIConversation.countDocuments(),
    ]);

    const statusMap = Object.fromEntries(registrationStatuses.map((x) => [String(x._id).toLowerCase(), n(x.count)]));
    const totalRegs = n(registrationTotal?.[0]?.total);
    const confirmed = Math.max(totalRegs - (statusMap.pending || 0) - (statusMap.cancelled || 0), 0);
    const pending = statusMap.pending || 0;
    const cancelled = statusMap.cancelled || 0;
    const previousReg = n(registrationPrev?.[0]?.count);
    const revenue = financeTotals.filter((x) => ["revenue", "sponsorship"].includes(x._id)).reduce((s, x) => s + n(x.total), 0);
    const expenses = financeTotals.filter((x) => ["expense", "refund"].includes(x._id)).reduce((s, x) => s + n(x.total), 0);
    const financeByMonth = monthLabels(months).map((m) => {
      const rows = financeMonthly.filter((x) => x._id?.year === m.year && x._id?.month === m.month);
      return { ...m, revenue: rows.filter((x) => ["revenue", "sponsorship"].includes(x._id.type)).reduce((s, x) => s + n(x.total), 0), expense: rows.filter((x) => ["expense", "refund"].includes(x._id.type)).reduce((s, x) => s + n(x.total), 0) };
    });
    const social = socialStats[0] || { posts: 0, likes: 0, comments: 0 };
    const eventPerformance = await Event.aggregate([{ $project: { title: 1, organizerName: 1, participants: { $size: { $ifNull: ["$participants", []] } }, capacity: 1, status: 1 } }, { $sort: { participants: -1 } }, { $limit: 10 }]);
    const avgRegs = pct(0,0) || (totalEvents ? Number((totalRegs / totalEvents).toFixed(2)) : 0);
    const capacityTotals = await Event.aggregate([{ $group: { _id: null, capacity: { $sum: "$capacity" }, registrations: { $sum: { $size: { $ifNull: ["$participants", []] } } } } }]);
    const cap = capacityTotals[0] || {};
    const currentUsers = n(totalUsers); const previousUserBase = n(previousUsers);
    const active = n(activeUsers);
    const runtime = getRuntimeMetrics();

    return res.json({ success: true, data: {
      generatedAt: new Date().toISOString(),
      users: { total: n(totalUsers), participants: n(participants), organizers: n(organizers), admins: n(admins), active: active, newThisMonth: n(newUsers), growthPercent: pct(n(newUsers) - previousUserBase, previousUserBase), roleDistribution: roleDistribution(roles), monthlyGrowth: fillMonths(userMonthly), loginActivity: loginActivity.map((r) => ({ ...r._id, count: n(r.count) })) },
      events: { total: n(totalEvents), draft: n(draftEvents), published: n(publishedEvents), upcoming: n(upcomingEvents), ongoing: n(ongoingEvents), completed: n(completedEvents), cancelled: n(cancelledEvents), thisMonth: n(eventsThisMonth), growthPercent: pct(n(eventsThisMonth) - n(eventsPrevMonth), n(eventsPrevMonth)), monthlyTrend: fillMonths(eventMonthly), averageRegistrationsPerEvent: avgRegs, averageCapacityUtilization: pct(n(cap.registrations), n(cap.capacity)), mostPopular: eventPerformance.map((e) => ({ title: e.title, organizer: e.organizerName, registrations: n(e.participants), capacity: n(e.capacity), utilization: pct(n(e.participants), n(e.capacity)), status: e.status })), highestPerformingOrganizers: organizerStats.map((o) => ({ ...o, successRate: pct(n(o.completed), Math.max(n(o.events) - n(o.cancelled), 0)) })) },
      registrations: { total: totalRegs, confirmed: n(confirmed), pending, cancelled, growthPercent: pct(totalRegs - previousReg, previousReg), monthlyTrend: fillMonths(registrationMonthly), conversionRate: pct(n(confirmed), totalRegs), averagePerEvent: avgRegs, peakMonth: fillMonths(registrationMonthly).sort((a,b)=>b.value-a.value)[0] || null },
      attendance: { total: n(attendancePresent), present: n(attendancePresent), absent: Math.max(totalRegs - n(attendancePresent), 0), percentage: pct(n(attendancePresent), totalRegs), byEvent: attendanceByEvent.map((x)=>({ eventId:x.eventId, title:x.title, present:n(x.present) })), highestEvents: attendanceByEvent.slice(0,5).map((x)=>({ title:x.title, present:n(x.present) })), trend: [] },
      certificates: { issued: n(certificatesIssued), pending: Math.max(n(attendancePresent) - n(certificatesIssued), 0), byEvent: certificateByEvent.map((x)=>({ eventId:x._id, title:x.title, count:n(x.count) })), byMonth: fillMonths(certificateMonthly), generationTrend: fillMonths(certificateMonthly) },
      achievements: { total: n(achievementsTotal), byCategory: achievementCategories.map((x)=>({ category:x._id, count:n(x.count) })), topAchievers, growth: fillMonths(achievementMonthly) },
      finance: { totalRevenue: revenue, totalExpenses: expenses, netBalance: revenue - expenses, paidRegistrations: financeTotals.filter(x=>x._id==="revenue").reduce((s,x)=>s+n(x.total),0), pendingPayments: 0, revenueByMonth: financeByMonth.map(x=>({ ...x, value:x.revenue })), expenseByMonth: financeByMonth.map(x=>({ ...x, value:x.expense })), revenueByEvent: financeByEvent.map(x=>({ eventId:x.eventId, title:x.title, total:n(x.total) })), transactionCount:n(transactionCount) },
      social: { totalPosts:n(social.posts), postsThisMonth:n(socialMonthly.filter(x=>x._id?.year===currentStart.getFullYear() && x._id?.month===currentStart.getMonth()+1).reduce((s,x)=>s+n(x.posts),0)), likes:n(social.likes), comments:n(social.comments), engagementRate:pct(n(social.likes)+n(social.comments), Math.max(n(social.posts),1)), mostEngagedPosts:engagedPosts, announcements:n(announcementCount), announcementViews:0, announcementTrend:fillMonths(announcementMonthly) },
      organizers: { total:n(organizers), active: n(await User.countDocuments({ role:"organizer", updatedAt:{ $gte:new Date(Date.now()-30*24*3600*1000) } })), eventsPerOrganizer: n(organizers)?Number((n(totalEvents)/n(organizers)).toFixed(2)):0, registrationsPerOrganizer:n(organizers)?Number((totalRegs/n(organizers)).toFixed(2)):0, top:organizerStats, successRate: pct(organizerStats.reduce((s,x)=>s+n(x.completed),0), organizerStats.reduce((s,x)=>s+n(x.events),0)) },
      platformHealth: { ...runtime, aiDataRecords:n(aiConversations), note:"API/AI/Vision counters are process-runtime metrics and reset when the server restarts. Announcement views and payment states are not stored by the current schemas, so they are reported as 0 until those fields are added." },
    }});
  } catch (error) { console.error("Admin analytics error", error); next(error); }
};

export const getOrganizerAnalytics = async (req, res, next) => {
  try {
    const organizerId = req.user?._id;
    if (!organizerId) return res.status(401).json({ success:false, message:"Organizer authentication is required." });
    const eventFilter = { createdBy: organizerId };
    const events = await Event.find(eventFilter).select("title date capacity participants status createdAt").lean();
    const ids = events.map((e)=>e._id);
    const registrations = events.reduce((s,e)=>s+(e.participants?.length||0),0);
    const capacity = events.reduce((s,e)=>s+n(e.capacity),0);
    const present = ids.length ? await EventAttendance.countDocuments({ eventId:{ $in:ids } }) : 0;
    const certificates = ids.length ? await Certificate.countDocuments({ eventId:{ $in:ids }, status:"valid" }) : 0;
    const upcoming = events.filter(e=>new Date(e.date)>=new Date() && e.status!=="cancelled").length;
    const completed = events.filter(e=>e.status==="completed" || (new Date(e.date)<new Date() && e.status!=="cancelled")).length;
    return res.json({ success:true, data:{ totalEvents:events.length, registrations, attendance:present, attendanceRate:pct(present,registrations), capacityUtilization:pct(registrations,capacity), certificates, upcoming, completed, events:{ total:events.length, upcoming, completed, monthlyTrend:[], averageRegistrationsPerEvent:events.length?Number((registrations/events.length).toFixed(2)):0, averageCapacityUtilization:pct(registrations,capacity) }, registrations:{ total:registrations, confirmed:registrations, pending:0, cancelled:0, growthPercent:0, monthlyTrend:[], conversionRate:100, averagePerEvent:events.length?Number((registrations/events.length).toFixed(2)):0, peakMonth:null }, attendanceData:{ total:present, present, absent:Math.max(registrations-present,0), percentage:pct(present,registrations) }, certificatesData:{ issued:certificates, pending:Math.max(present-certificates,0) }, eventPerformance:events.map(e=>({ title:e.title, registrations:e.participants?.length||0, capacity:n(e.capacity), utilization:pct(e.participants?.length||0,n(e.capacity)), status:e.status })).sort((a,b)=>b.registrations-a.registrations).slice(0,10), generatedAt:new Date().toISOString() }});
  } catch(error){ next(error); }
};
