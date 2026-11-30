import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Camera,
  Check,
  ExternalLink,
  Globe,
  Link as LinkIcon,
  Mail,
  Pencil,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
  GraduationCap,
  BriefcaseBusiness,
  Phone,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context";
import { authService } from "../services";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8011"
)
  .replace(/\/api\/?$/, "")
  .replace(/\/+$/, "");

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  college: "",
  interests: "",
  bio: "",
  phone: "",
  website: "",
  linkedin: "",
  github: "",
  skills: "",
};

const cn = (...classes) => classes.filter(Boolean).join(" ");

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const normalizeUrl = (value) => {
  const trimmed = value?.trim();
  if (!trimmed) return "";

  const url = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return "";
    return parsed.href;
  } catch {
    return "";
  }
};

const splitList = (value) =>
  [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-400 dark:focus:ring-indigo-400/10";

const cardClass =
  "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

function Field({
  label,
  icon: Icon,
  hint,
  error,
  className,
  ...props
}) {
  const id = props.id || props.name;

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
      >
        {Icon && <Icon size={15} className="text-slate-400" />}
        {label}
        {props.required && (
          <span className="text-rose-500" aria-label="required">
            *
          </span>
        )}
      </label>

      <input
        {...props}
        id={id}
        className={cn(
          inputClass,
          error && "border-rose-400 focus:border-rose-500",
        )}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
      />

      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-600">
          {error}
        </p>
      )}

      {!error && hint && (
        <p
          id={`${id}-hint`}
          className="mt-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          {hint}
        </p>
      )}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
        <Icon size={19} />
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function Chip({ children }) {
  if (!children) return null;

  return (
    <span className="inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300">
      {children}
    </span>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
      <span className="text-sm text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <span className="max-w-[65%] break-words text-right text-sm font-semibold text-slate-800 dark:text-slate-200">
        {value || "Not provided"}
      </span>
    </div>
  );
}

