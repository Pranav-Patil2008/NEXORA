import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Image, Images, Trash2, Upload, X, ChevronLeft, ChevronRight, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { eventService, galleryService } from "../services";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:8011/api").replace(/\/api\/?$/, "");
const assetUrl = (url) => (url?.startsWith("http") ? url : `${API_ORIGIN}${url || ""}`);

const GalleryPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const canManage = user?.role === "organizer" || user?.role === "admin";
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState(searchParams.get("eventId") || "");
  const [data, setData] = useState({ gallery: null, images: [], event: null });
  const [files, setFiles] = useState([]);
  const [captions, setCaptions] = useState([]);
  const [title, setTitle] = useState("Event Gallery");
  const [description, setDescription] = useState("");
  const [lightbox, setLightbox] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
const loadEvents = useCallback(async () => {
  try {
    setError("");

    const response = await eventService.getAllEvents();

    const list =
      Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.events)
            ? response.data.events
            : [];

    // Everyone with access to the protected gallery route can view published galleries.
    // Organizers only see their own events in management mode; admins can manage all.
    const availableEvents = user?.role === "organizer"
      ? list.filter((event) => String(event.createdBy) === String(user.id || user._id))
      : list;

    setEvents(availableEvents);

    const requestedExists = availableEvents.some((event) => String(event._id) === String(eventId));
    if (!requestedExists) {
      setEventId(availableEvents[0]?._id || "");
    }
  } catch (err) {
    console.error("Gallery events error:", err);
    setError(err.message || "Failed to load events");
  }
}, [user?.id, user?._id, user?.role, eventId]);

  const loadGallery = useCallback(async (id = eventId) => {
    if (!id) { setLoading(false); return; }
    try {
      setLoading(true); setError("");
      const result = await galleryService.getEventGallery(id);
      setData(result);
      setTitle(result.gallery?.title || "Event Gallery");
      setDescription(result.gallery?.description || "");
    } catch (err) { setError(err.message || "Failed to load gallery"); }
    finally { setLoading(false); }
  }, [eventId]);

  useEffect(() => { loadEvents(); }, [loadEvents]);
  useEffect(() => { loadGallery(); }, [loadGallery]);

  const selectedEvent = useMemo(() => events.find((e) => String(e._id) === String(eventId)), [events, eventId]);
  const images = data.images || [];

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files || []).slice(0, 20);
    setFiles(selected);
    setCaptions(selected.map(() => ""));
  };

  const saveGallery = async () => {
    if (!eventId || !canManage) return;
    try { setSaving(true); await galleryService.updateGallery(eventId, { title, description }); setNotice("Gallery details saved"); await loadGallery(); }
    catch (err) { setError(err.message); } finally { setSaving(false); }
  };

  const upload = async () => {
    if (!files.length) return;
    try { setSaving(true); setError(""); await galleryService.uploadImages(eventId, files, captions); setFiles([]); setCaptions([]); setNotice("Photos uploaded successfully"); await loadGallery(); }
    catch (err) { setError(err.message); } finally { setSaving(false); }
  };

  const deletePhoto = async (imageId) => {
    if (!window.confirm("Delete this photo?")) return;
    try { await galleryService.deleteImage(eventId, imageId); setNotice("Photo deleted"); await loadGallery(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div className="min-h-full bg-slate-50 p-4 dark:bg-slate-950 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600 p-6 text-white shadow-xl sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-black uppercase tracking-wider"><Images size={15}/> Event memories</div>
              <h1 className="text-3xl font-black sm:text-4xl">Gallery</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Keep every Nexora event's best moments in one beautiful place.</p>
            </div>
            <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white outline-none backdrop-blur placeholder:text-white [&>option]:text-slate-900">
              <option value="">Select event</option>
              {events.map((event) => <option key={event._id} value={event._id}>{event.title}</option>)}
            </select>
          </div>
        </section>

        {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</div>}
        {notice && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{notice}</div>}

        {selectedEvent && <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div><p className="text-xs font-black uppercase tracking-[.18em] text-blue-600">{selectedEvent.location || "Event"}</p><h2 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{selectedEvent.title}</h2></div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 dark:bg-white/5 dark:text-slate-300"><Image size={15}/> {images.length} photos</span>
          </div>
          {canManage && <div className="mt-5 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Gallery title" className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-white/5 dark:text-white" />
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description" className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-white/5 dark:text-white" />
            <button onClick={saveGallery} disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-50 dark:bg-white dark:text-slate-900"><Save size={16}/> Save</button>
          </div>}
        </div>}

        {canManage && eventId && <section className="rounded-3xl border border-dashed border-blue-300 bg-blue-50/70 p-5 dark:border-blue-400/20 dark:bg-blue-400/5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div><h3 className="font-black text-slate-900 dark:text-white">Upload event photos</h3><p className="mt-1 text-sm text-slate-500">JPG, PNG or WEBP · up to 8 MB each · maximum 20 at once.</p></div>
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-black text-white hover:bg-blue-700"><Upload size={17}/> Choose photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFiles} className="hidden"/></label>
          </div>
          {files.length > 0 && <div className="mt-4 space-y-2">{files.map((file, i) => <div key={`${file.name}-${i}`} className="flex items-center gap-3 rounded-2xl bg-white p-3 dark:bg-slate-900"><span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700 dark:text-slate-200">{file.name}</span><input value={captions[i] || ""} onChange={(e) => setCaptions((prev) => prev.map((x, idx) => idx === i ? e.target.value : x))} placeholder="Caption (optional)" className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/5 dark:text-white"/></div>)}<button onClick={upload} disabled={saving} className="mt-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-black text-white disabled:opacity-50">{saving ? "Uploading…" : `Upload ${files.length} photo${files.length > 1 ? "s" : ""}`}</button></div>}
        </section>}

        {loading ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4"><div className="h-56 animate-pulse rounded-3xl bg-slate-200 dark:bg-white/5"/><div className="h-56 animate-pulse rounded-3xl bg-slate-200 dark:bg-white/5"/><div className="h-56 animate-pulse rounded-3xl bg-slate-200 dark:bg-white/5"/></div> : images.length === 0 ? <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-white/10 dark:bg-slate-900"><Images className="mx-auto text-slate-300" size={48}/><h3 className="mt-4 text-xl font-black text-slate-900 dark:text-white">No photos yet</h3><p className="mt-2 text-sm text-slate-500">{canManage ? "Upload the first memories from this event." : "Photos will appear here when the organizer publishes them."}</p></div> : <div className="columns-2 gap-3 md:columns-3 lg:columns-4">{images.map((image, index) => <article key={image._id} className="group mb-3 break-inside-avoid overflow-hidden rounded-3xl bg-white shadow-sm dark:bg-slate-900"><button onClick={() => setLightbox(index)} className="relative block w-full text-left"><img src={assetUrl(image.imageUrl)} alt={image.caption || "Event memory"} loading="lazy" className="w-full object-cover transition duration-500 group-hover:scale-[1.02]"/><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 opacity-0 transition group-hover:opacity-100"><p className="text-sm font-bold text-white">{image.caption || "Event memory"}</p></div></button>{canManage && <div className="flex justify-end p-2"><button onClick={() => deletePhoto(image._id)} className="rounded-xl p-2 text-rose-500 hover:bg-rose-50" title="Delete photo"><Trash2 size={16}/></button></div>}</article>)}</div>}

        {lightbox !== null && images[lightbox] && <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/90 p-4" onClick={() => setLightbox(null)}><button onClick={() => setLightbox(null)} className="absolute right-5 top-5 rounded-full bg-white/10 p-3 text-white"><X/></button><button onClick={(e) => {e.stopPropagation(); setLightbox((lightbox - 1 + images.length) % images.length)}} className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white"><ChevronLeft/></button><img src={assetUrl(images[lightbox].imageUrl)} alt={images[lightbox].caption || "Event memory"} className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain" onClick={(e) => e.stopPropagation()}/><button onClick={(e) => {e.stopPropagation(); setLightbox((lightbox + 1) % images.length)}} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white"><ChevronRight/></button></div>}
      </div>
    </div>
  );
};

export default GalleryPage;
