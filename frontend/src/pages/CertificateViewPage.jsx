import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { gamificationService } from "../services";
import logo from "../assets/logo.png";

import sign1 from "../assets/sign1.png";
import sign2 from "../assets/sign2.png";
import sign3 from "../assets/sign3.png";

export default function CertificateViewPage() {
  const { certificateId } = useParams();

  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [scale, setScale] = useState(1);

  const stageRef = useRef(null);

  /* =========================================================
     LOAD CERTIFICATE
  ========================================================== */

  useEffect(() => {
    let mounted = true;

    const loadCertificate = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await gamificationService.verifyCertificate(certificateId);

        const cert = response?.data?.data || response?.data;

        if (!cert) {
          throw new Error("Certificate not found.");
        }

        if (mounted) {
          setCertificate(cert);
        }
      } catch (err) {
        console.error("Certificate verification failed:", err);

        if (mounted) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Certificate not found.",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadCertificate();

    return () => {
      mounted = false;
    };
  }, [certificateId]);

  /* =========================================================
     RESPONSIVE CERTIFICATE SCALE
  ========================================================== */

  useEffect(() => {
    const updateScale = () => {
      if (!stageRef.current) return;

      const availableWidth = stageRef.current.getBoundingClientRect().width;

      const certificateWidth = 1122;

      const calculatedScale = Math.min(1, availableWidth / certificateWidth);

      setScale(Math.max(calculatedScale, 0.1));
    };

    updateScale();

    const observer = new ResizeObserver(updateScale);

    if (stageRef.current) {
      observer.observe(stageRef.current);
    }

    window.addEventListener("resize", updateScale);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  /* =========================================================
     VERIFICATION URL
  ========================================================== */

  const verificationUrl = useMemo(() => {
    const base = import.meta.env.VITE_PUBLIC_APP_URL || window.location.origin;

    return `${base.replace(
      /\/$/,
      "",
    )}/certificates/verify/${encodeURIComponent(certificateId)}`;
  }, [certificateId]);

  /* =========================================================
     QR URL
  ========================================================== */

  const qrUrl = useMemo(() => {
    return `https://quickchart.io/qr?size=240&margin=2&text=${encodeURIComponent(
      verificationUrl,
    )}`;
  }, [verificationUrl]);

  /* =========================================================
     DATE FORMATTER
  ========================================================== */

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "—";
    }

    const day = parsed.getDate();

    const suffix =
      day % 100 >= 11 && day % 100 <= 13
        ? "th"
        : day % 10 === 1
          ? "st"
          : day % 10 === 2
            ? "nd"
            : day % 10 === 3
              ? "rd"
              : "th";

    return `${day}${suffix} ${parsed.toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    })}`;
  };

  /* =========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-5">
        <div className="flex w-full max-w-md flex-col items-center rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
          <div className="mb-6 flex h-20 w-20 animate-pulse items-center justify-center rounded-full bg-gradient-to-br from-blue-700 via-blue-500 to-sky-400 p-1 shadow-lg">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
              <img
                src={logo}
                alt="NEXORA"
                className="h-12 w-12 object-contain"
              />
            </div>
          </div>

          <div className="mb-3 h-5 w-40 animate-pulse rounded-full bg-slate-200" />

          <p className="text-sm text-slate-500">Verifying certificate...</p>

          <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-600" />
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================== */

  if (error || !certificate) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-5">
        <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl">
            ⚠️
          </div>

          <h1 className="text-xl font-bold text-slate-900">
            Certificate Not Found
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "The certificate could not be verified."}
          </p>

          <Link
            to="/certificates"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            ← Back to Certificates
          </Link>
        </div>
      </div>
    );
  }
