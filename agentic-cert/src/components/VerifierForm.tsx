"use client";

import { useState } from "react";

type CertificateSummary = {
  studentName: string;
  programName: string;
  certificateId: string;
};

type VerificationResult = {
  status: "verified" | "mismatch" | "not_found";
  hashMatch?: boolean;
  score?: number;
  certificate?: CertificateSummary | null;
  extracted?: Record<string, unknown>;
};

const VerifierForm = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) {
      setError("Upload a certificate to verify");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/verify", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Verification failed");
    } else {
      setResult(data as VerificationResult);
    }

    setLoading(false);
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
      <h3 className="text-lg font-semibold text-white">Instant blockchain-backed verification</h3>
      <p className="mt-2 text-sm text-slate-400">
        Upload a certificate file. We extract metadata using Gemini 2.0 Flash, cross-check against the
        tamper-proof ledger and highlight mismatches instantly.
      </p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <input
          type="file"
          accept=".pptx,.pdf,.png,.jpg,.jpeg"
          onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
          className="w-full rounded-xl border border-dashed border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Verify certificate"}
        </button>
      </form>
      {error ? (
        <p className="mt-4 rounded-xl border border-rose-900 bg-rose-950/40 px-4 py-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}
      {result ? (
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300 space-y-3">
          <p className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
            <span>Status</span>
            <span
              className={
                result.status === "verified"
                  ? "rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-300"
                  : result.status === "mismatch"
                  ? "rounded-full bg-amber-500/10 px-3 py-1 text-amber-200"
                  : "rounded-full bg-rose-500/10 px-3 py-1 text-rose-200"
              }
            >
              {result.status}
            </span>
          </p>
          <p>Match score: {(result.score ?? 0).toFixed(2)}</p>
          <p>Blockchain hash match: {result.hashMatch ? "Yes" : "No"}</p>
          {result.certificate ? (
            <div>
              <p className="text-xs text-slate-500 uppercase">Certificate on record</p>
              <p>
                {result.certificate.studentName} — {result.certificate.programName}
              </p>
              <p className="text-xs text-slate-500">#{result.certificate.certificateId}</p>
            </div>
          ) : null}
          {result.extracted ? (
            <pre className="mt-2 max-h-48 overflow-y-auto rounded-xl bg-slate-950/80 p-3 text-xs text-slate-400">
              {JSON.stringify(result.extracted, null, 2)}
            </pre>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default VerifierForm;
