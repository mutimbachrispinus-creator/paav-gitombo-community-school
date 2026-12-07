import Link from 'next/link';
import Slider from '@/components/Slider';
import AudienceRoleHub from '@/components/AudienceRoleHub';
import InteractiveMinistryTabs from '@/components/InteractiveMinistryTabs';
import PhotoEngagementBar from '@/components/PhotoEngagementBar';
import ParentReviewModalButton from '@/components/ParentReviewModalButton';
import {
  q,
  S,
  schools,
  getYearsOfExistence,
  syncHeritageYearsText,
  getLeadershipMessages,
  getGlanceMetrics,
  getParentTestimonials,
  getEvents
} from '@/lib/db';

export const dynamic = 'force-dynamic';

function sortDivisionsChronologically(list) {
  const rank = (s) => {
    const slug = String(s?.slug || '').toLowerCase();
    const name = String(s?.name || '').toLowerCase();
    if (slug.includes('ecde') || name.includes('ecd') || name.includes('early')) return 1;
    if (slug.includes('primary') || name.includes('primary')) return 2;
    if (slug.includes('junior') || name.includes('junior')) return 3;
    return 4;
  };
  return [...list].sort((a, b) => rank(a) - rank(b));
}

export default async function Home({ searchParams }) {
  const sp = (await searchParams) || {};
  const isReviewSubmitted = Boolean(sp?.review_submitted);

  let hero = [];
  let news = [];
  let sch = [];
  let st = {};
  let leadMessages = [];
  let glanceMetrics = [];
  let approvedTestimonials = [];
  let events = [];

  try {
    const [
      heroRes,
      newsRes,
      schRes,
      stRes,
      leadMessagesRes,
      glanceMetricsRes,
      approvedTestimonialsRes,
      eventsRes
    ] = await Promise.all([
      q('SELECT * FROM hero ORDER BY id DESC').catch(() => []),
      q('SELECT p.*, s.name sname FROM posts p LEFT JOIN schools s ON s.id=p.school_id ORDER BY p.id DESC LIMIT 3').catch(() => []),
      schools().catch(() => []),
      S().catch(() => ({})),
      getLeadershipMessages(0).catch(() => []),
      getGlanceMetrics().catch(() => []),
      getParentTestimonials('approved').catch(() => []),
      getEvents(0).catch(() => [])
    ]);

    hero = Array.isArray(heroRes) ? heroRes : [];
    news = Array.isArray(newsRes) ? newsRes : [];
    const filteredSchools = (Array.isArray(schRes) ? schRes : []).filter(
      s => s && s.slug !== 'paav-senior'
    );
    sch = sortDivisionsChronologically(filteredSchools);
    st = stRes || {};
    leadMessages = Array.isArray(leadMessagesRes) ? leadMessagesRes : [];
    glanceMetrics = Array.isArray(glanceMetricsRes) ? glanceMetricsRes : [];
    approvedTestimonials = Array.isArray(approvedTestimonialsRes) ? approvedTestimonialsRes : [];
    events = Array.isArray(eventsRes) ? eventsRes : [];
  } catch (err) {
    console.warn('[Home Data Fetch Fallback]:', err?.message);
  }

  const years = getYearsOfExistence();

  const slides = hero.length
    ? hero.map(h => ({
        id: h.id,
        image: h.image,
        headline: syncHeritageYearsText(h.headline),
        sub: syncHeritageYearsText(h.sub),
        button_text: h.button_text,
        button_link: h.button_link,
        button_alt_text: h.button_alt_text,
        button_alt_link: h.button_alt_link
      }))
    : [
        {
          image: '/images/campus/hero-prayer.jpg',
          headline: 'Transforming the Gitombo Community: One Child, One Family at a Time',
          sub: 'A Christ-centered CBC Community Day School equipping over 220+ learners across ECD, Primary, and Junior School with daily meals and textbooks.',
          button_text: 'Donate Now',
          button_link: '/donate',
          button_alt_text: 'Book a Visit',
          button_alt_link: '/admissions#visit'
        },
        {
          image: '/images/campus/hero-kindergarten.jpg',
          headline: 'More Than Academics — Nurturing Character, Faith & Curiosity',
          sub: 'From Baraka & Imani Houses to 4K Agriculture, Thursday Debates, Music, and ICT literacy in the heart of Kiambu County.',
          button_text: 'Explore 4 Pathways',
          button_link: '/#schools',
          button_alt_text: 'School Gallery',
          button_alt_link: '/gallery'
        },
        {
          image: '/images/campus/hero-whole-school.jpg',
          headline: `${years} Years of Hope — Help Build Gitombo's First Senior School`,
          sub: 'Partner with us in our KES 15M Senior School Capital Campaign and 100% High School & College Sponsorship Program.',
          button_text: 'Support Campaign',
          button_link: '/donate#senior-school',
          button_alt_text: 'Book a Visit',
          button_alt_link: '/admissions#visit'
        }
      ];

  const directorLeader = leadMessages.find(m => /director|founder/i.test(`${m.role || ''} ${m.title || ''}`));
  const primaryLeader = directorLeader || leadMessages[0] || null;

  const targetKes = Math.max(1, Number(st.campaign_target_kes) || 15000000);
  const raisedKes = Math.max(0, Number(st.campaign_raised_kes) || 6850000);
  const campaignPct = Math.min(100, Math.round((raisedKes / targetKes) * 100));
  const taiPaybill = st.tai_paybill || '644700';
  const taiAccount = st.tai_account || '005003818401';

  const keyStats = glanceMetrics.length >= 4
    ? glanceMetrics.slice(0, 4)
    : [
        { id: 's1', stat_value: '220+', stat_label: 'Enrolled Day Learners', stat_desc: 'Playgroup through Grade 9 Junior School' },
        { id: 's2', stat_value: '100%', stat_label: 'Daily Meals & Books', stat_desc: 'Porridge, hot lunch & clean 2013 borehole water' },
        { id: 's3', stat_value: '1:15', stat_label: 'Educator-Learner Ratio', stat_desc: '20+ dedicated teachers & support staff' },
        { id: 's4', stat_value: '25+', stat_label: 'Sponsored Graduates', stat_desc: '100% external high school & college scholarships' }
      ];

  const divisionCards = sch.length > 0
    ? sch.slice(0, 3)
    : [
        {
          id: 1,
          slug: 'paav-ecde',
          name: 'ECD Education',
          category: 'EARLY YEARS (CBC)',
          level: 'Playgroup, PP1 & PP2',
          image: '/images/campus/level-ecde.png',
          tagline: 'Warm play-based discovery, phonics, creative arts, and mid-morning porridge in safe fenced play spaces.'
        },
        {
          id: 2,
          slug: 'paav-primary',
          name: 'Primary School',
          category: 'PRIMARY LEVEL (CBC)',
          level: 'Grades 1 – 6 (KPSEA)',
          image: '/images/campus/level-primary.png',
          tagline: 'Strong literacy, numeracy, Science & Technology, 4K Agriculture, daily hot lunches, and 100% textbooks.'
        },
        {
          id: 3,
          slug: 'paav-junior',
          name: 'Junior School',
          category: 'JUNIOR LEVEL (CBC)',
          level: 'Grades 7 – 9 (KJSEA)',
          image: '/images/campus/level-junior.png',
          tagline: 'All 9 mandatory CBC subjects, Integrated Science & ICT labs, Thursday Debates, and Senior pathway guidance.'
        }
      ];

  return (
    <>
      {/* 1. EDITORIAL HERO & "I AM A..." QUICK PATHWAY SWITCHER */}
      <Slider slides={slides} base="" />
      <div className="turi-hero-pathway-dock">
        <AudienceRoleHub />
      </div>

      {/* 2. FOUNDER'S VISION & KEY INSTITUTIONAL STATS */}
      <section className="turi-founder-section" id="founder-vision" aria-label="Founder Vision and Key Statistics">
        <div className="wrapper">
          <div className="turi-founder-grid">
            <div className="turi-founder-media">
              <div className="turi-founder-frame">
                <img
                  src={primaryLeader?.image || '/images/campus/founder-portrait.png'}
                  alt={primaryLeader?.name || 'Founder Wanjiru Mukunga with PAAV-Gitombo Learners'}
                  className="turi-founder-img"
                />
                <span className="turi-founder-badge">
                  <i className="fa-solid fa-seedling" /> Est. 2014 &bull; Gitombo &apos;B&apos;, Kiambu
                </span>
              </div>
              <div className="turi-card-engage-wrap">
                <PhotoEngagementBar
                  photoKey={`founder:${primaryLeader?.id || 'wanjiru'}`}
                  image={primaryLeader?.image || '/images/campus/founder-portrait.png'}
                  title={primaryLeader?.name || 'Founder Wanjiru Mukunga'}
                  caption={
                    primaryLeader?.quote ||
                    'What began with three children in a small mabati classroom now anchors hope for over 220 learners.'
                  }
                  category="Founder's Vision"
                  compact={true}
                />
              </div>
            </div>

            <div className="turi-founder-copy">
              <span className="lead-badge">
                {st.home_intro_badge || 'OUR HERITAGE & VISION • EST. 2014'}
              </span>
              <h2>
                {st.home_intro_heading ||
                  'Where Rural Barriers Yield to Christ-Centered Opportunity'}
              </h2>
              <div className="gold-divider" style={{ margin: '14px 0 22px' }} />

              <blockquote className="turi-founder-quote">
                {st.home_intro_lead ||
                  primaryLeader?.quote ||
                  '“What began in 2014 with just three children and one teacher inside a modest mabati classroom has grown into a sanctuary of hope for over 220 learners and their families.”'}
              </blockquote>

              <p className="turi-founder-body">
                {st.home_intro_body ||
                  "Envisioned by Gitombo native Wanjiru Mukunga in 2003 and officially registered in 2022 as PAAV-Gitombo Community Primary and Junior School, we serve Playgroup through Grade 9 as a supportive Community Day School. Every child receives nutritious daily meals, clean water from our 820-foot 2013 borehole, and CBC textbooks — while Baraka House, Imani House, Sunday School, and the Pillars Program uplift the entire community."}
              </p>

              <div className="turi-founder-sig-row">
                <div>
                  <strong className="turi-founder-name">
                    {primaryLeader?.name || 'Wanjiru “Wanji” Mukunga'}
                  </strong>
                  <span className="turi-founder-role">
                    {primaryLeader?.title || 'Founder & Director, PAAV-Gitombo Community School'}
                  </span>
                </div>
                <div className="turi-founder-links">
                  <Link href="/about/leadership" className="button button-tertiary" style={{ padding: '10px 20px', fontSize: '13px' }}>
                    Leadership &amp; Staff Bios &rarr;
                  </Link>
                  <Link href="/history" className="turi-text-link">
                    Read Our {years}-Year Story
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* EDITORIAL KEY STATS STRIP */}
          <div className="turi-stats-strip">
            {keyStats.map((m, idx) => (
              <div key={m.id || idx} className="turi-stat-item">
                <div className="stat-num turi-stat-value">{m.stat_value}</div>
                <div className="turi-stat-label">{m.stat_label}</div>
                <div className="turi-stat-desc">{m.stat_desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TURI'S 4-CARD DIVISION & SENIOR SCHOOL CAMPAIGN GRID */}
      <section className="turi-divisions-section" id="schools" aria-label="School Divisions and Senior School Campaign">
        <span id="programs" style={{ display: 'block', height: 0, overflow: 'hidden' }} aria-hidden="true" />
        <div className="wrapper">
          <div className="turi-section-head">
            <div>
              <span className="lead-badge">ACADEMIC PATHWAYS &amp; FUTURE EXPANSION</span>
              <h2>Three Registered CBC Levels &amp; Our Future Senior School</h2>
            </div>
            <Link href="/academics" className="button button-tertiary" style={{ padding: '10px 22px', fontSize: '13px' }}>
              Explore Full CBC Curriculum &rarr;
            </Link>
          </div>

          <div className="turi-four-card-grid">
            {divisionCards.map((s) => (
              <article key={s.id || s.slug} className="turi-division-card">
                <Link
                  href={`/s/${s.slug}`}
                  className="turi-division-media"
                  style={{ backgroundImage: `url('${s.image || '/images/campus/hero-prayer.jpg'}')` }}
                >
                  <div className="turi-division-overlay" />
                  <span className="turi-division-tag">{s.category || 'CBC Day Level'}</span>
                  <div className="turi-division-media-foot">
                    <h3>{String(s.name || '')}</h3>
                    <span>{String(s.level || '')}</span>
                  </div>
                </Link>

                <div className="turi-division-body">
                  <p>
                    {s.tagline ||
                      (s.about ? `${s.about.slice(0, 128)}...` : 'Christ-centred Competency-Based Curriculum learning with daily meals and textbooks.')}
                  </p>
                  <div className="turi-division-meta">
                    <span><i className="fa-solid fa-sun" /> Community Day School</span>
                    <span><i className="fa-solid fa-bowl-food" /> Meals &amp; Books Included</span>
                  </div>
                  <div className="turi-division-cta-row">
                    <Link href={`/s/${s.slug}`} className="turi-card-link">
                      Explore Level <i className="fa-solid fa-arrow-right-long" />
                    </Link>
                    <Link href={`/admissions?school=${s.slug}#visit`} className="turi-card-sublink">
                      Book Visit
                    </Link>
                  </div>
                </div>

                <PhotoEngagementBar
                  photoKey={`school:${s.slug || s.id}`}
                  image={s.image || '/images/campus/hero-prayer.jpg'}
                  title={String(s.name || '')}
                  caption={String(s.tagline || '')}
                  category={String(s.category || 'CBC Level')}
                  compact={true}
                />
              </article>
            ))}

            {/* 4TH CARD: SENIOR SCHOOL CAPITAL CAMPAIGN */}
            <article id="senior-school" className="turi-division-card is-campaign-card">
              <Link
                href="/donate#senior-school"
                className="turi-division-media"
                style={{ backgroundImage: `url('${st.donate_flyer_image || '/images/campus/grade-9-2026.jpg'}')` }}
              >
                <div className="turi-division-overlay is-campaign" />
                <span className="turi-division-tag is-gold">CAPITAL CAMPAIGN</span>
                <div className="turi-division-media-foot">
                  <h3>{st.campaign_title || 'Senior School Campaign'}</h3>
                  <span>Grades 10 – 12 Expansion &bull; KES {(targetKes / 1000000).toFixed(targetKes % 1000000 === 0 ? 0 : 1)}M Goal</span>
                </div>
              </Link>

              <div className="turi-division-body">
                <p>
                  {st.campaign_goal_desc ||
                    "Partner with us to build permanent Senior School classrooms and science laboratories right here in Gitombo Village."}
                </p>

                <div className="turi-campaign-meter">
                  <div className="turi-campaign-meter-labels">
                    <strong>KES {raisedKes.toLocaleString()}</strong>
                    <span>{campaignPct}% of KES {(targetKes / 1000000).toFixed(0)}M</span>
                  </div>
                  <div className="turi-campaign-track" role="progressbar" aria-valuenow={campaignPct} aria-valuemin={0} aria-valuemax={100}>
                    <div className="turi-campaign-fill" style={{ width: `${campaignPct}%` }} />
                  </div>
                  <small className="turi-paybill-note">
                    M-Pesa Paybill: <strong>{taiPaybill}</strong> &bull; Acc: <strong>{taiAccount}</strong>
                  </small>
                </div>

                <div className="turi-division-cta-row">
                  <Link href="/donate#senior-school" className="turi-card-link is-crimson">
                    Donate &amp; Build <i className="fa-solid fa-hand-holding-heart" />
                  </Link>
                  <a
                    href={st.donate_international_url || 'https://www.coloradogives.org/donate/Paav-gitombo'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="turi-card-sublink"
                  >
                    US 501(c)(3) &nearr;
                  </a>
                </div>
              </div>

              <PhotoEngagementBar
                photoKey="campaign:senior-school"
                image={st.donate_flyer_image || '/images/campus/grade-9-2026.jpg'}
                title={st.campaign_title || "Help Build Gitombo Village's First Senior School"}
                caption="KES 15M Capital Campaign for Senior School Classrooms & STEM Labs"
                category="Capital Campaign"
                donateHref="/donate#senior-school"
                compact={true}
              />
            </article>
          </div>
        </div>
      </section>

      {/* 4. HOLISTIC COMMUNITY, MINISTRIES & CO-CURRICULAR HIGHLIGHT */}
      <div id="pillars">
        <InteractiveMinistryTabs />
      </div>

      {/* CLEAN DIRECTORY STRIP TO DEDICATED SUB-PAGES (GALLERY, LEADERSHIP, ALUMNI) */}
      <section className="turi-subpage-gateway" aria-label="Explore Gallery, Leadership and Alumni">
        <div className="wrapper">
          <div className="turi-gateway-grid">
            <Link href="/gallery" className="turi-gateway-card">
              <div className="turi-gateway-icon"><i className="fa-solid fa-camera-retro" /></div>
              <div>
                <span className="turi-gateway-eyebrow">CAMPUS GALLERY</span>
                <h4>22-Photo School Pictorial</h4>
                <p>Explore classrooms, 4K farm, music, daily meals &amp; campus life in pictures.</p>
              </div>
              <i className="fa-solid fa-arrow-right turi-gateway-arrow" />
            </Link>

            <Link href="/about/leadership" className="turi-gateway-card">
              <div className="turi-gateway-icon"><i className="fa-solid fa-user-tie" /></div>
              <div>
                <span className="turi-gateway-eyebrow">GOVERNANCE &amp; TEAM</span>
                <h4>Leadership &amp; Staff Bios</h4>
                <p>Meet Founder Wanjiru Mukunga, Headteacher Samuel Kivwalu &amp; our educators.</p>
              </div>
              <i className="fa-solid fa-arrow-right turi-gateway-arrow" />
            </Link>

            <Link href="/alumni" className="turi-gateway-card">
              <div className="turi-gateway-icon"><i className="fa-solid fa-user-graduate" /></div>
              <div>
                <span className="turi-gateway-eyebrow">SPONSORSHIP IMPACT</span>
                <h4>Alumni &amp; Sponsored Scholars</h4>
                <p>Celebrate 25+ secondary/college scholars and 6 recent college graduates.</p>
              </div>
              <i className="fa-solid fa-arrow-right turi-gateway-arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. NEWS, DIARY EVENTS & COMMUNITY ENDORSEMENTS ROW */}
      <section className="turi-news-events-section" id="news" aria-label="Latest News and School Diary">
        <div className="wrapper">
          <div className="turi-news-events-layout">
            {/* LEFT COLUMN: LATEST NEWS */}
            <div className="turi-news-col">
              <div className="turi-col-header">
                <div>
                  <span className="lead-badge">WHAT&apos;S HAPPENING</span>
                  <h3>Latest School News</h3>
                </div>
                <Link href="/news" className="turi-text-link">
                  View All News &rarr;
                </Link>
              </div>

              <div className="turi-news-cards">
                {news.map((p) => (
                  <article key={p.id} className="turi-news-card">
                    <Link href={`/news/${p.slug}`} className="turi-news-img-link">
                      <img src={p.image || '/images/campus/our-school-1.png'} alt={p.title} />
                      <span className="turi-news-cat">{p.category || p.sname || 'School News'}</span>
                    </Link>
                    <div className="turi-news-body">
                      <time className="turi-news-date">
                        <i className="fa-regular fa-calendar" /> {p.created ? String(p.created).slice(0, 10) : '2026'}
                      </time>
                      <h4>
                        <Link href={`/news/${p.slug}`}>{p.title}</Link>
                      </h4>
                      <p>{p.body ? `${p.body.slice(0, 115)}...` : 'Read the full story and community update.'}</p>
                    </div>
                    <PhotoEngagementBar
                      photoKey={`news:${p.slug || p.id}`}
                      image={p.image || '/images/campus/our-school-1.png'}
                      title={p.title}
                      caption={p.body ? p.body.slice(0, 200) : ''}
                      category={p.category || p.sname || 'School News'}
                      compact={true}
                    />
                  </article>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN: UPCOMING EVENTS DIARY */}
            <aside className="turi-events-col" id="events">
              <div className="turi-col-header">
                <div>
                  <span className="lead-badge">TERM DIARY</span>
                  <h3>Upcoming Events</h3>
                </div>
                <Link href="/quick-links/term-dates" className="turi-text-link">
                  Term Dates &rarr;
                </Link>
              </div>

              <div className="turi-events-list">
                {events.slice(0, 4).map((ev, idx) => {
                  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
                  let day = '15';
                  let month = 'TERM';
                  try {
                    const parts = String(ev?.event_date || '').split('-');
                    if (parts.length >= 3) {
                      day = parts[2].slice(0, 2).padStart(2, '0');
                      const mIdx = parseInt(parts[1], 10) - 1;
                      month = monthNames[mIdx] || 'TERM';
                    }
                  } catch {}

                  return (
                    <div key={ev.id || idx} className="turi-event-row">
                      <div className="turi-event-date-box">
                        <strong>{day}</strong>
                        <span>{month}</span>
                      </div>
                      <div className="turi-event-info">
                        <span className="turi-event-tag">{ev.category || 'Campus Event'}</span>
                        <h4>{ev.title}</h4>
                        <small>
                          <i className="fa-regular fa-clock" /> {ev.event_time || '8:00 AM'} &bull;{' '}
                          {ev.location ? String(ev.location).slice(0, 28) : 'Gitombo Campus'}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* COMPACT PARENT VOICES & MODAL REVIEW TRIGGER */}
              <div id="parent-reviews" className="turi-parent-voice-box">
                {isReviewSubmitted && (
                  <div className="turi-review-toast">
                    <i className="fa-solid fa-circle-check" /> Thank you! Your review was submitted for approval.
                  </div>
                )}
                <span className="turi-gateway-eyebrow">PARENT &amp; GUARDIAN VOICES</span>
                {approvedTestimonials[0] ? (
                  <>
                    <blockquote className="turi-mini-quote">
                      &ldquo;{String(approvedTestimonials[0].comment || '').slice(0, 165)}
                      {String(approvedTestimonials[0].comment || '').length > 165 ? '…' : ''}&rdquo;
                    </blockquote>
                    <div className="turi-mini-author">
                      <strong>{approvedTestimonials[0].parent_name}</strong> &bull;{' '}
                      <span>{approvedTestimonials[0].grade_or_division || 'Gitombo Parent'}</span>
                    </div>
                  </>
                ) : (
                  <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', margin: '6px 0 12px' }}>
                    Families across Gitombo celebrate our nurturing teachers, daily meals, and CBC progress.
                  </p>
                )}
                <div style={{ marginTop: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <ParentReviewModalButton buttonLabel="Share a Parent Review" />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 6. CLOSING INVITATION BANNER */}
      <section className="turi-closing-cta">
        <div className="wrapper turi-closing-inner">
          <div>
            <span className="turi-closing-eyebrow">
              {st.home_cta_eyebrow || 'ADOPT, EMPOWER & TRANSFORM'}
            </span>
            <h2>
              {st.home_cta_title ||
                `Admissions & Partnerships Open for ${new Date().getFullYear()} – ${new Date().getFullYear() + 1}`}
            </h2>
            <p>
              {st.home_cta_desc ||
                'Visit our serene campus in Gitombo Village, enrol your child from Playgroup through Grade 9, or partner with us to build our Senior School.'}
            </p>
          </div>
          <div className="turi-closing-actions">
            <Link href="/admissions#visit" className="button button-primary" style={{ borderRadius: '999px', padding: '14px 28px' }}>
              <i className="fa-regular fa-calendar-check" /> Book a Visit
            </Link>
            <Link href="/donate" className="button button-gold" style={{ borderRadius: '999px', padding: '14px 28px' }}>
              <i className="fa-solid fa-heart" /> Donate Now
            </Link>
            <a
              href={st.whatsapp_url || 'https://wa.me/254758922915?text=Hello%20PAAV-Gitombo%20Community%20School%2C%20I%20would%20like%20to%20inquire.'}
              target="_blank"
              rel="noopener noreferrer"
              className="button"
              style={{ borderRadius: '999px', padding: '14px 24px', borderColor: 'rgba(255,255,255,0.35)', color: '#ffffff' }}
            >
              <i className="fa-brands fa-whatsapp" style={{ color: '#4ade80' }} /> WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