<style>{`
  /* =========================================================
     SCREEN
  ========================================================== */

  #certificate-print-wrapper {
    box-sizing: border-box;
    overflow: hidden;
  }

  #certificate-print-stage {
    box-sizing: border-box;
  }

  #certificate-print {
    box-sizing: border-box;
    position: relative;
    overflow: hidden;

    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  #certificate-print *,
  #certificate-print *::before,
  #certificate-print *::after {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }


  /* =========================================================
     A4 PRINT
  ========================================================== */

  @page {
    size: A4 landscape;
    margin: 0;
  }

  @media print {

    html,
    body {
      width: 297mm !important;
      height: 210mm !important;

      margin: 0 !important;
      padding: 0 !important;

      overflow: hidden !important;

      background: white !important;

      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      margin: 0 !important;
      padding: 0 !important;
    }

    #root {
      width: 100% !important;
      height: 100% !important;

      margin: 0 !important;
      padding: 0 !important;
    }


    /* =======================================================
       HIDE EVERYTHING
    ======================================================== */

    body * {
      visibility: hidden !important;
    }

    #certificate-print,
    #certificate-print * {
      visibility: visible !important;
    }


    /* =======================================================
       WRAPPER
    ======================================================== */

    #certificate-print-wrapper {
      position: absolute !important;

      left: 0 !important;
      top: 0 !important;

      width: 1122px !important;
      height: 794px !important;

      max-width: none !important;

      margin: 0 !important;
      padding: 0 !important;

      overflow: visible !important;
    }


    /* =======================================================
       STAGE

       IMPORTANT:
       KEEP ORIGINAL 1122 × 794 DIMENSIONS
    ======================================================== */

    #certificate-print-stage {
      position: absolute !important;

      left: 0 !important;
      top: 0 !important;

      width: 1122px !important;
      height: 794px !important;

      margin: 0 !important;
      padding: 0 !important;

      transform: none !important;
      transform-origin: top left !important;
    }


    /* =======================================================
       CERTIFICATE
    ======================================================== */

    #certificate-print {
      position: relative !important;

      width: 1122px !important;
      height: 794px !important;

      min-width: 1122px !important;
      min-height: 794px !important;

      max-width: 1122px !important;
      max-height: 794px !important;

      margin: 0 !important;
      padding: 0 !important;

      overflow: hidden !important;

      box-shadow: none !important;

      page-break-before: avoid !important;
      page-break-after: avoid !important;
      page-break-inside: avoid !important;

      break-before: avoid !important;
      break-after: avoid !important;
      break-inside: avoid !important;

      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }


    /* =======================================================
       PREVENT EXTRA PAGES
    ======================================================== */

    #certificate-print > * {
      break-inside: avoid !important;
    }


    /* =======================================================
       REMOVE PRINT-ONLY URLS
    ======================================================== */

    #certificate-print a::after {
      content: none !important;
    }


    /* =======================================================
       REMOVE SHADOWS THAT LOOK BAD ON PAPER
    ======================================================== */

    #certificate-print {
      box-shadow: none !important;
    }


    /* =======================================================
       IMAGE QUALITY
    ======================================================== */

    #certificate-print img {
      max-width: none;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }
`}</style>
  return (
    <>
      {/* =====================================================
          PAGE STYLES
      ====================================================== */}

      <style>{`
        html,
        body {
          margin: 0;
          padding: 0;
          width: 100%;
          min-height: 100%;
        }

        body {
          overflow-x: hidden;
        }

        @page {
          size: A4 landscape;
          margin: 0;
        }

        @media print {
          html,
          body {
            width: 297mm !important;
            height: 210mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            background: white !important;
          }

          body * {
            visibility: hidden !important;
          }

          #certificate-print,
          #certificate-print * {
            visibility: visible !important;
          }

          #certificate-print {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;

            width: 297mm !important;
            height: 210mm !important;

            min-width: 297mm !important;
            min-height: 210mm !important;
            max-width: 297mm !important;
            max-height: 210mm !important;

            margin: 0 !important;
            padding: 0 !important;

            transform: none !important;
            box-shadow: none !important;

            overflow: hidden !important;
            page-break-after: avoid !important;
            page-break-before: avoid !important;
            page-break-inside: avoid !important;

            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          #certificate-print-wrapper {
            width: 297mm !important;
            height: 210mm !important;
            min-height: 210mm !important;
            max-height: 210mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
          }

          #certificate-print-stage {
            width: 297mm !important;
            height: 210mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
          }

          .print-hidden {
            display: none !important;
          }
        }
      `}</style>

      {/* =====================================================
          FULL PAGE
      ====================================================== */}

      <main className="min-h-screen w-full overflow-x-hidden bg-slate-100 px-3 py-4 sm:px-5 sm:py-6 md:px-8 md:py-8 lg:px-10 lg:py-10">
        {/* ===================================================
            TOP CONTROLS
        ==================================================== */}

        <div className="print-hidden mx-auto mb-5 flex w-full max-w-[1122px] flex-col gap-3 sm:mb-7 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/certificates"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
          >
            <span>←</span>
            <span>My Certificates</span>
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-950 to-blue-950 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
          >
            <span>🖨️</span>
            <span>Print / Save PDF</span>
          </button>
        </div>

        {/* ===================================================
            RESPONSIVE CERTIFICATE STAGE
        ==================================================== */}

       <div
  id="certificate-print"
  ref={stageRef}
  className="mx-auto w-full max-w-[1122px] overflow-hidden"
  style={{
    height: `${794 * scale}px`,
  }}
>
  <div
    id="certificate-print-stage"
    className="relative mx-auto"
    style={{
      width: "1122px",
      height: "794px",
      transform: `scale(${scale})`,
      transformOrigin: "top left",
    }}
  >
    <article
      id="certificate-print"
      className="relative flex h-[794px] w-[1122px] overflow-hidden bg-[#f5f9ff]"
    >
              {/* =================================================
                  PREMIUM BLUE TECHNOLOGY BACKGROUND
              ================================================== */}

              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(37,99,235,0.12),transparent_25%),radial-gradient(circle_at_82%_82%,rgba(14,165,233,0.12),transparent_28%),linear-gradient(135deg,#ffffff_0%,#f5f9ff_48%,#eaf2ff_100%)]" />

              {/* Fine technical grid */}

              <div
                className="pointer-events-none absolute inset-0 opacity-[0.13]"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(15,23,42,0.08) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(15,23,42,0.08) 1px, transparent 1px)
                  `,
                  backgroundSize: "28px 28px",
                }}
              />

              {/* Diagonal technology pattern */}

              <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(135deg, transparent 0px, transparent 22px, rgba(37,99,235,0.55) 23px, transparent 24px)",
                }}
              />

              {/* Central glow */}

              <div className="pointer-events-none absolute left-1/2 top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.5)_42%,transparent_72%)]" />

              {/* =================================================
                  CIRCUIT LINES
              ================================================== */}

              <div className="pointer-events-none absolute left-8 top-1/2 h-px w-32 bg-gradient-to-r from-transparent via-[#2563eb]/40 to-[#38bdf8]/70" />

              <div className="pointer-events-none absolute right-8 top-1/2 h-px w-32 bg-gradient-to-l from-transparent via-[#2563eb]/40 to-[#38bdf8]/70" />

              {/* Left circuit */}

              <div className="pointer-events-none absolute left-5 top-[260px] opacity-50">
                <div className="flex items-center">
                  <div className="h-px w-16 bg-[#2563eb]" />
                  <div className="h-2 w-2 rounded-full border border-[#38bdf8] bg-white" />
                  <div className="h-px w-7 bg-[#2563eb]" />
                  <div className="h-5 w-5 rounded-full border border-[#2563eb]/60" />
                  <div className="h-px w-10 bg-[#38bdf8]" />
                  <div className="h-2 w-2 rounded-full bg-[#38bdf8]" />
                </div>
              </div>

              {/* Right circuit */}

              <div className="pointer-events-none absolute right-5 top-[500px] opacity-50">
                <div className="flex items-center">
                  <div className="h-2 w-2 rounded-full bg-[#38bdf8]" />
                  <div className="h-px w-10 bg-[#38bdf8]" />
                  <div className="h-5 w-5 rounded-full border border-[#2563eb]/60" />
                  <div className="h-px w-7 bg-[#2563eb]" />
                  <div className="h-2 w-2 rounded-full border border-[#38bdf8] bg-white" />
                  <div className="h-px w-16 bg-[#2563eb]" />
                </div>
              </div>

              {/* =================================================
                  TOP LEFT GEOMETRIC CORNER
              ================================================== */}

              <div className="absolute left-0 top-0 z-20 h-40 w-40">
                <div
                  className="absolute left-0 top-0 h-full w-full bg-gradient-to-br from-[#020b1c] via-[#0b2a5b] to-[#164e9c]"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 0 100%)",
                  }}
                />

                <div
                  className="absolute left-0 top-0 h-full w-full opacity-80"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 0 100%)",
                    background:
                      "linear-gradient(135deg, rgba(37,99,235,.95), transparent 48%)",
                  }}
                />

                <div className="absolute left-2 top-2 h-[90%] w-[90%] border-l-2 border-t-2 border-[#38bdf8] shadow-[0_0_14px_rgba(56,189,248,0.35)]" />

                <div className="absolute left-6 top-6 h-[70%] w-[70%] border-l border-t border-[#7dd3fc]/80" />

                <div className="absolute left-10 top-10 h-[50%] w-[50%] border-l border-t border-[#38bdf8]/60" />

                <div className="absolute left-[78px] top-[20px] h-2 w-2 rounded-full bg-[#7dd3fc] shadow-[0_0_12px_#38bdf8]" />

                <div className="absolute left-[20px] top-[78px] h-2 w-2 rounded-full bg-[#38bdf8] shadow-[0_0_12px_#38bdf8]" />
              </div>

              {/* =================================================
                  BOTTOM RIGHT GEOMETRIC CORNER
              ================================================== */}

              <div className="absolute bottom-0 right-0 z-20 h-40 w-40">
                <div
                  className="absolute bottom-0 right-0 h-full w-full bg-gradient-to-tl from-[#020b1c] via-[#0b2a5b] to-[#164e9c]"
                  style={{
                    clipPath: "polygon(100% 100%, 100% 0, 0 100%)",
                  }}
                />

                <div
                  className="absolute bottom-0 right-0 h-full w-full opacity-80"
                  style={{
                    clipPath: "polygon(100% 100%, 100% 0, 0 100%)",
                    background:
                      "linear-gradient(315deg, rgba(37,99,235,.95), transparent 48%)",
                  }}
                />

                <div className="absolute bottom-2 right-2 h-[90%] w-[90%] border-b-2 border-r-2 border-[#38bdf8] shadow-[0_0_14px_rgba(56,189,248,0.35)]" />

                <div className="absolute bottom-6 right-6 h-[70%] w-[70%] border-b border-r border-[#7dd3fc]/80" />

                <div className="absolute bottom-10 right-10 h-[50%] w-[50%] border-b border-r border-[#38bdf8]/60" />

                <div className="absolute bottom-[78px] right-[20px] h-2 w-2 rounded-full bg-[#7dd3fc] shadow-[0_0_12px_#38bdf8]" />

                <div className="absolute bottom-[20px] right-[78px] h-2 w-2 rounded-full bg-[#38bdf8] shadow-[0_0_12px_#38bdf8]" />
              </div>

              {/* =================================================
                  PREMIUM FRAME
              ================================================== */}

              <div className="absolute inset-4 z-10 border-[3px] border-[#174ea6] shadow-[inset_0_0_25px_rgba(37,99,235,0.12)]">
                <div className="absolute inset-1 border border-[#2563eb]/60" />

                <div className="absolute inset-3 border border-[#38bdf8]/20" />

                <div className="absolute left-12 top-[-2px] h-[3px] w-24 bg-gradient-to-r from-transparent via-[#38bdf8] to-transparent" />

                <div className="absolute bottom-[-2px] right-12 h-[3px] w-24 bg-gradient-to-r from-transparent via-[#38bdf8] to-transparent" />

                <div className="absolute left-[-2px] top-20 h-20 w-[3px] bg-gradient-to-b from-transparent via-[#38bdf8] to-transparent" />

                <div className="absolute bottom-20 right-[-2px] h-20 w-[3px] bg-gradient-to-b from-transparent via-[#38bdf8] to-transparent" />
              </div>

              {/* =================================================
                  TOP RIGHT RIBBON
              ================================================== */}

              <div
                className="absolute right-16 top-0 z-30 flex w-24 flex-col items-center border-x-2 border-b-2 border-[#38bdf8] bg-gradient-to-b from-[#020b1c] via-[#0b2a5b] to-[#164e9c] pb-6 pt-8 shadow-[0_12px_25px_rgba(2,12,27,0.35)]"
                style={{
                  clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 85%, 0 100%)",
                }}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#7dd3fc] to-transparent" />

                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#38bdf8] bg-gradient-to-br from-[#dbeafe] via-[#93c5fd] to-[#2563eb] shadow-[0_0_18px_rgba(56,189,248,0.35)]">
                  <span className="text-xl text-[#071426]">🏆</span>
                </div>

                <p className="mt-3 text-center text-[8px] font-bold uppercase leading-tight tracking-wider text-[#bae6fd]">
                  Achievement
                  <br />
                  Excellence
                </p>
              </div>

              {/* =================================================
                  MAIN CONTENT
              ================================================== */}

              <div className="relative z-10 flex h-full w-full flex-col px-12 py-10">
                {/* HEADER */}

                <div className="relative flex flex-col items-center text-center">
                  {/* Logo */}

                  <div className="absolute -top-3 flex items-center justify-center rounded-full ">


                     <img
                        src={logo}
                        alt="NEXORA"
                        className="mx-auto h-24 w-24 rounded-full"
                      />
                  </div>

                  <div className="mt-20">
                    <h1
                      className="bg-gradient-to-r from-[#020b1c] via-[#2563eb] to-[#020b1c] bg-clip-text text-6xl tracking-widest text-transparent"
                      style={{
                        fontFamily: "Times New Roman, serif",
                      }}
                    >
                      CERTIFICATE
                    </h1>

                    <div className="mt-2 flex items-center justify-center gap-4">
                      <div className="h-px w-24 bg-gradient-to-r from-transparent to-[#2563eb]" />

                      <p
                        className="text-xl tracking-[0.4em] text-[#174ea6]"
                        style={{
                          fontFamily: "Times New Roman, serif",
                        }}
                      >
                        OF ACHIEVEMENT
                      </p>

                      <div className="h-px w-24 bg-gradient-to-l from-transparent to-[#2563eb]" />
                    </div>

                    <p className="mt-3 text-[10px] font-bold tracking-[0.3em] text-[#0a192f]/70">
                      EXCELLENCE <span className="text-[#2563eb]">•</span>{" "}
                      INNOVATION <span className="text-[#38bdf8]">•</span>{" "}
                      LEADERSHIP
                    </p>

                    <div className="mx-auto mt-3 flex items-center justify-center gap-2 opacity-70">
                      <div className="h-px w-10 bg-[#2563eb]" />

                      <div className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />

                      <div className="h-px w-4 bg-[#174ea6]" />

                      <div className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />

                      <div className="h-px w-10 bg-[#2563eb]" />
                    </div>
                  </div>
                </div>

                {/* =================================================
                    BODY
                ================================================== */}

                <div className="mt-6 flex flex-col items-center text-center">
                  <p
                    className="text-2xl font-medium tracking-widest text-[#0a192f]/80"
                    style={{
                      fontFamily: "Times New Roman, serif",
                    }}
                  >
                    THIS CERTIFICATE IS PROUDLY PRESENTED TO
                  </p>

                  {/* PARTICIPANT */}

                  <div className="relative mt-4 flex w-full items-center justify-center">
                    <div className="absolute left-24 top-1/2 flex -translate-y-1/2 items-center opacity-70">
                      <div className="h-px w-10 bg-gradient-to-r from-transparent to-[#2563eb]" />

                      <div className="h-2 w-2 rounded-full border border-[#38bdf8] bg-white shadow-[0_0_8px_rgba(56,189,248,0.5)]" />

                      <div className="mx-2 h-6 w-6 rotate-45 border border-[#2563eb]/50" />

                      <div className="h-px w-8 bg-[#38bdf8]" />
                    </div>

                    <h2
                      className="max-w-[780px] truncate bg-gradient-to-r from-[#123b70] via-[#2563eb] to-[#123b70] bg-clip-text text-7xl text-transparent"
                      style={{
                        fontFamily: "'Great Vibes', 'Brush Script MT', cursive",
                        textShadow: "1px 1px 2px rgba(0,0,0,0.08)",
                      }}
                    >
                      {certificate.participantName}
                    </h2>

                    <div className="absolute right-24 top-1/2 flex -translate-y-1/2 items-center opacity-70">
                      <div className="h-px w-8 bg-[#38bdf8]" />

                      <div className="mx-2 h-6 w-6 rotate-45 border border-[#2563eb]/50" />

                      <div className="h-2 w-2 rounded-full border border-[#38bdf8] bg-white shadow-[0_0_8px_rgba(56,189,248,0.5)]" />

                      <div className="h-px w-10 bg-gradient-to-l from-transparent to-[#2563eb]" />
                    </div>
                  </div>

                  <div className="mt-4 h-px w-[60%] bg-gradient-to-r from-transparent via-[#2563eb] to-transparent" />

                  <p
  className="
    text-[16px]
    leading-[1.75]
    tracking-[0.02em]
    text-[#0a192f]/80
  "
  style={{
    fontFamily: "'Cormorant Garamond', 'Times New Roman', serif",
  }}
>
  In recognition of outstanding participation, dedication, creativity, and excellence,<br />
  this certificate honors your exceptional contribution and commitment, demonstrating a<br />
  remarkable spirit of achievement, enthusiasm, and distinguished performance throughout the event.
</p>
                  {/* EVENT PLAQUE */}

                  <div className="relative mt-6 flex flex-col items-center">
                    <div className="absolute inset-0 scale-105 bg-[#2563eb]/10 blur-xl" />

                    <div
                      className="relative flex w-[400px] flex-col items-center justify-center border-2 border-[#38bdf8] bg-gradient-to-br from-[#020b1c] via-[#0b2a5b] to-[#164e9c] px-8 py-3 shadow-[0_12px_30px_rgba(2,12,27,0.25)]"
                      style={{
                        clipPath:
                          "polygon(5% 0, 95% 0, 100% 50%, 95% 100%, 5% 100%, 0 50%)",
                      }}
                    >
                      <div className="absolute left-8 top-1/2 h-px w-10 bg-gradient-to-r from-transparent to-[#7dd3fc]" />

                      <div className="absolute right-8 top-1/2 h-px w-10 bg-gradient-to-l from-transparent to-[#7dd3fc]" />

                      <h3 className="max-w-[320px] truncate text-2xl font-serif uppercase tracking-widest text-white">
                        {certificate.eventTitle}
                      </h3>

                      <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#bae6fd]">
                        {certificate.eventCategory}
                      </p>
                    </div>

                    <div
                      className="absolute -bottom-4 flex items-center justify-center border border-[#2563eb]/30 bg-gradient-to-r from-[#dbeafe] via-[#93c5fd] to-[#60a5fa] px-10 py-1 shadow-[0_5px_15px_rgba(15,23,42,0.2)]"
                      style={{
                        clipPath:
                          "polygon(10% 0, 90% 0, 100% 50%, 90% 100%, 10% 100%, 0 50%)",
                      }}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#071426]">
                        {certificate.achievementLevel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* =================================================
                    FOOTER
                ================================================== */}

                {/* =========================================================
    PREMIUM FOOTER
========================================================= */}

                <div
                  className="
    absolute
    bottom-[90px]
    left-12
    right-12
    z-30
    flex
    items-end
    justify-between
    px-8
  "
                >
                  {/* =======================================================
      NEXORA EXCELLENCE SEAL
  ======================================================== */}

                  <div className="relative flex h-[150px] w-[150px] shrink-0 items-center justify-center">
                    {/* Ribbon shadows */}
                    <div className="absolute -bottom-8 left-1/2 flex -translate-x-1/2 items-start justify-center gap-2">
                      <div
                        className="
          h-20
          w-8
          border-x
          border-[#38bdf8]
          bg-gradient-to-b
          from-[#0b2a5b]
          to-[#020b1c]
          shadow-lg
        "
                        style={{
                          clipPath:
                            "polygon(0 0,100% 0,100% 100%,50% 85%,0 100%)",
                          transform: "rotate(12deg)",
                        }}
                      />

                      <div
                        className="
          h-20
          w-8
          border-x
          border-[#38bdf8]
          bg-gradient-to-b
          from-[#0b2a5b]
          to-[#020b1c]
          shadow-lg
        "
                        style={{
                          clipPath:
                            "polygon(0 0,100% 0,100% 100%,50% 85%,0 100%)",
                          transform: "rotate(-12deg)",
                        }}
                      />
                    </div>

                    {/* Outer seal */}
                    <div
                      className="
        relative
        flex
        h-32
        w-32
        items-center
        justify-center
        rounded-full
        bg-gradient-to-br
        from-[#0f3d91]
        via-[#60a5fa]
        to-[#1d4ed8]
        shadow-[0_10px_25px_rgba(0,0,0,0.2),0_0_25px_rgba(37,99,235,0.2)]
      "
                    >
                      {/* Outer ring */}
                      <div className="absolute inset-1 rounded-full border-2 border-white/70" />

                      {/* Inner ring */}
                      <div className="absolute inset-3 rounded-full border border-white/40" />

                      {/* Inner seal */}
                      <div
                        className="
          flex
          h-[112px]
          w-[112px]
          flex-col
          items-center
          justify-center
          rounded-full
          border-2
          border-dashed
          border-[#071426]/50
          bg-gradient-to-tr
          from-[#dbeafe]
          via-[#93c5fd]
          to-[#60a5fa]
        "
                      >
                        <span className="text-lg text-[#071426]">★</span>

                        <span className="mt-0.5 text-[9px] font-extrabold tracking-wider text-[#071426]">
                          NEXORA
                        </span>

                        <span className="mt-1 text-center text-[8px] font-bold leading-tight tracking-wider text-[#071426]">
                          EXCELLENCE
                          <br />
                          AWARD
                        </span>

                        <span className="mt-1 border-t border-[#071426]/60 px-2 pt-1 text-[10px] font-bold text-[#071426]">
                          2026
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* =======================================================
      SIGNATURE AREA
  ======================================================== */}

                  <div
                    className="
      mb-1
      flex
      w-[54%]
      min-w-0
      items-end
      justify-center
      gap-6
    "
                  >
                    {/* Event Coordinator */}

                    <div className="flex min-w-0 flex-1 flex-col items-center">
                      <div className="flex h-10 w-24 items-end justify-center">
                        <img
                          src={sign1}
                          alt="Event Coordinator signature"
                          className="max-h-10 max-w-24 object-contain"
                        />
                      </div>

                      <div className="mt-1 h-px w-28 bg-gradient-to-r from-transparent via-[#0a192f] to-transparent" />

                      <p className="mt-2 whitespace-nowrap text-center text-[12px] font-bold uppercase tracking-[0.12em] text-[#0a192f]">
                        Event Coordinator
                      </p>
                    </div>

                    {/* Faculty Head */}

                    <div className="flex min-w-0 flex-1 flex-col items-center">
                      <div className="flex h-10 w-24 items-end justify-center">
                        <img
                          src={sign2}
                          alt="Faculty Head signature"
                          className="max-h-10 max-w-24 object-contain"
                        />
                      </div>

                      <div className="mt-1 h-px w-28 bg-gradient-to-r from-transparent via-[#0a192f] to-transparent" />

                      <p className="mt-2 whitespace-nowrap text-center text-[12px] font-bold uppercase tracking-[0.12em] text-[#0a192f]">
                        Faculty Head
                      </p>
                    </div>

                    {/* Principal */}

                    <div className="flex min-w-0 flex-1 flex-col items-center">
                      <div className="flex h-10 w-24 items-end justify-center">
                        <img
                          src={sign3}
                          alt="Principal / Director signature"
                          className="max-h-10 max-w-24 object-contain"
                        />
                      </div>

                      <div className="mt-1 h-px w-28 bg-gradient-to-r from-transparent via-[#0a192f] to-transparent" />

                      <p className="mt-2 whitespace-nowrap text-center text-[12px] font-bold uppercase tracking-[0.12em] text-[#0a192f]">
                        Principal / Director
                      </p>
                    </div>
                  </div>

                  {/* =======================================================
      QR + VERIFICATION DETAILS
  ======================================================== */}

                  <div
                    className="
      mb-0
      flex
      w-[135px]
      shrink-0
      flex-col
      items-center
    "
                  >
                    {/* QR frame */}

                    <div
                      className="
        relative
        flex
        h-[100px]
        w-[100px]
        items-center
        justify-center
        bg-[conic-gradient(from_90deg,#38bdf8,#2563eb,#7dd3fc,#174ea6,#38bdf8)]
        p-1
        shadow-[0_8px_20px_rgba(15,23,42,0.2)]
      "
                    >
                      <div className="absolute inset-0  border border-white/90" />

                      <div className="absolute inset-1  border border-dashed border-white/70" />

                      <div className="relative z-10 flex h-[95px] w-[95px] items-center justify-center  ">
                        <img
                          src={qrUrl}
                          alt="Certificate verification QR code"
                          className="h-[88px] w-[88px] "
                        />
                      </div>
                    </div>

                    <p className="mt-2 whitespace-nowrap text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#0a192f]">
                      Verify Certificate
                    </p>

                    {/* Details */}

                    <div className="mt-2 flex w-full flex-col items-center gap-1.5">
                      {/* Certificate ID */}

                      <div className="flex w-full flex-col items-center">
                        <span className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#0a192f]/60">
                          Certificate ID
                        </span>

                        <span
                          title={certificate.certificateId}
                          className="
            mt-0.5
            max-w-[125px]
            truncate
            rounded
            border
            border-[#2563eb]/20
            bg-white/80
            px-2
            py-0.5
            text-[9px]
            font-bold
            text-[#0a192f]
            shadow-sm
          "
                        >
                          {certificate.certificateId}
                        </span>
                      </div>

                      {/* Date */}

                      <div className="flex w-full flex-col items-center">
                        <span className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#0a192f]/60">
                          Date of Issue
                        </span>

                        <span
                          className="
            mt-0.5
            whitespace-nowrap
            rounded
            border
            border-[#2563eb]/20
            bg-white/80
            px-2
            py-0.5
            text-[9px]
            font-bold
            text-[#0a192f]
            shadow-sm
          "
                        >
                          {formatDate(certificate.issuedAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* =========================================================
    NEXORA BRANDING
    — SEPARATE RESERVED BOTTOM ZONE
========================================================= */}

                <div
                  className="
    pointer-events-none
    absolute
    bottom-[30px]
    left-1/2
    z-50
    flex
    -translate-x-1/2
    flex-col
    items-center
    justify-center
    whitespace-nowrap
  "
                >
                  {/* Brand */}

                  <div className="flex items-center gap-3">
                    <div
                      className="
        h-px
        w-12
        bg-gradient-to-r
        from-transparent
        via-[#2563eb]
        to-[#38bdf8]
      "
                    />

                    <h4
                      className="
        bg-gradient-to-r
        from-[#020b1c]
        via-[#2563eb]
        to-[#020b1c]
        bg-clip-text
        text-[16px]
        font-extrabold
        tracking-[0.3em]
        text-transparent
      "
                    >
                      NEXORA
                    </h4>

                    <div
                      className="
        h-px
        w-12
        bg-gradient-to-l
        from-transparent
        via-[#2563eb]
        to-[#38bdf8]
      "
                    />
                  </div>

                  {/* Tagline */}

                  <p
                    className="
      mt-0.5
      text-[7px]
      font-medium
      uppercase
      tracking-[0.3em]
      text-[#0a192f]/65
    "
                  >
                    Where Campus Connects
                  </p>

                  {/* Decorative detail */}
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* ===================================================
            MOBILE INFORMATION
        ==================================================== */}

        <div className="print-hidden mx-auto mt-5 w-full max-w-[1122px] text-center sm:mt-6">
          <p className="text-xs text-slate-400">
            Certificate preview automatically adapts to your screen.
          </p>
        </div>
      </main>
    </>
  );
}
