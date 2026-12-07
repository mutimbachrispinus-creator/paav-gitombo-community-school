import Page from '@/components/Page';
import Link from 'next/link';
import { getQuickLinks, getEvents } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const titles = {
    'term-dates': 'Term Dates & VISOs',
    'sports-fixtures': 'Sports Fixtures & Co-Curricular',
    'policies': 'Policies & Inspection Reports'
  };
  return {
    title: titles[slug] || 'Quick Links & Resources'
  };
}

export default async function QuickLinkPage({ params }) {
  const { slug } = await params;
  const [quickLinks, events] = await Promise.all([
    getQuickLinks(),
    getEvents()
  ]);

  if (slug === 'term-dates') {
    return (
        <Page
        title="Term Dates &amp; Open Days"
        subtitle="2026 ACADEMIC CALENDAR &amp; PARENT DAYS"
        image="/images/campus/our-school-1.png"
      >
        <div className="quick-link-content">
          <span className="lead-badge">ACADEMIC SCHEDULE</span>
          <h2>2026 Academic Term Dates &amp; Community Calendar</h2>
          <div className="gold-divider" style={{ marginLeft: 0 }} />

          <p className="lead" style={{ fontSize: '17px', color: '#444', lineHeight: 1.7, marginBottom: '25px' }}>
            PAAV-Gitombo Community School operates a structured Christ-centred community day school calendar balancing Competency Based Curriculum (CBC) learning, formative assessments, Sunday School, co-curricular clubs, and parent open days.
          </p>

          <div style={{ display: 'grid', gap: '25px', margin: '30px 0' }}>
            {/* TERM 1 */}
            <div style={{ background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '8px', padding: '25px', borderLeft: '5px solid var(--primary-navy)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                <h3 style={{ margin: 0, color: 'var(--primary-navy)' }}>Term I (Opening — Easter Break)</h3>
                <span style={{ background: 'var(--soft-bg)', padding: '4px 12px', borderRadius: '20px', fontWeight: 700, fontSize: '13px', color: 'var(--primary-navy)' }}>
                  13 Weeks Duration
                </span>
              </div>
              <ul style={{ lineHeight: 2, color: '#555', paddingLeft: '20px' }}>
                <li><strong>Day Learners Reporting:</strong> Monday, 6th January 2026 (7:45 AM)</li>
                <li><strong>Parent Open Day &amp; Academic Clinic:</strong> February 2026</li>
                <li><strong>Pillars Parents Entrepreneurship Fellowship:</strong> Weekly Sundays at Baraka House</li>
                <li><strong>Term I Closing Date:</strong> Friday, 3rd April 2026</li>
              </ul>
            </div>

            {/* TERM 2 */}
            <div style={{ background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '8px', padding: '25px', borderLeft: '5px solid var(--gold-accent)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                <h3 style={{ margin: 0, color: 'var(--gold-dark)' }}>Term II (Music, Debate &amp; Sports)</h3>
                <span style={{ background: 'var(--soft-bg)', padding: '4px 12px', borderRadius: '20px', fontWeight: 700, fontSize: '13px', color: 'var(--gold-dark)' }}>
                  14 Weeks Duration
                </span>
              </div>
              <ul style={{ lineHeight: 2, color: '#555', paddingLeft: '20px' }}>
                <li><strong>Term Opening:</strong> Monday, 4th May 2026</li>
                <li><strong>Mid-Term Academic Review Day:</strong> June 2026</li>
                <li><strong>Inter-House Sports &amp; Chess Gala:</strong> Baraka &amp; Imani Houses (July 2026)</li>
                <li><strong>Term II Closing Date:</strong> Friday, 7th August 2026</li>
              </ul>
            </div>

            {/* TERM 3 */}
            <div style={{ background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '8px', padding: '25px', borderLeft: '5px solid #28a745' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                <h3 style={{ margin: 0, color: '#155724' }}>Term III (KPSEA, KJSEA &amp; Graduation)</h3>
                <span style={{ background: '#d4edda', padding: '4px 12px', borderRadius: '20px', fontWeight: 700, fontSize: '13px', color: '#155724' }}>
                  9 Weeks Duration
                </span>
              </div>
              <ul style={{ lineHeight: 2, color: '#555', paddingLeft: '20px' }}>
                <li><strong>Term Opening:</strong> Monday, 24th August 2026</li>
                <li><strong>Grade 6 KPSEA &amp; Grade 9 KJSEA Assessments:</strong> October &ndash; November 2026</li>
                <li><strong>Grade 9 Transition &amp; Sponsorship Interviews:</strong> November 2026</li>
                <li><strong>Closing Day &amp; Thanksgiving Assembly:</strong> Friday, 23rd October 2026</li>
              </ul>
            </div>
          </div>

          {/* DYNAMIC CALENDAR EVENTS & ANNOUNCEMENTS SET BY ADMIN */}
          {events.length > 0 && (
            <div style={{ marginTop: '40px', marginBottom: '35px' }}>
              <span className="lead-badge" style={{ color: 'var(--primary-red)' }}>OFFICIAL ANNOUNCEMENTS</span>
              <h3 style={{ fontSize: '22px', color: 'var(--primary-navy)', margin: '6px 0 16px' }}>
                Scheduled School Events &amp; Parent Diary
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
                {events.map(ev => (
                  <div
                    key={ev.id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #dde2ec',
                      borderRadius: '8px',
                      padding: '20px',
                      borderTop: '3px solid var(--primary-red)',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', background: 'rgba(139,30,45,0.08)', color: 'var(--primary-red)', padding: '2px 8px', borderRadius: '3px', fontWeight: 800, textTransform: 'uppercase' }}>
                        {ev.category}
                      </span>
                      <strong style={{ fontSize: '13px', color: 'var(--primary-navy)' }}>{ev.event_date}</strong>
                    </div>
                    <h4 style={{ fontSize: '16px', color: 'var(--primary-navy)', margin: '0 0 6px' }}>{ev.title}</h4>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                      <i className="fa-regular fa-clock" style={{ marginRight: '5px' }} />
                      {ev.event_time} &bull; {ev.location}
                    </div>
                    {ev.description && (
                      <p style={{ fontSize: '13px', color: '#555', margin: 0, lineHeight: 1.5 }}>
                        {ev.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ background: 'var(--soft-bg)', padding: '25px', borderRadius: '8px', borderLeft: '4px solid var(--gold-accent)', margin: '30px 0' }}>
            <h4 style={{ marginBottom: '8px' }}><i className="fa-solid fa-clock" style={{ color: 'var(--gold-dark)', marginRight: '8px' }} /> Daily Reporting Routine</h4>
            <p style={{ margin: 0, fontSize: '14.5px', color: '#555', lineHeight: 1.6 }}>
              Learners arrive from surrounding Gitombo &amp; Komothai neighbourhoods by 7:45 AM for morning devotion across ECD, Primary, and Junior School. Nutritious mid-morning porridge and hot lunches are served on campus, with afternoon dismissal at 3:30 PM (ECD) and 4:45 PM (Primary &amp; Junior School).
            </p>
          </div>

          <div className="cta-button-group" style={{ marginTop: '40px' }}>
            <Link href="/contact#visit" className="button button-secondary">
              Book a Campus Visit
            </Link>
            <Link href="/contact" className="button button-gold">
              Contact Admissions
            </Link>
          </div>
        </div>
      </Page>
    );
  }

  if (slug === 'sports-fixtures') {
    return (
      <Page
        title="Sports Fixtures & Co-Curricular"
        subtitle="ATHLETICS, TEAM SPORTS & ADVENTURE"
        image="/images/campus/sports-exercise.jpg"
      >
        <div className="quick-link-content">
          <span className="lead-badge">PILLAR III: BODIES</span>
          <h2>Athletic Fixtures, Tournaments &amp; Outdoor Adventure</h2>
          <div className="gold-divider" style={{ marginLeft: 0 }} />

          <p className="lead" style={{ fontSize: '17px', color: '#444', lineHeight: 1.7, marginBottom: '25px' }}>
            At PAAV-Gitombo Community School, sportsmanship and physical resilience are integral to whole-child development. Our students train on standard football grounds, basketball and volleyball courts, track fields, and participate in Kiambu County and East African inter-school tournaments.
          </p>

          <div style={{ display: 'grid', gap: '20px', margin: '30px 0' }}>
            <div style={{ background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '8px', padding: '22px', borderLeft: '4px solid var(--primary-navy)' }}>
              <h4 style={{ color: 'var(--primary-navy)', marginBottom: '8px' }}>⚽ PAAV-Gitombo Invitational Football Derby</h4>
              <p style={{ margin: '0 0 10px', color: '#555', fontSize: '14.5px' }}>Under-13 &amp; Under-16 Boys and Girls tournament hosting schools from across Kiambu and Nairobi.</p>
              <span style={{ fontSize: '13px', color: '#888' }}><i className="fa-regular fa-calendar" /> Bi-annual Tournament &bull; Main Sports Grounds</span>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '8px', padding: '22px', borderLeft: '4px solid var(--gold-accent)' }}>
              <h4 style={{ color: 'var(--gold-dark)', marginBottom: '8px' }}>🏀 Basketball &amp; Volleyball League</h4>
              <p style={{ margin: '0 0 10px', color: '#555', fontSize: '14.5px' }}>Weekly inter-school matches for Primary and Junior School squads.</p>
              <span style={{ fontSize: '13px', color: '#888' }}><i className="fa-regular fa-calendar" /> Saturdays 9:00 AM &bull; PAAV-Gitombo Sports Pavilion</span>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #dde2ec', borderRadius: '8px', padding: '22px', borderLeft: '4px solid #28a745' }}>
              <h4 style={{ color: '#155724', marginBottom: '8px' }}>🏃 Cross-Country &amp; Track Athletics Meet</h4>
              <p style={{ margin: '0 0 10px', color: '#555', fontSize: '14.5px' }}>Endurance running through scenic Gitombo trails fostering cardiovascular health, discipline, and grit.</p>
              <span style={{ fontSize: '13px', color: '#888' }}><i className="fa-regular fa-calendar" /> Annual Term I Event &bull; Highlands Trail Course</span>
            </div>
          </div>

          <div className="cta-button-group" style={{ marginTop: '40px' }}>
            <Link href="/about#sports" className="button button-secondary">
              Explore All Sports &amp; Clubs
            </Link>
            <Link href="/contact#visit" className="button button-gold">
              Visit Our Sports Facilities
            </Link>
          </div>
        </div>
      </Page>
    );
  }

  // Fallback for general quick links
  return (
    <Page
      title="Quick Links Hub"
      subtitle="PAAV-GITOMBO PORTAL GATEWAYS"
      image="/images/campus/hero-prayer.jpg"
    >
      <div className="quick-link-content">
        <span className="lead-badge">ESSENTIAL RESOURCES</span>
        <h2>PAAV-Gitombo Community School &ndash; Quick Links</h2>
        <div className="gold-divider" style={{ marginLeft: 0 }} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', margin: '30px 0' }}>
          {quickLinks.map(l => (
            <Link
              key={l.id}
              href={l.url}
              style={{
                display: 'block',
                background: '#ffffff',
                border: '1px solid #dde2ec',
                borderRadius: '8px',
                padding: '24px',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.25s ease'
              }}
              className="quick-link-card"
            >
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800, color: 'var(--gold-dark)', background: 'var(--soft-bg)', padding: '3px 8px', borderRadius: '3px' }}>
                {l.category || 'Quick Link'}
              </span>
              <h3 style={{ fontSize: '18px', margin: '12px 0 8px', color: 'var(--primary-navy)' }}>
                {l.title}
              </h3>
              <p style={{ fontSize: '13.5px', color: '#666', margin: 0, lineHeight: 1.5 }}>
                {l.description || 'Access essential resource and information.'}
              </p>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '14px', fontSize: '13px', fontWeight: 700, color: 'var(--medium-blue)' }}>
                Open Link <i className="fa-solid fa-arrow-right-long" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </Page>
  );
}
