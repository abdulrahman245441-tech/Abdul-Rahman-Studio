export type PageRoute =
  | 'home'
  | 'about'
  | 'portfolio'
  | 'services'
  | 'packages'
  | 'testimonials'
  | 'contact'
  | 'wordpress';

export type GalleryCategory = 'All' | 'Wedding' | 'Portrait' | 'Event' | 'Fashion' | 'Product';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  location: string;
  year: string;
  camera: string;
  lens: string;
  settings: string;
  image: string;
  alt: string;
  aspect: 'landscape' | 'portrait';
  featured: boolean;
  story: string;
  demoLabel: string;
}

export interface StudioService {
  id: string;
  index: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  image: string;
  alt: string;
  description: string;
  features: string[];
  turnaround: string;
}

export interface PricingPackage {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  currency: string;
  duration: string;
  editedPhotos: number;
  highlight: boolean;
  features: string[];
  deliveryNote: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  service: Exclude<GalleryCategory, 'All'>;
  rating: number;
  quote: string;
  sampleLabel: string;
}

export interface StudioContent {
  businessName: string;
  tagline: string;
  heroIntro: string;
  studioEmail: string;
  studioPhone: string;
  studioLocation: string;
  studioHours: string;
  instagramHandle: string;
  aboutHeading: string;
  aboutBio: string;
  philosophy: string;
  mission: string;
  vision: string;
  portfolio: PortfolioItem[];
  services: StudioService[];
  packages: PricingPackage[];
  testimonials: TestimonialItem[];
}

export interface BookingInquiry {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  service: string;
  eventDate: string;
  packageName: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Confirmed';
  createdAt: string;
}

export const STUDIO_IMAGES = {
  heroWedding: '/src/assets/images/hero_wedding_luxury_1798599545804.jpg',
  weddingCeremony: '/src/assets/images/portfolio_wedding_ceremony_1798599546059.jpg',
  portraitFounder: '/src/assets/images/portfolio_portrait_editorial_1798599545734.jpg',
  eventGala: '/src/assets/images/portfolio_event_gala_1798599546641.jpg',
  fashionEditorial: '/src/assets/images/portfolio_fashion_editorial_1798599546987.jpg',
  productLuxury: '/src/assets/images/portfolio_product_luxury_1798599547750.jpg',
} as const;

