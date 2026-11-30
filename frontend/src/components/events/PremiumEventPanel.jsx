import { useCallback, useEffect, useState } from "react";
import { premiumService } from "../../services";

export default function PremiumEventPanel({
  event,
  user,
  isRegistered,
}) {
  const [summary, setSummary] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [qr, setQr] = useState(null);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const owner =
    user &&
    (user.role === "admin" ||
      String(event.createdBy?._id || event.createdBy) ===
        String(user.id));

  // =========================================================
  // LOAD DATA
  // =========================================================

  const load = useCallback(async () => {
    if (!event?._id) return;

    try {
      setLoading(true);

      const [attendanceData, feedbackData, commentsData] =
        await Promise.all([
          premiumService.attendanceSummary(event._id),
          premiumService.feedbackSummary(event._id),
          premiumService.comments(event._id),
        ]);

      setSummary(attendanceData || null);
      setFeedback(feedbackData || null);
      setComments(
        Array.isArray(commentsData)
          ? commentsData
          : []
      );
    } catch (error) {
      console.error(
        "Premium Event Panel Error:",
        error
      );

      setMessage(
        error?.message ||
          "Unable to load event information."
      );
    } finally {
      setLoading(false);
    }
  }, [event?._id]);

  useEffect(() => {
    load();
  }, [load]);

  // =========================================================
  // START ATTENDANCE
  // =========================================================

  const start = async () => {
    try {
      setMessage("");

      const result =
        await premiumService.startAttendance(
          event._id
        );

      setQr(result);

      setMessage(
        "Live QR generated successfully. It expires in 5 minutes."
      );
    } catch (error) {
      setMessage(
        error?.message ||
          "Unable to generate attendance QR."
      );
    }
  };

  // =========================================================
  // SUBMIT FEEDBACK
  // =========================================================

  const submitFeedback = async () => {
    if (!rating) {
      setMessage("Please select a rating.");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");

      await premiumService.feedback(
        event._id,
        {
          rating,
          comment: review.trim(),
        }
      );

      setReview("");
      setRating(5);

      setMessage(
        "Feedback submitted successfully. +5 XP"
      );

      // IMPORTANT:
      // Reload feedback immediately so the new
      // review appears without refreshing the page.
      await load();
    } catch (error) {
      setMessage(
        error?.message ||
          "Unable to submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================
  // ADD COMMENT
  // =========================================================

  const add = async () => {
    if (!comment.trim()) return;

    try {
      const newComment =
        await premiumService.addComment(
          event._id,
          comment.trim()
        );

      setComments((current) => [
        ...current,
        newComment,
      ]);

      setComment("");
    } catch (error) {
      setMessage(
        error?.message ||
          "Unable to add comment."
      );
    }
  };

  // =========================================================
  // STAR DISPLAY
  // =========================================================

  const renderStars = (value) => {
    const ratingValue = Number(value) || 0;

    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={
              star <= ratingValue
                ? "text-amber-400"
                : "text-slate-300"
            }
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {[1, 2, 3].map((item) => (
          <section
            key={item}
            className={`nx-card animate-pulse p-6 ${
              item === 3
                ? "lg:col-span-2"
                : ""
            }`}
          >
            <div className="h-4 w-32 rounded bg-slate-200" />

            <div className="mt-3 h-7 w-56 rounded bg-slate-200" />

            <div className="mt-6 h-24 rounded-2xl bg-slate-100" />
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">

      {/* =====================================================
          ATTENDANCE
      ====================================================== */}

      <section className="nx-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="nx-section-label">
              Smart attendance
            </p>

            <h3 className="nx-section-title">
              Live QR check-in
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Track event participation using a secure
              live QR code.
            </p>
          </div>

          {summary && (
            <span className="nx-chip bg-emerald-50 text-emerald-700">
              {summary.attendanceRate ?? 0}% present
            </span>
          )}
        </div>

        {owner && (
          <button
            type="button"
            onClick={start}
            className="nx-btn-primary mt-5"
          >
            📷 Start / Refresh QR
          </button>
        )}

        {qr && (
          <div className="mt-5 rounded-3xl bg-slate-950 p-5 text-center">
            <img
              src={qr.qrImage}
              alt="Live NEXORA attendance QR"
              className="mx-auto h-72 w-72 rounded-2xl bg-white p-2"
            />

            <p className="mt-3 text-xs font-bold text-slate-300">
              Expires{" "}
              {qr.expiresAt
                ? new Date(
                    qr.expiresAt
                  ).toLocaleTimeString()
                : "soon"}
            </p>
          </div>
        )}

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-slate-50 p-4 text-center">
            <b className="text-xl text-slate-900">
              {summary?.registered ??
                event.participantCount ??
                0}
            </b>

            <span className="mt-1 block text-xs font-medium text-slate-500">
              Registered
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 text-center">
            <b className="text-xl text-slate-900">
              {summary?.attended ?? 0}
            </b>

            <span className="mt-1 block text-xs font-medium text-slate-500">
              Present
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 text-center">
            <b className="text-xl text-slate-900">
              {summary?.attendanceRate ?? 0}%
            </b>

            <span className="mt-1 block text-xs font-medium text-slate-500">
              Rate
            </span>
          </div>
        </div>

        {isRegistered && (
          <p className="mt-4 text-sm font-bold text-indigo-700">
            📱 Student?{" "}
            <a
              className="underline hover:text-indigo-900"
              href="/attendance"
            >
              Open QR scanner
            </a>
          </p>
        )}
      </section>

      {/* =====================================================
          FEEDBACK ANALYTICS
      ====================================================== */}

      <section className="nx-card p-6">
        <p className="nx-section-label">
          Event intelligence
        </p>

        <h3 className="nx-section-title">
          Feedback analytics
        </h3>

        <div className="mt-5 flex items-center gap-5">
          <div className="text-5xl font-black text-amber-500">
            {feedback?.average ?? "—"}
          </div>

          <div>
            <div className="text-xl text-amber-500">
              ★★★★★
            </div>

            <p className="text-xs font-medium text-slate-500">
              {feedback?.count ?? 0} responses
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-bold">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            {feedback?.sentiments?.positive ?? 0}

            <span className="block font-medium">
              Positive
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-slate-600">
            {feedback?.sentiments?.neutral ?? 0}

            <span className="block font-medium">
              Neutral
            </span>
          </div>

          <div className="rounded-xl bg-rose-50 p-3 text-rose-700">
            {feedback?.sentiments?.negative ?? 0}

            <span className="block font-medium">
              Negative
            </span>
          </div>
        </div>

        {/* FEEDBACK FORM */}

        {isRegistered && !owner && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-sm font-black text-slate-900">
              Rate this event
            </p>

            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() =>
                      setRating(number)
                    }
                    className={`text-2xl transition-transform hover:scale-110 ${
                      number <= rating
                        ? "text-amber-400"
                        : "text-slate-300"
                    }`}
                  >
                    ★
                  </button>
                )
              )}
            </div>

            <textarea
              value={review}
              onChange={(e) =>
                setReview(e.target.value)
              }
              className="nx-input mt-3 min-h-24 w-full resize-none"
              placeholder="What was useful? What should improve?"
              maxLength={1000}
            />

            <div className="mt-1 text-right text-xs text-slate-400">
              {review.length}/1000
            </div>

            <button
              type="button"
              onClick={submitFeedback}
              disabled={submitting}
              className="nx-btn-secondary mt-3 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Submitting..."
                : "Submit Feedback"}
            </button>
          </div>
        )}
      </section>

      {/* =====================================================
          ACTUAL FEEDBACK / REVIEWS
      ====================================================== */}

      <section className="nx-card p-6 lg:col-span-2">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="nx-section-label">
              Participant voice
            </p>

            <h3 className="nx-section-title">
              Event Reviews
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Feedback submitted by event participants.
            </p>
          </div>

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            {feedback?.feedback?.length ?? 0}{" "}
            {(feedback?.feedback?.length ?? 0) === 1
              ? "Review"
              : "Reviews"}
          </span>
        </div>

        {feedback?.feedback?.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {feedback.feedback.map(
              (item) => {
                const feedbackUser =
                  item.userId;

                const firstName =
                  feedbackUser?.firstName ||
                  "";

                const lastName =
                  feedbackUser?.lastName ||
                  "";

                const name =
                  `${firstName} ${lastName}`.trim() ||
                  "Participant";

                const initial =
                  name
                    .charAt(0)
                    .toUpperCase();

                return (
                  <article
                    key={item._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {/* Avatar */}

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-black text-indigo-700">
                          {initial}
                        </div>

                        <div>
                          <p className="font-bold text-slate-900">
                            {name}
                          </p>

                          <div className="mt-0.5">
                            {renderStars(
                              item.rating
                            )}
                          </div>
                        </div>
                      </div>

                      {item.createdAt && (
                        <span className="shrink-0 text-xs text-slate-400">
                          {new Date(
                            item.createdAt
                          ).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </span>
                      )}
                    </div>

                    {/* Review */}

                    {item.comment ? (
                      <div className="mt-4 rounded-xl bg-slate-50 p-4">
                        <p className="text-sm leading-6 text-slate-600">
                          “{item.comment}”
                        </p>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm italic text-slate-400">
                        No written review.
                      </p>
                    )}

                    {/* Sentiment */}

                    <div className="mt-3">
                      {item.sentiment ===
                        "positive" && (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          Positive
                        </span>
                      )}

                      {item.sentiment ===
                        "neutral" && (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                          Neutral
                        </span>
                      )}

                      {item.sentiment ===
                        "negative" && (
                        <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                          Negative
                        </span>
                      )}
                    </div>
                  </article>
                );
              }
            )}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <div className="text-4xl">
              💬
            </div>

            <h4 className="mt-3 font-bold text-slate-800">
              No reviews yet
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              Participant feedback will appear here
              after someone submits a review.
            </p>
          </div>
        )}
      </section>

      {/* =====================================================
          DISCUSSION
      ====================================================== */}

      <section className="nx-card p-6 lg:col-span-2">
        <div className="flex items-end justify-between">
          <div>
            <p className="nx-section-label">
              Community
            </p>

            <h3 className="nx-section-title">
              Event Discussion
            </h3>
          </div>

          <span className="text-xs font-bold text-slate-400">
            {comments.length} posts
          </span>
        </div>

        <div className="mt-5 flex gap-3">
          <input
            value={comment}
            onChange={(e) =>
              setComment(e.target.value)
            }
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey
              ) {
                e.preventDefault();
                add();
              }
            }}
            className="nx-input flex-1"
            placeholder="Ask a question or share something useful…"
          />

          <button
            type="button"
            onClick={add}
            disabled={!comment.trim()}
            className="nx-btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Post
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {comments.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <b className="text-slate-900">
                  {item.userId?.firstName ||
                    "User"}{" "}
                  {item.userId?.lastName || ""}
                </b>

                {item.createdAt && (
                  <span className="text-xs text-slate-400">
                    {new Date(
                      item.createdAt
                    ).toLocaleString()}
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {item.body}
              </p>
            </div>
          ))}

          {!comments.length && (
            <p className="rounded-2xl bg-slate-50 p-5 text-center text-sm text-slate-500">
              No questions yet. Start the discussion.
            </p>
          )}
        </div>
      </section>

      {/* =====================================================
          MESSAGE
      ====================================================== */}

      {message && (
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between rounded-xl bg-indigo-50 p-4 text-sm font-bold text-indigo-700">
            <span>{message}</span>

            <button
              type="button"
              onClick={() => setMessage("")}
              className="ml-4 text-indigo-400 hover:text-indigo-700"
              aria-label="Close message"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}