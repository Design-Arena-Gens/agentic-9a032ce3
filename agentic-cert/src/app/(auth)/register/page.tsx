"use client";

import { useState } from "react";

const RegisterPage = () => {
  const [form, setForm] = useState({
    email: "",
    password: "",
    organization: "",
    contactName: "",
    contactNumber: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error ? JSON.stringify(data.error) : "Unable to submit request");
    } else {
      setSuccess(data.message ?? "Registration request submitted");
      setForm({ email: "", password: "", organization: "", contactName: "", contactNumber: "" });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900 p-10 shadow-2xl border border-slate-800">
        <h1 className="text-2xl font-semibold mb-2">Apply as Certificate Issuer</h1>
        <p className="text-slate-400 text-sm mb-8">
          Submit your organization details. Admins will review and activate your account.
        </p>
        <form className="grid grid-cols-1 gap-6 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-300">Organization Name</label>
            <input
              value={form.organization}
              onChange={handleChange("organization")}
              required
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
              placeholder="Apex University"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300">Contact Name</label>
            <input
              value={form.contactName}
              onChange={handleChange("contactName")}
              required
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300">Contact Number</label>
            <input
              value={form.contactNumber}
              onChange={handleChange("contactNumber")}
              required
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
              placeholder="+1 987 654 3210"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300">Work Email</label>
            <input
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              required
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
              placeholder="issuer@apex.edu"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={handleChange("password")}
              required
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
              placeholder="••••••••"
            />
          </div>
          {error ? (
            <p className="md:col-span-2 text-sm text-rose-400 bg-rose-950/40 border border-rose-900 px-4 py-2 rounded-xl">
              {error}
            </p>
          ) : null}
          {success ? (
            <p className="md:col-span-2 text-sm text-emerald-400 bg-emerald-950/40 border border-emerald-900 px-4 py-2 rounded-xl">
              {success}
            </p>
          ) : null}
          <div className="md:col-span-2 flex items-center justify-between">
            <a className="text-sm text-slate-400 hover:text-white" href="/login">
              Already have access? Sign in
            </a>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-6 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit for review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
