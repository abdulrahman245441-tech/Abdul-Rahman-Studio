import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageRoute } from '../data/studioData';

const SITE_LOGO_URL = '/assets/aistudio/Abdul_Rahman_Photography_Logo_be7df497.png';

interface HeaderProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  studioShortName: string;
}

const NAV_ITEMS: Array<{ route: PageRoute; label: string }> = [
  { route: 'about', label: 'About' },
  { route: 'portfolio', label: 'Portfolio' },
  { route: 'services', label: 'Services' },
  { route: 'packages', label: 'Packages' },
  { route: 'testimonials', label: 'Testimonials' },
];

export function Header({ activeRoute, onNavigate, studioShortName }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelect = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#171717]/97 backdrop-blur-md border-b border-[#F7F5F0]/12 text-[#F7F5F0]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-[76px] flex items-center justify-between gap-8">
        {/* Zone 1: Custom site logo */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          aria-label={`${studioShortName} Photography Studio — Home`}
          className="inline-flex items-center shrink-0 cursor-pointer focus-visible:outline-[#C5A46D]"
        >
          <img
            src={SITE_LOGO_URL}
            alt={`${studioShortName} Photography Studio`}
            className="h-[52px] sm:h-[58px] w-auto object-contain mix-blend-lighten select-none"
          />
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-9 text-[14px] font-normal"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                data-active={isActive}
                className={`editorial-link whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-[#F7F5F0] font-medium' : 'text-[#F7F5F0]/75 hover:text-[#F7F5F0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu toggle on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('contact')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-[13px] font-medium tracking-[0.03em] bg-[#C5A46D] text-[#171717] hover:bg-[#d3b581] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Session
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-studio-nav"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#F7F5F0] hover:bg-[#F7F5F0]/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-studio-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#F7F5F0]/12 bg-[#171717] px-6 py-6"
        >
          <div className="flex flex-col space-y-1">
            <button
              type="button"
              onClick={() => handleSelect('home')}
              className={`text-left py-3 text-base border-b border-[#F7F5F0]/10 cursor-pointer ${
                activeRoute === 'home' ? 'text-[#C5A46D] font-medium' : 'text-[#F7F5F0]/80'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`text-left py-3 text-base border-b border-[#F7F5F0]/10 cursor-pointer ${
                  activeRoute === item.route ? 'text-[#C5A46D] font-medium' : 'text-[#F7F5F0]/80'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSelect('wordpress')}
              className={`text-left py-3 text-base border-b border-[#F7F5F0]/10 cursor-pointer ${
                activeRoute === 'wordpress' ? 'text-[#C5A46D] font-medium' : 'text-[#F7F5F0]/80'
              }`}
            >
              WordPress Theme Kit
            </button>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => handleSelect('contact')}
                className="w-full py-3.5 text-sm font-medium bg-[#C5A46D] text-[#171717] hover:bg-[#d3b581] transition-colors cursor-pointer"
              >
                Book Session
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
