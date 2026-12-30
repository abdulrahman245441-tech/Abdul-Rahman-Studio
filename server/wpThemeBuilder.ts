import fs from 'fs/promises';
import path from 'path';
import JSZip from 'jszip';
import { DEFAULT_STUDIO_CONTENT, type PricingPackage, type TestimonialItem } from '../src/data/studioData';

export interface ThemeCustomOptions {
  businessName?: string;
  tagline?: string;
  heroIntro?: string;
  studioEmail?: string;
  studioPhone?: string;
  studioLocation?: string;
  packages?: PricingPackage[];
  testimonials?: TestimonialItem[];
}

export interface ThemeFileManifestItem {
  path: string;
  role: string;
  group: 'Core' | 'Templates' | 'Assets' | 'Docs';
}

export const THEME_FILE_MANIFEST: ThemeFileManifestItem[] = [
  { path: 'style.css', role: 'WordPress theme metadata header and root design tokens', group: 'Core' },
  { path: 'functions.php', role: 'Theme setup, custom logo, menus, CPTs (Portfolio, Packages, Testimonials, Bookings), Elementor & Rank Math hooks, security headers', group: 'Core' },
  { path: 'header.php', role: 'Semantic HTML5 header, custom logo, primary nav menu, mobile drawer', group: 'Core' },
  { path: 'footer.php', role: 'Editorial footer, footer menu, studio contact info, copyright', group: 'Core' },
  { path: 'index.php', role: 'Standard WordPress fallback loop template', group: 'Core' },
  { path: 'front-page.php', role: 'Full Home page: hero, featured galleries, services, packages preview, testimonials, booking CTA', group: 'Templates' },
  { path: 'page-about.php', role: 'About Abdul Rahman biography, philosophy, mission, vision', group: 'Templates' },
  { path: 'page-portfolio.php', role: 'Filterable gallery grid with lightbox and Envira Gallery shortcode slot', group: 'Templates' },
  { path: 'page-services.php', role: 'All 5 photography services with features and Book Now links', group: 'Templates' },
  { path: 'page-packages.php', role: 'Three editable packages pulling from arps_package CPT', group: 'Templates' },
  { path: 'page-testimonials.php', role: 'Responsive sample testimonials grid with star ratings', group: 'Templates' },
  { path: 'page-contact.php', role: 'Nonce-protected booking form with honeypot, validation, CPT save, and email notification', group: 'Templates' },
  { path: 'single.php', role: 'Single portfolio plate / post detail view', group: 'Templates' },
  { path: 'archive.php', role: 'Category and CPT archive grid', group: 'Templates' },
  { path: '404.php', role: 'Branded editorial 404 recovery page', group: 'Templates' },
  { path: 'assets/css/theme.css', role: 'Mobile-first responsive CSS (#171717, #F7F5F0, #C5A46D, #333333)', group: 'Assets' },
  { path: 'assets/js/theme.js', role: 'Mobile navigation drawer, category filter, keyboard lightbox, form validation', group: 'Assets' },
  { path: 'assets/images/*.jpg', role: 'Generated cohesive luxury studio demo photographs (WebP-ready)', group: 'Assets' },
  { path: 'assets/images/site-logo.png', role: 'Custom Abdul Rahman Photography Studio site logo', group: 'Assets' },
  { path: 'screenshot.jpg', role: 'WordPress Admin Appearance → Themes preview screenshot', group: 'Assets' },
  { path: 'README.txt', role: 'Installation steps, plugin recommendations, CF7 markup, security & deployment guide', group: 'Docs' },
];

/**
 * Safely escape a plain string for embedding inside a PHP single-quoted string literal.
 */
function phpEsc(value: string): string {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .trim();
}

const IMAGE_FILES = [
  { src: 'hero_wedding_luxury_1798599545804.jpg', dest: 'hero-wedding.jpg' },
  { src: 'portfolio_wedding_ceremony_1798599546059.jpg', dest: 'wedding-ceremony.jpg' },
  { src: 'portfolio_portrait_editorial_1798599545734.jpg', dest: 'portrait-founder.jpg' },
  { src: 'portfolio_event_gala_1798599546641.jpg', dest: 'event-gala.jpg' },
  { src: 'portfolio_fashion_editorial_1798599546987.jpg', dest: 'fashion-editorial.jpg' },
  { src: 'portfolio_product_luxury_1798599547750.jpg', dest: 'product-luxury.jpg' },
];

