import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import type { BookingInquiry } from './src/data/studioData';
import { buildWordPressThemeZip, THEME_FILE_MANIFEST } from './server/wpThemeBuilder';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));

// Minimal security headers for API responses
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Persistent server-side data store (no secrets written here — only bookings & admin scrypt hash)
const DATA_DIR = path.resolve(process.cwd(), 'data');
const BOOKINGS_FILE = path.resolve(DATA_DIR, 'bookings.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface StoredAdminHash {
  salt: string;
  hash: string;
  claimedAt: string;
}

function readBookings(): BookingInquiry[] {
  try {
    if (!fs.existsSync(BOOKINGS_FILE)) return [];
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeBookings(bookings: BookingInquiry[]): void {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf8');
}

function readAdminHash(): StoredAdminHash | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasscode(passcode: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPasscodeTimingSafe(input: string, stored: StoredAdminHash): boolean {
  const computed = crypto.scryptSync(input, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

function verifyEnvPasscode(input: string): boolean {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (!envPass) return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(envPass).digest();
  return crypto.timingSafeEqual(a, b);
}

// In-memory Bearer session tokens (expires after 8 hours)
const activeSessions = new Map<string, number>();
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isTokenValid(token: string): boolean {
  const exp = activeSessions.get(token);
  if (!exp) return false;
  if (Date.now() > exp) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization || '';
  const match = /^Bearer\s+([a-f0-9]{64})$/i.exec(auth);
  if (!match || !isTokenValid(match[1])) {
    res.status(401).json({ error: 'Authentication required. Please sign in to Studio Admin.' });
    return;
  }
  next();
}

// Lightweight per-IP rate limiter for booking form spam protection
const recentSubmissions = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 8;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (recentSubmissions.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (list.length >= RATE_LIMIT_MAX) {
    recentSubmissions.set(ip, list);
    return true;
  }
  list.push(now);
  recentSubmissions.set(ip, list);
  return false;
}

// Zod validation schemas
const bookingSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(140),
  phone: z.string().trim().min(6, 'Please enter a valid phone number.').max(40),
  service: z.enum([
    'Wedding Photography',
    'Portrait Photography',
    'Event Photography',
    'Fashion Photography',
    'Product Photography',
  ]),
  eventDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid event date.'),
  packageName: z.string().trim().max(80).optional().default('Custom / Undecided'),
  message: z.string().trim().max(2000).optional().default(''),
  website: z.string().max(200).optional().default(''), // Honeypot field
});

const statusUpdateSchema = z.object({
  status: z.enum(['New', 'Reviewed', 'Confirmed']),
});

const themeCustomSchema = z.object({
  businessName: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(180).optional(),
  heroIntro: z.string().trim().max(500).optional(),
  studioEmail: z.string().trim().email().max(120).optional(),
  studioPhone: z.string().trim().max(60).optional(),
  studioLocation: z.string().trim().max(120).optional(),
  packages: z
    .array(
      z.object({
        id: z.string().max(40),
        name: z.string().trim().min(2).max(60),
        subtitle: z.string().trim().max(80),
        price: z.number().min(0).max(100000),
        currency: z.string().trim().max(4),
        duration: z.string().trim().max(60),
        editedPhotos: z.number().int().min(1).max(2000),
        highlight: z.boolean(),
        features: z.array(z.string().trim().max(140)).max(12),
        deliveryNote: z.string().trim().max(140),
      })
    )
    .length(3)
    .optional(),
  testimonials: z
    .array(
      z.object({
        id: z.string().max(40),
        name: z.string().trim().min(2).max(80),
        role: z.string().trim().max(100),
        service: z.enum(['Wedding', 'Portrait', 'Event', 'Fashion', 'Product']),
        rating: z.number().int().min(1).max(5),
        quote: z.string().trim().min(5).max(600),
        sampleLabel: z.string().trim().max(80),
      })
    )
    .max(12)
    .optional(),
});

// ---- Public API Routes ----

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'abdul-rahman-studio' });
});

app.get('/api/theme-files', (_req: Request, res: Response) => {
  res.json({ files: THEME_FILE_MANIFEST });
});

app.post('/api/bookings', (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({ error: 'Too many inquiries submitted recently. Please wait a few minutes and try again.' });
    return;
  }

  const parsed = bookingSchema.safeParse(req.body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Invalid inquiry details.';
    res.status(400).json({ error: firstIssue });
    return;
  }

  const data = parsed.data;
  // Silently acknowledge bots that fill the hidden honeypot field
  if (data.website.trim().length > 0) {
    res.status(201).json({
      ok: true,
      reference: `ARPS-${crypto.randomInt(1000, 9999)}`,
      message: 'Your booking inquiry has been received.',
    });
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selected = new Date(`${data.eventDate}T00:00:00`);
  if (Number.isNaN(selected.getTime()) || selected < today) {
    res.status(400).json({ error: 'Please choose today or a future date for your session.' });
    return;
  }

  const bookings = readBookings();
  const reference = `ARPS-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${bookings.length + 101}`;
  const inquiry: BookingInquiry = {
    id: crypto.randomUUID(),
    reference,
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    service: data.service,
    eventDate: data.eventDate,
    packageName: data.packageName || 'Custom / Undecided',
    message: data.message,
    status: 'New',
    createdAt: new Date().toISOString(),
  };

  bookings.unshift(inquiry);
  writeBookings(bookings);

  res.status(201).json({
    ok: true,
    reference,
    message: 'Thank you. Your booking inquiry has been saved and our studio will respond within one business day.',
  });
});

