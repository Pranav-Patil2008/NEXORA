import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { gamificationService } from "../services";

export default function VerifyCertificatePage() {
  const { certificateId } = useParams();
  const [state, setState] = useState({
    loading: true,
    valid: false,
    cert: null,
  });

  useEffect(() => {
    gamificationService
      .verifyCertificate(certificateId)
      .then((response) => {
        setState({
          loading: false,
          valid: response.data?.valid || false,
          cert: response.data?.data || null,
        });
      })
      .catch((err) => {
        console.error("Certificate verification failed:", err);

        setState({
          loading: false,
          valid: false,
          cert: null,
        });
      });
  }, [certificateId]);

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-slate-600 font-medium">
            Verifying certificate...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center">
        {state.valid && state.cert ? (
          <>
            <div className="text-6xl">✅</div>

            <p className="mt-4 text-emerald-600 font-bold tracking-wide">
              VERIFIED CERTIFICATE
            </p>

            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              {state.cert.participantName}
            </h1>

            <p className="mt-3 text-slate-600">
              has successfully earned recognition for
            </p>

            <h2 className="mt-2 text-xl font-bold text-slate-900">
              {state.cert.eventTitle}
            </h2>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left text-sm border border-slate-200">
              <p>
                <strong>Certificate ID:</strong>{" "}
                {state.cert.certificateId}
              </p>

              <p className="mt-2">
                <strong>Issued:</strong>{" "}
                {state.cert.issuedAt
                  ? new Date(state.cert.issuedAt).toLocaleDateString()
                  : "N/A"}
              </p>

              <p className="mt-2">
                <strong>Status:</strong>{" "}
                <span className="text-emerald-600 font-semibold">
                  Valid
                </span>
              </p>

              {state.cert.eventId?.location && (
                <p className="mt-2">
                  <strong>Location:</strong>{" "}
                  {state.cert.eventId.location}
                </p>
              )}

              {state.cert.eventId?.date && (
                <p className="mt-2">
                  <strong>Event Date:</strong>{" "}
                  {new Date(
                    state.cert.eventId.date,
                  ).toLocaleString()}
                </p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/certificates"
                className="px-5 py-2.5 rounded-xl bg-slate-700 text-white font-medium hover:bg-slate-800 transition"
              >
                ← My Certificates
              </Link>

              <Link
                to={`/certificates/view/${certificateId}`}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
              >
                View Certificate
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="text-6xl">❌</div>

            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Certificate Not Valid
            </h1>

            <p className="mt-2 text-slate-500">
              The certificate ID could not be verified.
            </p>

            <div className="mt-8">
              <Link
                to="/certificates"
                className="px-5 py-2.5 rounded-xl bg-slate-700 text-white font-medium hover:bg-slate-800 transition"
              >
                ← Back to Certificates
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}