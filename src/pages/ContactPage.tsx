import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Clock, ShieldCheck } from 'lucide-react';
import type { StudioContent } from '../data/studioData';

interface ContactPageProps {
  content: StudioContent;
  presetService?: string;
  presetPackage?: string;
}

const SERVICE_OPTIONS = [
  'Wedding Photography',
  'Portrait Photography',
  'Event Photography',
  'Fashion Photography',
  'Product Photography',
];

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function ContactPage({ content, presetService = '', presetPackage = '' }: ContactPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(presetService);
  const [eventDate, setEventDate] = useState('');
  const [packageName, setPackageName] = useState(presetPackage);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot spam trap

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (presetService) setService(presetService);
  }, [presetService]);

  useEffect(() => {
    if (presetPackage) setPackageName(presetPackage);
  }, [presetPackage]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!service) {
      setError('Please select a photography service.');
      return;
    }
    if (!eventDate) {
      setError('Please choose your preferred event date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service,
          eventDate,
          packageName: packageName || 'Custom / Undecided',
          message: message.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not submit your inquiry. Please check your entries.');
      } else {
        setSubmittedRef(data.reference || 'ARPS-RECEIVED');
        setFullName('');
        setEmail('');
        setPhone('');
        setEventDate('');
        setMessage('');
        setWebsite('');
      }
    } catch {
      setError('Network error while sending your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-16 pb-12 lg:pt-24 lg:pb-16 border-b border-[#E2DDD3]">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A6844E] mb-4">
          Contact &amp; Booking
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h1 className="font-serif-display balance-text text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.1] text-[#171717]">
            Reserve Your Session
          </h1>
          <p className="text-sm text-[#5C5952] max-w-md leading-relaxed">
            Share your preferred date, photography service, and session notes. Every inquiry is validated, spam-protected, and stored directly for studio review.
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7">
            {submittedRef ? (
              <div
                role="status"
                className="p-8 sm:p-10 border border-[#C5A46D] bg-white/80 space-y-5"
              >
                <div className="flex items-center gap-3 text-[#171717]">
                  <CheckCircle2 className="w-6 h-6 text-[#A6844E]" />
                  <h2 className="font-serif-display text-2xl sm:text-3xl">
                    Inquiry Received
                  </h2>
                </div>
                <p className="text-sm text-[#333333] leading-relaxed">
                  Thank you for reaching out to {content.businessName}. Your booking request has been saved securely and our team will respond within one business day to confirm availability.
                </p>
                <div className="py-4 border-y border-[#E2DDD3] flex items-center justify-between text-sm">
                  <span className="text-[#5C5952]">Reference Number</span>
                  <span className="font-mono font-medium text-[#171717]">{submittedRef}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="px-6 py-3 bg-[#171717] text-[#F7F5F0] text-sm font-medium hover:bg-[#333333] transition-colors cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Hidden Honeypot Spam Protection Field */}
                <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                  <label htmlFor="booking-website">Company Website</label>
                  <input
                    id="booking-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-4 border border-[#8f2d2d]/40 bg-[#fdf2f2] text-sm text-[#702020]"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <label className="block space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm text-[#171717] focus:border-[#171717] focus:outline-none transition-colors"
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">
                      Email Address *
                    </span>
                    <input
                      type="email"
                      required
                      maxLength={140}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm text-[#171717] focus:border-[#171717] focus:outline-none transition-colors"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <label className="block space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">
                      Phone Number *
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={40}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm text-[#171717] focus:border-[#171717] focus:outline-none transition-colors"
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">
                      Event / Session Date *
                    </span>
                    <input
                      type="date"
                      required
                      min={getTodayIso()}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm text-[#171717] focus:border-[#171717] focus:outline-none transition-colors"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <label className="block space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">
                      Photography Service *
                    </span>
                    <select
                      required
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm text-[#171717] focus:border-[#171717] focus:outline-none transition-colors"
                    >
                      <option value="">Select a service</option>
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">
                      Package Selection
                    </span>
                    <select
                      value={packageName}
                      onChange={(e) => setPackageName(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm text-[#171717] focus:border-[#171717] focus:outline-none transition-colors"
                    >
                      <option value="">Undecided / Custom Quote</option>
                      {content.packages.map((pkg) => (
                        <option key={pkg.id} value={pkg.name}>
                          {pkg.name} ({pkg.currency}{pkg.price} sample)
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-2">
                  <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#333333]">
                    Additional Message
                  </span>
                  <textarea
                    rows={5}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your venue, timeline, aesthetic inspiration, or special requests..."
                    className="w-full px-4 py-3 bg-white border border-[#D7D1C5] text-sm text-[#171717] focus:border-[#171717] focus:outline-none transition-colors resize-y"
                  />
                </label>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-4 bg-[#171717] text-[#F7F5F0] text-sm font-medium tracking-[0.02em] hover:bg-[#333333] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {submitting ? 'Sending Inquiry...' : 'Submit Booking Inquiry'}
                  </button>
                  <p className="inline-flex items-center gap-2 text-xs text-[#5C5952]">
                    <ShieldCheck className="w-4 h-4 text-[#A6844E] shrink-0" />
                    <span>Protected with validation &amp; spam filtering</span>
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* Direct Studio Details */}
          <aside className="lg:col-span-5 p-8 sm:p-10 border border-[#E2DDD3] bg-[#F2EFE8] space-y-8">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.12em] text-[#A6844E]">
                Direct Inquiries
              </p>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717]">
                Studio Details
              </h2>
            </div>

            <div className="space-y-5 text-sm text-[#333333]">
              <div className="flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-[#A6844E] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5C5952] mb-0.5">Email</p>
                  <a href={`mailto:${content.studioEmail}`} className="hover:text-[#A6844E] transition-colors">
                    {content.studioEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-[#A6844E] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5C5952] mb-0.5">Phone</p>
                  <p className="tabular-nums">{content.studioPhone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#A6844E] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5C5952] mb-0.5">Availability</p>
                  <p>{content.studioLocation}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-4 h-4 text-[#A6844E] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5C5952] mb-0.5">Studio Hours</p>
                  <p>{content.studioHours}</p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#D7D1C5] text-xs text-[#5C5952] leading-relaxed">
              In the WordPress theme, this booking form uses WordPress nonces, honeypot spam protection, input sanitization, private <span className="font-mono text-[#171717]">arps_booking</span> post storage, and authenticated <span className="font-mono text-[#171717]">WP Mail SMTP</span> email delivery.
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
