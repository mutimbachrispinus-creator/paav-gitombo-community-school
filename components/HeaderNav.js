'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getYearsOfExistence } from '@/lib/heritage';

export default function HeaderNav({
  schools = [],
  settings = {},
  quickLinks = [],
  adminPath = '/staff-portal'
}) {
  const pathname = usePathname() || '/';
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState(null);
  const [years, setYears] = useState(() => getYearsOfExistence());
  const [alertDismissed, setAlertDismissed] = useState(false);

  const isPlainRoute =
    pathname.startsWith('/staff-portal') ||
    pathname.startsWith('/hidden-admin') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/p/');

  const campusLevels = (Array.isArray(schools) ? schools : []).filter(
    s => s && s.slug !== 'paav-senior'
  );

  useEffect(() => {
    const timer = setInterval(() => setYears(getYearsOfExistence()), 60000);
    return () => clearInterval(timer);
  }, []);

  const phone = settings.phone || '+254 758 922 915';
  const mapsUrl = settings.maps_url || 'https://www.google.com/maps/search/?api=1&query=PAAV-Gitombo+community+school,+XR69%2BP2H,+Gitombo,+Kiambu+County';
  const whatsappUrl = settings.whatsapp_url || 'https://wa.me/254758922915?text=Hello%20PAAV-Gitombo%20Community%20School%2C%20I%20would%20like%20to%20inquire.';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenAccordion(null);
  }, [pathname]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const toggleAccordion = (name) => {
    setOpenAccordion(prev => (prev === name ? null : name));
  };

  const isActive = (prefixes) =>
    prefixes.some(p => (p === '/' ? pathname === '/' : pathname.startsWith(p)));

  return (
    <>
      <div className={`site-header-shell ${isScrolled ? 'scrolled' : ''} ${isPlainRoute ? 'solid-header' : ''}`}>
        {/* DALLAS ISD INSPIRED DISMISSIBLE GOLD ANNOUNCEMENT TICKER */}
        {!alertDismissed && !isPlainRoute && (
          <div className="disd-alert-strip">
            <div className="wrapper disd-alert-inner">
              <div className="disd-alert-msg">
                <span className="disd-alert-pill">{settings.alert_pill || 'CAMPAIGN UPDATE'}</span>
                <span>{settings.alert_text || "Help us build Gitombo Village's first Senior School — 220+ learners thriving across ECD, Primary & Junior School."}</span>
                <Link href={settings.alert_cta_link || '/donate#senior-school'} className="disd-alert-cta">
                  {settings.alert_cta_text || 'Support Campaign'} &rarr;
                </Link>
              </div>
              <button
                type="button"
                onClick={() => setAlertDismissed(true)}
                className="disd-alert-close"
                aria-label="Dismiss announcement"
              >
                &times;
              </button>
            </div>
          </div>
        )}

        {/* TIER 1: SLIM INSTITUTIONAL TOP RIBBON (DESKTOP) */}
        <div className="institutional-topbar desktop-only-nav">
          <div className="wrapper topbar-inner">
            <div className="topbar-announcement">
              <span className="topbar-pulse-dot" aria-hidden="true" />
              <span>{settings.location || "Gitombo 'B', Kiambu County"}</span>
              <span className="topbar-sep">&bull;</span>
              <span>{settings.hours || 'Mon – Fri: 8:00 AM – 6:00 PM'}</span>
            </div>

            <div className="top-nav">
              <ul>
                <li>
                  <Link href="/donate" className="top-honors-chip" title="Support PAAV-Gitombo & Senior School Campaign">
                    <i className="fa-solid fa-heart" />
                    <span>Donate &amp; Sponsor</span>
                  </Link>
                </li>
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="top-wa-link"
                    title="Admissions WhatsApp: +254 758 922 915"
                  >
                    <i className="fa-brands fa-whatsapp" /> WhatsApp
                  </a>
                </li>
                <li>
                  <Link href={adminPath} className="top-portal-link">
                    <i className="fa-solid fa-user-shield" /> Staff Portal
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('open-quick-search'));
                      }
                    }}
                    className="top-search-link"
                    title="Quick Search & Resource Finder (Ctrl+K / ⌘K)"
                    aria-label="Quick Search"
                  >
                    <i className="fa-solid fa-magnifying-glass" />
                    <span>Search</span>
                    <kbd className="search-kbd">⌘K</kbd>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* TIER 2: MAIN BRAND & ARCHITECTURAL NAVIGATION BAR */}
        <nav className={`main-nav ${isScrolled ? 'scrolled' : ''} ${isPlainRoute ? 'solid-nav' : ''}`} id="mainNav" aria-label="Main Navigation">
          <div className="wrapper">
            <Link href="/" className="brand-logo" title="PAAV-Gitombo Community School - More Than Academics">
              <div className="brand-crest-container">
                <img
                  src="/images/paav_crest.png?v=20261202b"
                  alt="PAAV-Gitombo Community School Official Crest"
                  className="brand-crest-img"
                />
              </div>
              <div className="brand-text header-brand-text">
                <h1>PAAV-GITOMBO COMMUNITY SCHOOL</h1>
                <small>MORE THAN ACADEMICS &bull; EST. 2014</small>
              </div>
            </Link>

            <div className="nav-column desktop-only-nav">
              <div className="bottom-nav">
                <ul>
                  {/* 1. ABOUT US */}
                  <li className={`has-dropdown ${isActive(['/about', '/history', '/leadership', '/alumni']) ? 'is-active' : ''}`}>
                    <Link href="/about">About Us <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      <li><Link href="/about"><strong>Who We Are (PAAV-Gitombo)</strong></Link></li>
                      <li><Link href="/history">Our {years}-Year Faith Journey (Est. 2014)</Link></li>
                      <li><Link href="/about/leadership">Founder Wanjiru Mukunga &amp; Leadership</Link></li>
                      <li><Link href="/about#vision">Vision, Mission &amp; Values</Link></li>
                      <li><Link href="/student-life">4 Community Ministries &amp; Meals</Link></li>
                      <li><Link href="/facilities">Science, ICT Lab &amp; Library</Link></li>
                      <li><Link href="/alumni">Sponsored Scholars &amp; Alumni</Link></li>
                      <li><Link href="/#parent-reviews">Community &amp; Parent Voices</Link></li>
                    </ul>
                  </li>

                  {/* 2. OUR 3 SCHOOL LEVELS */}
                  <li className={`has-dropdown ${isActive(['/s/']) ? 'is-active' : ''}`}>
                    <Link href="/#schools">Our 3 Levels <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      {campusLevels.length > 0 ? (
                        campusLevels.map(s => {
                          const cleanName = String(s.name || '');
                          const cleanLevel = String(s.level || s.category || '');
                          return (
                            <li key={s.id}>
                              <Link href={`/s/${s.slug}`}>
                                <strong>{cleanName}</strong>
                                <span style={{ display: 'block', fontSize: '11.5px', color: 'rgba(255,255,255,0.68)', marginTop: '2px' }}>
                                  {cleanLevel}
                                </span>
                              </Link>
                            </li>
                          );
                        })
                      ) : (
                        <>
                          <li><Link href="/s/paav-ecde"><strong>ECD Education</strong><span style={{ display: 'block', fontSize: '11.5px', color: 'rgba(255,255,255,0.68)' }}>Playgroup, Pre-primary 1 &amp; 2</span></Link></li>
                          <li><Link href="/s/paav-primary"><strong>Primary School</strong><span style={{ display: 'block', fontSize: '11.5px', color: 'rgba(255,255,255,0.68)' }}>Grades 1, 2, 3, 4, 5, and 6</span></Link></li>
                          <li><Link href="/s/paav-junior"><strong>Junior School</strong><span style={{ display: 'block', fontSize: '11.5px', color: 'rgba(255,255,255,0.68)' }}>Grades 7, 8, and 9</span></Link></li>
                        </>
                      )}
                      <li style={{ borderTop: '1px solid rgba(245,148,27,0.25)', marginTop: '4px', paddingTop: '4px' }}>
                        <Link href="/donate#senior-school">
                          <strong style={{ color: 'var(--gold-accent)' }}>Build Our Future Senior School &rarr;</strong>
                          <span style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.68)' }}>Capital Campaign &amp; Scholarships</span>
                        </Link>
                      </li>
                    </ul>
                  </li>

                  {/* 3. ACADEMICS */}
                  <li className={`has-dropdown ${isActive(['/academics']) ? 'is-active' : ''}`}>
                    <Link href="/academics">Academics <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      <li><Link href="/academics"><strong>CBC Curriculum &amp; Career Pathways</strong></Link></li>
                      <li><Link href="/s/paav-ecde">ECDE Level (Playgroup – PP2)</Link></li>
                      <li><Link href="/s/paav-primary">Primary School Level (Grades 1–6 &amp; KPSEA)</Link></li>
                      <li><Link href="/s/paav-junior">Junior School Level (Grades 7–9 &amp; KJSEA)</Link></li>
                      <li><Link href="/facilities#laboratories">Science Room &amp; Computer Lab</Link></li>
                    </ul>
                  </li>

                  {/* 4. SCHOOL LIFE */}
                  <li className={`has-dropdown ${isActive(['/student-life', '/co-curricular', '/facilities', '/pictorial', '/gallery']) ? 'is-active' : ''}`}>
                    <Link href="/student-life">School Life <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      <li><Link href="/student-life"><strong>Sunday School, Pillars &amp; Daily Meals</strong></Link></li>
                      <li><Link href="/co-curricular">4K Agriculture, Debate, Music &amp; ICT</Link></li>
                      <li><Link href="/facilities">Campus Facilities &amp; Virtual Tour</Link></li>
                      <li><Link href="/gallery">School Photo Gallery (22 Moments)</Link></li>
                      <li><Link href="/pictorial">Our Story in Pictures (Pictorial)</Link></li>
                      <li><Link href="/quick-links/term-dates">PAAV Events &amp; Term Dates</Link></li>
                    </ul>
                  </li>

                  {/* 5. ADMISSIONS */}
                  <li className={`has-dropdown ${isActive(['/admissions']) ? 'is-active' : ''}`}>
                    <Link href="/admissions">Admissions <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      <li><Link href="/admissions"><strong>Day School Admissions (ECDE – Grade 9)</strong></Link></li>
                      <li><Link href="/admissions#requirements">Entry Stages &amp; Requirements</Link></li>
                      <li><Link href="/donate">Sponsorship Program &amp; Support</Link></li>
                      <li><Link href="/contact#visit">Visit Gitombo &apos;B&apos; Campus</Link></li>
                      <li><Link href="/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf" target="_blank">Our 10yrs Journey (PAAV@10 PDF)</Link></li>
                    </ul>
                  </li>

                  {/* 6. CONTACT */}
                  <li className={isActive(['/contact']) ? 'is-active' : ''}>
                    <Link href="/contact">Contact</Link>
                  </li>

                  {/* HIGH-CONTRAST DUAL TURI HEADER CTAS */}
                  <li className="nav-cta-item">
                    <Link href="/admissions#visit" className="button nav-visit-btn">
                      <i className="fa-regular fa-calendar-check" />
                      Book a Visit
                    </Link>
                  </li>
                  <li className="nav-cta-item" style={{ marginLeft: '4px' }}>
                    <Link href="/donate" className="button button-gold nav-cta-btn">
                      <i className="fa-solid fa-heart" />
                      Donate Now
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* MOBILE FAST ACTIONS & HAMBURGER BUTTON */}
            <div className="mobile-header-actions">
              <button
                type="button"
                className="mobile-quick-search"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('open-quick-search'));
                  }
                }}
                title="Quick Search"
                aria-label="Search PAAV-Gitombo"
              >
                <i className="fa-solid fa-magnifying-glass" />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-quick-wa"
                title="Chat on WhatsApp"
                aria-label="Chat on WhatsApp"
              >
                <i className="fa-brands fa-whatsapp" />
              </a>

              <button
                type="button"
                className={`hamburger-btn ${mobileMenuOpen ? 'open' : ''}`}
                onClick={() => setMobileMenuOpen(prev => !prev)}
                aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
                aria-expanded={mobileMenuOpen}
              >
                <span className="bar bar-1" />
                <span className="bar bar-2" />
                <span className="bar bar-3" />
              </button>
            </div>
          </div>
        </nav>
      </div>

      {isPlainRoute && <div className="plain-route-header-spacer" aria-hidden="true" />}

      {mobileMenuOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* MOBILE SLIDING ANIMATED DRAWER */}
      <aside className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`} aria-label="Mobile Navigation Menu">
        <div className="drawer-top">
          <div className="drawer-brand">
            <img
              src="/images/paav_crest.png?v=20261202b"
              alt="PAAV-Gitombo Community School Crest"
              className="drawer-crest"
            />
            <div>
              <h3>PAAV-GITOMBO COMMUNITY SCHOOL</h3>
              <small>MORE THAN ACADEMICS &bull; EST. 2014</small>
            </div>
          </div>
          <button
            type="button"
            className="drawer-close-icon"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <div className="drawer-scroll-body">
          <div className="drawer-section">
            <Link href="/" className="drawer-direct-link" onClick={() => setMobileMenuOpen(false)}>
              <i className="fa-solid fa-house" /> Home
            </Link>
          </div>

          {/* ACCORDION: 3 SCHOOL LEVELS */}
          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'divisions' ? 'active' : ''}`}
              onClick={() => toggleAccordion('divisions')}
            >
              <span><i className="fa-solid fa-graduation-cap" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> Our 3 School Levels</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'divisions' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'divisions' ? 'expanded' : ''}`}>
              {campusLevels.map(s => (
                <Link
                  key={s.id}
                  href={`/s/${s.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="accordion-item"
                >
                  <div style={{ fontWeight: 700, color: '#ffffff' }}>
                    {String(s.name || '')}
                  </div>
                  <small style={{ color: 'rgba(255,255,255,0.82)', fontSize: '11.5px', display: 'block' }}>
                    {String(s.level || '')}
                  </small>
                </Link>
              ))}
              <Link
                href="/donate#senior-school"
                onClick={() => setMobileMenuOpen(false)}
                className="accordion-item"
                style={{ borderLeftColor: 'var(--gold-accent)' }}
              >
                <div style={{ fontWeight: 700, color: 'var(--gold-accent)' }}>
                  Future Senior School Campaign &rarr;
                </div>
                <small style={{ color: 'rgba(255,255,255,0.82)', fontSize: '11.5px', display: 'block' }}>
                  Help us build Gitombo&apos;s first Senior School
                </small>
              </Link>
            </div>
          </div>

          {/* ACCORDION: ABOUT PAAV-GITOMBO */}
          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'about' ? 'active' : ''}`}
              onClick={() => toggleAccordion('about')}
            >
              <span><i className="fa-solid fa-landmark" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> About PAAV-Gitombo</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'about' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'about' ? 'expanded' : ''}`}>
              <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Who We Are (PAAV-Gitombo)
              </Link>
              <Link href="/history" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Our {years}-Year Faith Journey (Est. 2014)
              </Link>
              <Link href="/about/leadership" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Founder Wanjiru Mukunga &amp; Leadership
              </Link>
              <Link href="/student-life" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Sunday School, Pillars &amp; Daily Meals
              </Link>
              <Link href="/facilities" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Science, ICT Lab &amp; Library
              </Link>
              <Link href="/alumni" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Sponsored Scholars &amp; Alumni
              </Link>
            </div>
          </div>

          {/* ACCORDION: ACADEMICS & CLUBS */}
          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'academics' ? 'active' : ''}`}
              onClick={() => toggleAccordion('academics')}
            >
              <span><i className="fa-solid fa-book-open-reader" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> CBC Academics &amp; Clubs</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'academics' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'academics' ? 'expanded' : ''}`}>
              <Link href="/academics" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                CBC Curriculum &amp; Career Pathways
              </Link>
              <Link href="/co-curricular" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                4K Agriculture, Debate, Music &amp; ICT
              </Link>
              <Link href="/gallery" onClick={() => setMobileMenuOpen(false)} className="accordion-item" style={{ fontWeight: 700, color: 'var(--gold-accent)' }}>
                School Photo Gallery (22 Moments)
              </Link>
              <Link href="/pictorial" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Full School Pictorial
              </Link>
              <Link href="/quick-links/term-dates" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                PAAV Events &amp; Calendar
              </Link>
            </div>
          </div>

          {/* ACCORDION: ADMISSIONS & PORTALS */}
          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'admissions' ? 'active' : ''}`}
              onClick={() => toggleAccordion('admissions')}
            >
              <span><i className="fa-solid fa-file-signature" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> Admissions &amp; Portals</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'admissions' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'admissions' ? 'expanded' : ''}`}>
              <Link href="/admissions" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Day School Enrolment (ECDE – Grade 9)
              </Link>
              <Link href="/contact#visit" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Visit Gitombo &apos;B&apos; Campus
              </Link>
              {quickLinks.map(l => (
                <Link key={l.id} href={l.url} onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                  {l.title}
                </Link>
              ))}
              <Link href="/careers" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Explore Job Opportunities
              </Link>
              <Link href={adminPath} onClick={() => setMobileMenuOpen(false)} className="accordion-item" style={{ color: 'var(--gold-accent)', fontWeight: 700 }}>
                Staff &amp; Admin Portal
              </Link>
            </div>
          </div>

          <div className="drawer-section">
            <Link href="/donate" className="drawer-direct-link" onClick={() => setMobileMenuOpen(false)}>
              <i className="fa-solid fa-heart" style={{ color: 'var(--gold-accent)' }} /> Donate &amp; Sponsor a Child
            </Link>
          </div>

          <div className="drawer-section">
            <Link href="/contact" className="drawer-direct-link" onClick={() => setMobileMenuOpen(false)}>
              <i className="fa-solid fa-envelope" /> Contact Us (+254 758 922 915)
            </Link>
          </div>

          <div className="drawer-actions">
            <Link
              href="/admissions#visit"
              className="button"
              onClick={() => setMobileMenuOpen(false)}
              style={{ width: '100%', padding: '12px', textAlign: 'center', background: '#ffffff', borderColor: '#ffffff', color: 'var(--primary-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', borderRadius: '999px', fontWeight: 800 }}
            >
              <i className="fa-regular fa-calendar-check" /> Book a Visit
            </Link>

            <Link
              href="/donate#senior-school"
              className="button button-gold"
              onClick={() => setMobileMenuOpen(false)}
              style={{ width: '100%', padding: '13px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', borderRadius: '999px' }}
            >
              <i className="fa-solid fa-hand-holding-heart" /> Donate Now
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button"
              style={{ width: '100%', padding: '13px', textAlign: 'center', background: '#25D366', borderColor: '#25D366', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', borderRadius: '999px', textDecoration: 'none', fontWeight: 700 }}
            >
              <i className="fa-brands fa-whatsapp" /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