export const DEFAULT_STUDIO_CONTENT: StudioContent = {
  businessName: 'Abdul Rahman Photography Studio',
  tagline: 'Capturing Moments, Creating Memories.',
  heroIntro:
    'Editorial wedding, portrait, event, fashion, and commercial product photography crafted with calm direction, architectural light, and timeless color grading.',
  studioEmail: 'hello@abdulrahmanstudio.example',
  studioPhone: '+1 (555) 234-8910',
  studioLocation: 'By Appointment · Available Worldwide',
  studioHours: 'Tue – Sun · 09:00 – 19:00',
  instagramHandle: '@abdulrahmanstudio',
  aboutHeading: 'Quiet observation, intentional light, lasting heirloom photographs.',
  aboutBio:
    'Abdul Rahman founded Abdul Rahman Photography Studio with a simple commitment: every milestone deserves photographs that feel honest decades from now. Drawing from classical editorial portraiture and architectural composition, the studio pairs unhurried creative direction with discreet documentary coverage.',
  philosophy:
    'Great photography rarely asks a subject to perform. We work with natural window light, measured shadows, and calm pacing so genuine expression and material detail lead every frame.',
  mission:
    'To deliver museum-grade photography and attentive client service—from initial creative brief and timeline guidance to color-calibrated galleries and archival print albums.',
  vision:
    'To set an enduring standard for refined, story-first photography across weddings, cultural celebrations, independent fashion houses, and discerning brands.',
  portfolio: [
    {
      id: 'plate-01',
      title: 'Limestone Colonnade Walk',
      category: 'Wedding',
      location: 'Heritage Courtyard Estate',
      year: '2026',
      camera: 'Leica SL2',
      lens: '50mm Summilux',
      settings: 'f/2.0 · 1/1000s · ISO 160',
      image: STUDIO_IMAGES.heroWedding,
      alt: 'Bride and groom walking together through a sunlit limestone colonnade at golden hour',
      aspect: 'landscape',
      featured: true,
      story:
        'Timed for the twenty-minute golden hour corridor where low sunlight cut obliquely across classical limestone columns, balancing bright silk highlights with warm architectural shadow.',
      demoLabel: 'Demo portfolio image',
    },
    {
      id: 'plate-02',
      title: 'Twilight Stone Arch Vows',
      category: 'Wedding',
      location: 'Cloister Garden Pavilion',
      year: '2026',
      camera: 'Leica SL2',
      lens: '35mm Apo-Summicron',
      settings: 'f/2.0 · 1/250s · ISO 640',
      image: STUDIO_IMAGES.weddingCeremony,
      alt: 'Couple exchanging vows beneath candlelit stone arches framed by ivory florals',
      aspect: 'landscape',
      featured: true,
      story:
        'An intimate vow exchange framed naturally by a stone archway and taper candles. Exposed slightly under to preserve candlelight warmth and delicate floral texture.',
      demoLabel: 'Demo portfolio image',
    },
    {
      id: 'plate-03',
      title: 'Natural Light Studio Portrait',
      category: 'Portrait',
      location: 'Daylight Atelier',
      year: '2026',
      camera: 'Leica M11',
      lens: '85mm f/1.4',
      settings: 'f/2.0 · 1/500s · ISO 100',
      image: STUDIO_IMAGES.portraitFounder,
      alt: 'Editorial portrait of Abdul Rahman holding a black rangefinder camera beside a sunlit plaster wall',
      aspect: 'portrait',
      featured: true,
      story:
        'Photographed using a single north-facing studio window against lime-washed plaster. Soft negative fill on camera-right defines contour while retaining authentic skin tone.',
      demoLabel: 'Demo portfolio image',
    },
    {
      id: 'plate-04',
      title: 'Candlelit Heritage Gala',
      category: 'Event',
      location: 'Grand Timber Ballroom',
      year: '2026',
      camera: 'Leica SL2',
      lens: '35mm f/1.8',
      settings: 'f/2.0 · 1/125s · ISO 1600',
      image: STUDIO_IMAGES.eventGala,
      alt: 'Black-tie evening gala banquet tables lit by tall beeswax taper candles inside a historic ballroom',
      aspect: 'landscape',
      featured: true,
      story:
        'Documented without intrusive flash during dinner toasts so the atmosphere of beeswax taper candles, crystal glassware, and unscripted conversation remained intact.',
      demoLabel: 'Demo portfolio image',
    },
    {
      id: 'plate-05',
      title: 'Sculptural Silk Lookbook',
      category: 'Fashion',
      location: 'Concrete Daylight Loft',
      year: '2026',
      camera: 'Medium Format Digital',
      lens: '80mm f/2.8',
      settings: 'f/4.0 · 1/320s · ISO 100',
      image: STUDIO_IMAGES.fashionEditorial,
      alt: 'High-fashion editorial portrait of a model in a tailored ivory silk coat against textured dark grey concrete',
      aspect: 'portrait',
      featured: true,
      story:
        'Created to emphasize garment structure and movement. Directional daylight separates the ivory silk silhouette cleanly against dark mineral concrete.',
      demoLabel: 'Demo portfolio image',
    },
    {
      id: 'plate-06',
      title: 'Glass & Travertine Still Life',
      category: 'Product',
      location: 'Tabletop Studio',
      year: '2026',
      camera: 'Medium Format Digital',
      lens: '120mm Macro',
      settings: 'f/8.0 · 1/160s · ISO 64',
      image: STUDIO_IMAGES.productLuxury,
      alt: 'Minimalist glass fragrance bottle with brushed champagne gold cap beside a honed charcoal travertine plinth',
      aspect: 'landscape',
      featured: true,
      story:
        'Precision tabletop lighting crafted to reveal liquid amber refraction and brushed champagne-gold metalwork alongside honed charcoal travertine stone.',
      demoLabel: 'Demo portfolio image',
    },
  ],
  services: [
    {
      id: 'srv-wedding',
      index: '01',
      title: 'Wedding Photography',
      category: 'Wedding',
      image: STUDIO_IMAGES.heroWedding,
      alt: 'Luxury wedding couple walking beneath limestone colonnades at golden hour',
      description:
        'Full-story editorial wedding coverage blending calm portraiture with discreet documentary storytelling from morning preparations through evening reception.',
      features: [
        'Pre-wedding timeline consultation & location scoping',
        'Dual-format digital archive in high-resolution WebP & print TIFF',
        'Private online proofing gallery with family download access',
        'Optional linen-bound heirloom album design',
      ],
      turnaround: '3–5 weeks gallery delivery',
    },
    {
      id: 'srv-portrait',
      index: '02',
      title: 'Portrait Photography',
      category: 'Portrait',
      image: STUDIO_IMAGES.portraitFounder,
      alt: 'Natural window-light studio portrait in tailored charcoal blazer',
      description:
        'Thoughtfully directed individual, executive, author, and family portraits photographed in our daylight atelier or on location with architectural balance.',
      features: [
        'Wardrobe palette & lighting mood guidance',
        'Studio daylight or on-location environmental setup',
        'Subtle, true-to-life skin and tonal retouching',
        'Print-ready crops for press, LinkedIn, and framed display',
      ],
      turnaround: '7–10 business days',
    },
    {
      id: 'srv-event',
      index: '03',
      title: 'Event Photography',
      category: 'Event',
      image: STUDIO_IMAGES.eventGala,
      alt: 'Candlelit black-tie banquet tables inside a historic heritage ballroom',
      description:
        'Quiet, attentive coverage for black-tie galas, cultural gatherings, private dinners, corporate summits, and gallery openings without disrupting the room.',
      features: [
        'Ambient low-light specialists preserving true venue mood',
        'Press highlight selection within 48 hours for PR teams',
        'Architectural venue details & candid guest portraits',
        'Organized chronological delivery for sponsors and guests',
      ],
      turnaround: '48h press selects · 10 days full set',
    },
    {
      id: 'srv-fashion',
      index: '04',
      title: 'Fashion Photography',
      category: 'Fashion',
      image: STUDIO_IMAGES.fashionEditorial,
      alt: 'High-fashion editorial model in sculptural ivory coat against dark grey wall',
      description:
        'Editorial campaigns, seasonal lookbooks, and designer storytelling shaped around garment drape, textile fidelity, and clean gallery composition.',
      features: [
        'Pre-production moodboard & shot list alignment',
        'Studio strobe or sculpted natural window daylight',
        'Color-calibrated garment matching across entire series',
        'Multi-ratio exports for web, print lookbooks, and social',
      ],
      turnaround: '10–14 business days',
    },
    {
      id: 'srv-product',
      index: '05',
      title: 'Product Photography',
      category: 'Product',
      image: STUDIO_IMAGES.productLuxury,
      alt: 'Luxury glass perfume bottle with gold cap beside dark travertine stone',
      description:
        'Minimalist commercial still-life photography for fragrance, horology, fine jewelry, ceramics, and luxury retail crafted to elevate brand trust.',
      features: [
        'Bespoke prop styling with stone, linen, and architectural plinths',
        'Controlled specular reflection & glass caustic lighting',
        'Clean background crops & editorial hero compositions',
        'Optimized e-commerce WebP files with descriptive alt metadata',
      ],
      turnaround: '5–7 business days',
    },
  ],
  packages: [
    {
      id: 'pkg-basic',
      name: 'Basic Package',
      subtitle: 'Focused Studio Session',
      price: 350,
      currency: '$',
      duration: '1-hour session',
      editedPhotos: 10,
      highlight: false,
      features: [
        '1-hour session (studio or single outdoor location)',
        '10 professionally edited photographs',
        'High-resolution digital delivery',
        'Private online gallery with download link',
        'Pre-shoot preparation checklist',
      ],
      deliveryNote: 'Sample / demo price — editable in WordPress Admin',
    },
    {
      id: 'pkg-standard',
      name: 'Standard Package',
      subtitle: 'Signature Editorial Collection',
      price: 750,
      currency: '$',
      duration: '2-hour session',
      editedPhotos: 25,
      highlight: true,
      features: [
        '2-hour session with wardrobe or set change',
        '25 carefully curated edited photographs',
        'Professional editorial color grading & retouching',
        'High-resolution digital gallery + web-optimized set',
        'Priority 7-day preview selection',
      ],
      deliveryNote: 'Sample / demo price — editable in WordPress Admin',
    },
    {
      id: 'pkg-premium',
      name: 'Premium Package',
      subtitle: 'Heirloom Coverage & Album',
      price: 1650,
      currency: '$',
      duration: '4-hour session',
      editedPhotos: 50,
      highlight: false,
      features: [
        '4-hour extended session across up to two locations',
        '50 master-edited high-resolution photographs',
        'Bespoke linen-bound premium print album (20 pages)',
        'Creative direction & timeline planning call',
        'Archival online gallery active for 12 months',
      ],
      deliveryNote: 'Sample / demo price — editable in WordPress Admin',
    },
  ],
  testimonials: [
    {
      id: 'tst-01',
      name: 'Amina & Tariq H.',
      role: 'Wedding Couple · Sample Client',
      service: 'Wedding',
      rating: 5,
      quote:
        'Abdul Rahman worked so calmly through our ceremony that we hardly noticed the camera, yet every glance and quiet moment beneath the arches was preserved with extraordinary warmth.',
      sampleLabel: 'Sample / demo testimonial',
    },
    {
      id: 'tst-02',
      name: 'Nadia Farooq',
      role: 'Independent Fashion Designer · Sample Client',
      service: 'Fashion',
      rating: 5,
      quote:
        'Our autumn lookbook needed honest silk texture without harsh studio glare. The directional daylight frames immediately elevated how buyers responded to the collection.',
      sampleLabel: 'Sample / demo testimonial',
    },
    {
      id: 'tst-03',
      name: 'Daniel & Priya K.',
      role: 'Private Gala Hosts · Sample Client',
      service: 'Event',
      rating: 5,
      quote:
        'Zero intrusive flash, effortless pacing, and press-ready highlights in our inbox within two days. Every frame carried the exact candlelit mood of the evening.',
      sampleLabel: 'Sample / demo testimonial',
    },
    {
      id: 'tst-04',
      name: 'Sana Al-Mansoor',
      role: 'Founder, Artisan Fragrance House · Sample Client',
      service: 'Product',
      rating: 5,
      quote:
        'The stone-and-glass still life series gave our launch storefront a quiet editorial clarity that outperformed every previous campaign image we had tested.',
      sampleLabel: 'Sample / demo testimonial',
    },
    {
      id: 'tst-05',
      name: 'Omar Qureshi',
      role: 'Principal Architect · Sample Client',
      service: 'Portrait',
      rating: 5,
      quote:
        'I usually dread being photographed, yet the one-hour studio portrait session felt like an easy conversation. The final prints look timeless and completely natural.',
      sampleLabel: 'Sample / demo testimonial',
    },
    {
      id: 'tst-06',
      name: 'Hira & Zain M.',
      role: 'Reception Celebration · Sample Client',
      service: 'Wedding',
      rating: 5,
      quote:
        'Receiving our linen album felt like holding a family heirloom. Color grading stayed faithful to our ivory florals and evening lighting from start to finish.',
      sampleLabel: 'Sample / demo testimonial',
    },
  ],
};