function SocialLink({ href, icon: Icon, label }) {
  if (!href) return null;

  const safeUrl = normalizeUrl(href);
  if (!safeUrl) return null;

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/60 dark:border-slate-800 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/5"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-indigo-100 group-hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-indigo-500/20 dark:group-hover:text-indigo-300">
        <Icon size={17} />
      </span>

      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>

      <ExternalLink
        size={14}
        className="shrink-0 text-slate-400 transition group-hover:text-indigo-500"
      />
    </a>
  );
}

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const previewRef = useRef(null);
  const messageTimerRef = useRef(null);
  const requestRef = useRef(false);

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);
  const [preview, setPreview] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [message, setMessage] = useState(null);
  const [errors, setErrors] = useState({});

  const showMessage = useCallback((type, text) => {
    if (messageTimerRef.current) {
      clearTimeout(messageTimerRef.current);
    }

    setMessage({ type, text });

    messageTimerRef.current = setTimeout(() => {
      setMessage(null);
      messageTimerRef.current = null;
    }, 4500);
  }, []);

  const revokePreview = useCallback(() => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPreview(null);
  }, []);

  const populateForm = useCallback((userData) => {
    setForm({
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      college: userData.college || "",
      interests: (userData.interests || []).join(", "),
      bio: userData.profile?.bio || "",
      phone: userData.profile?.phone || "",
      website: userData.profile?.website || "",
      linkedin: userData.profile?.linkedin || "",
      github: userData.profile?.github || "",
      skills: (userData.profile?.skills || []).join(", "),
    });
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }

    let active = true;

    const loadProfile = async () => {
      setLoading(true);

      try {
        const response = await authService.getCurrentUser();
        if (!active) return;

        const userData = response.user;
        setProfile(userData);
        populateForm(userData);
      } catch (error) {
        if (active) {
          showMessage("error", getErrorMessage(error));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [user, navigate, populateForm, showMessage]);

  useEffect(
    () => () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
      }

      if (messageTimerRef.current) {
        clearTimeout(messageTimerRef.current);
      }
    },
    [],
  );

  const initials = useMemo(
    () =>
      `${profile?.firstName?.[0] || ""}${
        profile?.lastName?.[0] || ""
      }`.toUpperCase() || "U",
    [profile?.firstName, profile?.lastName],
  );

  const imageUrl = useMemo(() => {
    if (!profile?.photo || removePhoto) return null;

    if (/^https?:\/\//i.test(profile.photo)) {
      return profile.photo;
    }

    const path = profile.photo.startsWith("/")
      ? profile.photo
      : `/${profile.photo}`;

    return `${API_BASE_URL}${path}`;
  }, [profile?.photo, removePhoto]);

  const displayPhoto = preview || imageUrl;

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));

    setErrors((current) => {
      if (!current[key]) return current;
      return { ...current, [key]: "" };
    });
  };

  const clearPhotoSelection = () => {
    setSelected(null);
    revokePreview();

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const choosePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("error", "Please choose a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      showMessage("error", "Profile photo must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    revokePreview();

    const objectUrl = URL.createObjectURL(file);
    previewRef.current = objectUrl;

    setSelected(file);
    setPreview(objectUrl);
    setRemovePhoto(false);
    setMessage(null);
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    }

    if (!form.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    }

    if (!form.college.trim()) {
      nextErrors.college = "College name is required.";
    }

    if (form.bio.length > 500) {
      nextErrors.bio = "Bio cannot exceed 500 characters.";
    }

    for (const key of ["website", "linkedin", "github"]) {
      if (form[key].trim() && !normalizeUrl(form[key])) {
        nextErrors[key] = "Enter a valid website URL.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const cancelEditing = () => {
    if (profile) populateForm(profile);

    clearPhotoSelection();
    setRemovePhoto(false);
    setErrors({});
    setEditing(false);
    setMessage(null);
  };

  const save = async (event) => {
    event.preventDefault();

    if (requestRef.current || saving) return;
    if (!validateForm()) {
      showMessage("error", "Please correct the highlighted fields.");
      return;
    }

    requestRef.current = true;
    setSaving(true);

    try {
      const data = new FormData();

      data.append("firstName", form.firstName.trim());
      data.append("lastName", form.lastName.trim());
      data.append("college", form.college.trim());

      splitList(form.interests).forEach((item) => {
        data.append("interests", item);
      });

      data.append(
        "profile",
        JSON.stringify({
          bio: form.bio.trim(),
          phone: form.phone.trim(),
          website: normalizeUrl(form.website),
          linkedin: normalizeUrl(form.linkedin),
          github: normalizeUrl(form.github),
          skills: splitList(form.skills),
        }),
      );

      if (selected) {
        data.append("photo", selected);
      }

      if (removePhoto) {
        data.append("removePhoto", "true");
      }

      const response = await authService.updateProfile(data);
      const updatedUser = response.user;

      setProfile(updatedUser);
      setUser(updatedUser);
      populateForm(updatedUser);

      clearPhotoSelection();
      setRemovePhoto(false);
      setEditing(false);
      setErrors({});

      showMessage("success", "Your profile has been updated successfully.");
    } catch (error) {
      showMessage("error", getErrorMessage(error));
    } finally {
      requestRef.current = false;
      setSaving(false);
    }
  };

  if (!user || loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <LoaderCircle
          size={36}
          className="animate-spin text-indigo-600"
          aria-label="Loading profile"
        />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10">
          <X size={25} />
        </div>

        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
          Unable to load your profile
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Please try again. If the problem continues, sign in again.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const allTags = [
    ...(profile.profile?.skills || []),
    ...(profile.interests || []),
  ];

  return (
    <main className="nx-page min-h-screen pb-12">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              YOUR ACCOUNT
            </p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              My Profile
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Manage your identity, professional details, and connections.
            </p>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={() => {
                populateForm(profile);
                setEditing(true);
                setMessage(null);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20"
            >
              <Pencil size={16} />
              Edit Profile
            </button>
          )}
        </div>

        {/* Profile header */}
        <section className={`${cardClass} overflow-hidden`}>
          <div className="relative h-36 overflow-hidden bg-gradient-to-r from-indigo-700 via-violet-600 to-cyan-500 sm:h-44">
            <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-white/10 blur-2xl" />

            <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md sm:left-8">
              <Sparkles size={14} />
              Campus profile
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end">
                <div className="relative -mt-14 shrink-0 sm:-mt-16">
                  <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border-4 border-white bg-indigo-50 text-3xl font-black text-indigo-700 shadow-xl dark:border-slate-900 dark:bg-slate-800 dark:text-indigo-300 sm:h-32 sm:w-32">
                    {displayPhoto ? (
                      <img
                        src={displayPhoto}
                        alt={`${profile.firstName} ${profile.lastName}`}
                        className="h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span>{initials || <UserRound size={34} />}</span>
                    )}
                  </div>

                  {editing && (
                    <button
                      type="button"
                      onClick={() => inputRef.current?.click()}
                      aria-label="Change profile photo"
                      className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-indigo-600 text-white shadow-lg transition hover:bg-indigo-700 dark:border-slate-900"
                    >
                      <Camera size={17} />
                    </button>
                  )}

                  <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={choosePhoto}
                  />
                </div>

                <div className="min-w-0 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-words text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                      {profile.firstName} {profile.lastName}
                    </h2>

                    <ShieldCheck
                      size={20}
                      className="shrink-0 text-indigo-500"
                      aria-label="Account profile"
                    />
                  </div>

                  <p className="mt-1 break-all text-sm text-slate-500 dark:text-slate-400">
                    {profile.email}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Chip>{profile.role || "Member"}</Chip>
                    {profile.college && <Chip>{profile.college}</Chip>}
                  </div>
                </div>
              </div>

              {editing && (
                <div className="flex flex-wrap gap-2 sm:pb-1">
                  {profile.photo && (
                    <button
                      type="button"
                      onClick={() => {
                        if (removePhoto) {
                          setRemovePhoto(false);
                        } else {
                          clearPhotoSelection();
                          setRemovePhoto(true);
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:hover:bg-rose-950/20"
                    >
                      <Trash2 size={15} />
                      {removePhoto ? "Keep photo" : "Remove photo"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Camera size={15} />
                    Choose photo
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Feedback */}
        {message && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium",
              message.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300",
            )}
          >
            {message.type === "success" ? (
              <Check size={18} className="mt-0.5 shrink-0" />
            ) : (
              <X size={18} className="mt-0.5 shrink-0" />
            )}
            <span>{message.text}</span>
            <button
              type="button"
              onClick={() => setMessage(null)}
              aria-label="Dismiss message"
              className="ml-auto shrink-0 opacity-70 hover:opacity-100"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Edit mode */}
        {editing ? (
          <form
            onSubmit={save}
            noValidate
            className="mt-6 grid items-start gap-6 lg:grid-cols-3"
          >
            <section className={`${cardClass} p-5 sm:p-7 lg:col-span-2`}>
              <SectionTitle
                icon={UserRound}
                title="Professional information"
                description="Keep your campus identity and career details up to date."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="First name"
                  name="firstName"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                  error={errors.firstName}
                  required
                />

                <Field
                  label="Last name"
                  name="lastName"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                  error={errors.lastName}
                  required
                />

                <Field
                  label="College / Institution"
                  name="college"
                  icon={GraduationCap}
                  value={form.college}
                  onChange={(e) => updateField("college", e.target.value)}
                  error={errors.college}
                  required
                  className="sm:col-span-2"
                />

                <Field
                  label="Phone number"
                  name="phone"
                  icon={Phone}
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="+91..."
                />

                <Field
                  label="Website"
                  name="website"
                  icon={Globe}
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  placeholder="https://example.com"
                  error={errors.website}
                />

                <Field
                  label="LinkedIn profile"
                  name="linkedin"
                  icon={LinkIcon}
                  value={form.linkedin}
                  onChange={(e) => updateField("linkedin", e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  error={errors.linkedin}
                />

                <Field
                  label="GitHub profile"
                  name="github"
                icon={LinkIcon}
                  value={form.github}
                  onChange={(e) => updateField("github", e.target.value)}
                  placeholder="https://github.com/..."
                  error={errors.github}
                />

                <Field
                  label="Skills"
                  name="skills"
                  icon={BriefcaseBusiness}
                  value={form.skills}
                  onChange={(e) => updateField("skills", e.target.value)}
                  placeholder="React, Node.js, UI/UX"
                  hint="Separate multiple skills with commas."
                  className="sm:col-span-2"
                />
              </div>

              <div className="mt-6">
                <label
                  htmlFor="bio"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  About you
                </label>

                <textarea
                  id="bio"
                  name="bio"
                  value={form.bio}
                  onChange={(e) => updateField("bio", e.target.value)}
                  maxLength={500}
                  rows={5}
                  placeholder="Tell your campus community about your goals, interests, and experience..."
                  className={cn(
                    inputClass,
                    "resize-y leading-6",
                    errors.bio && "border-rose-400",
                  )}
                  aria-invalid={Boolean(errors.bio)}
                  aria-describedby="bio-count"
                />

                <div className="mt-2 flex justify-between gap-3">
                  {errors.bio ? (
                    <p className="text-xs text-rose-600">{errors.bio}</p>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Make a strong first impression.
                    </p>
                  )}

                  <span
                    id="bio-count"
                    className={cn(
                      "shrink-0 text-xs tabular-nums",
                      form.bio.length >= 500
                        ? "text-rose-500"
                        : "text-slate-400",
                    )}
                  >
                    {form.bio.length}/500
                  </span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? "Saving changes..." : "Save changes"}
                </button>
              </div>
            </section>

            <aside className="space-y-6">
              <section className={`${cardClass} p-5`}>
                <SectionTitle
                  icon={Camera}
                  title="Profile photo"
                  description="Use a clear, professional image. Maximum size: 5 MB."
                />

                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center dark:border-slate-700">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    <Camera size={25} />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {selected ? selected.name : "Personalize your profile"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    JPG, PNG, WebP, or another supported image format.
                  </p>

                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-4 w-full rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-400/30 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                  >
                    Browse files
                  </button>
                </div>
              </section>

              <section className={`${cardClass} p-5`}>
                <SectionTitle
                  icon={Sparkles}
                  title="Interests"
                  description="Help personalize event discovery and campus recommendations."
                />

                <label
                  htmlFor="interests"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Your interests
                </label>

                <textarea
                  id="interests"
                  name="interests"
                  value={form.interests}
                  onChange={(e) => updateField("interests", e.target.value)}
                  rows={4}
                  placeholder="AI, sports, design, entrepreneurship..."
                  className={cn(inputClass, "resize-y")}
                />

                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Separate each interest with a comma.
                </p>
              </section>

              <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-5 dark:border-indigo-500/20 dark:from-indigo-500/10 dark:to-violet-500/5">
                <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                  <ShieldCheck size={19} />
                  <h3 className="text-sm font-bold">Profile tip</h3>
                </div>

                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  Add your skills, interests, and professional links to help
                  your campus community learn more about you.
                </p>
              </section>
            </aside>
          </form>
        ) : (
          /* Read-only mode */
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
            <section className={`${cardClass} p-5 sm:p-7 lg:col-span-2`}>
              <SectionTitle
                icon={Sparkles}
                title={`About ${profile.firstName}`}
                description="A snapshot of your background and interests."
              />

              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600 dark:text-slate-300">
                {profile.profile?.bio ||
                  "Your story starts here. Add a short professional bio to introduce yourself to your campus community."}
              </p>

              <div className="my-7 border-t border-slate-100 dark:border-slate-800" />

              <SectionTitle
                icon={BriefcaseBusiness}
                title="Skills & interests"
                description="Your strengths, interests, and areas of expertise."
              />

              {allTags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {allTags.map((item, index) => (
                    <Chip key={`${item}-${index}`}>{item}</Chip>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 px-4 py-7 text-center dark:border-slate-700">
                  <Sparkles
                    size={24}
                    className="mx-auto text-slate-400"
                  />
                  <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    No skills or interests yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Add your skills and interests to personalize your profile.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="mt-3 text-sm font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                  >
                    Complete profile
                  </button>
                </div>
              )}

              <div className="my-7 border-t border-slate-100 dark:border-slate-800" />

              <SectionTitle
                icon={GraduationCap}
                title="Education"
                description="Your campus affiliation."
              />

              <div className="flex items-start gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400">
                  <GraduationCap size={22} />
                </div>

                <div className="min-w-0">
                  <h3 className="break-words text-sm font-bold text-slate-900 dark:text-white">
                    {profile.college || "College not provided"}
                  </h3>
                  <p className="mt-1 text-sm capitalize text-slate-500 dark:text-slate-400">
                    {profile.role || "Member"}
                  </p>
                </div>
              </div>
            </section>

            <aside className="space-y-6">
              <section className={`${cardClass} p-5`}>
                <SectionTitle
                  icon={LinkIcon}
                  title="Contact & links"
                  description="Ways to connect with you."
                />

                <div className="space-y-3">
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/60 dark:border-slate-800 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/5"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <Mail size={17} />
                      </span>
                      <span className="min-w-0 flex-1 break-all text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {profile.email}
                      </span>
                    </a>
                  )}

                  {profile.profile?.phone && (
                    <a
                      href={`tel:${profile.profile.phone}`}
                      className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/60 dark:border-slate-800 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/5"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <Phone size={17} />
                      </span>
                      <span className="min-w-0 flex-1 break-all text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {profile.profile.phone}
                      </span>
                    </a>
                  )}

                  <SocialLink
                    href={profile.profile?.website}
                    icon={Globe}
                    label="Personal website"
                  />

                  <SocialLink
                    href={profile.profile?.linkedin}
                    icon={LinkIcon}
                    label="LinkedIn"
                  />
<SocialLink
  icon={LinkIcon}
  label="GitHub"
  href={profile.github}
/>
                  {!profile.email &&
                    !profile.profile?.phone &&
                    !profile.profile?.website &&
                    !profile.profile?.linkedin &&
                    !profile.profile?.github && (
                      <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                        No contact details have been added yet.
                      </p>
                    )}
                </div>
              </section>

              <section className={`${cardClass} p-5`}>
                <SectionTitle
                  icon={ShieldCheck}
                  title="Account details"
                  description="Your campus account information."
                />

                <InfoRow label="Account role" value={profile.role} />
                <InfoRow label="College" value={profile.college} />
                <InfoRow label="Email" value={profile.email} />
              </section>

              <section className="rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-700 p-5 text-white shadow-lg shadow-indigo-600/15">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                  <Sparkles size={20} />
                </div>

                <h3 className="mt-4 text-lg font-bold">
                  Make your profile stand out
                </h3>

                <p className="mt-2 text-sm leading-6 text-indigo-100">
                  Keep your details current and showcase your skills to your
                  campus community.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    populateForm(profile);
                    setEditing(true);
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                >
                  <Pencil size={15} />
                  Update profile
                </button>
              </section>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}