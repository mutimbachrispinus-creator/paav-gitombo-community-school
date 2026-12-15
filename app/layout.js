import './globals.css';
import Link from 'next/link';
import { schools, S, getQuickLinks, getYearsOfExistence } from '@/lib/db';
import HeaderNav from '@/components/HeaderNav';
import HeroButtons from '@/components/HeroButtons';
import PwaInstallPrompt from '@/components/PwaInstallPrompt';
import MobileBottomBar from '@/components/MobileBottomBar';
import CookieConsent from '@/components/CookieConsent';
import ScrollReveal from '@/components/ScrollReveal';
import QuickSearchModal from '@/components/QuickSearchModal';
import AccessibilityDrawer from '@/components/AccessibilityDrawer';
import QuickActionSpeedDial from '@/components/QuickActionSpeedDial';
import { InlineVideoButton } from '@/components/VideoPlayerModal';

export const metadata = {
  metadataBase: new URL('https://www.paav-gitomboschool.co.ke'),
  title: {
    default: 'PAAV-GITOMBO COMMUNITY SCHOOL | MORE THAN ACADEMICS',
    template: '%s | PAAV-GITOMBO COMMUNITY SCHOOL'
  },
  description: 'PAAV-Gitombo Community School — More Than Academics. Christ-centered CBC education across ECD, Primary, and Junior School in Gitombo, Kiambu County.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico?v=20261202b' },
      { url: '/icon.png?v=20261202b', sizes: '192x192', type: 'image/png' },
      { url: '/images/pwa_icon_512.png?v=20261202b', sizes: '512x512', type: 'image/png' }
    ],
    apple: [
      { url: '/logo.png?v=20261202b' },
      { url: '/apple-touch-icon.png?v=20261202b', sizes: '180x180', type: 'image/png' }
    ]
  },
  openGraph: {
    title: 'PAAV-GITOMBO COMMUNITY SCHOOL | MORE THAN ACADEMICS',
    description: 'PAAV-Gitombo Community School — More Than Academics. Christ-centered CBC education across ECD, Primary, and Junior School in Gitombo, Kiambu County.',
    url: 'https://www.paav-gitomboschool.co.ke',
    siteName: 'PAAV-Gitombo Community School',
    images: [
      {
        url: 'https://www.paav-gitomboschool.co.ke/logo.png',
        width: 512,
        height: 512,
        alt: 'PAAV-Gitombo Community School Logo'
      }
    ],
    locale: 'en_KE',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PAAV-GITOMBO COMMUNITY SCHOOL | MORE THAN ACADEMICS',
    description: 'Christ-centered CBC education across ECD, Primary, and Junior School in Gitombo, Kiambu County.',
    images: ['https://www.paav-gitomboschool.co.ke/logo.png']
  }
};

export const viewport = {
  themeColor: '#1E232A'
};