export const WORDPRESS_PLUGINS = [
  {
    name: 'Elementor Website Builder',
    tier: 'Free',
    purpose: 'Drag-and-drop visual editor for customizing sections, hero imagery, spacing, and mobile breakpoints without writing code.',
    setupNote: 'Activate Elementor → Settings → Disable Default Colors/Fonts so the studio palette (#171717, #F7F5F0, #C5A46D) stays consistent.',
  },
  {
    name: 'Envira Gallery Lite',
    tier: 'Free',
    purpose: 'Manage responsive masonry grids, image lightbox viewing, alt text, and album embeds inside Portfolio pages.',
    setupNote: 'Create one gallery per category (Wedding, Portrait, Event, Fashion, Product) or use the theme’s built-in filterable portfolio CPT.',
  },
  {
    name: 'Contact Form 7',
    tier: 'Free',
    purpose: 'Optional alternative to the theme’s built-in nonce-protected booking form with shortcode placement inside any page.',
    setupNote: 'Paste the included CF7 form markup from README.txt and enable honeypot or reCAPTCHA v3 for spam protection.',
  },
  {
    name: 'Rank Math SEO',
    tier: 'Free',
    purpose: 'Configure unique titles, meta descriptions, XML sitemaps, OpenGraph social cards, and PhotographyBusiness JSON-LD schema.',
    setupNote: 'Disable the theme’s fallback meta description hook automatically when Rank Math is active (handled in functions.php).',
  },
  {
    name: 'Wordfence Security',
    tier: 'Free',
    purpose: 'Endpoint firewall, malware scanner, brute-force login protection, and two-factor authentication for WordPress Admin.',
    setupNote: 'Enable 2FA on all administrator accounts and limit login attempts to 5 tries per 15 minutes.',
  },
  {
    name: 'WP Mail SMTP',
    tier: 'Free',
    purpose: 'Reliable authenticated SMTP delivery so client booking notifications never land in spam folders.',
    setupNote: 'Connect your studio domain SMTP or transactional email provider and run the built-in test email tool.',
  },
  {
    name: 'LiteSpeed Cache',
    tier: 'Free',
    purpose: 'Full-page caching, WebP image conversion, lazy loading, and CSS/JS minification where supported by your host.',
    setupNote: 'Exclude the Contact / Booking page nonce or enable ESI caching so form nonces never expire prematurely.',
  },
];

