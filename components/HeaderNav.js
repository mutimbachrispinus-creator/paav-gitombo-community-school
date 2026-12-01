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

  const isPlainRoute =
    pathname.startsWith('/staff-portal') ||
    pathname.startsWith('/hidden-admin') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/p/');

  useEffect(() => {
    const t = setInterval(() => setYears(getYearsOfExistence()), 60000);
    return () => clearInterval(t);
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
        {/* TIER 1: SLIM INSTITUTIONAL TOP RIBBON (DESKTOP) */}
        <div className="institutional-topbar desktop-only-nav">
          <div className="wrapper topbar-inner">
            <div className="topbar-announcement">
              <span className="topbar-pulse-dot" aria-hidden="true" />
              <span>Gitombo &apos;B&apos;, Kiambu County</span>
              <span className="topbar-sep">&bull;</span>
              <Link href="/donate#senior-school" className="topbar-campaign-link">
                Senior School Campaign &amp; {new Date().getFullYear()} Admissions Open &rarr;
              </Link>
            </div>

            <div className="top-nav">
              <ul>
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
                    title="Admissions WhatsApp: 0758 922 915"
                  >
                    <i className="fa-brands fa-whatsapp" /> WhatsApp
                  </a>
                </li>
                <li>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="top-maps-link"
                    title="Google Maps Campus Directions"
                  >
                    <i className="fa-solid fa-location-dot" /> Directions
                  </a>
                </li>
                <li>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="top-phone-link">
                    <i className="fa-solid fa-phone" /> {phone}
                  </a>
                </li>
                <li>
                  <Link href={adminPath} className="top-portal-link">
                    <i className="fa-solid fa-user-shield" /> Staff Portal
                  </Link>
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
                  src="/images/paav_crest.svg"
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
                      <li><Link href="/about"><strong>About PAAV-Gitombo</strong></Link></li>
                      <li><Link href="/history">Our {years}-Year Faith Journey (Est. 2014)</Link></li>
                      <li><Link href="/leadership">Leadership &amp; Governance</Link></li>
                      <li><Link href="/about#vision">Vision, Mission &amp; Values</Link></li>
                      <li><Link href="/about#christian">Christian Ethos &amp; Ministries</Link></li>
                      <li><Link href="/student-life">Student Life, Meals &amp; Care</Link></li>
                      <li><Link href="/facilities">Campus Facilities &amp; Labs</Link></li>
                      <li><Link href="/alumni">Alumni &amp; Sponsorship Cohort</Link></li>
                      <li><Link href="/#parent-reviews">Community &amp; Parent Voices</Link></li>
                    </ul>
                  </li>

                  {/* 2. OUR LEVELS */}
                  <li className={`has-dropdown ${isActive(['/s/']) ? 'is-active' : ''}`}>
                    <Link href="/#schools">Our Levels <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      {schools.length > 0 ? (
                        schools.map(s => {
                          const cleanName = String(s.name || '');
                          const cleanLevel = String(s.level || s.category || '');
                          return (
                            <li key={s.id}>
                              <Link href={`/s/${s.slug}`}>
                                <strong>{cleanName}</strong>
                                <span style={{ display: 'block', fontSize: '11.5px', color: 'rgba(255,255,255,0.65)', marginTop: '2px' }}>
                                  {cleanLevel}{s.location ? ` • ${s.location}` : ''}
                                </span>
                              </Link>
                            </li>
                          );
                        })
                      ) : (
                        <>
                          <li><Link href="/s/paav-ecde">PAAV-Gitombo ECDE Centre</Link></li>
                          <li><Link href="/s/paav-primary">PAAV-Gitombo Primary School</Link></li>
                          <li><Link href="/s/paav-junior">PAAV-Gitombo Junior School</Link></li>
                          <li><Link href="/s/paav-senior">Senior School &amp; Sponsorship</Link></li>
                        </>
                      )}
                    </ul>
                  </li>

                  {/* 3. ACADEMICS */}
                  <li className={`has-dropdown ${isActive(['/academics']) ? 'is-active' : ''}`}>
                    <Link href="/academics">Academics <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      <li><Link href="/academics"><strong>CBC Curriculum &amp; Excellence</strong></Link></li>
                      <li><Link href="/s/paav-ecde">ECDE Level (Playgroup – PP2)</Link></li>
                      <li><Link href="/s/paav-primary">Primary Level (Grades 1–6 &amp; KPSEA)</Link></li>
                      <li><Link href="/s/paav-junior">Junior School (Grades 7–9 &amp; KJSEA)</Link></li>
                      <li><Link href="/facilities#laboratories">Science &amp; Computer Laboratories</Link></li>
                    </ul>
                  </li>

                  {/* 4. SCHOOL LIFE */}
                  <li className={`has-dropdown ${isActive(['/student-life', '/co-curricular', '/facilities', '/pictorial', '/gallery']) ? 'is-active' : ''}`}>
                    <Link href="/student-life">School Life <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      <li><Link href="/student-life"><strong>Ministries, Meals &amp; Student Care</strong></Link></li>
                      <li><Link href="/co-curricular">4K Club, Debate, Music, Chess &amp; ICT</Link></li>
                      <li><Link href="/facilities">Baraka, Imani &amp; Soma Houses</Link></li>
                      <li><Link href="/pictorial">Our Story in Pictures (Gallery)</Link></li>
                      <li><Link href="/quick-links/term-dates">Calendar &amp; PAAV Events</Link></li>
                    </ul>
                  </li>

                  {/* 5. ADMISSIONS */}
                  <li className={`has-dropdown ${isActive(['/admissions']) ? 'is-active' : ''}`}>
                    <Link href="/admissions">Admissions <i className="fa-solid fa-angle-down nav-arrow" /></Link>
                    <ul className="sub-menu">
                      <li><Link href="/admissions"><strong>Admissions Hub &amp; Enrolment</strong></Link></li>
                      <li><Link href="/admissions#requirements">Entry Stages (ECDE – Grade 9)</Link></li>
                      <li><Link href="/donate">Donate, Fees &amp; Sponsorships</Link></li>
                      <li><Link href="/admissions#visit">Visit Gitombo Campus</Link></li>
                      <li><Link href="/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf" target="_blank">PAAV@10 Impact Report (PDF)</Link></li>
                    </ul>
                  </li>

                  {/* 6. DONATE */}
                  <li className={isActive(['/donate']) ? 'is-active' : ''}>
                    <Link href="/donate">Donate</Link>
                  </li>

                  {/* 7. CONTACT */}
                  <li className={isActive(['/contact']) ? 'is-active' : ''}>
                    <Link href="/contact">Contact</Link>
                  </li>

                  {/* PROMINENT PILL CTA BUTTON */}
                  <li className="nav-cta-item">
                    <Link href="/donate#senior-school" className="button button-gold nav-cta-btn">
                      <i className="fa-solid fa-heart" style={{ marginRight: '6px' }} />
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

      {/* MOBILE COLLAPSIBLE DRAWER BACKDROP */}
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
              src="/images/paav_crest.svg"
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

          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'divisions' ? 'active' : ''}`}
              onClick={() => toggleAccordion('divisions')}
            >
              <span><i className="fa-solid fa-graduation-cap" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> Schools</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'divisions' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'divisions' ? 'expanded' : ''}`}>
              {schools.map(s => (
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
                    {s.category} &bull; {String(s.level || '')}
                  </small>
                  {s.location && (
                    <small style={{ color: 'var(--gold-accent)', fontSize: '11px', display: 'block', marginTop: '2px' }}>
                      <i className="fa-solid fa-location-dot" style={{ marginRight: '4px' }} />
                      {s.location}
                    </small>
                  )}
                </Link>
              ))}
            </div>
          </div>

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
                About PAAV-Gitombo Community School
              </Link>
              <Link href="/history" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Our {years}-Year Faith Journey &amp; Heritage
              </Link>
              <Link href="/leadership" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Leadership &amp; Governance
              </Link>
              <Link href="/about#vision" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Vision, Mission &amp; Values
              </Link>
              <Link href="/about#christian" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Christian Ethos &amp; Mentorship
              </Link>
              <Link href="/student-life" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Student Life &amp; Pastoral Care
              </Link>
              <Link href="/facilities" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Campus Grounds &amp; Facilities
              </Link>
              <Link href="/alumni" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Alumni Success Stories
              </Link>
              <Link href="/#parent-reviews" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Parent Reviews &amp; Testimonials
              </Link>
            </div>
          </div>

          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'academics' ? 'active' : ''}`}
              onClick={() => toggleAccordion('academics')}
            >
              <span><i className="fa-solid fa-book-open-reader" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> Academics</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'academics' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'academics' ? 'expanded' : ''}`}>
              <Link href="/academics" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Curriculum &amp; Academic Eminence
              </Link>
              <Link href="/s/paav-junior" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Junior Secondary (JSS) &amp; STEM
              </Link>
              <Link href="/s/paav-senior" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Senior School &amp; KSSEA / KCSE
              </Link>
              <Link href="/facilities#laboratories" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Science &amp; Computer Laboratories
              </Link>
              <Link href="/academics#honors" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                National Examination Distinctions
              </Link>
            </div>
          </div>

          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'life' ? 'active' : ''}`}
              onClick={() => toggleAccordion('life')}
            >
              <span><i className="fa-solid fa-futbol" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> School Life</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'life' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'life' ? 'expanded' : ''}`}>
              <Link href="/student-life" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Student Life &amp; Pastoral Care
              </Link>
              <Link href="/facilities" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Campus Grounds &amp; Facilities
              </Link>
              <Link href="/co-curricular" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Sports, Arts &amp; Co-Curricular
              </Link>
              <Link href="/pictorial" onClick={() => setMobileMenuOpen(false)} className="accordion-item" style={{ fontWeight: 700, color: 'var(--gold-accent)' }}>
                School Pictorial &amp; Gallery
              </Link>
              <Link href="/facilities#transport" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Monitored Transport Fleet
              </Link>
              <Link href="/quick-links/term-dates" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Term Dates &amp; VISOs
              </Link>
            </div>
          </div>

          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'admissions' ? 'active' : ''}`}
              onClick={() => toggleAccordion('admissions')}
            >
              <span><i className="fa-solid fa-file-signature" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> Admissions &amp; Tours</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'admissions' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'admissions' ? 'expanded' : ''}`}>
              <Link href="/admissions" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Admissions Hub &amp; How to Apply
              </Link>
              <Link href="/admissions#requirements" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Entry Requirements by Stage
              </Link>
              <Link href={settings.fees_url || '/donate'} onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                <i className="fa-solid fa-hand-holding-heart" style={{ marginRight: '6px', color: 'var(--gold-accent)' }} />
                Donate, Fees &amp; Sponsorships
              </Link>
              <Link href="/admissions#visit" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Book a Walking Campus Tour
              </Link>
              <Link href="/admissions#prospectus" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Download Information Prospectus
              </Link>
              <Link href="/admissions#faqs" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Frequently Asked Questions
              </Link>
            </div>
          </div>

          <div className="drawer-accordion">
            <button
              type="button"
              className={`accordion-trigger ${openAccordion === 'quick' ? 'active' : ''}`}
              onClick={() => toggleAccordion('quick')}
            >
              <span><i className="fa-solid fa-bolt" style={{ color: 'var(--gold-accent)', marginRight: '10px' }} /> Quick Links &amp; Portals</span>
              <i className={`fa-solid fa-chevron-down acc-icon ${openAccordion === 'quick' ? 'rotated' : ''}`} />
            </button>
            <div className={`accordion-panel ${openAccordion === 'quick' ? 'expanded' : ''}`}>
              {quickLinks.map(l => (
                <Link key={l.id} href={l.url} onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                  {l.title}
                </Link>
              ))}
              <Link href="/careers" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Working at PAAV-Gitombo
              </Link>
              <Link href="/careers#tenders" onClick={() => setMobileMenuOpen(false)} className="accordion-item">
                Tenders and Bids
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
              <i className="fa-solid fa-envelope" /> Contact Admissions Desk
            </Link>
          </div>

          <div className="drawer-actions">
            <Link
              href="/donate#senior-school"
              className="button button-gold"
              onClick={() => setMobileMenuOpen(false)}
              style={{ width: '100%', padding: '13px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', borderRadius: '999px' }}
            >
              <i className="fa-solid fa-hand-holding-heart" /> Donate &amp; Build Senior School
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

            <Link
              href="/contact#admin-sms"
              onClick={() => setMobileMenuOpen(false)}
              style={{ display: 'block', textAlign: 'center', color: 'var(--gold-accent)', fontSize: '12.5px', marginTop: '10px', textDecoration: 'none', fontWeight: 700 }}
            >
              <i className="fa-solid fa-comment-sms" style={{ marginRight: '6px' }} />
              Send Direct SMS to Administrator
            </Link>
          </div>

          <div style={{ padding: '18px 20px 30px', borderTop: '1px solid rgba(255,255,255,0.1)', background: '#0E121A', marginTop: '16px', borderRadius: '10px' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.85)', fontWeight: 800, display: 'block', marginBottom: '12px' }}>
              Follow PAAV-Gitombo Community School
            </span>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <a href={settings.social_facebook || 'https://www.facebook.com/PAAVGitombo'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '15px', textDecoration: 'none' }} title="Facebook">
                <i className="fa-brands fa-facebook-f" />
              </a>
              <a href={settings.social_instagram || 'https://www.instagram.com/paavgitombo/'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '15px', textDecoration: 'none' }} title="Instagram">
                <i className="fa-brands fa-instagram" />
              </a>
              <a href={settings.social_youtube || 'https://www.youtube.com/watch?v=EuZuPsMAtvE'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '15px', textDecoration: 'none' }} title="YouTube">
                <i className="fa-brands fa-youtube" />
              </a>
              <a href={settings.social_twitter || 'https://www.hopegitombo.org/'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '15px', textDecoration: 'none' }} title="Twitter / X">
                <i className="fa-brands fa-x-twitter" />
              </a>
              <a href={settings.social_tiktok || 'https://www.facebook.com/PAAVGitombo'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '15px', textDecoration: 'none' }} title="TikTok">
                <i className="fa-brands fa-tiktok" />
              </a>
              <a href={settings.social_linkedin || 'https://www.coloradogives.org/donate/Paav-gitombo'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '15px', textDecoration: 'none' }} title="LinkedIn">
                <i className="fa-brands fa-linkedin-in" />
              </a>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
