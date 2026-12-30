import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckSquare,
  Download,
  FileCode2,
  Inbox,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  Shield,
  Square,
  Trash2,
} from 'lucide-react';
import {
  DEPLOYMENT_STEPS,
  TESTING_CHECKLIST,
  WORDPRESS_INSTALL_STEPS,
  WORDPRESS_PLUGINS,
  type BookingInquiry,
  type StudioContent,
} from '../data/studioData';

interface WordPressKitPageProps {
  content: StudioContent;
  onUpdateContent: (next: StudioContent) => void;
  onResetContent: () => void;
  onDownloadCustomZip: () => void;
  downloadingZip: boolean;
}

type KitTab = 'editor' | 'files' | 'inbox' | 'plugins' | 'checklist';

interface ManifestFile {
  path: string;
  role: string;
  group: 'Core' | 'Templates' | 'Assets' | 'Docs';
}

export function WordPressKitPage({
  content,
  onUpdateContent,
  onResetContent,
  onDownloadCustomZip,
  downloadingZip,
}: WordPressKitPageProps) {
  const [tab, setTab] = useState<KitTab>('editor');
  const [draft, setDraft] = useState<StudioContent>(content);
  const [savedToast, setSavedToast] = useState(false);

  // Manifest state
  const [manifest, setManifest] = useState<ManifestFile[]>([]);

  // Interactive testing checklist state
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  // Admin Booking Inbox auth state (Bearer token held ONLY in React memory)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<{ configured: boolean; source: string } | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [bookings, setBookings] = useState<BookingInquiry[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);

  useEffect(() => {
    setDraft(content);
  }, [content]);

  useEffect(() => {
    fetch('/api/theme-files')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.files)) setManifest(d.files);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tab !== 'inbox') return;
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => setAdminStatus(d))
      .catch(() => setAdminStatus(null));
  }, [tab]);

  const loadBookings = async (token: string) => {
    setInboxLoading(true);
    try {
      const res = await fetch('/api/admin/bookings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
    } catch {
      setAuthError('Could not load booking inquiries.');
    } finally {
      setInboxLoading(false);
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = adminStatus?.source === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || 'Authentication failed.');
      } else {
        setAuthToken(data.token);
        setPasscodeInput('');
        setAdminStatus({ configured: true, source: 'claimed' });
        await loadBookings(data.token);
      }
    } catch {
      setAuthError('Network error during authentication.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setAuthToken(null);
    setBookings([]);
  };

  const handleStatusChange = async (id: string, status: BookingInquiry['status']) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const handleSaveEditor = (e: FormEvent) => {
    e.preventDefault();
    onUpdateContent(draft);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="w-full">
      {/* Header + Theme ZIP CTA */}
      <section className="bg-[#171717] text-[#F7F5F0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="space-y-4 max-w-2xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#C5A46D]">
              WordPress Deliverables &amp; Studio Admin
            </p>
            <h1 className="font-serif-display balance-text text-[clamp(2.15rem,4vw,3.4rem)] leading-[1.1] text-[#F7F5F0]">
              Installable WordPress Theme Kit
            </h1>
            <p className="text-sm sm:text-[15px] text-[#F7F5F0]/78 leading-relaxed">
              Customize studio copy and sample package pricing below, inspect every PHP template inside the theme archive, review submitted booking inquiries, or export your ready-to-upload <span className="font-mono text-xs text-[#C5A46D]">abdul-rahman-studio.zip</span>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              disabled={downloadingZip}
              onClick={onDownloadCustomZip}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-[#C5A46D] text-[#171717] text-sm font-medium hover:bg-[#d3b581] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingZip ? 'Packaging ZIP...' : 'Download Installable Theme ZIP'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="border-b border-[#E2DDD3] bg-[#F2EFE8]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 overflow-x-auto">
          <div role="tablist" aria-label="WordPress kit sections" className="flex items-center gap-1 min-w-max py-2">
            {(
              [
                ['editor', 'Studio Editor'],
                ['files', 'Theme Files'],
                ['inbox', 'Booking Inbox'],
                ['plugins', 'Plugins & Install'],
                ['checklist', 'SEO, Security & Testing'],
              ] as Array<[KitTab, string]>
            ).map(([key, label]) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(key)}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'border-[#171717] text-[#171717]'
                      : 'border-transparent text-[#5C5952] hover:text-[#171717]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
        {/* TAB 1: Interactive Studio Content Editor */}
        {tab === 'editor' && (
          <form onSubmit={handleSaveEditor} className="space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2DDD3]">
              <div>
                <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717]">
                  Editable Studio Settings &amp; Packages
                </h2>
                <p className="text-sm text-[#5C5952] mt-1">
                  Changes update the live preview immediately and are baked into <span className="font-mono text-xs text-[#171717]">functions.php</span> when you download the theme ZIP.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onResetContent}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#D7D1C5] text-xs font-medium text-[#333333] hover:border-[#171717] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#171717] text-[#F7F5F0] text-xs font-medium hover:bg-[#333333] transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>

            {savedToast && (
              <div role="status" className="p-4 border border-[#C5A46D] bg-white text-sm text-[#171717]">
                Studio settings saved. Browse the live site pages or click “Download Installable Theme ZIP” to export these defaults.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <label className="block space-y-2">
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">Business Name</span>
                <input
                  type="text"
                  value={draft.businessName}
                  onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">Hero Tagline</span>
                <input
                  type="text"
                  value={draft.tagline}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm"
                />
              </label>
              <label className="block space-y-2 md:col-span-2">
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">Hero Introduction</span>
                <textarea
                  rows={2}
                  value={draft.heroIntro}
                  onChange={(e) => setDraft({ ...draft, heroIntro: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">Studio Email</span>
                <input
                  type="email"
                  value={draft.studioEmail}
                  onChange={(e) => setDraft({ ...draft, studioEmail: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">Studio Phone</span>
                <input
                  type="text"
                  value={draft.studioPhone}
                  onChange={(e) => setDraft({ ...draft, studioPhone: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm"
                />
              </label>
            </div>

            <div className="pt-8 border-t border-[#E2DDD3] space-y-6">
              <h3 className="font-serif-display text-2xl text-[#171717]">
                Sample Pricing Packages
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {draft.packages.map((pkg, idx) => (
                  <div key={pkg.id} className="p-6 border border-[#E2DDD3] bg-white space-y-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs text-[#5C5952]">Package Name</span>
                      <input
                        type="text"
                        value={pkg.name}
                        onChange={(e) => {
                          const next = [...draft.packages];
                          next[idx] = { ...pkg, name: e.target.value };
                          setDraft({ ...draft, packages: next });
                        }}
                        className="w-full px-3 py-2 border border-[#D7D1C5] text-sm font-medium"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1.5">
                        <span className="text-xs text-[#5C5952]">Sample Price ($)</span>
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          value={pkg.price}
                          onChange={(e) => {
                            const next = [...draft.packages];
                            next[idx] = { ...pkg, price: Math.max(0, Number(e.target.value) || 0) };
                            setDraft({ ...draft, packages: next });
                          }}
                          className="w-full px-3 py-2 border border-[#D7D1C5] text-sm tabular-nums"
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs text-[#5C5952]">Edited Photos</span>
                        <input
                          type="number"
                          min={1}
                          max={2000}
                          value={pkg.editedPhotos}
                          onChange={(e) => {
                            const next = [...draft.packages];
                            next[idx] = { ...pkg, editedPhotos: Math.max(1, Number(e.target.value) || 1) };
                            setDraft({ ...draft, packages: next });
                          }}
                          className="w-full px-3 py-2 border border-[#D7D1C5] text-sm tabular-nums"
                        />
                      </label>
                    </div>
                    <label className="block space-y-1.5">
                      <span className="text-xs text-[#5C5952]">Duration</span>
                      <input
                        type="text"
                        value={pkg.duration}
                        onChange={(e) => {
                          const next = [...draft.packages];
                          next[idx] = { ...pkg, duration: e.target.value };
                          setDraft({ ...draft, packages: next });
                        }}
                        className="w-full px-3 py-2 border border-[#D7D1C5] text-sm"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </form>
        )}

        {/* TAB 2: Theme Files Manifest */}
        {tab === 'files' && (
          <div className="space-y-8">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717]">
                Inside <span className="font-mono text-xl">abdul-rahman-studio.zip</span>
              </h2>
              <p className="text-sm text-[#5C5952]">
                Every template follows WordPress coding standards with escaping, nonces, Elementor Free compatibility, custom post types, and bundled generated photography assets.
              </p>
            </div>

            <div className="overflow-x-auto border border-[#E2DDD3] bg-white">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2DDD3] bg-[#F2EFE8] text-xs uppercase tracking-[0.08em] text-[#5C5952]">
                    <th className="py-3.5 px-5 font-medium">File Path</th>
                    <th className="py-3.5 px-5 font-medium">Section</th>
                    <th className="py-3.5 px-5 font-medium">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DDD3]">
                  {manifest.map((file) => (
                    <tr key={file.path}>
                      <td className="py-3.5 px-5 font-mono text-xs text-[#171717] whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <FileCode2 className="w-3.5 h-3.5 text-[#A6844E]" />
                          {file.path}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#5C5952]">{file.group}</td>
                      <td className="py-3.5 px-5 text-sm text-[#333333]">{file.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Protected Server-Side Booking Inbox */}
        {tab === 'inbox' && (
          <div className="max-w-4xl space-y-8">
            {!authToken ? (
              <div className="p-8 sm:p-10 border border-[#E2DDD3] bg-white max-w-lg space-y-6">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-[#A6844E]" />
                  <h2 className="font-serif-display text-2xl text-[#171717]">
                    {adminStatus?.source === 'unclaimed' ? 'Claim Studio Admin Passcode' : 'Studio Admin Sign In'}
                  </h2>
                </div>
                <p className="text-sm text-[#5C5952] leading-relaxed">
                  {adminStatus?.source === 'unclaimed'
                    ? 'Client booking inquiries contain private contact details. Choose an admin passcode (minimum 8 characters) to lock this preview inbox.'
                    : 'Enter your Studio Admin passcode to review, update, or remove submitted client booking inquiries.'}
                </p>

                {authError && (
                  <div role="alert" className="p-3.5 border border-[#8f2d2d]/40 bg-[#fdf2f2] text-xs text-[#702020]">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  <label className="block space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">
                      {adminStatus?.source === 'unclaimed' ? 'Create Admin Passcode' : 'Admin Passcode'}
                    </span>
                    <input
                      type="password"
                      required
                      minLength={adminStatus?.source === 'unclaimed' ? 8 : 1}
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      className="w-full px-4 py-3 border border-[#D7D1C5] text-sm"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3.5 bg-[#171717] text-[#F7F5F0] text-sm font-medium hover:bg-[#333333] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {authLoading
                      ? 'Verifying...'
                      : adminStatus?.source === 'unclaimed'
                      ? 'Set Passcode & Open Inbox'
                      : 'Sign In'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E2DDD3]">
                  <div className="flex items-center gap-3">
                    <Inbox className="w-5 h-5 text-[#A6844E]" />
                    <div>
                      <h2 className="font-serif-display text-2xl text-[#171717]">Booking Inquiries</h2>
                      <p className="text-xs text-[#5C5952] tabular-nums">{bookings.length} inquiries stored</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D7D1C5] text-xs font-medium hover:border-[#171717] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>

                {inboxLoading ? (
                  <p className="text-sm text-[#5C5952] py-8">Loading inquiries...</p>
                ) : bookings.length === 0 ? (
                  <div className="p-10 border border-[#E2DDD3] bg-white text-center text-sm text-[#5C5952]">
                    No booking inquiries received yet. Submit a test inquiry on the Contact &amp; Booking page to see it appear here.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((b) => (
                      <article key={b.id} className="p-6 border border-[#E2DDD3] bg-white space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <h3 className="font-serif-display text-xl text-[#171717]">{b.fullName}</h3>
                            <p className="text-xs text-[#5C5952]">
                              <span className="font-mono text-[#A6844E]">{b.reference}</span> · {b.service} · {b.eventDate}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Status for ${b.fullName}`}
                              value={b.status}
                              onChange={(e) => handleStatusChange(b.id, e.target.value as BookingInquiry['status'])}
                              className="px-3 py-1.5 border border-[#D7D1C5] text-xs bg-[#F7F5F0]"
                            >
                              <option value="New">New</option>
                              <option value="Reviewed">Reviewed</option>
                              <option value="Confirmed">Confirmed</option>
                            </select>
                            <button
                              type="button"
                              aria-label={`Delete inquiry from ${b.fullName}`}
                              onClick={() => handleDeleteBooking(b.id)}
                              className="p-2 text-[#5C5952] hover:text-[#8f2d2d] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="text-xs text-[#333333] grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#E2DDD3]">
                          <p><strong>Email:</strong> {b.email}</p>
                          <p><strong>Phone:</strong> {b.phone}</p>
                          <p><strong>Package:</strong> {b.packageName}</p>
                        </div>
                        {b.message && <p className="text-sm text-[#333333] leading-relaxed">{b.message}</p>}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Plugins & Installation Guide */}
        {tab === 'plugins' && (
          <div className="space-y-16">
            <div className="space-y-6">
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717]">
                Recommended Free WordPress Plugins
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {WORDPRESS_PLUGINS.map((plugin) => (
                  <article key={plugin.name} className="p-6 border border-[#E2DDD3] bg-white space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif-display text-xl text-[#171717]">{plugin.name}</h3>
                      <span className="text-xs text-[#A6844E] font-medium">{plugin.tier}</span>
                    </div>
                    <p className="text-sm text-[#333333] leading-relaxed">{plugin.purpose}</p>
                    <p className="text-xs text-[#5C5952] pt-2 border-t border-[#E2DDD3]">{plugin.setupNote}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="space-y-6 pt-10 border-t border-[#E2DDD3]">
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717]">
                5-Step WordPress Installation Guide
              </h2>
              <div className="divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
                {WORDPRESS_INSTALL_STEPS.map((s) => (
                  <div key={s.step} className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4 flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[#A6844E]">{s.step}.</span>
                      <h3 className="font-serif-display text-xl text-[#171717]">{s.title}</h3>
                    </div>
                    <p className="md:col-span-8 text-sm text-[#333333] leading-relaxed">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: Testing Checklist, SEO & Live Deployment */}
        {tab === 'checklist' && (
          <div className="space-y-16">
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717]">
                    Website Testing Checklist
                  </h2>
                  <p className="text-sm text-[#5C5952] mt-1">
                    Track QA verification before handing over or launching your WordPress site.
                  </p>
                </div>
                <span className="text-sm font-mono text-[#A6844E] tabular-nums">
                  {completedCount} / {TESTING_CHECKLIST.length} verified
                </span>
              </div>

              <div className="divide-y divide-[#E2DDD3] border border-[#E2DDD3] bg-white">
                {TESTING_CHECKLIST.map((row, idx) => {
                  const checked = Boolean(checkedItems[idx]);
                  return (
                    <button
                      key={row.item}
                      type="button"
                      onClick={() => setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className="w-full p-4 sm:px-6 flex items-start gap-3.5 text-left hover:bg-[#F7F5F0]/60 transition-colors cursor-pointer"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#A6844E] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#5C5952] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className="text-xs text-[#A6844E] font-medium">{row.category}</span>
                        <p className={`text-sm ${checked ? 'line-through text-[#5C5952]' : 'text-[#171717]'}`}>
                          {row.item}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6 pt-10 border-t border-[#E2DDD3]">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-[#A6844E]" />
                <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717]">
                  Security &amp; Live Deployment Guide
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {DEPLOYMENT_STEPS.map((step) => (
                  <article key={step.title} className="p-6 border border-[#E2DDD3] bg-[#F2EFE8] space-y-2">
                    <h3 className="font-serif-display text-xl text-[#171717]">{step.title}</h3>
                    <p className="text-sm text-[#333333] leading-relaxed">{step.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