export const WORDPRESS_INSTALL_STEPS = [
  {
    step: '01',
    title: 'Download & Upload the Theme ZIP',
    body: 'Click "Download Installable Theme ZIP" above. In your WordPress Admin Dashboard, navigate to Appearance → Themes → Add New Theme → Upload Theme, choose abdul-rahman-studio.zip, click Install Now, and Activate.',
  },
  {
    step: '02',
    title: 'Create the 7 Core Pages & Set Static Front Page',
    body: 'Under Pages → Add New, create Home, About, Portfolio, Services, Packages, Testimonials, and Contact. Assign matching Page Templates on the right sidebar. Go to Settings → Reading and set Home as your static Front Page.',
  },
  {
    step: '03',
    title: 'Configure Navigation Menus & Custom Logo',
    body: 'Open Appearance → Customize → Site Identity to upload your logo. Then go to Appearance → Menus, create "Primary Navigation" (About, Portfolio, Services, Packages, Testimonials, Contact), and assign it to Primary Menu.',
  },
  {
    step: '04',
    title: 'Install Recommended Free Plugins',
    body: 'Install Elementor Free, Envira Gallery Lite, Contact Form 7, Rank Math SEO, Wordfence Security, WP Mail SMTP, and LiteSpeed Cache from Plugins → Add New using the WordPress.org repository only.',
  },
  {
    step: '05',
    title: 'Customize Studio Content & Sample Pricing',
    body: 'Use the built-in Customizer ("Studio Details") and custom admin sections (Packages, Portfolio, Testimonials, Bookings) to replace sample demo prices, contact details, and demo images with your licensed studio assets.',
  },
];

