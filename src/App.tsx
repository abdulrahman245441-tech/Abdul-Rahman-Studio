import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_STUDIO_CONTENT,
  type PageRoute,
  type PortfolioItem,
  type StudioContent,
} from './data/studioData';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Lightbox } from './components/Lightbox';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ServicesPage } from './pages/ServicesPage';
import { PackagesPage } from './pages/PackagesPage';
import { TestimonialsPage } from './pages/TestimonialsPage';
import { ContactPage } from './pages/ContactPage';
import { WordPressKitPage } from './pages/WordPressKitPage';

const STORAGE_KEY = 'arps_studio_content_v1';

const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'Abdul Rahman Photography Studio — Capturing Moments, Creating Memories',
  about: 'About — Abdul Rahman Photography Studio',
  portfolio: 'Portfolio — Abdul Rahman Photography Studio',
  services: 'Services — Abdul Rahman Photography Studio',
  packages: 'Packages & Pricing — Abdul Rahman Photography Studio',
  testimonials: 'Testimonials — Abdul Rahman Photography Studio',
  contact: 'Contact & Booking — Abdul Rahman Photography Studio',
  wordpress: 'WordPress Theme Kit — Abdul Rahman Photography Studio',
};

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'portfolio',
  'services',
  'packages',
  'testimonials',
  'contact',
  'wordpress',
];

function parseRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (VALID_ROUTES.includes(hash as PageRoute)) {
    return hash as PageRoute;
  }
  return 'home';
}

function loadSavedContent(): StudioContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_CONTENT;
    const parsed = JSON.parse(raw) as Partial<StudioContent>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_STUDIO_CONTENT;
    return {
      ...DEFAULT_STUDIO_CONTENT,
      businessName: typeof parsed.businessName === 'string' && parsed.businessName.trim() ? parsed.businessName : DEFAULT_STUDIO_CONTENT.businessName,
      tagline: typeof parsed.tagline === 'string' && parsed.tagline.trim() ? parsed.tagline : DEFAULT_STUDIO_CONTENT.tagline,
      heroIntro: typeof parsed.heroIntro === 'string' ? parsed.heroIntro : DEFAULT_STUDIO_CONTENT.heroIntro,
      studioEmail: typeof parsed.studioEmail === 'string' ? parsed.studioEmail : DEFAULT_STUDIO_CONTENT.studioEmail,
      studioPhone: typeof parsed.studioPhone === 'string' ? parsed.studioPhone : DEFAULT_STUDIO_CONTENT.studioPhone,
      packages:
        Array.isArray(parsed.packages) && parsed.packages.length === 3
          ? parsed.packages
          : DEFAULT_STUDIO_CONTENT.packages,
    };
  } catch {
    return DEFAULT_STUDIO_CONTENT;
  }
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseRouteFromHash() : 'home'
  );
  const [content, setContent] = useState<StudioContent>(loadSavedContent);
  const [presetService, setPresetService] = useState<string>('');
  const [presetPackage, setPresetPackage] = useState<string>('');

  // Global Lightbox state
  const [lightboxItems, setLightboxItems] = useState<PortfolioItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // WordPress Theme ZIP download state
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[route];
  }, [route]);

  const handleNavigate = useCallback(
    (next: PageRoute, preset?: { service?: string; packageName?: string }) => {
      if (preset?.service !== undefined) setPresetService(preset.service);
      if (preset?.packageName !== undefined) setPresetPackage(preset.packageName);
      setRoute(next);
      window.location.hash = next === 'home' ? '' : next;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleOpenLightbox = useCallback((items: PortfolioItem[], index: number) => {
    setLightboxItems(items);
    setLightboxIndex(index);
  }, []);

  const handleUpdateContent = useCallback((next: StudioContent) => {
    setContent(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota restrictions
    }
  }, []);

  const handleResetContent = useCallback(() => {
    setContent(DEFAULT_STUDIO_CONTENT);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const handleDownloadThemeZip = useCallback(async () => {
    setDownloadingZip(true);
    setZipError(null);
    try {
      const res = await fetch('/api/download-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: content.businessName,
          tagline: content.tagline,
          heroIntro: content.heroIntro,
          studioEmail: content.studioEmail,
          studioPhone: content.studioPhone,
          studioLocation: content.studioLocation,
          packages: content.packages,
          testimonials: content.testimonials,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || 'Unable to generate theme ZIP file.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'abdul-rahman-studio.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setZipError(err instanceof Error ? err.message : 'Download failed. Please try again.');
    } finally {
      setDownloadingZip(false);
    }
  }, [content]);

  // Display compact brand wordmark in header
  const shortBrand = content.businessName.replace(/\s+Photography\s+Studio$/i, '').trim() || 'Abdul Rahman';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#171717]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#171717] focus:text-[#F7F5F0] focus:text-sm"
      >
        Skip to content
      </a>

      <Header activeRoute={route} onNavigate={handleNavigate} studioShortName={shortBrand} />

      {zipError && (
        <div
          role="alert"
          className="bg-[#fdf2f2] border-b border-[#8f2d2d]/30 text-[#702020] px-6 py-3 text-sm flex items-center justify-between gap-4"
        >
          <span>{zipError}</span>
          <button
            type="button"
            onClick={() => setZipError(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <main id="main-content" className="flex-1 w-full">
        {route === 'home' && (
          <HomePage
            content={content}
            onNavigate={handleNavigate}
            onOpenLightbox={handleOpenLightbox}
            onQuickDownloadZip={handleDownloadThemeZip}
            downloadingZip={downloadingZip}
          />
        )}
        {route === 'about' && <AboutPage content={content} onNavigate={handleNavigate} />}
        {route === 'portfolio' && (
          <PortfolioPage content={content} onOpenLightbox={handleOpenLightbox} />
        )}
        {route === 'services' && <ServicesPage content={content} onNavigate={handleNavigate} />}
        {route === 'packages' && <PackagesPage content={content} onNavigate={handleNavigate} />}
        {route === 'testimonials' && (
          <TestimonialsPage content={content} onNavigate={handleNavigate} />
        )}
        {route === 'contact' && (
          <ContactPage
            content={content}
            presetService={presetService}
            presetPackage={presetPackage}
          />
        )}
        {route === 'wordpress' && (
          <WordPressKitPage
            content={content}
            onUpdateContent={handleUpdateContent}
            onResetContent={handleResetContent}
            onDownloadCustomZip={handleDownloadThemeZip}
            downloadingZip={downloadingZip}
          />
        )}
      </main>

      <Footer content={content} onNavigate={handleNavigate} />

      <Lightbox
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
