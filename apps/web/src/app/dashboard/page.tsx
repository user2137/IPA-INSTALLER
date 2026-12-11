'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { UploadCloud, FileArchive, LogOut, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest, IPAFileItem, UserProfile } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [ipas, setIpas] = useState<IPAFileItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDashboard = useCallback(async (token: string) => {
    try {
      const [meRes, ipaRes] = await Promise.all([
        apiRequest<{ user: UserProfile }>('/auth/me', {}, token),
        apiRequest<IPAFileItem[]>('/ipas', {}, token),
      ]);
      setUser(meRes.user);
      setIpas(ipaRes);
    } catch {
      localStorage.removeItem('ipahub_token');
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    const token = localStorage.getItem('ipahub_token');
    if (!token) {
      router.push('/login');
      return;
    }
    loadDashboard(token);
  }, [loadDashboard, router]);

  async function handleFileUpload(file: File) {
    const token = localStorage.getItem('ipahub_token');
    if (!token) return;

    setUploading(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await apiRequest<{ duplicate: boolean; ipaFile: IPAFileItem }>(
        '/ipas/upload',
        { method: 'POST', body: formData },
        token,
      );

      setStatusMessage(
        res.duplicate
          ? `Duplicate detected: ${res.ipaFile.originalFilename} is already in your library.`
          : `Uploaded ${res.ipaFile.originalFilename} (SHA-256: ${res.ipaFile.sha256.slice(0, 12)}...)`,
      );
      await loadDashboard(token);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('ipahub_token');
    router.push('/login');
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <header className="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 font-semibold">
            <span className="h-7 w-7 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400 text-xs">
              IH
            </span>
            IPA Hub
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-zinc-400 hidden sm:inline">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Workspace Dashboard</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Upload `.ipa` packages for validation, SHA-256 deduplication, and upcoming analysis.
          </p>
        </div>

        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleFileUpload(file);
          }}
          className="block p-10 rounded-2xl border-2 border-dashed border-zinc-800 hover:border-indigo-500/60 bg-zinc-900/40 text-center cursor-pointer transition-colors"
        >
          <input
            type="file"
            accept=".ipa"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
          />
          <UploadCloud className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
          <p className="font-medium text-zinc-200">
            {uploading ? 'Uploading and validating IPA...' : 'Drop an .ipa file here, or click to browse'}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Validates .ipa extension, ZIP header, and SHA-256 checksum (max 500 MB)
          </p>
        </label>

        {statusMessage && (
          <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMessage}
          </div>
        )}

        <section className="rounded-2xl bg-zinc-900/50 border border-zinc-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
            <h2 className="font-medium text-zinc-100">Uploaded IPA Packages</h2>
            <span className="text-xs text-zinc-400">{ipas.length} total</span>
          </div>
          {ipas.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No IPA files uploaded yet.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/80">
              {ipas.map((ipa) => (
                <div key={ipa.id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileArchive className="w-5 h-5 text-indigo-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-100 truncate">
                        {ipa.originalFilename}
                      </p>
                      <p className="text-xs text-zinc-500 font-mono truncate">
                        SHA-256: {ipa.sha256.slice(0, 16)}...
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs text-zinc-400">
                      {(Number(ipa.sizeBytes) / (1024 * 1024)).toFixed(2)} MB
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs bg-zinc-800 text-zinc-300">
                      {ipa.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
