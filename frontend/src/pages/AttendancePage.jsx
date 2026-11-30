
import { useCallback, useEffect, useRef, useState } from "react";
import { premiumService } from "../services";
import {
  queueAttendance,
  flushAttendance,
} from "../services/offlineQueue";

const AttendancePage = () => {
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  const video = useRef(null);
  const stream = useRef(null);
  const animationFrame = useRef(null);
  const scanningRef = useRef(false);
  const processingRef = useRef(false);

  // --------------------------------------------------
  // STOP CAMERA
  // --------------------------------------------------

  const stop = useCallback(() => {
    scanningRef.current = false;
    processingRef.current = false;

    if (animationFrame.current) {
      cancelAnimationFrame(animationFrame.current);
      animationFrame.current = null;
    }

    if (stream.current) {
      stream.current.getTracks().forEach((track) => track.stop());
      stream.current = null;
    }

    if (video.current) {
      video.current.srcObject = null;
    }

    setScanning(false);
    setCameraReady(false);
  }, []);

  // --------------------------------------------------
  // ATTENDANCE CHECK
  // --------------------------------------------------

  const check = useCallback(async (attendanceToken = token) => {
    const cleanToken = String(attendanceToken || "").trim();

    if (!cleanToken) {
      setMessage("Please enter a valid attendance token.");
      setMessageType("error");
      return;
    }

    if (submitting) return;

    setSubmitting(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await premiumService.checkIn(cleanToken);

      setMessage(
        response?.message || "Attendance marked successfully!"
      );
      setMessageType("success");
      setToken("");
    } catch (error) {
      if (!navigator.onLine) {
        try {
          await queueAttendance(cleanToken);

          setMessage(
            "You are offline. Your attendance has been queued and will sync automatically when internet returns."
          );
          setMessageType("offline");
          setToken("");
        } catch (queueError) {
          setMessage(
            queueError?.message ||
              "Unable to save attendance offline. Please try again."
          );
          setMessageType("error");
        }
      } else {
        setMessage(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to mark attendance. Please try again."
        );
        setMessageType("error");
      }
    } finally {
      setSubmitting(false);
    }
  }, [token, submitting]);

  // --------------------------------------------------
  // OFFLINE AUTO SYNC
  // --------------------------------------------------

  useEffect(() => {
    const syncAttendance = async () => {
      if (!navigator.onLine) return;

      try {
        await flushAttendance(async (attendanceToken) => {
          await premiumService.checkIn(attendanceToken);
        });
      } catch (error) {
        console.error("Attendance sync failed:", error);
      }
    };

    window.addEventListener("online", syncAttendance);

    syncAttendance();

    return () => {
      window.removeEventListener("online", syncAttendance);
    };
  }, []);

  // --------------------------------------------------
  // QR SCANNER
  // --------------------------------------------------

  const scan = async () => {
    if (!("BarcodeDetector" in window)) {
      setMessage(
        "QR scanning is not supported in this browser. Please paste the attendance token instead."
      );
      setMessageType("error");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage("Camera access is unavailable. Please use HTTPS or localhost.");
      setMessageType("error");
      return;
    }

    try {
      setMessage("");
      setMessageType("");

      const detector = new window.BarcodeDetector({
        formats: ["qr_code"],
      });

      scanningRef.current = true;
      setScanning(true);

      const cameraStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "environment" },
        },
      });

      if (!scanningRef.current) {
        cameraStream.getTracks().forEach((track) => track.stop());
        return;
      }

      stream.current = cameraStream;

      if (!video.current) {
        stop();
        return;
      }

      video.current.srcObject = cameraStream;
      await video.current.play();

      setCameraReady(true);

      const scanFrame = async () => {
        if (
          !scanningRef.current ||
          !video.current ||
          processingRef.current
        ) {
          return;
        }

        try {
          if (video.current.readyState >= 2) {
            const codes = await detector.detect(video.current);

            if (codes.length > 0) {
              processingRef.current = true;

              const rawValue = codes[0].rawValue;

              let attendanceToken = rawValue;

              try {
                const parsed = JSON.parse(rawValue);

                if (parsed?.token) {
                  attendanceToken = parsed.token;
                }
              } catch {
                // QR code contains a plain token.
              }

              stop();
              await check(attendanceToken);
              return;
            }
          }
        } catch (error) {
          console.error("QR detection error:", error);
        }

        if (scanningRef.current) {
          animationFrame.current = requestAnimationFrame(scanFrame);
        }
      };

      scanFrame();
    } catch (error) {
      console.error("Camera error:", error);

      stop();

      setMessage(
        error?.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access."
          : error?.name === "NotFoundError"
            ? "No camera found on this device."
            : error?.message || "Unable to access camera."
      );

      setMessageType("error");
    }
  };

  // --------------------------------------------------
  // CLEANUP
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      scanningRef.current = false;

      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }

      stream.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // --------------------------------------------------
  // MESSAGE STYLES
  // --------------------------------------------------

  const messageStyles = {
    success:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
    error:
      "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
    offline:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  };

  return (
    <div className="nx-page min-h-screen pb-16">

      {/* PAGE BACKGROUND */}

      <div className="relative overflow-hidden">

        <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl" />

        <div className="pointer-events-none absolute -right-32 top-40 h-96 w-96 rounded-full bg-violet-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8">

          {/* BREADCRUMB */}

          <div className="mb-7 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              Attendance
            </span>
          </div>

          {/* HERO SECTION */}

          <section className="relative mb-8 overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-7 text-white shadow-2xl shadow-indigo-950/20 sm:p-10">

            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />

            <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full border border-white/10" />

            <div className="absolute bottom-0 right-16 h-40 w-40 rounded-full bg-violet-500/20 blur-3xl" />

            <div className="relative z-10 max-w-2xl">

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-indigo-200 backdrop-blur-md">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                NEXORA SMART ATTENDANCE
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
                Your Presence,
                <span className="mt-1 block bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                  Digitally Verified.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-7 text-indigo-100/80 sm:text-base">
                Mark your event attendance instantly using a secure
                QR code or an attendance token. Fast, simple and
                hassle-free.
              </p>

              <div className="mt-7 flex flex-wrap gap-3 text-xs font-semibold">

                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 backdrop-blur">
                  <span>🔐</span>
                  Secure Verification
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 backdrop-blur">
                  <span>⚡</span>
                  Instant Check-in
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 backdrop-blur">
                  <span>📶</span>
                  Offline Support
                </div>

              </div>
            </div>

            <div className="absolute bottom-5 right-8 hidden opacity-20 sm:block">
              <svg
                viewBox="0 0 120 120"
                className="h-40 w-40"
                fill="none"
                stroke="white"
                strokeWidth="5"
              >
                <rect x="8" y="8" width="36" height="36" rx="5" />
                <rect x="76" y="8" width="36" height="36" rx="5" />
                <rect x="8" y="76" width="36" height="36" rx="5" />
                <path d="M18 18h16v16H18zM86 18h16v16H86zM18 86h16v16H18z" />
                <path d="M76 76h12v12H76zM100 76v12M76 100h12M96 96h16v16H96z" />
              </svg>
            </div>

          </section>

          {/* MAIN ATTENDANCE CARD */}

          <section className="nx-card overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">

            {/* CARD HEADER */}

            <div className="border-b border-slate-100 px-6 py-6 dark:border-slate-800 sm:px-8">

              <div className="flex items-center gap-4">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl text-white shadow-lg shadow-indigo-500/20">
                  📷
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                    Event Check-in
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Choose your preferred verification method.
                  </p>
                </div>

              </div>

            </div>

            <div className="p-6 sm:p-8">

              {/* CAMERA SCANNER */}

              <div className="mb-8">

                <div className="mb-4 flex items-center justify-between gap-3">

                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white">
                      Scan QR Code
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Point your camera towards the organizer's QR code.
                    </p>
                  </div>

                  <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-[10px] font-bold tracking-wider text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    METHOD 01
                  </span>

                </div>

                {/* SCANNER AREA */}

                <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 dark:border-slate-700">

                  {scanning ? (

                    <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-video">

                      <video
                        ref={video}
                        className="h-full w-full object-cover"
                        muted
                        playsInline
                      />

                      {/* SCANNER OVERLAY */}

                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">

                        <div className="relative h-56 w-56 max-h-[75%] max-w-[75%]">

                          <span className="absolute left-0 top-0 h-10 w-10 rounded-tl-2xl border-l-4 border-t-4 border-indigo-400" />

                          <span className="absolute right-0 top-0 h-10 w-10 rounded-tr-2xl border-r-4 border-t-4 border-indigo-400" />

                          <span className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-2xl border-b-4 border-l-4 border-indigo-400" />

                          <span className="absolute bottom-0 right-0 h-10 w-10 rounded-br-2xl border-b-4 border-r-4 border-indigo-400" />

                          <div className="absolute left-2 right-2 top-1/2 h-0.5 animate-pulse bg-indigo-400 shadow-[0_0_15px_4px_rgba(99,102,241,0.5)]" />

                        </div>

                      </div>

                      <div className="absolute bottom-4 left-0 right-0 text-center">
                        <span className="rounded-full bg-black/60 px-4 py-2 text-xs font-semibold text-white backdrop-blur">
                          {cameraReady
                            ? "Position QR code inside the frame"
                            : "Starting camera..."}
                        </span>
                      </div>

                    </div>

                  ) : (

                    <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">

                      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-indigo-400/20 bg-indigo-500/10 text-4xl shadow-inner">
                        <svg
                          className="h-10 w-10 text-indigo-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 7V5a2 2 0 0 1 2-2h2m10 0h2a2 2 0 0 1 2 2v2M3 17v2a2 2 0 0 0 2 2h2m10 0h2a2 2 0 0 0 2-2v-2M7 7h4v4H7zM13 7h4v4h-4zM7 13h4v4H7zM14 14h1m2 0h1m-4 3h4"
                          />
                        </svg>
                      </div>

                      <h4 className="text-lg font-bold text-white">
                        Ready to Scan?
                      </h4>

                      <p className="mt-2 max-w-xs text-sm leading-6 text-slate-400">
                        Activate your device camera and scan the live
                        attendance QR code.
                      </p>

                    </div>

                  )}

                </div>

                {/* CAMERA BUTTON */}

                <button
                  type="button"
                  onClick={scanning ? stop : scan}
                  disabled={submitting}
                  className={`mt-4 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl px-5 py-4 text-sm font-extrabold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
                    scanning
                      ? "bg-gradient-to-r from-rose-500 to-red-600 shadow-rose-500/20 hover:shadow-rose-500/30"
                      : "bg-gradient-to-r from-indigo-600 to-violet-600 shadow-indigo-500/20 hover:shadow-indigo-500/40"
                  }`}
                >
                  {scanning ? (
                    <>
                      <span>✕</span>
                      Stop Scanner
                    </>
                  ) : (
                    <>
                      <span className="text-lg">📸</span>
                      Open Camera & Scan QR
                    </>
                  )}
                </button>

              </div>

              {/* DIVIDER */}

              <div className="relative mb-8 flex items-center">

                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />

                <span className="mx-4 rounded-full bg-slate-100 px-4 py-2 text-[10px] font-extrabold tracking-[0.15em] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  OR ENTER MANUALLY
                </span>

                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />

              </div>

              {/* TOKEN INPUT */}

              <div>

                <div className="mb-4 flex items-center justify-between gap-3">

                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white">
                      Attendance Token
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Enter the token provided by your event organizer.
                    </p>
                  </div>

                  <span className="rounded-full bg-violet-50 px-3 py-1.5 text-[10px] font-bold tracking-wider text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                    METHOD 02
                  </span>

                </div>

                <div className="group relative">

                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">

                    <svg
                      className="h-5 w-5 text-slate-400 transition-colors group-focus-within:text-indigo-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 7a2 2 0 0 1 2 2m-2-2a2 2 0 0 0-2 2m2-2V5m0 4v2m0-2h2m-2 0h-2m-2 5 3 3m-3-3-3 3m3-3V9a4 4 0 1 1 4 4h-1"
                      />
                    </svg>

                  </div>

                  <input
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !submitting) {
                        check(token);
                      }
                    }}
                    placeholder="Enter attendance token"
                    autoComplete="off"
                    aria-label="Attendance token"
                    disabled={submitting}
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-sm font-semibold tracking-wider text-slate-800 shadow-sm outline-none transition-all duration-300 placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
                  />

                  {token && (
                    <button
                      type="button"
                      onClick={() => setToken("")}
                      aria-label="Clear attendance token"
                      className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 transition-colors hover:text-rose-500"
                    >
                      ✕
                    </button>
                  )}

                </div>

                {/* SUBMIT BUTTON */}

                <button
                  type="button"
                  onClick={() => check(token)}
                  disabled={submitting || !token.trim()}
                  className="mt-4 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-slate-900/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 dark:from-indigo-600 dark:to-violet-700"
                >
                  {submitting ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Verifying Attendance...
                    </>
                  ) : (
                    <>
                      <span>✓</span>
                      Verify & Mark Attendance
                    </>
                  )}
                </button>

              </div>

              {/* RESPONSE MESSAGE */}

              {message && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm font-semibold leading-6 ${
                    messageStyles[messageType] || messageStyles.error
                  }`}
                >

                  <span className="mt-0.5 text-lg">
                    {messageType === "success"
                      ? "✓"
                      : messageType === "offline"
                        ? "📶"
                        : "⚠"}
                  </span>

                  <p className="break-words">{message}</p>

                </div>
              )}

            </div>

          </section>

          {/* INFORMATION CARDS */}

          <section className="mt-7 grid gap-4 sm:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-xl dark:bg-indigo-950">
                🔐
              </div>

              <h4 className="font-bold text-slate-800 dark:text-white">
                Secure Check-in
              </h4>

              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Attendance is verified using the organizer's token.
              </p>

            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl dark:bg-violet-950">
                ⚡
              </div>

              <h4 className="font-bold text-slate-800 dark:text-white">
                Instant Verification
              </h4>

              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Verify your attendance without manual paperwork.
              </p>

            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl dark:bg-emerald-950">
                📶
              </div>

              <h4 className="font-bold text-slate-800 dark:text-white">
                Offline Support
              </h4>

              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Queue attendance while offline for later synchronization.
              </p>

            </div>

          </section>

          {/* FOOTER NOTE */}

          <div className="mt-8 text-center">

            <p className="text-xs leading-6 text-slate-400 dark:text-slate-500">
              Powered by{" "}
              <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                NEXORA
              </span>
              {" "}· Smart Campus Event Management
            </p>

          </div>

        </div>
      </div>
    </div>
  );
};

export default AttendancePage;
