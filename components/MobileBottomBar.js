'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { InlineVideoButton } from '@/components/VideoPlayerModal';
import { getYearsOfExistence } from '@/lib/heritage';

export default function MobileBottomBar({
  phone = '+254 758 922 915',
  mapsUrl = 'https://www.google.com/maps/search/?api=1&query=PAAV-Gitombo+community+school,+XR69%2BP2H,+Gitombo,+Kiambu+County',
  whatsappUrl = 'https://wa.me/254758922915?text=Hello%20PAAV-Gitombo%20Community%20School%2C%20I%20would%20like%20to%20inquire.',
  schools = [],
  quickLinks = [],
  settings = {}
}) {
  const [openDrawer, setOpenDrawer] = useState(null); // 'quick' | 'schools' | null
  const [years, setYears] = useState(() => getYearsOfExistence());

  useEffect(() => {
    const t = setInterval(() => setYears(getYearsOfExistence()), 60000);
    return () => clearInterval(t);
  }, []);

  const toggleDrawer = (name) => {
    setOpenDrawer(prev => (prev === name ? null : name));
  };

  const closeDrawer = () => setOpenDrawer(null);

  return (
    <>
      {/* DRAWER BACKDROP */}
      {openDrawer && (
        <div
          className="mobile-drawer-backdrop"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      {/* QUICK LINKS BOTTOM DRAWER */}
      <div className={`mobile-bottom-drawer ${openDrawer === 'quick' ? 'open' : ''}`}>
        <div className="drawer-handle" />
        <div className="drawer-header">
          <h4><i className="fa-solid fa-bolt" style={{ color: 'var(--gold-accent)' }} /> Quick Links &amp; Portals</h4>
          <button type="button" onClick={closeDrawer} className="drawer-close-btn">&times;</button>
        </div>
        <div className="drawer-grid">
          {/* DIRECT WHATSAPP ACTION IN DRAWER */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: '#25D366', background: '#f0fdf4' }}
          >
            <div className="drawer-item-title" style={{ color: '#15803d' }}>
              <i className="fa-brands fa-whatsapp" style={{ marginRight: '6px' }} /> Chat on WhatsApp (0758 922 915)
            </div>
            <small>Direct Instant Response from Admissions</small>
          </a>

          {/* DIRECT SMS TO ADMIN IN DRAWER */}
          <Link
            href="/contact#admin-sms"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: 'var(--gold-accent)' }}
          >
            <div className="drawer-item-title">
              <i className="fa-solid fa-comment-sms" style={{ marginRight: '6px', color: 'var(--gold-dark)' }} /> Send Direct SMS to Admin
            </div>
            <small>Dispatched straight to admin mobile phone</small>
          </Link>

          {/* DIRECT ADMISSIONS HUB */}
          <Link
            href="/admissions"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: 'var(--primary-red)', background: '#fff5f5' }}
          >
            <div className="drawer-item-title" style={{ color: 'var(--primary-red)' }}>
              <i className="fa-solid fa-file-signature" style={{ marginRight: '6px' }} /> Admissions &amp; How to Apply
            </div>
            <small>Step-by-step application, fees &amp; requirements</small>
          </Link>

          {/* ACADEMICS & CURRICULUM */}
          <Link
            href="/academics"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: 'var(--primary-red)' }}
          >
            <div className="drawer-item-title">
              <i className="fa-solid fa-graduation-cap" style={{ marginRight: '6px', color: 'var(--primary-red)' }} /> Academics &amp; CBE Eminence
            </div>
            <small>KPSEA, KJSEA distinction &amp; modern STEM</small>
          </Link>

          {/* CAMPUS FACILITIES */}
          <Link
            href="/facilities"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: 'var(--dark-grey)' }}
          >
            <div className="drawer-item-title">
              <i className="fa-solid fa-building-columns" style={{ marginRight: '6px' }} /> Campus Grounds &amp; Facilities
            </div>
            <small>Science lab, ICT room &amp; library</small>
          </Link>

          {/* STUDENT LIFE */}
          <Link
            href="/student-life"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: 'var(--dark-grey)' }}
          >
            <div className="drawer-item-title">
              <i className="fa-solid fa-heart" style={{ marginRight: '6px' }} /> Student Life &amp; Pastoral Care
            </div>
            <small>Christian ethos, daily meals &amp; ministries</small>
          </Link>

          {/* CO-CURRICULAR */}
          <Link
            href="/co-curricular"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: 'var(--primary-red)' }}
          >
            <div className="drawer-item-title">
              <i className="fa-solid fa-futbol" style={{ marginRight: '6px', color: 'var(--primary-red)' }} /> Sports, Arts &amp; Clubs
            </div>
            <small>Athletics, music, robotics &amp; scouting</small>
          </Link>

          {/* ALUMNI */}
          <Link
            href="/alumni"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: 'var(--dark-grey)' }}
          >
            <div className="drawer-item-title">
              <i className="fa-solid fa-user-graduate" style={{ marginRight: '6px' }} /> Alumni Success Stories
            </div>
            <small>Where our graduates lead globally</small>
          </Link>

          {!quickLinks.some(l => l.url === '/pictorial') && (
            <Link
              href="/pictorial"
              onClick={closeDrawer}
              className="drawer-item"
              style={{ borderLeftColor: 'var(--primary-red)' }}
            >
              <div className="drawer-item-title">School Pictorial &amp; Gallery</div>
              <small>Science Lab, Sports, Meals &amp; Campus Life</small>
            </Link>
          )}

          {quickLinks.map(l => (
            <Link
              key={l.id}
              href={l.url}
              onClick={closeDrawer}
              className="drawer-item"
            >
              <div className="drawer-item-title">{l.title}</div>
              <small>{l.category || 'Portal'}</small>
            </Link>
          ))}
          <Link
            href="/careers#tenders"
            onClick={closeDrawer}
            className="drawer-item"
          >
            <div className="drawer-item-title">Tenders and Bids</div>
            <small>Procurement</small>
          </Link>
          <Link
            href="/careers"
            onClick={closeDrawer}
            className="drawer-item"
          >
            <div className="drawer-item-title">Working at PAAV-Gitombo</div>
            <small>Careers &amp; Opportunities</small>
          </Link>
          <Link
            href="/staff-portal"
            onClick={closeDrawer}
            className="drawer-item"
            style={{ borderLeftColor: 'var(--gold-accent)' }}
          >
            <div className="drawer-item-title">Staff Portal</div>
            <small>Admin Management Console</small>
          </Link>
        </div>

        {/* SOCIAL MEDIA CHANNELS IN MOBILE QUICK DRAWER */}
        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--primary-navy)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '12px' }}>
            Follow PAAV-Gitombo Community School
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <a href={settings.social_facebook || 'https://www.facebook.com/PAAVGitombo'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#1877F2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '15px', textDecoration: 'none' }} title="Facebook">
              <i className="fa-brands fa-facebook-f" />
            </a>
            <a href={settings.social_instagram || 'https://www.instagram.com/paavgitombo/'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '15px', textDecoration: 'none' }} title="Instagram">
              <i className="fa-brands fa-instagram" />
            </a>
            <InlineVideoButton
              url={settings.social_youtube || 'https://www.youtube.com/watch?v=EuZuPsMAtvE'}
              title="PAAV-Gitombo Community School Video"
              description="Adopt, Empower, and Transform — Christ-centered CBC education in Gitombo Village."
              className=""
              ariaLabel="Watch PAAV-Gitombo School Video"
              buttonTitle="Watch School Video"
              style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#FF0000', border: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '15px', cursor: 'pointer' }}
            >
              <i className="fa-brands fa-youtube" />
            </InlineVideoButton>
            <a href={settings.social_twitter || 'https://www.hopegitombo.org/'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '15px', textDecoration: 'none' }} title="X / Twitter">
              <i className="fa-brands fa-x-twitter" />
            </a>
            <a href={settings.social_tiktok || 'https://www.facebook.com/PAAVGitombo'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '15px', textDecoration: 'none' }} title="TikTok">
              <i className="fa-brands fa-tiktok" />
            </a>
            <a href={settings.social_linkedin || 'https://www.coloradogives.org/donate/Paav-gitombo'} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#0A66C2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '15px', textDecoration: 'none' }} title="LinkedIn">
              <i className="fa-brands fa-linkedin-in" />
            </a>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '16px', textDecoration: 'none' }} title="WhatsApp">
              <i className="fa-brands fa-whatsapp" />
            </a>
          </div>
        </div>
      </div>

      {/* SCHOOLS BOTTOM DRAWER */}
      <div className={`mobile-bottom-drawer ${openDrawer === 'schools' ? 'open' : ''}`}>
        <div className="drawer-handle" />
        <div className="drawer-header">
          <h4><i className="fa-solid fa-graduation-cap" style={{ color: 'var(--gold-accent)' }} /> Schools</h4>
          <button type="button" onClick={closeDrawer} className="drawer-close-btn">&times;</button>
        </div>
        <div className="drawer-grid">
          {schools.map(s => (
            <Link
              key={s.id}
              href={`/s/${s.slug}`}
              onClick={closeDrawer}
              className="drawer-item"
              style={{ borderLeftColor: s.color || 'var(--primary-navy)' }}
            >
              <div className="drawer-item-title">{s.name}</div>
              <small>{s.category} &bull; {s.level}</small>
              {s.location && (
                <small style={{ display: 'block', color: 'var(--primary-red)', marginTop: '2px', fontWeight: 600 }}>
                  <i className="fa-solid fa-location-dot" style={{ marginRight: '4px' }} />
                  {s.location}
                </small>
              )}
            </Link>
          ))}
          <Link
            href="/about"
            onClick={closeDrawer}
            className="drawer-item"
          >
            <div className="drawer-item-title">Why PAAV-Gitombo Community School</div>
            <small>{years} Years of Existence, KPSEA, KJSEA &amp; CBE</small>
          </Link>
        </div>
      </div>

      {/* FIXED MOBILE BOTTOM BAR */}
      <nav className="mobile-bottom-bar" aria-label="Quick mobile navigation">
        <Link href="/" className="m-bar-btn" title="Home">
          <i className="fa-solid fa-house" />
          <span>Home</span>
        </Link>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="m-bar-btn"
          title="Chat on WhatsApp"
        >
          <i className="fa-brands fa-whatsapp" style={{ color: '#25D366' }} />
          <span>WhatsApp</span>
        </a>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="m-bar-btn"
          title="Google Maps Campus Directions"
        >
          <i className="fa-solid fa-location-dot" style={{ color: '#fda4af' }} />
          <span>Visit/Map</span>
        </a>

        <a href={`tel:${phone.replace(/\s+/g, '')}`} className="m-bar-btn" title="Call PAAV-Gitombo Desk">
          <i className="fa-solid fa-phone" />
          <span>Call</span>
        </a>

        <button
          type="button"
          onClick={() => toggleDrawer('quick')}
          className={`m-bar-btn ${openDrawer === 'quick' ? 'active' : ''}`}
          title="Open Quick Links"
        >
          <i className="fa-solid fa-bolt" />
          <span>Quick Links</span>
        </button>

        <button
          type="button"
          onClick={() => toggleDrawer('schools')}
          className={`m-bar-btn ${openDrawer === 'schools' ? 'active' : ''}`}
          title="Browse Schools"
        >
          <i className="fa-solid fa-graduation-cap" />
          <span>Schools</span>
        </button>
      </nav>
    </>
  );
}
