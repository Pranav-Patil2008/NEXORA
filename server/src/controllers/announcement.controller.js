import Announcement, { ANNOUNCEMENT_STATUSES } from "../models/Announcement.js";
import { writeAuditLog } from "../utils/audit.utils.js";

const canManage = (req, announcement) => announcement.createdBy.toString() === req.user.id.toString() || req.user.role === "admin";
const transitionMap = {
  DRAFT: new Set(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]),
  SCHEDULED: new Set(["SCHEDULED", "PUBLISHED", "DRAFT", "ARCHIVED"]),
  PUBLISHED: new Set(["PUBLISHED", "EXPIRED", "ARCHIVED"]),
  EXPIRED: new Set(["EXPIRED", "ARCHIVED"]),
  ARCHIVED: new Set(["ARCHIVED"]),
};
const normalizeStatus = (body = {}) => {
  if (ANNOUNCEMENT_STATUSES.includes(body.status)) return body.status;
  if (body.isPublished === true) return "PUBLISHED";
  if (body.isPublished === false) return "DRAFT";
  return "DRAFT";
};
const expirePublished = async () => {
  const now = new Date();
  await Announcement.updateMany({ status: "PUBLISHED", expiresAt: { $ne: null, $lte: now } }, { $set: { status: "EXPIRED" } });
  await Announcement.updateMany({ status: "SCHEDULED", scheduledAt: { $ne: null, $lte: now } }, { $set: { status: "PUBLISHED" } });
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const status = normalizeStatus(req.body);
    const scheduledAt = req.body.scheduledAt ? new Date(req.body.scheduledAt) : null;
    if (status === "SCHEDULED" && (!scheduledAt || Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date())) return res.status(400).json({ success:false, code:"INVALID_SCHEDULE", message:"Scheduled time must be a future date." });
    const creatorName = `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() || "System";
    const announcement = await Announcement.create({
      title: req.body.title, content: req.body.content, eventId: req.body.eventId || null,
      createdBy: req.user.id, creatorName, priority: req.body.priority || "medium", status,
      scheduledAt: status === "SCHEDULED" ? scheduledAt : null,
      expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : null,
    });
    await writeAuditLog({ req, action: "ANNOUNCEMENT_CREATED", entity: "Announcement", entityId: announcement._id, metadata: { status, title: announcement.title } });
    req.io?.emit("announcement:created", { announcement });
    req.leaderboardIO?.emit("announcement:created", { announcement });
    res.status(201).json({ success:true, message:"Announcement created successfully", data:announcement });
  } catch (error) { next(error); }
};

export const getAllAnnouncements = async (req, res, next) => {
  try {
    await expirePublished();
    const query = {};
    if (req.query.eventId) query.eventId = req.query.eventId;
    else if (req.query.hasEvent === "true") query.eventId = { $ne:null };
    else if (req.query.hasEvent === "false") query.$or = [{ eventId:null }, { eventId:{ $exists:false } }];
    if (req.query.priority) query.priority = req.query.priority;
    const privileged = req.user && ["admin","organizer"].includes(req.user.role);
    if (privileged && req.query.status && ANNOUNCEMENT_STATUSES.includes(req.query.status)) query.status = req.query.status;
    else if (!privileged) query.status = "PUBLISHED";
    const limit = Math.min(Math.max(Number(req.query.limit) || 30, 1), 100);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const [items,total] = await Promise.all([
      Announcement.find(query).sort({ createdAt:-1 }).skip((page-1)*limit).limit(limit).lean(),
      Announcement.countDocuments(query),
    ]);
    res.json({ success:true, message:"Announcements fetched successfully", data:{ items, pagination:{ page, limit, total, pages:Math.ceil(total/limit) } } });
  } catch (error) { next(error); }
};

export const getAnnouncementById = async (req,res,next) => {
  try {
    await expirePublished();
    const announcement = await Announcement.findById(req.params.id).lean();
    if(!announcement) return res.status(404).json({success:false,message:"Announcement not found"});
    const privileged=req.user&&["admin","organizer"].includes(req.user.role);
    if(announcement.status!=="PUBLISHED"&&!privileged) return res.status(403).json({success:false,message:"This announcement is not currently published"});
    res.json({success:true,data:announcement});
  } catch(e){next(e)}
};

export const getAnnouncementsByEvent = async(req,res,next)=>{
  try{
    await expirePublished();
    const privileged=req.user&&["admin","organizer"].includes(req.user.role);
    const query={eventId:req.params.eventId}; if(!privileged)query.status="PUBLISHED";
    const items=await Announcement.find(query).sort({createdAt:-1}).lean();
    res.json({success:true,message:"Event announcements fetched successfully",data:{items,pagination:{page:1,limit:items.length,total:items.length,pages:items.length?1:0}}});
  }catch(e){next(e)}
};

export const updateAnnouncement = async(req,res,next)=>{
  try{
    const announcement=await Announcement.findById(req.params.id);
    if(!announcement)return res.status(404).json({success:false,message:"Announcement not found"});
    if(!canManage(req,announcement))return res.status(403).json({success:false,message:"Not authorized to update this announcement"});
    const nextStatus=normalizeStatus(req.body);
    if(!transitionMap[announcement.status]?.has(nextStatus))return res.status(409).json({success:false,code:"INVALID_STATUS_TRANSITION",message:`Cannot change announcement from ${announcement.status} to ${nextStatus}.`});
    if(nextStatus==="SCHEDULED"){
      const when=new Date(req.body.scheduledAt || announcement.scheduledAt); if(Number.isNaN(when.getTime())||when<=new Date())return res.status(400).json({success:false,message:"Scheduled time must be in the future."}); announcement.scheduledAt=when;
    } else if(req.body.status||req.body.isPublished!==undefined) announcement.scheduledAt=null;
    for(const key of ["title","content","eventId","priority","expiresAt"]) if(req.body[key]!==undefined) announcement[key]=req.body[key];
    announcement.status=nextStatus; await announcement.save();
    await writeAuditLog({req,action:"ANNOUNCEMENT_STATUS_CHANGED",entity:"Announcement",entityId:announcement._id,metadata:{status:nextStatus}});
    req.io?.emit("announcement:updated",{announcement});
    req.leaderboardIO?.emit("announcement:updated",{announcement});
    res.json({success:true,message:"Announcement updated successfully",data:announcement});
  }catch(e){next(e)}
};

export const deleteAnnouncement=async(req,res,next)=>{
 try{const a=await Announcement.findById(req.params.id);if(!a)return res.status(404).json({success:false,message:"Announcement not found"});if(!canManage(req,a))return res.status(403).json({success:false,message:"Not authorized to delete this announcement"});await a.deleteOne();await writeAuditLog({req,action:"ANNOUNCEMENT_DELETED",entity:"Announcement",entityId:a._id,metadata:{title:a.title}});req.io?.emit("announcement:deleted",{id:req.params.id});req.leaderboardIO?.emit("announcement:deleted",{id:req.params.id});res.json({success:true,message:"Announcement deleted successfully",data:null});}catch(e){next(e)}
};
