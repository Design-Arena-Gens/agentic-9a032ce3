"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
const RESERVED_FIELDS = new Set([
  "NAME",
  "CANDIDATE_IMAGE",
  "CERTIFICATE_ID",
  "PROGRAM",
  "DATE_ISSUED",
]);

type AuthenticatedUser = {
  id: string;
  email: string;
  role: "issuer" | "admin";
  status?: string;
};

type TemplateView = {
  _id: string;
  name: string;
  description?: string;
  placeholderFields: string[];
};

type CertificateView = {
  _id: string;
  issuerId: string;
  studentName: string;
  certificateId: string;
  programName: string;
  metadata: Record<string, unknown>;
  hashHex: string;
  templateId: string;
  storage: Record<string, unknown>;
  blockchain?: Record<string, unknown> | undefined;
  createdAt: string | Date;
};

type CertificatesResponse = {
  certificates?: CertificateView[];
};

type TemplatesResponse = {
  templates?: TemplateView[];
};

const IssuerPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<TemplateView[]>([]);
  const [certificates, setCertificates] = useState<CertificateView[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [candidateImage, setCandidateImage] = useState<File | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    studentName: "",
    certificateId: "",
    programName: "",
  });

  const loadData = async () => {
    const me = await fetch("/api/auth/me");
    if (me.status === 401) {
      router.replace("/login");
      return;
    }
    const meData = (await me.json()) as { user: AuthenticatedUser };
    if (meData.user.role !== "issuer") {
      router.replace("/admin");
      return;
    }

    const [templatesRes, certsRes] = await Promise.all([
      fetch("/api/admin/templates"),
      fetch("/api/issuer/certificates"),
    ]);

    const templatesJson = (await templatesRes.json()) as TemplatesResponse;
    const certsJson = (await certsRes.json()) as CertificatesResponse;

    setTemplates(templatesJson.templates ?? []);
    setCertificates(certsJson.certificates ?? []);

    if (!selectedTemplateId && templatesJson.templates?.length) {
      setSelectedTemplateId(templatesJson.templates[0]._id);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const availablePlaceholders = useMemo(() => {
    const template = templates.find((tpl) => tpl._id === selectedTemplateId);
    if (!template) return [];
    return template.placeholderFields.filter((field) => !RESERVED_FIELDS.has(field));
  }, [selectedTemplateId, templates]);

  const handleFieldChange = (key: string, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedTemplateId) {
      setError("Select a certificate template first");
      return;
    }

    setError(null);
    setStatus(null);

    const formData = new FormData();
    formData.append(
      "payload",
      JSON.stringify({
        templateId: selectedTemplateId,
        studentName: form.studentName,
        certificateId: form.certificateId,
        programName: form.programName,
        fields,
      })
    );
    if (candidateImage) {
      formData.append("candidateImage", candidateImage);
    }

    const res = await fetch("/api/issuer/certificates", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Unable to generate certificate");
      return;
    }

    setStatus("Certificate generated successfully");
    setForm({ studentName: "", certificateId: "", programName: "" });
    setFields({});
    setCandidateImage(null);
    await loadData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-slate-400">Preparing issuer workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <div>
            <h1 className="text-2xl font-semibold">Issuer Workspace</h1>
            <p className="text-sm text-slate-400">
              Issue verifiable credentials using government certified themes.
            </p>
          </div>
          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              router.replace("/");
            }}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-900"
          >
            Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        {status ? (
          <p className="text-sm text-emerald-400 bg-emerald-950/40 border border-emerald-900 px-4 py-2 rounded-xl">
            {status}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-rose-400 bg-rose-950/40 border border-rose-900 px-4 py-2 rounded-xl">
            {error}
          </p>
        ) : null}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
            <h2 className="text-lg font-semibold mb-4">Candidate details</h2>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="text-sm text-slate-300">Certificate theme</label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
                >
                  <option value="" disabled>
                    Select template
                  </option>
                  {templates.map((template) => (
                    <option key={template._id} value={template._id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-300">Student full name</label>
                <input
                  value={form.studentName}
                  onChange={(e) => setForm((prev) => ({ ...prev, studentName: e.target.value }))}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">Certificate ID</label>
                <input
                  value={form.certificateId}
                  onChange={(e) => setForm((prev) => ({ ...prev, certificateId: e.target.value }))}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">Program / Degree</label>
                <input
                  value={form.programName}
                  onChange={(e) => setForm((prev) => ({ ...prev, programName: e.target.value }))}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              {availablePlaceholders.length ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-400">Additional placeholders</p>
                  {availablePlaceholders.map((field) => (
                    <div key={field}>
                      <label className="text-xs text-slate-500">{field}</label>
                      <input
                        value={fields[field] ?? ""}
                        onChange={(e) => handleFieldChange(field, e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
              <div>
                <label className="text-sm text-slate-300">Candidate portrait</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCandidateImage(e.target.files ? e.target.files[0] : null)}
                  className="mt-2 w-full rounded-xl border border-dashed border-slate-700 bg-slate-950 px-4 py-3 text-sm"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Portrait gets embedded into the unified PPTX certificate ({'{CANDIDATE_IMAGE}'} placeholder).
                </p>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-90"
              >
                Generate secure certificate
              </button>
            </form>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl flex flex-col">
            <h2 className="text-lg font-semibold mb-4">Recently issued</h2>
            <div className="space-y-4 overflow-y-auto pr-2">
              {certificates.length === 0 ? (
                <p className="text-sm text-slate-400">
                  You haven&apos;t issued any certificates yet.
                </p>
              ) : (
                certificates.map((certificate) => (
                  <div
                    key={certificate._id}
                    className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm"
                  >
                    <p className="font-semibold text-white">{certificate.studentName}</p>
                    <p className="text-xs text-slate-400">{certificate.programName}</p>
                    <p className="text-xs text-slate-500 mt-1">#{certificate.certificateId}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {certificate.blockchain?.transactionHash ? "On-chain secured" : "Chain pending"}
                      </span>
                      <a
                        href={`/api/issuer/certificates/${certificate._id}`}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        Download PPTX
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default IssuerPage;