export async function buildWordPressThemeZip(custom?: ThemeCustomOptions): Promise<Buffer> {
  const zip = new JSZip();
  const root = zip.folder('abdul-rahman-studio');
  if (!root) {
    throw new Error('Unable to initialize ZIP archive folder');
  }

  const businessName = (custom?.businessName || DEFAULT_STUDIO_CONTENT.businessName).slice(0, 120);
  const tagline = (custom?.tagline || DEFAULT_STUDIO_CONTENT.tagline).slice(0, 180);
  const heroIntro = (custom?.heroIntro || DEFAULT_STUDIO_CONTENT.heroIntro).slice(0, 500);
  const studioEmail = (custom?.studioEmail || DEFAULT_STUDIO_CONTENT.studioEmail).slice(0, 120);
  const studioPhone = (custom?.studioPhone || DEFAULT_STUDIO_CONTENT.studioPhone).slice(0, 60);
  const studioLocation = (custom?.studioLocation || DEFAULT_STUDIO_CONTENT.studioLocation).slice(0, 120);
  const packages = (custom?.packages && custom.packages.length === 3) ? custom.packages : DEFAULT_STUDIO_CONTENT.packages;
  const testimonials = (custom?.testimonials && custom.testimonials.length > 0) ? custom.testimonials.slice(0, 12) : DEFAULT_STUDIO_CONTENT.testimonials;

  const pkgPhpArray = packages
    .map((p) => {
      const feats = p.features.slice(0, 10).map((f) => `'${phpEsc(f)}'`).join(', ');
      return `        array(
            'name'     => '${phpEsc(p.name)}',
            'subtitle' => '${phpEsc(p.subtitle)}',
            'price'    => '${phpEsc(String(p.price))}',
            'currency' => '${phpEsc(p.currency || '$')}',
            'duration' => '${phpEsc(p.duration)}',
            'edited'   => '${phpEsc(String(p.editedPhotos))}',
            'featured' => ${p.highlight ? 'true' : 'false'},
            'note'     => '${phpEsc(p.deliveryNote)}',
            'features' => array( ${feats} ),
        )`;
    })
    .join(',\n');

  const tstPhpArray = testimonials
    .map((t) => {
      return `        array(
            'name'    => '${phpEsc(t.name)}',
            'role'    => '${phpEsc(t.role)}',
            'service' => '${phpEsc(t.service)}',
            'rating'  => ${Math.min(5, Math.max(1, Number(t.rating) || 5))},
            'quote'   => '${phpEsc(t.quote)}',
        )`;
    })
    .join(',\n');

  const styleCss = `/*
Theme Name: ${businessName}
Theme URI: https://example.com/abdul-rahman-studio
Author: ${businessName}
Author URI: https://example.com
Description: Luxury editorial photography portfolio theme featuring charcoal black (#171717), off-white (#F7F5F0), champagne gold (#C5A46D), Playfair Display + Inter typography, Elementor Free compatibility, custom post types for Portfolio, Packages, Testimonials, and Bookings, Rank Math SEO readiness, and hardened nonce-protected inquiry forms.
Version: 1.0.0
Requires at least: 6.2
Tested up to: 6.7
Requires PHP: 7.4
License: GNU General Public License v2 or later
License URI: http://www.gnu.org/licenses/gpl-2.0.html
Text Domain: abdul-rahman-studio
Tags: photography, portfolio, luxury, editorial, full-width-template, custom-logo, custom-menu, featured-images, elementor
*/

:root {
  --arps-charcoal: #171717;
  --arps-offwhite: #F7F5F0;
  --arps-gold: #C5A46D;
  --arps-gold-dark: #A6844E;
  --arps-darkgrey: #333333;
  --arps-muted: #5C5952;
  --arps-hairline: #E2DDD3;
  --arps-font-display: "Playfair Display", Georgia, serif;
  --arps-font-body: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
`;

  const functionsPhp = `<?php
/**
 * Theme functions and definitions for ${businessName}.
 *
 * @package Abdul_Rahman_Studio
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

define( 'ARPS_VERSION', '1.0.0' );

/**
 * Theme setup: custom logo, menus, thumbnails, HTML5 markup, Elementor support.
 */
function arps_theme_setup() {
    load_theme_textdomain( 'abdul-rahman-studio', get_template_directory() . '/languages' );

    add_theme_support( 'title-tag' );
    add_theme_support( 'post-thumbnails' );
    add_theme_support( 'responsive-embeds' );
    add_theme_support( 'align-wide' );
    add_theme_support( 'custom-logo', array(
        'height'      => 80,
        'width'       => 280,
        'flex-height' => true,
        'flex-width'  => true,
    ) );
    add_theme_support( 'html5', array(
        'search-form',
        'comment-form',
        'comment-list',
        'gallery',
        'caption',
        'style',
        'script',
    ) );

    register_nav_menus( array(
        'primary' => esc_html__( 'Primary Navigation', 'abdul-rahman-studio' ),
        'footer'  => esc_html__( 'Footer Navigation', 'abdul-rahman-studio' ),
    ) );

    add_image_size( 'arps-hero', 1920, 1080, true );
    add_image_size( 'arps-gallery', 1200, 900, false );
}
add_action( 'after_setup_theme', 'arps_theme_setup' );

/**
 * Allow WebP image uploads cleanly.
 */
function arps_allow_webp_mimes( $mimes ) {
    $mimes['webp'] = 'image/webp';
    return $mimes;
}
add_filter( 'upload_mimes', 'arps_allow_webp_mimes' );

/**
 * Enqueue Google Fonts, theme styles, and interactive scripts.
 */
function arps_enqueue_assets() {
    wp_enqueue_style(
        'arps-fonts',
        'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap',
        array(),
        null
    );
    wp_enqueue_style( 'arps-style', get_stylesheet_uri(), array(), ARPS_VERSION );
    wp_enqueue_style(
        'arps-theme',
        get_template_directory_uri() . '/assets/css/theme.css',
        array( 'arps-fonts' ),
        ARPS_VERSION
    );
    wp_enqueue_script(
        'arps-script',
        get_template_directory_uri() . '/assets/js/theme.js',
        array(),
        ARPS_VERSION,
        true
    );
}
add_action( 'wp_enqueue_scripts', 'arps_enqueue_assets' );

/**
 * Security hardening: remove generator tag & add standard headers.
 */
remove_action( 'wp_head', 'wp_generator' );
function arps_security_headers() {
    if ( ! headers_sent() ) {
        header( 'X-Content-Type-Options: nosniff' );
        header( 'Referrer-Policy: strict-origin-when-cross-origin' );
    }
}
add_action( 'send_headers', 'arps_security_headers' );

/**
 * Register Elementor Free Theme Locations support when available.
 */
function arps_register_elementor_locations( $elementor_theme_manager ) {
    $elementor_theme_manager->register_all_core_location();
}
add_action( 'elementor/theme/register_locations', 'arps_register_elementor_locations' );

/**
 * Register Custom Post Types so non-technical admins can edit Portfolio, Packages,
 * Testimonials, and view Booking Inquiries right inside WordPress Admin.
 */
function arps_register_cpts() {
    register_post_type( 'arps_portfolio', array(
        'labels'       => array(
            'name'          => __( 'Portfolio', 'abdul-rahman-studio' ),
            'singular_name' => __( 'Portfolio Item', 'abdul-rahman-studio' ),
        ),
        'public'       => true,
        'has_archive'  => true,
        'menu_icon'    => 'dashicons-camera',
        'supports'     => array( 'title', 'editor', 'thumbnail', 'excerpt' ),
        'rewrite'      => array( 'slug' => 'gallery' ),
        'show_in_rest' => true,
    ) );

    register_taxonomy( 'arps_category', 'arps_portfolio', array(
        'label'        => __( 'Gallery Categories', 'abdul-rahman-studio' ),
        'hierarchical' => true,
        'show_in_rest' => true,
        'rewrite'      => array( 'slug' => 'gallery-category' ),
    ) );

    register_post_type( 'arps_package', array(
        'labels'       => array(
            'name'          => __( 'Packages', 'abdul-rahman-studio' ),
            'singular_name' => __( 'Package', 'abdul-rahman-studio' ),
        ),
        'public'       => true,
        'menu_icon'    => 'dashicons-tag',
        'supports'     => array( 'title', 'editor', 'custom-fields' ),
        'show_in_rest' => true,
    ) );

    register_post_type( 'arps_testimonial', array(
        'labels'       => array(
            'name'          => __( 'Testimonials', 'abdul-rahman-studio' ),
            'singular_name' => __( 'Testimonial', 'abdul-rahman-studio' ),
        ),
        'public'       => true,
        'menu_icon'    => 'dashicons-format-quote',
        'supports'     => array( 'title', 'editor', 'custom-fields' ),
        'show_in_rest' => true,
    ) );

    register_post_type( 'arps_booking', array(
        'labels'              => array(
            'name'          => __( 'Booking Inquiries', 'abdul-rahman-studio' ),
            'singular_name' => __( 'Booking Inquiry', 'abdul-rahman-studio' ),
        ),
        'public'              => false,
        'show_ui'             => true,
        'menu_icon'           => 'dashicons-calendar-alt',
        'supports'            => array( 'title', 'editor', 'custom-fields' ),
        'capability_type'     => 'post',
    ) );
}
add_action( 'init', 'arps_register_cpts' );

/**
 * Customizer controls for Studio Identity, Hero Copy, and Contact Info.
 */
function arps_customize_register( $wp_customize ) {
    $wp_customize->add_section( 'arps_studio_settings', array(
        'title'    => __( 'Studio Details & Hero', 'abdul-rahman-studio' ),
        'priority' => 30,
    ) );

    $fields = array(
        'arps_tagline'  => array( 'Tagline', '${phpEsc(tagline)}' ),
        'arps_intro'    => array( 'Hero Introduction', '${phpEsc(heroIntro)}' ),
        'arps_email'    => array( 'Studio Email', '${phpEsc(studioEmail)}' ),
        'arps_phone'    => array( 'Studio Phone', '${phpEsc(studioPhone)}' ),
        'arps_location' => array( 'Studio Location', '${phpEsc(studioLocation)}' ),
    );

    foreach ( $fields as $key => $meta ) {
        $wp_customize->add_setting( $key, array(
            'default'           => $meta[1],
            'sanitize_callback' => 'sanitize_text_field',
        ) );
        $wp_customize->add_control( $key, array(
            'label'   => __( $meta[0], 'abdul-rahman-studio' ),
            'section' => 'arps_studio_settings',
            'type'    => 'text',
        ) );
    }
}
add_action( 'customize_register', 'arps_customize_register' );

/**
 * Default sample packages array (used when no custom posts exist yet).
 */
function arps_default_packages() {
    return array(
${pkgPhpArray}
    );
}

/**
 * Default sample testimonials array (used when no custom posts exist yet).
 */
function arps_default_testimonials() {
    return array(
${tstPhpArray}
    );
}

/**
 * Fallback SEO meta description & JSON-LD when Rank Math SEO is not active.
 */
function arps_seo_fallback() {
    if ( defined( 'RANK_MATH_VERSION' ) || defined( 'WPSEO_VERSION' ) ) {
        return;
    }
    $desc = esc_attr( get_theme_mod( 'arps_intro', '${phpEsc(heroIntro)}' ) );
    echo '<meta name="description" content="' . $desc . '" />' . "\n";
    echo '<script type="application/ld+json">' . wp_json_encode( array(
        '@context'    => 'https://schema.org',
        '@type'       => 'PhotographyBusiness',
        'name'        => get_bloginfo( 'name' ),
        'slogan'      => get_theme_mod( 'arps_tagline', '${phpEsc(tagline)}' ),
        'description' => wp_strip_all_tags( get_theme_mod( 'arps_intro', '${phpEsc(heroIntro)}' ) ),
    ) ) . '</script>' . "\n";
}
add_action( 'wp_head', 'arps_seo_fallback', 5 );

/**
 * Handle native booking form submission securely with nonce, honeypot,
 * strict sanitization, CPT storage, and wp_mail notification.
 */
function arps_handle_booking_form() {
    if ( ! isset( $_POST['arps_booking_submit'] ) ) {
        return;
    }
    if ( ! isset( $_POST['arps_booking_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['arps_booking_nonce'] ) ), 'arps_booking_action' ) ) {
        wp_die( esc_html__( 'Security verification failed. Please reload and try again.', 'abdul-rahman-studio' ) );
    }
    // Honeypot spam trap
    if ( ! empty( $_POST['arps_company_website'] ) ) {
        wp_safe_redirect( add_query_arg( 'booking', 'sent', wp_get_referer() ?: home_url( '/contact/' ) ) );
        exit;
    }

    $name    = isset( $_POST['full_name'] ) ? sanitize_text_field( wp_unslash( $_POST['full_name'] ) ) : '';
    $email   = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
    $phone   = isset( $_POST['phone'] ) ? sanitize_text_field( wp_unslash( $_POST['phone'] ) ) : '';
    $service = isset( $_POST['service'] ) ? sanitize_text_field( wp_unslash( $_POST['service'] ) ) : '';
    $date    = isset( $_POST['event_date'] ) ? sanitize_text_field( wp_unslash( $_POST['event_date'] ) ) : '';
    $package = isset( $_POST['package_name'] ) ? sanitize_text_field( wp_unslash( $_POST['package_name'] ) ) : '';
    $message = isset( $_POST['message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['message'] ) ) : '';

    if ( empty( $name ) || ! is_email( $email ) || empty( $phone ) || empty( $service ) || empty( $date ) ) {
        wp_safe_redirect( add_query_arg( 'booking', 'invalid', wp_get_referer() ?: home_url( '/contact/' ) ) );
        exit;
    }

    $body = sprintf(
        "Name: %s\nEmail: %s\nPhone: %s\nService: %s\nEvent Date: %s\nPackage: %s\n\nMessage:\n%s",
        $name,
        $email,
        $phone,
        $service,
        $date,
        $package,
        $message
    );

    $post_id = wp_insert_post( array(
        'post_type'    => 'arps_booking',
        'post_status'  => 'private',
        'post_title'   => sprintf( '%s — %s (%s)', $name, $service, $date ),
        'post_content' => $body,
    ) );

    if ( $post_id && ! is_wp_error( $post_id ) ) {
        update_post_meta( $post_id, '_arps_email', $email );
        update_post_meta( $post_id, '_arps_phone', $phone );
        update_post_meta( $post_id, '_arps_service', $service );
        update_post_meta( $post_id, '_arps_event_date', $date );
        update_post_meta( $post_id, '_arps_package', $package );
    }

    $admin_email = sanitize_email( get_theme_mod( 'arps_email', get_option( 'admin_email' ) ) );
    if ( is_email( $admin_email ) ) {
        wp_mail(
            $admin_email,
            sprintf( '[Booking Inquiry] %s — %s', $name, $service ),
            $body,
            array( 'Reply-To: ' . $name . ' <' . $email . '>' )
        );
    }

    wp_safe_redirect( add_query_arg( 'booking', 'sent', wp_get_referer() ?: home_url( '/contact/' ) ) );
    exit;
}
add_action( 'init', 'arps_handle_booking_form' );
`;

  const headerPhp = `<?php
/**
 * Header template for ${businessName}.
 *
 * @package Abdul_Rahman_Studio
 */
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo( 'charset' ); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link screen-reader-text" href="#main-content"><?php esc_html_e( 'Skip to content', 'abdul-rahman-studio' ); ?></a>

<header class="arps-header" id="site-header">
  <div class="arps-container arps-header-inner">
    <div class="arps-brand">
      <?php if ( has_custom_logo() ) : ?>
        <?php the_custom_logo(); ?>
      <?php else : ?>
        <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="arps-logo-link" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>">
          <img src="<?php echo esc_url( get_template_directory_uri() . '/assets/images/site-logo.png' ); ?>" alt="<?php bloginfo( 'name' ); ?>" class="arps-logo-img" />
        </a>
      <?php endif; ?>
    </div>

    <nav class="arps-nav" aria-label="<?php esc_attr_e( 'Primary Navigation', 'abdul-rahman-studio' ); ?>">
      <?php
      if ( has_nav_menu( 'primary' ) ) {
          wp_nav_menu( array(
              'theme_location' => 'primary',
              'container'      => false,
              'menu_class'     => 'arps-menu',
              'depth'          => 1,
          ) );
      } else {
          echo '<ul class="arps-menu">';
          echo '<li><a href="' . esc_url( home_url( '/about/' ) ) . '">About</a></li>';
          echo '<li><a href="' . esc_url( home_url( '/portfolio/' ) ) . '">Portfolio</a></li>';
          echo '<li><a href="' . esc_url( home_url( '/services/' ) ) . '">Services</a></li>';
          echo '<li><a href="' . esc_url( home_url( '/packages/' ) ) . '">Packages</a></li>';
          echo '<li><a href="' . esc_url( home_url( '/testimonials/' ) ) . '">Testimonials</a></li>';
          echo '</ul>';
      }
      ?>
    </nav>

    <div class="arps-header-cta">
      <a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>" class="arps-btn arps-btn-primary">Book Now</a>
      <button type="button" class="arps-menu-toggle" aria-expanded="false" aria-controls="arps-mobile-drawer" aria-label="Toggle Menu">
        <span></span><span></span>
      </button>
    </div>
  </div>

  <div class="arps-mobile-drawer" id="arps-mobile-drawer" hidden>
    <a href="<?php echo esc_url( home_url( '/' ) ); ?>">Home</a>
    <a href="<?php echo esc_url( home_url( '/about/' ) ); ?>">About</a>
    <a href="<?php echo esc_url( home_url( '/portfolio/' ) ); ?>">Portfolio</a>
    <a href="<?php echo esc_url( home_url( '/services/' ) ); ?>">Services</a>
    <a href="<?php echo esc_url( home_url( '/packages/' ) ); ?>">Packages</a>
    <a href="<?php echo esc_url( home_url( '/testimonials/' ) ); ?>">Testimonials</a>
    <a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>" class="arps-btn arps-btn-primary">Book Session</a>
  </div>
</header>
<main id="main-content">
`;

  const footerPhp = `<?php
/**
 * Footer template for ${businessName}.
 *
 * @package Abdul_Rahman_Studio
 */
?>
</main>
<footer class="arps-footer">
  <div class="arps-container arps-footer-grid">
    <div>
      <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="arps-logo-link" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>">
        <img src="<?php echo esc_url( get_template_directory_uri() . '/assets/images/site-logo.png' ); ?>" alt="<?php bloginfo( 'name' ); ?>" class="arps-logo-img arps-logo-footer" />
      </a>
      <p class="arps-footer-tagline"><?php echo esc_html( get_theme_mod( 'arps_tagline', '${phpEsc(tagline)}' ) ); ?></p>
      <p class="arps-footer-muted"><?php echo esc_html( get_theme_mod( 'arps_location', '${phpEsc(studioLocation)}' ) ); ?></p>
    </div>
    <div>
      <h3 class="arps-footer-heading">Explore</h3>
      <ul class="arps-footer-links">
        <li><a href="<?php echo esc_url( home_url( '/about/' ) ); ?>">About</a></li>
        <li><a href="<?php echo esc_url( home_url( '/portfolio/' ) ); ?>">Portfolio</a></li>
        <li><a href="<?php echo esc_url( home_url( '/services/' ) ); ?>">Services</a></li>
        <li><a href="<?php echo esc_url( home_url( '/packages/' ) ); ?>">Packages &amp; Pricing</a></li>
        <li><a href="<?php echo esc_url( home_url( '/testimonials/' ) ); ?>">Testimonials</a></li>
      </ul>
    </div>
    <div>
      <h3 class="arps-footer-heading">Inquiries</h3>
      <ul class="arps-footer-links">
        <li><a href="mailto:<?php echo esc_attr( get_theme_mod( 'arps_email', '${phpEsc(studioEmail)}' ) ); ?>"><?php echo esc_html( get_theme_mod( 'arps_email', '${phpEsc(studioEmail)}' ) ); ?></a></li>
        <li><?php echo esc_html( get_theme_mod( 'arps_phone', '${phpEsc(studioPhone)}' ) ); ?></li>
        <li><a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">Book a Session</a></li>
      </ul>
    </div>
  </div>
  <div class="arps-container arps-footer-bottom">
    <p>&copy; <?php echo esc_html( date( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?>. All rights reserved.</p>
    <p>Demo portfolio photographs, sample pricing, and sample testimonials are editable from WordPress Admin.</p>
  </div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
`;

  const frontPagePhp = `<?php
/**
 * Front Page Template — ${businessName}.
 *
 * @package Abdul_Rahman_Studio
 */
get_header();
$arps_img_uri = get_template_directory_uri() . '/assets/images/';
?>

<section class="arps-hero">
  <img src="<?php echo esc_url( $arps_img_uri . 'hero-wedding.jpg' ); ?>" alt="Bride and groom walking through sunlit limestone colonnades" class="arps-hero-bg" />
  <div class="arps-hero-scrim"></div>
  <div class="arps-container arps-hero-content">
    <p class="arps-kicker"><?php bloginfo( 'name' ); ?></p>
    <h1 class="arps-hero-title"><?php echo esc_html( get_theme_mod( 'arps_tagline', '${phpEsc(tagline)}' ) ); ?></h1>
    <p class="arps-hero-lead"><?php echo esc_html( get_theme_mod( 'arps_intro', '${phpEsc(heroIntro)}' ) ); ?></p>
    <div class="arps-hero-actions">
      <a href="<?php echo esc_url( home_url( '/portfolio/' ) ); ?>" class="arps-btn arps-btn-gold">Explore Portfolio</a>
      <a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>" class="arps-btn arps-btn-outline-light">Book a Session</a>
    </div>
  </div>
</section>

<section class="arps-section">
  <div class="arps-container">
    <div class="arps-section-head">
      <div>
        <p class="arps-kicker">Selected Works</p>
        <h2>Featured Photography Galleries</h2>
      </div>
      <a href="<?php echo esc_url( home_url( '/portfolio/' ) ); ?>" class="arps-text-link">View Full Portfolio &rarr;</a>
    </div>
    <div class="arps-gallery-grid">
      <figure class="arps-gallery-card">
        <img src="<?php echo esc_url( $arps_img_uri . 'wedding-ceremony.jpg' ); ?>" alt="Wedding vows under candlelit stone arches" loading="lazy" />
        <figcaption><strong>Wedding</strong> · Twilight Stone Arch Vows</figcaption>
      </figure>
      <figure class="arps-gallery-card">
        <img src="<?php echo esc_url( $arps_img_uri . 'fashion-editorial.jpg' ); ?>" alt="Editorial ivory silk coat against dark concrete" loading="lazy" />
        <figcaption><strong>Fashion</strong> · Sculptural Silk Lookbook</figcaption>
      </figure>
      <figure class="arps-gallery-card">
        <img src="<?php echo esc_url( $arps_img_uri . 'product-luxury.jpg' ); ?>" alt="Minimalist glass fragrance bottle beside travertine plinth" loading="lazy" />
        <figcaption><strong>Product</strong> · Glass &amp; Travertine Still Life</figcaption>
      </figure>
    </div>
  </div>
</section>

<section class="arps-section arps-section-dark">
  <div class="arps-container">
    <p class="arps-kicker arps-kicker-gold">Investment Preview</p>
    <h2 class="arps-heading-light">Packages &amp; Pricing</h2>
    <p class="arps-muted-light">Sample / demo rates — editable anytime inside WordPress Admin &rarr; Packages.</p>
    <div class="arps-packages-grid">
      <?php foreach ( arps_default_packages() as $pkg ) : ?>
        <article class="arps-package-card <?php echo $pkg['featured'] ? 'is-featured' : ''; ?>">
          <p class="arps-kicker"><?php echo esc_html( $pkg['subtitle'] ); ?></p>
          <h3><?php echo esc_html( $pkg['name'] ); ?></h3>
          <p class="arps-price"><?php echo esc_html( $pkg['currency'] . $pkg['price'] ); ?> <span>/ sample</span></p>
          <p class="arps-package-meta"><?php echo esc_html( $pkg['duration'] . ' · ' . $pkg['edited'] . ' edited photographs' ); ?></p>
          <ul class="arps-feature-list">
            <?php foreach ( $pkg['features'] as $feat ) : ?>
              <li><?php echo esc_html( $feat ); ?></li>
            <?php endforeach; ?>
          </ul>
          <a href="<?php echo esc_url( home_url( '/contact/?package=' . rawurlencode( $pkg['name'] ) ) ); ?>" class="arps-btn arps-btn-gold">Reserve Package</a>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="arps-section">
  <div class="arps-container">
    <p class="arps-kicker">Client Impressions</p>
    <h2>Testimonials</h2>
    <div class="arps-testimonials-grid">
      <?php foreach ( array_slice( arps_default_testimonials(), 0, 3 ) as $item ) : ?>
        <blockquote class="arps-testimonial-card">
          <p class="arps-stars" aria-label="<?php echo esc_attr( $item['rating'] . ' out of 5 stars' ); ?>"><?php echo str_repeat( '★', intval( $item['rating'] ) ); ?></p>
          <p class="arps-quote">&ldquo;<?php echo esc_html( $item['quote'] ); ?>&rdquo;</p>
          <footer>
            <strong><?php echo esc_html( $item['name'] ); ?></strong>
            <span><?php echo esc_html( $item['role'] ); ?></span>
          </footer>
        </blockquote>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="arps-cta-band">
  <div class="arps-container arps-cta-inner">
    <div>
      <p class="arps-kicker arps-kicker-gold">Reservations</p>
      <h2 class="arps-heading-light">Ready to plan your session?</h2>
    </div>
    <a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>" class="arps-btn arps-btn-gold">Inquire &amp; Book</a>
  </div>
</section>

<?php get_footer(); ?>
`;

  const pageAboutPhp = `<?php
/**
 * Template Name: About Page
 *
 * @package Abdul_Rahman_Studio
 */
get_header();
$arps_img_uri = get_template_directory_uri() . '/assets/images/';
?>
<section class="arps-page-hero">
  <div class="arps-container">
    <p class="arps-kicker">The Studio</p>
    <h1>About Abdul Rahman</h1>
    <p class="arps-lead">Quiet observation, intentional light, lasting heirloom photographs.</p>
  </div>
</section>
<section class="arps-section">
  <div class="arps-container arps-split">
    <div>
      <img src="<?php echo esc_url( $arps_img_uri . 'portrait-founder.jpg' ); ?>" alt="Abdul Rahman in natural window light studio" class="arps-cover-img" />
    </div>
    <div class="arps-stack">
      <h2>Biography</h2>
      <p>${phpEsc(DEFAULT_STUDIO_CONTENT.aboutBio)}</p>
      <h3>Photography Philosophy</h3>
      <p>${phpEsc(DEFAULT_STUDIO_CONTENT.philosophy)}</p>
      <h3>Mission &amp; Vision</h3>
      <p><strong>Mission:</strong> ${phpEsc(DEFAULT_STUDIO_CONTENT.mission)}</p>
      <p><strong>Vision:</strong> ${phpEsc(DEFAULT_STUDIO_CONTENT.vision)}</p>
      <a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>" class="arps-btn arps-btn-primary">Start a Conversation</a>
    </div>
  </div>
</section>
<?php get_footer(); ?>
`;

  const pagePortfolioPhp = `<?php
/**
 * Template Name: Portfolio Page
 *
 * @package Abdul_Rahman_Studio
 */
get_header();
$arps_img_uri = get_template_directory_uri() . '/assets/images/';
$items = array(
  array( 'cat' => 'Wedding', 'img' => 'hero-wedding.jpg', 'title' => 'Limestone Colonnade Walk', 'meta' => 'Wedding · 50mm f/2.0 · Demo' ),
  array( 'cat' => 'Wedding', 'img' => 'wedding-ceremony.jpg', 'title' => 'Twilight Stone Arch Vows', 'meta' => 'Wedding · 35mm f/2.0 · Demo' ),
  array( 'cat' => 'Portrait', 'img' => 'portrait-founder.jpg', 'title' => 'Natural Light Studio Portrait', 'meta' => 'Portrait · 85mm f/2.0 · Demo' ),
  array( 'cat' => 'Event', 'img' => 'event-gala.jpg', 'title' => 'Candlelit Heritage Gala', 'meta' => 'Event · 35mm f/2.0 · Demo' ),
  array( 'cat' => 'Fashion', 'img' => 'fashion-editorial.jpg', 'title' => 'Sculptural Silk Lookbook', 'meta' => 'Fashion · 80mm f/4.0 · Demo' ),
  array( 'cat' => 'Product', 'img' => 'product-luxury.jpg', 'title' => 'Glass & Travertine Still Life', 'meta' => 'Product · 120mm Macro · Demo' ),
);
?>
<section class="arps-page-hero">
  <div class="arps-container">
    <p class="arps-kicker">Curated Archive</p>
    <h1>Portfolio</h1>
    <p class="arps-lead">Explore demo plates across wedding, portrait, event, fashion, and product photography. Replace or embed Envira Gallery Lite shortcodes inside the editor below.</p>
  </div>
</section>
<section class="arps-section">
  <div class="arps-container">
    <div class="arps-filter-bar" role="tablist" aria-label="Filter gallery by category">
      <?php foreach ( array( 'All', 'Wedding', 'Portrait', 'Event', 'Fashion', 'Product' ) as $cat ) : ?>
        <button type="button" class="arps-filter-btn <?php echo 'All' === $cat ? 'is-active' : ''; ?>" data-filter="<?php echo esc_attr( $cat ); ?>"><?php echo esc_html( $cat ); ?></button>
      <?php endforeach; ?>
    </div>
    <div class="arps-gallery-grid" id="arps-portfolio-grid">
      <?php foreach ( $items as $item ) : ?>
        <figure class="arps-gallery-card" data-category="<?php echo esc_attr( $item['cat'] ); ?>" data-lightbox="<?php echo esc_url( $arps_img_uri . $item['img'] ); ?>" data-caption="<?php echo esc_attr( $item['title'] . ' — ' . $item['meta'] ); ?>">
          <img src="<?php echo esc_url( $arps_img_uri . $item['img'] ); ?>" alt="<?php echo esc_attr( $item['title'] ); ?>" loading="lazy" />
          <figcaption><strong><?php echo esc_html( $item['title'] ); ?></strong><br><span><?php echo esc_html( $item['meta'] ); ?></span></figcaption>
        </figure>
      <?php endforeach; ?>
    </div>
    <?php while ( have_posts() ) : the_post(); the_content(); endwhile; ?>
  </div>
</section>
<div class="arps-lightbox" id="arps-lightbox" hidden role="dialog" aria-modal="true" aria-label="Image viewer">
  <button type="button" class="arps-lightbox-close" aria-label="Close lightbox">&times;</button>
  <img src="" alt="" id="arps-lightbox-img" />
  <p id="arps-lightbox-caption"></p>
</div>
<?php get_footer(); ?>
`;

  const pageServicesPhp = `<?php
/**
 * Template Name: Services Page
 *
 * @package Abdul_Rahman_Studio
 */
get_header();
$arps_img_uri = get_template_directory_uri() . '/assets/images/';
$services = array(
  array( '01', 'Wedding Photography', 'hero-wedding.jpg', 'Full-story editorial wedding coverage blending calm portraiture with discreet documentary storytelling.' ),
  array( '02', 'Portrait Photography', 'portrait-founder.jpg', 'Thoughtfully directed individual, executive, and family portraits in natural window light.' ),
  array( '03', 'Event Photography', 'event-gala.jpg', 'Quiet coverage for black-tie galas, cultural gatherings, private dinners, and summits.' ),
  array( '04', 'Fashion Photography', 'fashion-editorial.jpg', 'Editorial campaigns and seasonal lookbooks shaped around garment drape and color accuracy.' ),
  array( '05', 'Product Photography', 'product-luxury.jpg', 'Minimalist commercial still life crafted for fragrance, fine jewelry, and luxury retail.' ),
);
?>
<section class="arps-page-hero">
  <div class="arps-container">
    <p class="arps-kicker">Offerings</p>
    <h1>Photography Services</h1>
    <p class="arps-lead">Tailored coverage across five core editorial disciplines.</p>
  </div>
</section>
<section class="arps-section">
  <div class="arps-container arps-stack-lg">
    <?php foreach ( $services as $srv ) : ?>
      <article class="arps-split">
        <img src="<?php echo esc_url( $arps_img_uri . $srv[2] ); ?>" alt="<?php echo esc_attr( $srv[1] ); ?>" class="arps-cover-img" loading="lazy" />
        <div class="arps-stack">
          <p class="arps-kicker"><?php echo esc_html( $srv[0] ); ?></p>
          <h2><?php echo esc_html( $srv[1] ); ?></h2>
          <p><?php echo esc_html( $srv[3] ); ?></p>
          <a href="<?php echo esc_url( home_url( '/contact/?service=' . rawurlencode( $srv[1] ) ) ); ?>" class="arps-btn arps-btn-primary">Book Now</a>
        </div>
      </article>
    <?php endforeach; ?>
  </div>
</section>
<?php get_footer(); ?>
`;

  const pagePackagesPhp = `<?php
/**
 * Template Name: Packages & Pricing Page
 *
 * @package Abdul_Rahman_Studio
 */
get_header();
?>
<section class="arps-page-hero">
  <div class="arps-container">
    <p class="arps-kicker">Investment</p>
    <h1>Packages &amp; Pricing</h1>
    <p class="arps-lead">All prices shown are clearly labelled sample/demo prices editable from WordPress Admin &rarr; Packages.</p>
  </div>
</section>
<section class="arps-section">
  <div class="arps-container arps-packages-grid">
    <?php
    $pkg_query = new WP_Query( array( 'post_type' => 'arps_package', 'posts_per_page' => 6, 'orderby' => 'menu_order', 'order' => 'ASC' ) );
    if ( $pkg_query->have_posts() ) :
        while ( $pkg_query->have_posts() ) : $pkg_query->the_post();
            $price = get_post_meta( get_the_ID(), 'price', true );
            $duration = get_post_meta( get_the_ID(), 'duration', true );
            ?>
            <article class="arps-package-card-light">
              <h3><?php the_title(); ?></h3>
              <?php if ( $price ) : ?><p class="arps-price">$<?php echo esc_html( $price ); ?> <span>/ sample</span></p><?php endif; ?>
              <?php if ( $duration ) : ?><p class="arps-package-meta"><?php echo esc_html( $duration ); ?></p><?php endif; ?>
              <div><?php the_content(); ?></div>
              <a href="<?php echo esc_url( home_url( '/contact/?package=' . rawurlencode( get_the_title() ) ) ); ?>" class="arps-btn arps-btn-primary">Select Package</a>
            </article>
            <?php
        endwhile;
        wp_reset_postdata();
    else :
        foreach ( arps_default_packages() as $pkg ) :
            ?>
            <article class="arps-package-card-light <?php echo $pkg['featured'] ? 'is-featured' : ''; ?>">
              <p class="arps-kicker"><?php echo esc_html( $pkg['subtitle'] ); ?></p>
              <h3><?php echo esc_html( $pkg['name'] ); ?></h3>
              <p class="arps-price"><?php echo esc_html( $pkg['currency'] . $pkg['price'] ); ?> <span>/ sample</span></p>
              <p class="arps-package-meta"><?php echo esc_html( $pkg['duration'] . ' · ' . $pkg['edited'] . ' edited photographs' ); ?></p>
              <ul class="arps-feature-list">
                <?php foreach ( $pkg['features'] as $feat ) : ?>
                  <li><?php echo esc_html( $feat ); ?></li>
                <?php endforeach; ?>
              </ul>
              <a href="<?php echo esc_url( home_url( '/contact/?package=' . rawurlencode( $pkg['name'] ) ) ); ?>" class="arps-btn arps-btn-primary">Book This Package</a>
            </article>
            <?php
        endforeach;
    endif;
    ?>
  </div>
</section>
<?php get_footer(); ?>
`;

  const pageTestimonialsPhp = `<?php
/**
 * Template Name: Testimonials Page
 *
 * @package Abdul_Rahman_Studio
 */
get_header();
?>
<section class="arps-page-hero">
  <div class="arps-container">
    <p class="arps-kicker">Client Impressions</p>
    <h1>Testimonials</h1>
    <p class="arps-lead">Sample / demo client testimonials ready to be replaced with verified client feedback in WordPress Admin.</p>
  </div>
</section>
<section class="arps-section">
  <div class="arps-container arps-testimonials-grid">
    <?php foreach ( arps_default_testimonials() as $item ) : ?>
      <blockquote class="arps-testimonial-card">
        <p class="arps-stars" aria-label="<?php echo esc_attr( $item['rating'] . ' out of 5 stars' ); ?>"><?php echo str_repeat( '★', intval( $item['rating'] ) ); ?></p>
        <p class="arps-quote">&ldquo;<?php echo esc_html( $item['quote'] ); ?>&rdquo;</p>
        <footer>
          <strong><?php echo esc_html( $item['name'] ); ?></strong>
          <span><?php echo esc_html( $item['role'] ); ?></span>
        </footer>
      </blockquote>
    <?php endforeach; ?>
  </div>
</section>
<?php get_footer(); ?>
`;

  const pageContactPhp = `<?php
/**
 * Template Name: Contact & Booking Page
 *
 * @package Abdul_Rahman_Studio
 */
get_header();
$status = isset( $_GET['booking'] ) ? sanitize_text_field( wp_unslash( $_GET['booking'] ) ) : '';
$pre_service = isset( $_GET['service'] ) ? sanitize_text_field( wp_unslash( $_GET['service'] ) ) : '';
$pre_package = isset( $_GET['package'] ) ? sanitize_text_field( wp_unslash( $_GET['package'] ) ) : '';
?>
<section class="arps-page-hero">
  <div class="arps-container">
    <p class="arps-kicker">Booking Inquiry</p>
    <h1>Reserve Your Session</h1>
    <p class="arps-lead">Share your preferred date, photography service, and vision. We respond within one business day.</p>
  </div>
</section>
<section class="arps-section">
  <div class="arps-container arps-split">
    <div>
      <?php if ( 'sent' === $status ) : ?>
        <div class="arps-notice arps-notice-success" role="status">Thank you! Your booking inquiry has been received and saved securely. Our studio will respond shortly.</div>
      <?php elseif ( 'invalid' === $status ) : ?>
        <div class="arps-notice arps-notice-error" role="alert">Please complete all required fields with a valid email address and event date.</div>
      <?php endif; ?>

      <form method="post" action="" class="arps-form" id="arps-booking-form">
        <?php wp_nonce_field( 'arps_booking_action', 'arps_booking_nonce' ); ?>
        <div class="arps-hp" aria-hidden="true">
          <label for="arps_company_website">Leave this field blank</label>
          <input type="text" id="arps_company_website" name="arps_company_website" tabindex="-1" autocomplete="off" />
        </div>
        <div class="arps-field-row">
          <label>Full Name *<input type="text" name="full_name" required maxlength="100" /></label>
          <label>Email Address *<input type="email" name="email" required maxlength="140" /></label>
        </div>
        <div class="arps-field-row">
          <label>Phone Number *<input type="tel" name="phone" required maxlength="40" /></label>
          <label>Event Date *<input type="date" name="event_date" required /></label>
        </div>
        <div class="arps-field-row">
          <label>Photography Service *
            <select name="service" required>
              <option value="">Select a service</option>
              <?php foreach ( array( 'Wedding Photography', 'Portrait Photography', 'Event Photography', 'Fashion Photography', 'Product Photography' ) as $srv ) : ?>
                <option value="<?php echo esc_attr( $srv ); ?>" <?php selected( $pre_service, $srv ); ?>><?php echo esc_html( $srv ); ?></option>
              <?php endforeach; ?>
            </select>
          </label>
          <label>Package Selection
            <select name="package_name">
              <option value="">Undecided / Custom Quote</option>
              <?php foreach ( array( 'Basic Package', 'Standard Package', 'Premium Package' ) as $pkg ) : ?>
                <option value="<?php echo esc_attr( $pkg ); ?>" <?php selected( $pre_package, $pkg ); ?>><?php echo esc_html( $pkg ); ?></option>
              <?php endforeach; ?>
            </select>
          </label>
        </div>
        <label>Additional Message<textarea name="message" rows="5" maxlength="2000"></textarea></label>
        <button type="submit" name="arps_booking_submit" class="arps-btn arps-btn-primary">Submit Booking Inquiry</button>
      </form>
    </div>
    <aside class="arps-contact-aside">
      <h2>Direct Studio Contact</h2>
      <p><strong>Email:</strong> <?php echo esc_html( get_theme_mod( 'arps_email', '${phpEsc(studioEmail)}' ) ); ?></p>
      <p><strong>Phone:</strong> <?php echo esc_html( get_theme_mod( 'arps_phone', '${phpEsc(studioPhone)}' ) ); ?></p>
      <p><strong>Availability:</strong> <?php echo esc_html( get_theme_mod( 'arps_location', '${phpEsc(studioLocation)}' ) ); ?></p>
      <hr />
      <p class="arps-muted">Prefer Contact Form 7? Simply insert your CF7 shortcode inside the Contact page editor and pair with WP Mail SMTP for authenticated email delivery.</p>
    </aside>
  </div>
</section>
<?php get_footer(); ?>
`;

  const indexPhp = `<?php
get_header();
?>
<section class="arps-section">
  <div class="arps-container arps-stack-lg">
    <?php if ( have_posts() ) : while ( have_posts() ) : the_post(); ?>
      <article <?php post_class(); ?>>
        <h1><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h1>
        <div><?php the_content(); ?></div>
      </article>
    <?php endwhile; else : ?>
      <p>No entries found yet.</p>
    <?php endif; ?>
  </div>
</section>
<?php get_footer(); ?>
`;

  const singlePhp = `<?php
get_header();
?>
<section class="arps-section">
  <div class="arps-container">
    <?php while ( have_posts() ) : the_post(); ?>
      <article <?php post_class( 'arps-stack' ); ?>>
        <p class="arps-kicker"><?php echo esc_html( get_the_date() ); ?></p>
        <h1><?php the_title(); ?></h1>
        <?php if ( has_post_thumbnail() ) : the_post_thumbnail( 'large', array( 'class' => 'arps-cover-img' ) ); endif; ?>
        <div><?php the_content(); ?></div>
      </article>
    <?php endwhile; ?>
  </div>
</section>
<?php get_footer(); ?>
`;

  const archivePhp = `<?php
get_header();
?>
<section class="arps-page-hero">
  <div class="arps-container">
    <h1><?php the_archive_title(); ?></h1>
  </div>
</section>
<section class="arps-section">
  <div class="arps-container arps-gallery-grid">
    <?php while ( have_posts() ) : the_post(); ?>
      <article class="arps-gallery-card">
        <a href="<?php the_permalink(); ?>">
          <?php if ( has_post_thumbnail() ) : the_post_thumbnail( 'arps-gallery' ); endif; ?>
          <h3><?php the_title(); ?></h3>
        </a>
      </article>
    <?php endwhile; ?>
  </div>
</section>
<?php get_footer(); ?>
`;

  const notFoundPhp = `<?php
get_header();
?>
<section class="arps-page-hero">
  <div class="arps-container">
    <p class="arps-kicker">404</p>
    <h1>Page Not Found</h1>
    <p class="arps-lead">The page you are looking for may have moved. Explore the portfolio or return home.</p>
    <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="arps-btn arps-btn-primary">Return Home</a>
  </div>
</section>
<?php get_footer(); ?>
`;

  const themeCss = `*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--arps-offwhite);
  color: var(--arps-charcoal);
  font-family: var(--arps-font-body);
  line-height: 1.65;
  overflow-x: hidden;
}
h1, h2, h3, h4 {
  font-family: var(--arps-font-display);
  font-weight: 500;
  line-height: 1.15;
  margin: 0 0 0.75rem;
}
img { max-width: 100%; display: block; height: auto; }
a { color: inherit; }
.screen-reader-text { position: absolute; left: -9999px; }
.arps-container { width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 24px; }
.arps-header { position: sticky; top: 0; z-index: 50; background: rgba(23, 23, 23, 0.96); backdrop-filter: blur(8px); border-bottom: 1px solid rgba(247, 245, 240, 0.12); color: var(--arps-offwhite); }
.arps-header-inner { display: flex; align-items: center; justify-content: space-between; gap: 32px; height: 76px; }
.arps-logo-link { display: inline-flex; align-items: center; text-decoration: none; }
.arps-logo-img { height: 54px; width: auto; object-fit: contain; mix-blend-mode: lighten; }
.arps-logo-footer { height: 80px; margin-bottom: 12px; }
.arps-wordmark { font-family: var(--arps-font-display); font-size: 1.2rem; font-weight: 600; text-decoration: none; white-space: nowrap; }
.arps-wordmark-light { color: var(--arps-offwhite); }
.arps-menu { list-style: none; display: flex; gap: 28px; margin: 0; padding: 0; }
.arps-menu a { text-decoration: none; font-size: 0.9rem; color: rgba(247, 245, 240, 0.8); white-space: nowrap; transition: color 180ms ease; }
.arps-menu a:hover { color: var(--arps-gold); }
.arps-header-cta { display: flex; align-items: center; gap: 12px; }
.arps-btn { display: inline-block; padding: 12px 24px; font-size: 0.85rem; font-weight: 500; letter-spacing: 0.03em; text-decoration: none; border: 1px solid transparent; cursor: pointer; transition: all 180ms ease; white-space: nowrap; }
.arps-btn-primary { background: var(--arps-charcoal); color: var(--arps-offwhite); }
.arps-btn-primary:hover { background: var(--arps-darkgrey); }
.arps-btn-gold { background: var(--arps-gold); color: var(--arps-charcoal); }
.arps-btn-gold:hover { background: var(--arps-gold-dark); color: var(--arps-offwhite); }
.arps-btn-outline-light { border-color: rgba(247, 245, 240, 0.7); color: var(--arps-offwhite); }
.arps-btn-outline-light:hover { background: rgba(247, 245, 240, 0.12); }
.arps-menu-toggle { display: none; background: transparent; border: 0; padding: 8px; cursor: pointer; }
.arps-menu-toggle span { display: block; width: 22px; height: 2px; background: var(--arps-offwhite); margin: 5px 0; }
.arps-mobile-drawer { padding: 16px 24px 28px; background: var(--arps-charcoal); border-bottom: 1px solid rgba(247, 245, 240, 0.12); color: var(--arps-offwhite); display: flex; flex-direction: column; gap: 14px; }
.arps-mobile-drawer[hidden] { display: none; }
.arps-mobile-drawer a { text-decoration: none; padding: 6px 0; }
.arps-hero { position: relative; min-height: 82vh; display: flex; align-items: flex-end; overflow: hidden; }
.arps-hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.arps-hero-scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(23,23,23,0.85), rgba(23,23,23,0.35), rgba(23,23,23,0.15)); }
.arps-hero-content { position: relative; z-index: 2; padding: 64px 24px; max-width: 760px; color: var(--arps-offwhite); }
.arps-hero-title { font-size: clamp(2.4rem, 5vw, 4.2rem); }
.arps-hero-lead { font-size: 1.05rem; opacity: 0.9; max-width: 60ch; }
.arps-hero-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 28px; }
.arps-kicker { font-size: 0.78rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--arps-muted); margin: 0 0 10px; }
.arps-kicker-gold { color: var(--arps-gold); }
.arps-section { padding: 80px 0; }
.arps-section-dark { background: var(--arps-charcoal); color: var(--arps-offwhite); }
.arps-heading-light { color: var(--arps-offwhite); }
.arps-muted, .arps-muted-light { font-size: 0.9rem; color: var(--arps-muted); }
.arps-muted-light { color: rgba(247,245,240,0.72); }
.arps-page-hero { padding: 72px 0 40px; border-bottom: 1px solid var(--arps-hairline); }
.arps-page-hero h1 { font-size: clamp(2.2rem, 4vw, 3.4rem); }
.arps-lead { max-width: 62ch; color: var(--arps-muted); }
.arps-section-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; margin-bottom: 36px; flex-wrap: wrap; }
.arps-text-link { text-decoration: none; border-bottom: 1px solid var(--arps-gold); padding-bottom: 3px; font-size: 0.9rem; }
.arps-gallery-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
.arps-gallery-card { margin: 0; cursor: pointer; }
.arps-gallery-card img { width: 100%; aspect-ratio: 4/3; object-fit: cover; transition: transform 300ms ease; }
.arps-gallery-card:hover img { transform: scale(1.02); }
.arps-gallery-card figcaption { padding-top: 12px; font-size: 0.88rem; color: var(--arps-darkgrey); }
.arps-filter-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 32px; }
.arps-filter-btn { padding: 9px 18px; border: 1px solid var(--arps-hairline); background: transparent; color: var(--arps-charcoal); cursor: pointer; font-size: 0.85rem; }
.arps-filter-btn.is-active { background: var(--arps-charcoal); color: var(--arps-offwhite); border-color: var(--arps-charcoal); }
.arps-packages-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; margin-top: 32px; }
.arps-package-card, .arps-package-card-light { padding: 32px; border: 1px solid rgba(247,245,240,0.16); }
.arps-package-card-light { border-color: var(--arps-hairline); background: #fff; }
.arps-package-card.is-featured, .arps-package-card-light.is-featured { border-color: var(--arps-gold); }
.arps-price { font-family: var(--arps-font-display); font-size: 2.3rem; margin: 12px 0 4px; }
.arps-price span { font-family: var(--arps-font-body); font-size: 0.85rem; opacity: 0.65; }
.arps-package-meta { font-size: 0.85rem; opacity: 0.8; margin-bottom: 20px; }
.arps-feature-list { list-style: none; padding: 0; margin: 0 0 28px; }
.arps-feature-list li { padding: 8px 0; border-bottom: 1px solid rgba(197,164,109,0.22); font-size: 0.9rem; }
.arps-testimonials-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; margin-top: 28px; }
.arps-testimonial-card { margin: 0; padding: 28px; border: 1px solid var(--arps-hairline); background: #fff; }
.arps-stars { color: var(--arps-gold-dark); letter-spacing: 2px; margin: 0 0 12px; }
.arps-quote { font-family: var(--arps-font-display); font-size: 1.05rem; margin: 0 0 20px; }
.arps-testimonial-card footer { display: flex; flex-direction: column; font-size: 0.85rem; color: var(--arps-muted); }
.arps-split { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
.arps-cover-img { width: 100%; height: 100%; object-fit: cover; }
.arps-stack > * + * { margin-top: 18px; }
.arps-stack-lg > * + * { margin-top: 64px; }
.arps-cta-band { background: var(--arps-charcoal); color: var(--arps-offwhite); padding: 64px 0; }
.arps-cta-inner { display: flex; justify-content: space-between; align-items: center; gap: 24px; flex-wrap: wrap; }
.arps-form { display: flex; flex-direction: column; gap: 18px; }
.arps-field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.arps-form label { display: flex; flex-direction: column; gap: 6px; font-size: 0.85rem; font-weight: 500; }
.arps-form input, .arps-form select, .arps-form textarea { padding: 12px 14px; border: 1px solid var(--arps-hairline); background: #fff; font-family: inherit; font-size: 0.95rem; }
.arps-hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.arps-notice { padding: 14px 18px; margin-bottom: 20px; border: 1px solid; font-size: 0.9rem; }
.arps-notice-success { border-color: #2f6f4e; background: #eef6f1; color: #1f4d35; }
.arps-notice-error { border-color: #a63a3a; background: #fdf1f1; color: #732323; }
.arps-contact-aside { padding: 32px; border: 1px solid var(--arps-hairline); background: #fff; }
.arps-lightbox { position: fixed; inset: 0; z-index: 100; background: rgba(23,23,23,0.95); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 32px; color: var(--arps-offwhite); }
.arps-lightbox[hidden] { display: none; }
.arps-lightbox img { max-height: 80vh; max-width: 92vw; object-fit: contain; }
.arps-lightbox-close { position: absolute; top: 20px; right: 28px; background: transparent; border: 0; color: var(--arps-offwhite); font-size: 2rem; cursor: pointer; }
.arps-footer { background: var(--arps-charcoal); color: rgba(247,245,240,0.85); padding: 64px 0 32px; }
.arps-footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 40px; padding-bottom: 40px; border-bottom: 1px solid rgba(247,245,240,0.12); }
.arps-footer-heading { font-family: var(--arps-font-body); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.12em; color: var(--arps-gold); }
.arps-footer-links { list-style: none; padding: 0; margin: 14px 0 0; }
.arps-footer-links li { margin-bottom: 10px; font-size: 0.9rem; }
.arps-footer-links a { text-decoration: none; }
.arps-footer-links a:hover { color: var(--arps-gold); }
.arps-footer-bottom { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding-top: 24px; font-size: 0.8rem; color: rgba(247,245,240,0.58); }
@media (max-width: 920px) {
  .arps-nav { display: none; }
  .arps-menu-toggle { display: block; }
  .arps-gallery-grid, .arps-packages-grid, .arps-testimonials-grid, .arps-split, .arps-footer-grid, .arps-field-row { grid-template-columns: 1fr; }
}
`;

  const themeJs = `document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.arps-menu-toggle');
  var drawer = document.getElementById('arps-mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      drawer.hidden = expanded;
    });
  }

  var filterBtns = document.querySelectorAll('.arps-filter-btn');
  var cards = document.querySelectorAll('#arps-portfolio-grid .arps-gallery-card');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      cards.forEach(function (card) {
        var match = cat === 'All' || card.getAttribute('data-category') === cat;
        card.style.display = match ? '' : 'none';
      });
    });
  });

  var lightbox = document.getElementById('arps-lightbox');
  var lbImg = document.getElementById('arps-lightbox-img');
  var lbCap = document.getElementById('arps-lightbox-caption');
  var lbClose = document.querySelector('.arps-lightbox-close');
  if (lightbox && lbImg && lbCap) {
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        lbImg.src = card.getAttribute('data-lightbox') || '';
        lbImg.alt = card.getAttribute('data-caption') || '';
        lbCap.textContent = card.getAttribute('data-caption') || '';
        lightbox.hidden = false;
      });
    });
    function closeLb() {
      lightbox.hidden = true;
      lbImg.src = '';
    }
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lightbox.hidden) closeLb(); });
  }
});
`;

  const readmeTxt = `======================================================================
${businessName} — Installable WordPress Theme (v1.0.0)
Tagline: ${tagline}
======================================================================

INSTALLATION
1. Log into WordPress Admin -> Appearance -> Themes -> Add New -> Upload Theme.
2. Select abdul-rahman-studio.zip, click Install Now, then Activate.
3. Under Pages -> Add New, create: Home, About, Portfolio, Services,
   Packages, Testimonials, Contact. Assign the matching Page Template.
4. Under Settings -> Reading, select "A static page" and set Homepage to Home.
5. Under Appearance -> Customize -> Studio Details & Hero, update your
   email, phone, tagline, and hero introduction.
6. Under Appearance -> Menus, create Primary Navigation and Footer Navigation.

RECOMMENDED FREE PLUGINS (WordPress.org)
- Elementor Website Builder (Free)
- Envira Gallery Lite
- Contact Form 7
- Rank Math SEO
- Wordfence Security
- WP Mail SMTP
- LiteSpeed Cache (where supported by your host)

OPTIONAL CONTACT FORM 7 MARKUP
<label>Full Name * [text* your-name]</label>
<label>Email Address * [email* your-email]</label>
<label>Phone Number * [tel* your-phone]</label>
<label>Photography Service * [select* service "Wedding Photography" "Portrait Photography" "Event Photography" "Fashion Photography" "Product Photography"]</label>
<label>Event Date * [date* event-date]</label>
<label>Package Selection [select package "Basic Package" "Standard Package" "Premium Package"]</label>
<label>Additional Message [textarea your-message]</label>
[submit "Submit Booking Inquiry"]

SECURITY & DEPLOYMENT CHECKLIST
- Enable HTTPS/SSL and set Permalinks to "Post name".
- Activate Wordfence 2FA and strong unique admin passwords.
- Configure WP Mail SMTP with domain SPF/DKIM records.
- Add define('DISALLOW_FILE_EDIT', true); to wp-config.php.
- Replace clearly labelled demo images, sample prices, and sample testimonials.
- Submit /sitemap_index.xml from Rank Math to Google Search Console.
`;

  root.file('style.css', styleCss);
  root.file('functions.php', functionsPhp);
  root.file('header.php', headerPhp);
  root.file('footer.php', footerPhp);
  root.file('index.php', indexPhp);
  root.file('front-page.php', frontPagePhp);
  root.file('page-about.php', pageAboutPhp);
  root.file('page-portfolio.php', pagePortfolioPhp);
  root.file('page-services.php', pageServicesPhp);
  root.file('page-packages.php', pagePackagesPhp);
  root.file('page-testimonials.php', pageTestimonialsPhp);
  root.file('page-contact.php', pageContactPhp);
  root.file('single.php', singlePhp);
  root.file('archive.php', archivePhp);
  root.file('404.php', notFoundPhp);
  root.file('README.txt', readmeTxt);
  root.file('assets/css/theme.css', themeCss);
  root.file('assets/js/theme.js', themeJs);

  // Safely copy generated photography plates inside confined /src/assets/images directory
  const imagesBaseDir = path.resolve(process.cwd(), 'src', 'assets', 'images');
  for (const img of IMAGE_FILES) {
    const resolved = path.resolve(imagesBaseDir, img.src);
    if (!resolved.startsWith(imagesBaseDir + path.sep)) {
      continue;
    }
    try {
      const data = await fs.readFile(resolved);
      root.file(`assets/images/${img.dest}`, data);
      if (img.dest === 'hero-wedding.jpg') {
        root.file('screenshot.jpg', data);
      }
    } catch {
      // Skip gracefully if missing
    }
  }

  // Safely copy custom site logo into the WordPress theme ZIP
  const logoBaseDir = path.resolve(process.cwd(), 'public', 'assets', 'aistudio');
  const logoPath = path.resolve(logoBaseDir, 'Abdul_Rahman_Photography_Logo_be7df497.png');
  if (logoPath.startsWith(logoBaseDir + path.sep)) {
    try {
      const logoBuf = await fs.readFile(logoPath);
      root.file('assets/images/site-logo.png', logoBuf);
    } catch {
      // Skip gracefully if missing
    }
  }

  return await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}
