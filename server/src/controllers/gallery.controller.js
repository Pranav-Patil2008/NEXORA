import fs from "fs/promises";
import path from "path";
import Gallery from "../models/Gallery.js";
import GalleryImage from "../models/GalleryImage.js";
import Event from "../models/Event.js";
const isAdmin = (u) => u?.role === "admin";
const isOrganizer = (u) => u?.role === "organizer";

const canManage = (event, user) => {
  if (!user) return false;
  if (isAdmin(user)) return true;
  return isOrganizer(user) && event?.createdBy?.toString() === user._id?.toString();
};
const ensureGallery = async (eventId, user) => {
  let gallery = await Gallery.findOne({ event: eventId });
  if (!gallery) gallery = await Gallery.create({ event: eventId, createdBy: user._id });
  return gallery;
};
export const getEventGallery = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId)
      .select("title date location image status createdBy")
      .lean();

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // A gallery is optional. An event with no photos must still return 200.
    const gallery = await Gallery.findOne({ event: event._id }).lean();
    const images = gallery
      ? await GalleryImage.find({ gallery: gallery._id })
          .sort({ createdAt: -1 })
          .lean()
      : [];

    return res.status(200).json({
      success: true,
      data: {
        event,
        gallery: gallery || null,
        images,
      },
    });
  } catch (error) {
    console.error("[GALLERY GET ERROR]", error);
    next(error);
  }
};
export const uploadImages = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId).select("title createdBy status");
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });
    if (!canManage(event, req.user)) return res.status(403).json({ success: false, message: "Only the event organizer or admin can manage this gallery" });
    if (!req.files?.length) return res.status(400).json({ success: false, message: "Select at least one image" });
    const gallery = await ensureGallery(event._id, req.user);
    const captions = Array.isArray(req.body.captions) ? req.body.captions : [req.body.captions || ""];
    const docs = req.files.map((file, index) => ({ gallery: gallery._id, event: event._id, imageUrl: `/uploads/gallery/${file.filename}`, caption: String(captions[index] || "").slice(0, 300), uploadedBy: req.user._id }));
    const images = await GalleryImage.insertMany(docs);
    if (!gallery.coverImage) { gallery.coverImage = images[0].imageUrl; await gallery.save(); }
    res.status(201).json({ success: true, message: `${images.length} photo(s) uploaded`, data: { gallery, images } });
  } catch (error) { next(error); }
};
export const updateGallery = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId).select("createdBy");
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });
    if (!canManage(event, req.user)) return res.status(403).json({ success: false, message: "Not authorized" });
    const gallery = await ensureGallery(event._id, req.user);
    if (req.body.title !== undefined) gallery.title = String(req.body.title).trim().slice(0, 150);
    if (req.body.description !== undefined) gallery.description = String(req.body.description).trim().slice(0, 1000);
    if (req.body.coverImage !== undefined) gallery.coverImage = String(req.body.coverImage);
    await gallery.save();
    res.json({ success: true, data: gallery });
  } catch (error) { next(error); }
};
export const updateImage = async (req, res, next) => {
  try {
    const image = await GalleryImage.findById(req.params.imageId);
    if (!image || image.event.toString() !== req.params.eventId) return res.status(404).json({ success: false, message: "Image not found" });
    const event = await Event.findById(req.params.eventId).select("createdBy");
    if (!canManage(event, req.user)) return res.status(403).json({ success: false, message: "Not authorized" });
    if (req.body.caption !== undefined) image.caption = String(req.body.caption).slice(0, 300);
    await image.save();
    res.json({ success: true, data: image });
  } catch (error) { next(error); }
};
export const deleteImage = async (req, res, next) => {
  try {
    const image = await GalleryImage.findById(req.params.imageId);
    if (!image || image.event.toString() !== req.params.eventId) return res.status(404).json({ success: false, message: "Image not found" });
    const event = await Event.findById(req.params.eventId).select("createdBy");
    if (!canManage(event, req.user)) return res.status(403).json({ success: false, message: "Not authorized" });
    const filePath = path.join(process.cwd(), image.imageUrl.replace(/^\//, '').split('/').join(path.sep));
    await fs.unlink(filePath).catch(() => {});
    await GalleryImage.deleteOne({ _id: image._id });
    const gallery = await Gallery.findById(image.gallery);
    if (gallery?.coverImage === image.imageUrl) { const next = await GalleryImage.findOne({ gallery: gallery._id }).sort({ createdAt: -1 }); gallery.coverImage = next?.imageUrl || ""; await gallery.save(); }
    res.json({ success: true, message: "Photo deleted" });
  } catch (error) { next(error); }
};
export const createGallery = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId).select("createdBy title");
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });
    if (!canManage(event, req.user)) return res.status(403).json({ success: false, message: "Not authorized" });
    const gallery = await ensureGallery(event._id, req.user);
    if (req.body.title !== undefined) gallery.title = String(req.body.title).slice(0, 150);
    if (req.body.description !== undefined) gallery.description = String(req.body.description).slice(0, 1000);
    await gallery.save();
    res.status(201).json({ success: true, data: gallery });
  } catch (error) { next(error); }
};
