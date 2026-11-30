import { useEffect, useState } from "react";
import { gamificationService } from "../services";

export default function CertificatesPage() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    gamificationService
      .getCertificates()
      .then(({ data }) => {
        setCerts(data.data || []);
      })
      .catch((error) => {
        console.error("Failed to load certificates:", error);
        setCerts([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  if (loading)
    return <div className="p-8 text-slate-500">Loading certificates...</div>;
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <p className="text-sm font-semibold text-blue-600">ACHIEVEMENTS</p>
        <h1 className="text-3xl font-bold">📜 My Certificates</h1>
        <p className="text-slate-500 mt-2">
          Every certificate has a unique verification ID.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {certs.length ? (
          certs.map((c) => (
            <div
              key={c._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="text-3xl mb-3">🎓</div>
              <h2 className="text-xl font-bold">{c.eventTitle}</h2>
              <p className="text-slate-600 mt-1">
                Awarded to <b>{c.participantName}</b>
              </p>
              <div className="grid grid-cols-2 gap-3 mt-5 text-sm">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400 block">Certificate ID</span>
                  <b>{c.certificateId}</b>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-400 block">Rank</span>
                  <b>{c.rank ? `#${c.rank}` : "Participant"}</b>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-4">
                <a
                  href={`/certificates/verify/${encodeURIComponent(c.certificateId)}`}
                  className="text-blue-600 font-semibold"
                >
                  Verify certificate →
                </a>
                <a
                  href={`/certificates/view/${encodeURIComponent(c.certificateId)}`}
                  className="text-slate-700 font-semibold"
                >
                  View / Print →
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-2xl border p-10 text-center text-slate-500">
            No certificates yet. Complete an event and ask the organizer to
            issue yours.
          </div>
        )}
      </div>
    </div>
  );
}