export default async function RootLayout({ children }) {
  const years = getYearsOfExistence();
  let schList = [];
  let settings = {};
  let quickLinks = [];

  try {
    const [sc, st, ql] = await Promise.all([schools(), S(), getQuickLinks()]);
    schList = sc || [];
    settings = st || {};
    quickLinks = ql || [];
  } catch (e) {
    schList = [];
    settings = {};
    quickLinks = [];
  }

  const phone = settings.phone || process.env.SCHOOL_PHONE || '+254 758 922 915';
  const email = (settings.email && settings.email !== 'info@paavgitomboschool.com' ? settings.email : null) || process.env.SCHOOL_EMAIL || 'info@paav-gitomboschool.co.ke';
  const officialEmails = Array.from(new Set([
    email,
    'info@paav-gitomboschool.co.ke',
    'support@paav-gitomboschool.co.ke',
    'admin@paav-gitomboschool.co.ke',
    'admissions@paav-gitomboschool.co.ke',
    'finance@paav-gitomboschool.co.ke'
  ].filter(Boolean)));
  const mapsUrl = settings.maps_url || 'https://www.google.com/maps/search/?api=1&query=PAAV-Gitombo+community+school,+XR69%2BP2H,+Gitombo,+Kiambu+County';
  const whatsappUrl = settings.whatsapp_url || 'https://wa.me/254758922915?text=Hello%20PAAV-Gitombo%20Community%20School%2C%20I%20would%20like%20to%20inquire.';
  const adminPath = '/staff-portal';

  const socials = [
    { icon: 'fa-brands fa-whatsapp', url: whatsappUrl, label: 'WhatsApp (+254 758 922 915)' },
    { icon: 'fa-brands fa-facebook-f', url: settings.social_facebook || 'https://www.facebook.com/PAAVGitombo', label: 'Facebook' },
    { icon: 'fa-brands fa-instagram', url: settings.social_instagram || 'https://www.instagram.com/paavgitombo/', label: 'Instagram' },
    { icon: 'fa-brands fa-youtube', url: settings.social_youtube || 'https://www.youtube.com/watch?v=EuZuPsMAtvE', label: 'YouTube' },
    { icon: 'fa-brands fa-x-twitter', url: settings.social_twitter || 'https://www.hopegitombo.org/', label: 'Twitter/X' },
    { icon: 'fa-brands fa-linkedin-in', url: settings.social_linkedin || 'https://www.coloradogives.org/donate/Paav-gitombo', label: 'LinkedIn' },
    { icon: 'fa-brands fa-tiktok', url: settings.social_tiktok || 'https://www.facebook.com/PAAVGitombo', label: 'TikTok' }
  ].filter(s => Boolean(s.url));

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
        <link rel="manifest" href="/manifest.json" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.ico?v=20261202b" />
        <link rel="icon" href="/icon.png?v=20261202b" type="image/png" sizes="192x192" />
        <link rel="icon" href="/images/pwa_icon_512.png?v=20261202b" type="image/png" sizes="512x512" />
        <link rel="apple-touch-icon" href="/logo.png?v=20261202b" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=20261202b" sizes="180x180" />
        <meta property="og:image" content="https://www.paav-gitomboschool.co.ke/logo.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="512" />
        <meta property="og:image:height" content="512" />
        <meta property="og:image:alt" content="PAAV-Gitombo Community School Logo" />
        <meta name="twitter:image" content="https://www.paav-gitomboschool.co.ke/logo.png" />
        <meta name="theme-color" content="#1E232A" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'EducationalOrganization',
              name: 'PAAV-Gitombo Community School',
              alternateName: ['PAAV Gitombo Community School', 'PAAV-Gitombo Community Primary and Junior School'],
              url: 'https://www.paav-gitomboschool.co.ke',
              logo: 'https://www.paav-gitomboschool.co.ke/logo.png',
              image: 'https://www.paav-gitomboschool.co.ke/images/campus/club-computer.png',
              description: 'Christ-centered non-profit CBC community day school in Gitombo, Kiambu County offering ECD Education, Primary School, and Junior School education.',
              foundingDate: '2014',
              slogan: 'More Than Academics',
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'Gitombo, Komothai Subcounty',
                addressLocality: 'Gitombo',
                addressRegion: 'Kiambu County',
                addressCountry: 'KE'
              },
              telephone: phone.replace(/\s+/g, ''),
              email: email,
              sameAs: socials.map(s => s.url)
            })
          }}
        />
      </head>
      <body>
        {/* MAIN NAVIGATION (St Andrew's Turi Styling with Dynamic Animated Hamburger Drawer) */}
        <HeaderNav
          schools={schList}
          settings={settings}
          quickLinks={quickLinks}
          adminPath={adminPath}
        />

        {/* ROTATED HERO SIDE BUTTONS (ST ANDREW'S TURI SIGNATURE - School Red & Grey) */}
        <HeroButtons mapsUrl={mapsUrl} />

        {/* INTERACTIVE ACCESSIBILITY & ASSIST DRAWER */}
        <AccessibilityDrawer phone={phone} whatsappUrl={whatsappUrl} />

        {/* GLOBAL QUICK SEARCH & COMMAND PALETTE (Ctrl+K / ⌘K) */}
        <QuickSearchModal />

        {/* FLOATING WHATSAPP BUTTON */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-whatsapp-btn"
          aria-label="Chat with PAAV-Gitombo Community School on WhatsApp"
          title="Chat on WhatsApp (0758 922 915)"
        >
          <i className="fa-brands fa-whatsapp" />
        </a>

        {/* FLOATING QUICK-ACTION HUB */}
        <QuickActionSpeedDial
          whatsappUrl={whatsappUrl}
          pdfUrl="/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf"
        />

        {children}

        {/* FOOTER (Highland Sanctuary Dark Architectural Footer) */}
        <footer className="site-footer">
          <div className="wrapper">
            <div className="footer-col logo">
              <Link href="/" className="brand-logo" style={{ color: '#ffffff' }}>
                <div className="brand-crest-container">
                  <img
                    src="/images/paav_crest.png?v=20261202b"
                    alt="PAAV-Gitombo Community School Official Crest"
                    className="brand-crest-img"
                  />
                </div>
                <div className="brand-text">
                  <h1 style={{ color: '#ffffff' }}>{settings.name || 'PAAV-GITOMBO COMMUNITY SCHOOL'}</h1>
                  <small style={{ color: 'var(--gold-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 700 }}>
                    {(settings.motto || 'MORE THAN ACADEMICS').toUpperCase()} &bull; Est. 2014
                  </small>
                </div>
              </Link>
              <p style={{ marginTop: '18px' }}>
                {settings.footer_summary ||
                  "Founded in 2014 in Gitombo 'B', Kiambu County with just three children and one teacher in a small mabati classroom, PAAV-Gitombo Community School now serves over 220+ learners across ECD, Primary, and Junior School — More Than Academics."}
              </p>

              {/* QUICK GIVING CALLOUT PILL */}
              <Link href="/donate" className="footer-giving-pill">
                <span className="footer-giving-badge"><i className="fa-solid fa-hand-holding-heart" /> Give</span>
                <span>M-Pesa Paybill: <strong>{settings.tai_paybill || '644700'}</strong> &bull; Acc: <strong>{settings.tai_account || '005003818401'}</strong></span>
              </Link>

              <div className="footer-socials">
                {socials.map((s, idx) => (
                  s.label === 'YouTube' ? (
                    <InlineVideoButton
                      key={idx}
                      url={s.url}
                      title="PAAV-Gitombo Community School Video"
                      description="Adopt, Empower, and Transform — Christ-centered CBC education in Gitombo Village."
                      className=""
                      ariaLabel="Watch PAAV-Gitombo School Video"
                      buttonTitle="Watch School Video"
                    >
                      <i className={s.icon} />
                    </InlineVideoButton>
                  ) : (
                    <a
                      key={idx}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={s.label}
                      aria-label={s.label}
                    >
                      <i className={s.icon} />
                    </a>
                  )
                ))}
              </div>
            </div>

            <div className="footer-col contact">
              <h5 className="column-title">Campus &amp; Admissions</h5>
              <p>
                <strong style={{ color: '#ffffff' }}>PAAV-Gitombo Community School Main Campus</strong><br />
                Gitombo &apos;B&apos;, Komothai Subcounty<br />
                Kiambu County, Kenya<br /><br />
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-map-link"
                >
                  <i className="fa-solid fa-location-dot" /> Open Google Maps Directions
                </a>
                <br /><br />
                <strong style={{ color: '#ffffff' }}>Admissions Desk:</strong><br />
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="footer-contact-link">{phone}</a><br /><br />
                <strong style={{ color: '#ffffff' }}>Official Emails:</strong><br />
                {officialEmails.map((em, idx) => (
                  <span key={em}>
                    <a href={`mailto:${em}`} className="footer-contact-link">{em}</a>
                    {idx < officialEmails.length - 1 && <br />}
                  </span>
                ))}
              </p>
            </div>

            <div className="footer-col links">
              <h5 className="column-title">Institutional Hubs</h5>
              <ul>
                <li><Link href="/academics"><strong>Academics &amp; CBE Eminence</strong></Link></li>
                <li><Link href="/admissions"><strong>Admissions &amp; How to Apply</strong></Link></li>
                <li><Link href="/donate"><strong>Donate &amp; Sponsor a Child</strong></Link></li>
                <li><Link href="/facilities">Campus Facilities &amp; Virtual Tour</Link></li>
                <li><Link href="/student-life">Student Life &amp; Ministries</Link></li>
                <li><Link href="/co-curricular">Sports, Arts &amp; 4K Clubs</Link></li>
                <li><Link href="/alumni">Alumni &amp; Sponsored Cohort</Link></li>
                <li><Link href="/history">{years} Years of History &amp; Heritage</Link></li>
                <li><Link href="/about/leadership">Leadership &amp; Governance</Link></li>
              </ul>
            </div>

            <div className="footer-col links">
              <h5 className="column-title">Our Schools &amp; Portals</h5>
              <ul>
                {schList.map(s => {
                  const cleanName = String(s.name || '');
                  const cleanCat = String(s.category || 'School').replace(/CBC/g, 'CBE');
                  return (
                    <li key={s.id}>
                      <Link href={`/s/${s.slug}`}>{cleanName} ({cleanCat})</Link>
                    </li>
                  );
                })}
                <li><Link href="/gallery">School Photo Gallery</Link></li>
                <li><Link href="/news">Latest News &amp; Notices</Link></li>
                <li><Link href="/admissions#visit">Book Campus Tour</Link></li>
                <li><Link href="/careers">Working at PAAV-Gitombo</Link></li>
                <li><Link href={adminPath}>Staff Portal</Link></li>
              </ul>
            </div>

            <div className="footer-col top">
              <a href="#" className="top-scroll-btn" title="Back to top of page">
                <span className="top-scroll-circle">
                  <i className="fa-solid fa-arrow-up-long" />
                </span>
                <span>Top</span>
              </a>
            </div>
          </div>
        </footer>

        {/* COPYRIGHT */}
        <div className="copyright-bar">
          <div className="wrapper">
            <div className="copy">
              &copy; {new Date().getFullYear()} PAAV-Gitombo Community School. All Rights Reserved. &ldquo;More Than Academics&rdquo;
              <span style={{ display: 'inline-block', marginLeft: '14px', color: 'rgba(255,255,255,0.5)', fontSize: '11.5px', fontWeight: 400 }}>
                | <i className="fa-solid fa-code" style={{ margin: '0 4px' }} />
                Developed by{' '}
                <a
                  href="https://eduvantageafrica.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#D4A843', fontWeight: 600, textDecoration: 'none' }}
                >
                  Eduvantage Africa Ltd
                </a>
              </span>
            </div>
            <ul className="copyright-links">
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms &amp; Data Protection</Link></li>
              <li><Link href="/cookies">Cookie Policy</Link></li>
              <li><Link href="/quick-links/term-dates">Term Dates &amp; VISOs</Link></li>
              <li><Link href={adminPath}>Staff Portal</Link></li>
            </ul>
          </div>
        </div>

        {/* PWA INSTALL PROMPT BANNER */}
        <PwaInstallPrompt />

        {/* COOKIE CONSENT BANNER */}
        <CookieConsent />

        {/* TURI-STYLE WORDS SCROLL REVEAL */}
        <ScrollReveal />

        {/* MOBILE BOTTOM NAVIGATION BAR */}
        <MobileBottomBar
          phone={phone}
          mapsUrl={mapsUrl}
          whatsappUrl={whatsappUrl}
          schools={schList}
          quickLinks={quickLinks}
          settings={settings}
        />
      </body>
    </html>
  );
}
