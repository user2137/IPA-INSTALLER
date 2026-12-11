import Link from 'next/link';
import { ArrowRight, ShieldCheck, FileArchive, Smartphone } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col">
      <header className="border-b border-zinc-800/80 backdrop-blur-md sticky top-0 z-20 bg-zinc-950/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-semibold tracking-tight text-lg">
            <span className="h-7 w-7 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400 text-sm">
              IH
            </span>
            IPA Hub
          </div>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/login" className="text-zinc-400 hover:text-zinc-100 transition-colors">
              Sign in
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-lg bg-zinc-100 text-zinc-950 font-medium hover:bg-zinc-200 transition-colors"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-6 py-20 w-full">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Apple-compliant IPA analysis & authorized signing
          </div>
          <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-zinc-50 leading-[1.1]">
            Manage, inspect, and sign iOS packages with precision.
          </h1>
          <p className="mt-6 text-lg text-zinc-400 leading-relaxed max-w-2xl">
            IPA Hub gives iOS teams and developers a secure workspace to upload IPA archives,
            inspect Info.plist metadata and entitlements, manage authorized certificates, and
            track supported installation workflows.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-medium transition-colors"
            >
              Create workspace
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 font-medium transition-colors"
            >
              Open dashboard
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80">
            <FileArchive className="w-6 h-6 text-indigo-400 mb-4" />
            <h3 className="font-medium text-zinc-100">Deep IPA Inspection</h3>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              Validates ZIP headers, computes SHA-256 checksums, and prepares archives for
              isolated metadata & entitlement extraction.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80">
            <ShieldCheck className="w-6 h-6 text-emerald-400 mb-4" />
            <h3 className="font-medium text-zinc-100">Authorized Signing Only</h3>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              Supports Personal Development, Ad Hoc, and Organizational workflows without
              collecting Apple ID passwords.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80">
            <Smartphone className="w-6 h-6 text-sky-400 mb-4" />
            <h3 className="font-medium text-zinc-100">Supported Workflows</h3>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              Tracks device eligibility, certificate expiry reminders, and user-initiated
              installation manifests.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