// ---- Admin Authentication (first-run claim or ADMIN_PASSCODE env) ----

app.get('/api/admin/status', (_req: Request, res: Response) => {
  const envConfigured = Boolean((process.env.ADMIN_PASSCODE || '').trim());
  const hashExists = Boolean(readAdminHash());
  res.json({
    configured: envConfigured || hashExists,
    source: envConfigured ? 'env' : hashExists ? 'claimed' : 'unclaimed',
  });
});

app.post('/api/admin/claim', (req: Request, res: Response) => {
  if ((process.env.ADMIN_PASSCODE || '').trim()) {
    res.status(409).json({ error: 'Admin passcode is already managed via environment configuration.' });
    return;
  }
  if (readAdminHash()) {
    res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
    return;
  }
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (passcode.length < 8 || passcode.length > 128) {
    res.status(400).json({ error: 'Choose an admin passcode between 8 and 128 characters.' });
    return;
  }
  const { salt, hash } = hashPasscode(passcode);
  const payload: StoredAdminHash = { salt, hash, claimedAt: new Date().toISOString() };
  fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(payload, null, 2), 'utf8');
  const token = createSessionToken();
  res.status(201).json({ ok: true, token });
});

app.post('/api/admin/login', (req: Request, res: Response) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode) {
    res.status(400).json({ error: 'Please enter your admin passcode.' });
    return;
  }
  const envConfigured = Boolean((process.env.ADMIN_PASSCODE || '').trim());
  let valid = false;
  if (envConfigured) {
    valid = verifyEnvPasscode(passcode);
  } else {
    const stored = readAdminHash();
    if (!stored) {
      res.status(409).json({ error: 'No admin passcode configured yet. Set one using first-run setup.' });
      return;
    }
    valid = verifyPasscodeTimingSafe(passcode, stored);
  }
  if (!valid) {
    res.status(401).json({ error: 'Incorrect admin passcode.' });
    return;
  }
  const token = createSessionToken();
  res.json({ ok: true, token });
});

app.post('/api/admin/logout', (req: Request, res: Response) => {
  const auth = req.headers.authorization || '';
  const match = /^Bearer\s+([a-f0-9]{64})$/i.exec(auth);
  if (match) {
    activeSessions.delete(match[1]);
  }
  res.json({ ok: true });
});

// ---- Protected Studio Admin Booking Inbox Routes ----

app.get('/api/admin/bookings', requireAdmin, (_req: Request, res: Response) => {
  res.json({ bookings: readBookings() });
});

app.patch('/api/admin/bookings/:id', requireAdmin, (req: Request, res: Response) => {
  const parsed = statusUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid booking status.' });
    return;
  }
  const bookings = readBookings();
  const target = bookings.find((b) => b.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Booking inquiry not found.' });
    return;
  }
  target.status = parsed.data.status;
  writeBookings(bookings);
  res.json({ ok: true, booking: target });
});

app.delete('/api/admin/bookings/:id', requireAdmin, (req: Request, res: Response) => {
  const bookings = readBookings();
  const next = bookings.filter((b) => b.id !== req.params.id);
  if (next.length === bookings.length) {
    res.status(404).json({ error: 'Booking inquiry not found.' });
    return;
  }
  writeBookings(next);
  res.json({ ok: true });
});

// ---- Installable WordPress Theme ZIP Download ----

app.get('/api/download-theme', async (_req: Request, res: Response) => {
  try {
    const zipBuffer = await buildWordPressThemeZip();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="abdul-rahman-studio.zip"');
    res.setHeader('Content-Length', String(zipBuffer.length));
    res.send(zipBuffer);
  } catch (err) {
    console.error('Theme ZIP build failed:', err);
    res.status(500).json({ error: 'Unable to package WordPress theme archive.' });
  }
});

app.post('/api/download-theme', async (req: Request, res: Response) => {
  const parsed = themeCustomSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid studio configuration for WordPress theme export.' });
    return;
  }
  try {
    const zipBuffer = await buildWordPressThemeZip(parsed.data);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="abdul-rahman-studio.zip"');
    res.setHeader('Content-Length', String(zipBuffer.length));
    res.send(zipBuffer);
  } catch (err) {
    console.error('Customized theme ZIP build failed:', err);
    res.status(500).json({ error: 'Unable to package customized WordPress theme archive.' });
  }
});

// ---- Vite dev middleware or production static files ----

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Abdul Rahman Photography Studio running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
