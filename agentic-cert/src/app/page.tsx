import Link from "next/link";
import VerifierForm from "@/components/VerifierForm";

const navigation = [
  { label: "Verify", href: "#verify" },
  { label: "Issuer Portal", href: "/login" },
  { label: "Admin", href: "/login" },
];

const features = [
  {
    title: "AI-assisted data extraction",
    description:
      "Gemini 2.0 Flash digitises certificates with OCR-free extraction for consistent, structured validation.",
  },
  {
    title: "Permissioned blockchain registry",
    description:
      "Each certificate hash is notarised on-chain, guaranteeing tamper evidence and auditability.",
  },
  {
    title: "Unified presentation layer",
    description:
      "Administrators enforce a single PPTX template so every certificate shares the national brand language.",
  },
];

const Home = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-950/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600" />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Agentic Trust Layer</p>
              <p className="text-lg font-semibold">Credential Verification Cloud</p>
            </div>
          </div>
          <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-white">
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white/20"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-16">
        <section className="grid gap-10 md:grid-cols-2">
          <div className="space-y-8">
            <p className="inline-flex items-center rounded-full border border-slate-800 bg-slate-900/70 px-4 py-2 text-xs uppercase tracking-widest text-slate-300">
              AI + blockchain secured
            </p>
            <h1 className="text-4xl font-semibold leading-tight md:text-6xl">
              Issue, verify and trust academic credentials instantly.
            </h1>
            <p className="text-lg text-slate-400">
              Government bodies and universities use Agentic Credential Suite to generate branded degree
              certificates, notarise them on a ledger and let employers verify authenticity in seconds.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-6 py-3 text-center text-sm font-semibold tracking-wide text-white hover:opacity-90"
              >
                Become an issuer
              </Link>
              <Link
                href="#verify"
                className="rounded-xl border border-slate-700 px-6 py-3 text-center text-sm font-semibold tracking-wide text-slate-300 hover:border-slate-500"
              >
                Verify a certificate
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <p className="text-sm font-semibold text-white">{feature.title}</p>
                  <p className="mt-2 text-xs text-slate-400">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl">
            <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-blue-600/30 to-indigo-600/20 p-6">
              <p className="text-xs uppercase tracking-widest text-slate-300">UUID snapshot</p>
              <p className="mt-4 text-xl font-semibold text-white">Multi-factor authenticity</p>
              <p className="mt-3 text-sm text-slate-400">
                Every generated PPTX carries a keccak-256 hash, issuer signature, Gemini extracted payload and
                matching metadata stored in MongoDB Atlas.
              </p>
              <div className="mt-6 grid gap-3 text-xs text-slate-300">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <p className="text-slate-500">Security anchors</p>
                  <p>JWT sessions · Role approvals · Chain notarisation</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <p className="text-slate-500">Template fields</p>
                  <p>{'{NAME} · {DATE_OF_BIRTH} · {PROGRAM} · {CANDIDATE_IMAGE}'}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="verify" className="mt-16 grid gap-6 md:grid-cols-[2fr_3fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-2xl font-semibold text-white">Modern credential compliance</h2>
            <p className="mt-4 text-sm text-slate-400">
              Admin portal governs issuer onboarding, template distribution and revocation policies. Issuers are
              provisioned only after manual approval and all sessions use rotating JWT cookies.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              <li>• Multi-stage issuer approval with admin arbitration</li>
              <li>• Tamper-evident storage via keccak hashes & blockchain</li>
              <li>• Automated Gemini checks to warn about document edits</li>
            </ul>
            <div className="mt-6 flex gap-3">
              <Link
                href="/login"
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:opacity-90"
              >
                Admin console
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-slate-700 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-slate-300 hover:border-slate-500"
              >
                Issuer workspace
              </Link>
            </div>
          </div>
          <VerifierForm />
        </section>
      </main>
      <footer className="border-t border-slate-900/80 bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Agentic Credential Suite. All rights reserved.</p>
          <p>Secured with JWT · Gemini · keccak256 · Vercel edge</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