export const TESTING_CHECKLIST = [
  { category: 'Responsive', item: 'Header collapses smoothly to touch-friendly mobile menu drawer on Android and iPhone (< 900px)' },
  { category: 'Responsive', item: 'Zero horizontal overflow across 375px, 768px, 1024px, 1280px, and 1440px viewports' },
  { category: 'Navigation', item: 'All header links, hero CTA, service Book Now buttons, package buttons, and footer links resolve correctly' },
  { category: 'Portfolio', item: 'Category filter switches instantly across All, Wedding, Portrait, Event, Fashion, and Product' },
  { category: 'Portfolio', item: 'Lightbox opens cleanly with keyboard Escape / Arrow navigation and accessible close button' },
  { category: 'Forms', item: 'Booking form validates required fields, email format, phone format, future date, and displays clear error/success states' },
  { category: 'Security', item: 'WordPress nonces, honeypot field, input sanitization, output escaping, and Wordfence 2FA verified' },
  { category: 'SEO', item: 'Unique page titles, meta descriptions, semantic H1→H2→H3 hierarchy, WebP images, and descriptive alt attributes' },
  { category: 'Performance', item: 'Lazy loading enabled on below-the-fold gallery plates and LiteSpeed Cache verified without breaking booking nonces' },
  { category: 'Email', item: 'WP Mail SMTP test email and live booking notification arrive in studio inbox' },
];

export const DEPLOYMENT_STEPS = [
  {
    title: 'Staging & Backup First',
    detail: 'Use a staging subdomain before switching DNS. Install UpdraftPlus (free) or your host’s snapshot backup and schedule daily database + weekly uploads backups.',
  },
  {
    title: 'Clean Permalinks & HTTPS',
    detail: 'Enforce SSL certificate (Let’s Encrypt or host-managed TLS), redirect HTTP to HTTPS, and set Settings → Permalinks to "Post name" for SEO-friendly URLs.',
  },
  {
    title: 'Production Hardening',
    detail: 'Remove unused default themes/plugins, set strong unique admin passwords, disable file editing in wp-config.php (define("DISALLOW_FILE_EDIT", true);), and verify WP Mail SMTP domain SPF/DKIM records.',
  },
  {
    title: 'Search Engine & Analytics Handover',
    detail: 'Submit the Rank Math XML sitemap (/sitemap_index.xml) to Google Search Console and Bing Webmaster Tools. Verify mobile usability and Core Web Vitals after launch.',
  },
];
