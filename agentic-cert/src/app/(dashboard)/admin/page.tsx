"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type AuthenticatedUser = {
  id: string;
  email: string;
  role: "admin" | "issuer";
  status?: string;
};

type IssuerRecord = {
  _id: string;
  email: string;
  organization?: string;
  status: string;
};

type TemplateRecord = {
  _id: string;
  name: string;
  description?: string;
  placeholderFields: string[];
};

const AdminPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [issuers, setIssuers] = useState<IssuerRecord[]>([]);
  const [templates, setTemplates] = useState<TemplateRecord[]>([]);
  const [templateForm, setTemplateForm] = useState({
    name: "",
    description: "",
    file: null as File | null,
  });
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    const me = await fetch("/api/auth/me");
    if (me.status === 401) {
      router.replace("/login");
      return;
    }
    const meData = (await me.json()) as { user: AuthenticatedUser };
    if (meData.user.role !== "admin") {
      router.replace("/issuer");
      return;
    }
    setUser(meData.user);

    const [issuersRes, templatesRes] = await Promise.all([
      fetch("/api/admin/issuers"),
      fetch("/api/admin/templates"),
    ]);

    const issuersJson = (await issuersRes.json()) as { issuers?: IssuerRecord[] };
    const templatesJson = (await templatesRes.json()) as { templates?: TemplateRecord[] };

    setIssuers(issuersJson.issuers ?? []);
    setTemplates(templatesJson.templates ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApproval = async (issuerId: string, action: "approve" | "suspend") => {
    setStatus(null);
    const res = await fetch(`/api/admin/issuers/${issuerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Unable to update issuer");
      return;
    }
    setStatus(`Issuer ${action}d successfully`);
    await loadData();
  };

  const handleTemplateUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!templateForm.file) {
      setError("Template file is required");
      return;
    }

    const formData = new FormData();
    formData.append("name", templateForm.name);
    formData.append("description", templateForm.description);
    formData.append("file", templateForm.file);

    const res = await fetch("/api/admin/templates", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Unable to upload template");
      return;
    }

    setStatus("Template uploaded");
    setTemplateForm({ name: "", description: "", file: null });
    await loadData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-slate-400">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <div>
            <h1 className="text-2xl font-semibold">Admin Control Center</h1>
            <p className="text-sm text-slate-400">
              Welcome back, {user?.email}. Manage issuers, templates and trust policies.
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
            <h2 className="text-lg font-semibold mb-4">Pending Issuer Approvals</h2>
            <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
              {issuers.length === 0 ? (
                <p className="text-sm text-slate-400">No issuer registrations yet.</p>
              ) : (
                issuers.map((issuer) => (
                  <div
                    key={issuer._id}
                    className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
                  >
                    <p className="text-sm font-medium text-white">{issuer.organization}</p>
                    <p className="text-xs text-slate-400">{issuer.email}</p>
                    <p className="text-xs text-slate-500 mt-2">Status: {issuer.status}</p>
                    <div className="mt-3 flex gap-3">
                      <button
                        onClick={() => handleApproval(issuer._id, "approve")}
                        className="rounded-lg bg-emerald-500/80 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleApproval(issuer._id, "suspend")}
                        className="rounded-lg bg-rose-500/80 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                      >
                        Suspend
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
            <h2 className="text-lg font-semibold mb-4">Upload Certificate Theme (PPTX)</h2>
            <form className="space-y-4" onSubmit={handleTemplateUpload}>
              <div>
                <label className="text-sm text-slate-300">Template name</label>
                <input
                  value={templateForm.name}
                  onChange={(e) => setTemplateForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
                  placeholder="Unified Ministry Theme"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">Description</label>
                <input
                  value={templateForm.description}
                  onChange={(e) =>
                    setTemplateForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
                  placeholder="Applied across all issuers"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">PPTX template</label>
                <input
                  type="file"
                  accept=".pptx"
                  onChange={(e) =>
                    setTemplateForm((prev) => ({
                      ...prev,
                      file: e.target.files ? e.target.files[0] : null,
                    }))
                  }
                  required
                  className="mt-2 w-full rounded-xl border border-dashed border-slate-700 bg-slate-950 px-4 py-3 text-sm"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Use placeholders like {'{NAME}'}, {'{DATE_OF_BIRTH}'}, {'{CANDIDATE_IMAGE}'}. All certificates will render using this theme.
                </p>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-90"
              >
                Publish theme
              </button>
            </form>
          </div>
        </section>
        <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">Active Certificate Themes</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {templates.length === 0 ? (
              <p className="text-sm text-slate-400">
                No templates uploaded yet. Publish your first unified theme.
              </p>
            ) : (
              templates.map((template) => (
                <div
                  key={template._id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
                >
                  <p className="text-sm font-medium">{template.name}</p>
                  <p className="text-xs text-slate-400">{template.description}</p>
                  <p className="text-xs text-slate-500 mt-2">
                    Fields detected: {template.placeholderFields.join(", ") || "None"}
                  </p>
                  <a
                    href={`/api/admin/templates/${template._id}`}
                    className="mt-3 inline-flex items-center text-xs text-blue-400 hover:text-blue-300"
                  >
                    Download template
                  </a>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminPage;
